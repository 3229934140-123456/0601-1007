import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState, IndustryType, DifficultyType, EventChoice, ReductionProject, TechCard } from '@/types/game';
import { initializeGame, advanceYear, addDecisionLog, calculateTotalEmission, calculateEnergyCost, calculateProductionRevenue, calculateEmissionIntensity } from '@/engine/gameEngine';

interface GameStore {
  gameState: GameState | null;
  currentPage: string;
  isGameStarted: boolean;
  
  startGame: (industry: IndustryType, difficulty: DifficultyType) => void;
  setCurrentPage: (page: string) => void;
  
  updateEnergy: (coalPower: number, gasPower: number, greenPower: number) => void;
  updateProduction: (output: number) => void;
  buyCarbonQuota: (amount: number) => void;
  sellCarbonQuota: (amount: number) => void;
  
  startProject: (projectId: string) => void;
  equipTechCard: (cardId: string) => void;
  unequipTechCard: (cardId: string) => void;
  
  resolveEvent: (choiceId?: string) => void;
  
  endYear: () => void;
  
  saveGame: () => void;
  loadGame: () => void;
  resetGame: () => void;
  
  recalculateStats: () => void;
}

const initialState: GameState | null = null;

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      gameState: initialState,
      currentPage: 'start',
      isGameStarted: false,

      startGame: (industry, difficulty) => {
        const gameState = initializeGame(industry, difficulty);
        set({ gameState, isGameStarted: true, currentPage: 'overview' });
      },

      setCurrentPage: (page) => {
        set({ currentPage: page });
      },

      updateEnergy: (coalPower, gasPower, greenPower) => {
        const { gameState } = get();
        if (!gameState) return;

        const newEnergy = {
          ...gameState.energy,
          coalPower: Math.max(0, coalPower),
          gasPower: Math.max(0, gasPower),
          greenPower: Math.max(0, greenPower),
        };

        const oldCost = calculateEnergyCost(gameState.energy);
        const newCost = calculateEnergyCost(newEnergy);
        const costDiff = newCost - oldCost;

        const newState = {
          ...gameState,
          energy: newEnergy,
        };

        const totalEmission = calculateTotalEmission(
          newEnergy,
          newState.production,
          newState.reductions,
          newState.techCards
        );

        newState.company = {
          ...newState.company,
          totalEmission,
          emissionIntensity: calculateEmissionIntensity(totalEmission, newState.production),
          budgetUsed: gameState.company.budgetUsed + costDiff,
        };

        const decision = addDecisionLog(
          gameState,
          '能源采购',
          `调整能源结构：煤电${coalPower}MW, 气电${gasPower}MW, 绿电${greenPower}MW`,
          { cash: -costDiff, emission: totalEmission - gameState.company.totalEmission }
        );

        set({
          gameState: {
            ...newState,
            decisions: [...gameState.decisions, decision],
          },
        });
      },

      updateProduction: (output) => {
        const { gameState } = get();
        if (!gameState) return;

        const clampedOutput = Math.min(output, gameState.production.maxCapacity);
        const utilizationRate = (clampedOutput / gameState.production.maxCapacity) * 100;

        const newProduction = {
          ...gameState.production,
          currentOutput: clampedOutput,
          utilizationRate: Math.round(utilizationRate * 10) / 10,
        };

        const oldRevenue = calculateProductionRevenue(gameState.production);
        const newRevenue = calculateProductionRevenue(newProduction);
        const revenueDiff = newRevenue - oldRevenue;

        const newState = {
          ...gameState,
          production: newProduction,
        };

        const totalEmission = calculateTotalEmission(
          newState.energy,
          newProduction,
          newState.reductions,
          newState.techCards
        );

        newState.company = {
          ...newState.company,
          totalEmission,
          emissionIntensity: calculateEmissionIntensity(totalEmission, newProduction),
          revenue: newRevenue,
        };

        const decision = addDecisionLog(
          gameState,
          '生产排程',
          `调整产量至${clampedOutput}单位，利用率${utilizationRate.toFixed(1)}%`,
          { cash: revenueDiff, emission: totalEmission - gameState.company.totalEmission }
        );

        set({
          gameState: {
            ...newState,
            decisions: [...gameState.decisions, decision],
          },
        });
      },

      buyCarbonQuota: (amount) => {
        const { gameState } = get();
        if (!gameState) return;

        const cost = amount * gameState.energy.carbonPrice;
        if (gameState.company.cash < cost) return;

        const decision = addDecisionLog(
          gameState,
          '碳配额交易',
          `购买${amount}吨碳配额`,
          { cash: -cost, emission: amount }
        );

        set({
          gameState: {
            ...gameState,
            company: {
              ...gameState.company,
              cash: gameState.company.cash - cost,
              carbonQuota: gameState.company.carbonQuota + amount,
              budgetUsed: gameState.company.budgetUsed + cost,
            },
            decisions: [...gameState.decisions, decision],
          },
        });
      },

      sellCarbonQuota: (amount) => {
        const { gameState } = get();
        if (!gameState) return;
        if (gameState.company.carbonQuota < amount) return;

        const revenue = amount * gameState.energy.carbonPrice;

        const decision = addDecisionLog(
          gameState,
          '碳配额交易',
          `出售${amount}吨碳配额`,
          { cash: revenue, emission: -amount }
        );

        set({
          gameState: {
            ...gameState,
            company: {
              ...gameState.company,
              cash: gameState.company.cash + revenue,
              carbonQuota: gameState.company.carbonQuota - amount,
            },
            decisions: [...gameState.decisions, decision],
          },
        });
      },

      startProject: (projectId) => {
        const { gameState } = get();
        if (!gameState) return;

        const project = gameState.reductions.find((p) => p.id === projectId);
        if (!project || project.status !== 'available') return;
        if (gameState.company.annualBudget - gameState.company.budgetUsed < project.cost) return;

        const updatedProjects = gameState.reductions.map((p) =>
          p.id === projectId ? { ...p, status: 'building' as const, progress: 0 } : p
        );

        const decision = addDecisionLog(
          gameState,
          '减排项目',
          `启动减排项目：${project.name}`,
          { cash: -project.cost, emission: -project.emissionReduction }
        );

        set({
          gameState: {
            ...gameState,
            reductions: updatedProjects,
            company: {
              ...gameState.company,
              budgetUsed: gameState.company.budgetUsed + project.cost,
            },
            decisions: [...gameState.decisions, decision],
          },
        });
      },

      equipTechCard: (cardId) => {
        const { gameState } = get();
        if (!gameState) return;

        const card = gameState.techCards.find((c) => c.id === cardId);
        if (!card || !card.unlocked || card.equipped) return;

        const equippedCount = gameState.techCards.filter((c) => c.equipped).length;
        if (equippedCount >= 3) return;

        const updatedCards = gameState.techCards.map((c) =>
          c.id === cardId ? { ...c, equipped: true } : c
        );

        set({
          gameState: {
            ...gameState,
            techCards: updatedCards,
          },
        });

        get().recalculateStats();
      },

      unequipTechCard: (cardId) => {
        const { gameState } = get();
        if (!gameState) return;

        const updatedCards = gameState.techCards.map((c) =>
          c.id === cardId ? { ...c, equipped: false } : c
        );

        set({
          gameState: {
            ...gameState,
            techCards: updatedCards,
          },
        });

        get().recalculateStats();
      },

      resolveEvent: (choiceId) => {
        const { gameState } = get();
        if (!gameState || !gameState.currentEvent) return;

        const event = gameState.currentEvent;
        let cashEffect = 0;
        let satisfactionEffect = 0;
        let reputationEffect = 0;
        let emissionEffect = 0;

        if (event.choices && choiceId) {
          const choice = event.choices.find((c) => c.id === choiceId);
          if (choice) {
            cashEffect = choice.effect.cash || 0;
            satisfactionEffect = choice.effect.satisfaction || 0;
            reputationEffect = choice.effect.reputation || 0;
            emissionEffect = choice.effect.emission || 0;

            if (choiceId === 'apply' || choiceId === 'invest-light') {
              const success = Math.random() > 0.4;
              if (!success) {
                cashEffect = -50000;
                satisfactionEffect = -5;
              }
            }
          }
        }

        const resolvedEvent = { ...event, resolved: true };

        const decision = addDecisionLog(
          gameState,
          '政策事件',
          `${event.title} - ${choiceId ? event.choices?.find((c) => c.id === choiceId)?.text : '自动处理'}`,
          { cash: cashEffect, emission: emissionEffect }
        );

        set({
          gameState: {
            ...gameState,
            currentEvent: null,
            policyEvents: [...gameState.policyEvents, resolvedEvent],
            company: {
              ...gameState.company,
              cash: gameState.company.cash + cashEffect,
              totalEmission: gameState.company.totalEmission + emissionEffect,
            },
            satisfaction: Math.min(100, Math.max(0, gameState.satisfaction + satisfactionEffect)),
            reputation: Math.min(100, Math.max(0, gameState.reputation + reputationEffect)),
            decisions: [...gameState.decisions, decision],
          },
        });
      },

      endYear: () => {
        const { gameState } = get();
        if (!gameState) return;

        const newState = advanceYear(gameState);
        set({ gameState: newState, currentPage: 'settlement' });
      },

      saveGame: () => {
        const { gameState } = get();
        if (!gameState) return;
        localStorage.setItem('carbon-game-save', JSON.stringify(gameState));
      },

      loadGame: () => {
        const saved = localStorage.getItem('carbon-game-save');
        if (saved) {
          const gameState = JSON.parse(saved) as GameState;
          set({ gameState, isGameStarted: true, currentPage: 'overview' });
        }
      },

      resetGame: () => {
        set({ gameState: null, isGameStarted: false, currentPage: 'start' });
        localStorage.removeItem('carbon-game-save');
      },

      recalculateStats: () => {
        const { gameState } = get();
        if (!gameState) return;

        const totalEmission = calculateTotalEmission(
          gameState.energy,
          gameState.production,
          gameState.reductions,
          gameState.techCards
        );

        set({
          gameState: {
            ...gameState,
            company: {
              ...gameState.company,
              totalEmission,
              emissionIntensity: calculateEmissionIntensity(totalEmission, gameState.production),
            },
          },
        });
      },
    }),
    {
      name: 'carbon-game-storage',
      partialize: (state) => ({ gameState: state.gameState }),
    }
  )
);
