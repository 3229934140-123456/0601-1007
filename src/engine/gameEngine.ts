import type { GameState, EnergyState, ProductionState, CompanyState, ReductionProject, TechCard, PolicyEvent, GovernmentTarget, DecisionLog, IndustryType, DifficultyType } from '@/types/game';
import { industryConfigs, reductionProjects, techCards, policyEvents, competitors, difficultySettings } from '@/data/gameData';

export function calculateEnergyCost(energy: EnergyState): number {
  return (
    energy.coalPower * energy.coalUnitCost +
    energy.gasPower * energy.gasUnitCost +
    energy.greenPower * energy.greenUnitCost
  );
}

export function calculateEnergyEmission(energy: EnergyState): number {
  return (
    energy.coalPower * energy.coalEmissionFactor +
    energy.gasPower * energy.gasEmissionFactor
  );
}

export function calculateProductionRevenue(production: ProductionState): number {
  return production.currentOutput * production.unitRevenue;
}

export function calculateProductionEmission(production: ProductionState): number {
  return production.currentOutput * production.unitEmission;
}

export function calculateCompletedReduction(reductions: ReductionProject[]): number {
  return reductions
    .filter((p) => p.status === 'completed')
    .reduce((total, p) => total + p.emissionReduction, 0);
}

export function calculateBuildingReduction(reductions: ReductionProject[]): number {
  return reductions
    .filter((p) => p.status === 'building')
    .reduce((total, p) => total + p.emissionReduction * (p.progress / 100), 0);
}

export function calculateTechCardBonus(techCards: TechCard[], type: string): number {
  return techCards
    .filter((card) => card.equipped && card.effectType === type)
    .reduce((total, card) => total + card.effectValue, 0);
}

export function calculateTotalEmission(
  energy: EnergyState,
  production: ProductionState,
  reductions: ReductionProject[],
  techCards: TechCard[]
): number {
  const energyEmission = calculateEnergyEmission(energy);
  const productionEmission = calculateProductionEmission(production);
  const baseEmission = energyEmission + productionEmission;

  const reductionAmount = calculateCompletedReduction(reductions);
  const techBonus = calculateTechCardBonus(techCards, 'emission_reduction');

  return Math.max(0, baseEmission - reductionAmount) * (1 - techBonus);
}

export function calculateEmissionIntensity(
  totalEmission: number,
  production: ProductionState
): number {
  if (production.currentOutput === 0) return 0;
  return totalEmission / production.currentOutput;
}

export function calculateNetProfit(
  company: CompanyState,
  energy: EnergyState,
  production: ProductionState,
  reductions: ReductionProject[],
  techCards: TechCard[]
): number {
  const revenue = calculateProductionRevenue(production);
  const energyCost = calculateEnergyCost(energy);
  const costReduction = calculateTechCardBonus(techCards, 'cost_reduction');
  const revenueBoost = calculateTechCardBonus(techCards, 'revenue_boost');

  const adjustedRevenue = revenue * (1 + revenueBoost);
  const adjustedEnergyCost = energyCost * (1 - costReduction);

  const projectCosts = reductions
    .filter((p) => p.status === 'building')
    .reduce((total, p) => total + p.cost / p.duration, 0);

  return adjustedRevenue - adjustedEnergyCost - projectCosts;
}

export function calculateScore(
  company: CompanyState,
  totalEmission: number,
  target: GovernmentTarget,
  satisfaction: number,
  techCards: TechCard[],
  reductions: ReductionProject[]
): number {
  const financialScore = Math.min(100, (company.cash / 10000000) * 100) * 0.3;

  const emissionScore = Math.min(100, Math.max(0, 100 - (totalEmission / 100000) * 100)) * 0.3;

  const targetProgress = target.currentReduction / target.targetReduction;
  const targetScore = Math.min(100, targetProgress * 100) * 0.2;

  const satisfactionScore = satisfaction * 0.1;

  const techCount = techCards.filter((c) => c.equipped).length;
  const completedProjects = reductions.filter((p) => p.status === 'completed').length;
  const innovationScore = Math.min(100, (techCount * 20 + completedProjects * 5)) * 0.1;

  return Math.round(financialScore + emissionScore + targetScore + satisfactionScore + innovationScore);
}

export function initializeGame(
  industry: IndustryType,
  difficulty: DifficultyType
): GameState {
  const config = industryConfigs.find((c) => c.id === industry)!;
  const diffSettings = difficultySettings[difficulty];
  const bonusMultiplier = diffSettings.startingBonus;

  const initialCash = Math.round(config.initialCash * bonusMultiplier);
  const initialBudget = Math.round(config.initialBudget * bonusMultiplier);

  const energy: EnergyState = {
    coalPower: industry === 'energy' ? 80000 : industry === 'manufacturing' ? 40000 : 10000,
    gasPower: industry === 'energy' ? 40000 : industry === 'manufacturing' ? 20000 : 8000,
    greenPower: industry === 'energy' ? 10000 : industry === 'manufacturing' ? 5000 : 3000,
    totalDemand: industry === 'energy' ? 130000 : industry === 'manufacturing' ? 65000 : 21000,
    carbonPrice: 80,
    coalUnitCost: 0.3,
    gasUnitCost: 0.5,
    greenUnitCost: 0.8,
    coalEmissionFactor: 0.8,
    gasEmissionFactor: 0.4,
  };

  const production: ProductionState = {
    maxCapacity: config.initialCapacity,
    currentOutput: Math.round(config.initialCapacity * 0.7),
    utilizationRate: 70,
    unitEmission: config.emissionFactor,
    unitRevenue: industry === 'energy' ? 50 : industry === 'manufacturing' ? 80 : 120,
  };

  const initialEmission = calculateTotalEmission(energy, production, [], []);

  const company: CompanyState = {
    name: config.name === '制造业' ? '绿色制造集团' : config.name === '能源行业' ? '清洁能源公司' : '永续服务集团',
    cash: initialCash,
    annualBudget: initialBudget,
    budgetUsed: 0,
    totalEmission: initialEmission,
    emissionIntensity: calculateEmissionIntensity(initialEmission, production),
    carbonQuota: Math.round(initialEmission * 0.9),
    revenue: calculateProductionRevenue(production),
    lastYearEmission: initialEmission,
  };

  const targetReduction = Math.round(initialEmission * 0.1 * diffSettings.targetStrictness);
  const governmentTarget: GovernmentTarget = {
    year: 1,
    targetReduction,
    currentReduction: 0,
    reward: Math.round(targetReduction * 100),
    penalty: Math.round(targetReduction * 150),
  };

  const initialReductions = reductionProjects.map((p) => ({ ...p }));
  const initialTechCards = techCards.map((t) => ({ ...t }));
  const initialCompetitors = competitors.map((c) => ({ ...c, score: Math.floor(Math.random() * 60) + 40 }));

  const availableEvents = policyEvents.filter((e) => e.year <= 1);
  const currentEvent = availableEvents.length > 0 ? { ...availableEvents[0] } : null;

  return {
    year: 1,
    phase: 'planning',
    industry,
    difficulty,
    company,
    energy,
    production,
    reductions: initialReductions,
    techCards: initialTechCards,
    policyEvents: [],
    currentEvent,
    governmentTarget,
    decisions: [],
    competitors: initialCompetitors,
    satisfaction: 70,
    reputation: 50,
    gameStarted: true,
    totalScore: 0,
  };
}

export function processYearEnd(state: GameState): GameState {
  const newState = { ...state };

  const totalEmission = calculateTotalEmission(
    newState.energy,
    newState.production,
    newState.reductions,
    newState.techCards
  );

  const netProfit = calculateNetProfit(
    newState.company,
    newState.energy,
    newState.production,
    newState.reductions,
    newState.techCards
  );

  const emissionReduction = newState.company.lastYearEmission - totalEmission;
  newState.governmentTarget = {
    ...newState.governmentTarget,
    currentReduction: Math.max(0, emissionReduction),
  };

  const target = newState.governmentTarget;
  if (target.currentReduction >= target.targetReduction) {
    newState.company.cash += target.reward;
  } else {
    newState.company.cash -= target.penalty;
  }

  newState.company.cash += netProfit;
  newState.company.totalEmission = totalEmission;
  newState.company.emissionIntensity = calculateEmissionIntensity(totalEmission, newState.production);
  newState.company.revenue = calculateProductionRevenue(newState.production);

  newState.reductions = newState.reductions.map((project) => {
    if (project.status === 'building') {
      const progressIncrement = 100 / project.duration;
      const newProgress = project.progress + progressIncrement;
      if (newProgress >= 100) {
        return { ...project, progress: 100, status: 'completed' as const };
      }
      return { ...project, progress: newProgress };
    }
    return project;
  });

  newState.techCards = newState.techCards.map((card) => {
    if (!card.unlocked && card.unlockYear <= newState.year) {
      const completedCount = newState.reductions.filter((p) => p.status === 'completed').length;
      const totalInvested = newState.reductions
        .filter((p) => p.status !== 'available')
        .reduce((sum, p) => sum + p.cost, 0);

      if (
        card.id === 'tech-ccus' && completedCount >= 3 ||
        card.id === 'tech-ai-optimize' && totalInvested >= 2000000 ||
        card.id === 'tech-smart-meter' && newState.reductions.find((p) => p.id === 'led-lighting')?.status === 'completed' ||
        card.id === 'tech-esg-brand' && newState.satisfaction >= 80 ||
        card.id === 'tech-green-finance' ||
        card.id === 'tech-hydrogen'
      ) {
        return { ...card, unlocked: true };
      }
    }
    return card;
  });

  const score = calculateScore(
    newState.company,
    totalEmission,
    newState.governmentTarget,
    newState.satisfaction,
    newState.techCards,
    newState.reductions
  );
  newState.totalScore = score;

  newState.competitors = newState.competitors.map((c) => ({
    ...c,
    score: Math.min(100, c.score + Math.floor(Math.random() * 10) - 3),
  }));

  return newState;
}

export function advanceYear(state: GameState): GameState {
  const newState = processYearEnd(state);
  newState.year += 1;
  newState.phase = 'planning';
  newState.company.budgetUsed = 0;

  const diffSettings = difficultySettings[newState.difficulty];
  const lastYearEmission = newState.company.totalEmission;
  const targetReduction = Math.round(lastYearEmission * 0.08 * diffSettings.targetStrictness);

  newState.company.lastYearEmission = lastYearEmission;
  newState.governmentTarget = {
    year: newState.year,
    targetReduction,
    currentReduction: 0,
    reward: Math.round(targetReduction * 100),
    penalty: Math.round(targetReduction * 150),
  };

  newState.energy.carbonPrice = Math.round(newState.energy.carbonPrice * (1 + Math.random() * 0.1));

  if (Math.random() < diffSettings.eventFrequency) {
    const availableEvents = policyEvents.filter((e) => e.year <= newState.year && !newState.policyEvents.find((pe) => pe.id === e.id));
    if (availableEvents.length > 0) {
      const randomEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)];
      newState.currentEvent = { ...randomEvent, resolved: false };
    }
  }

  return newState;
}

export function addDecisionLog(
  state: GameState,
  category: string,
  description: string,
  impact: { cash: number; emission: number }
): DecisionLog {
  return {
    id: `decision-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    year: state.year,
    category,
    description,
    impact,
    timestamp: Date.now(),
  };
}

export function formatCurrency(value: number): string {
  if (value >= 100000000) {
    return `${(value / 100000000).toFixed(2)}亿`;
  } else if (value >= 10000) {
    return `${(value / 10000).toFixed(0)}万`;
  }
  return value.toLocaleString();
}

export function formatEmission(value: number): string {
  if (value >= 10000) {
    return `${(value / 10000).toFixed(2)}万吨`;
  }
  return `${value.toFixed(0)}吨`;
}
