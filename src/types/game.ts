export type IndustryType = 'manufacturing' | 'energy' | 'service';
export type DifficultyType = 'easy' | 'normal' | 'hard';
export type GamePhase = 'start' | 'planning' | 'event' | 'settlement';
export type ProjectStatus = 'available' | 'building' | 'completed';
export type ProjectCategory = 'equipment' | 'process' | 'management';
export type TechRarity = 'common' | 'rare' | 'legendary';
export type EventType = 'announcement' | 'inspection' | 'subsidy' | 'penalty';

export interface CompanyState {
  name: string;
  cash: number;
  annualBudget: number;
  budgetUsed: number;
  totalEmission: number;
  emissionIntensity: number;
  carbonQuota: number;
  revenue: number;
  lastYearEmission: number;
}

export interface EnergyState {
  coalPower: number;
  gasPower: number;
  greenPower: number;
  totalDemand: number;
  carbonPrice: number;
  coalUnitCost: number;
  gasUnitCost: number;
  greenUnitCost: number;
  coalEmissionFactor: number;
  gasEmissionFactor: number;
}

export interface ProductionState {
  maxCapacity: number;
  currentOutput: number;
  utilizationRate: number;
  unitEmission: number;
  unitRevenue: number;
}

export interface ReductionProject {
  id: string;
  name: string;
  description: string;
  cost: number;
  emissionReduction: number;
  duration: number;
  progress: number;
  status: ProjectStatus;
  category: ProjectCategory;
  icon: string;
}

export interface TechCard {
  id: string;
  name: string;
  description: string;
  effect: string;
  effectValue: number;
  effectType: 'cost_reduction' | 'emission_reduction' | 'revenue_boost' | 'budget_increase';
  unlockCondition: string;
  unlockYear: number;
  unlocked: boolean;
  equipped: boolean;
  rarity: TechRarity;
  icon: string;
}

export interface EventChoice {
  id: string;
  text: string;
  effect: {
    cash?: number;
    emission?: number;
    satisfaction?: number;
    reputation?: number;
  };
}

export interface PolicyEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  choices?: EventChoice[];
  resolved: boolean;
  year: number;
  icon: string;
}

export interface GovernmentTarget {
  year: number;
  targetReduction: number;
  currentReduction: number;
  reward: number;
  penalty: number;
}

export interface DecisionLog {
  id: string;
  year: number;
  category: string;
  description: string;
  impact: {
    cash: number;
    emission: number;
  };
  timestamp: number;
}

export interface Competitor {
  id: string;
  name: string;
  industry: IndustryType;
  score: number;
  emission: number;
  cash: number;
}

export interface GameState {
  year: number;
  phase: GamePhase;
  industry: IndustryType;
  difficulty: DifficultyType;
  company: CompanyState;
  energy: EnergyState;
  production: ProductionState;
  reductions: ReductionProject[];
  techCards: TechCard[];
  policyEvents: PolicyEvent[];
  currentEvent: PolicyEvent | null;
  governmentTarget: GovernmentTarget;
  decisions: DecisionLog[];
  competitors: Competitor[];
  satisfaction: number;
  reputation: number;
  gameStarted: boolean;
  totalScore: number;
}

export interface IndustryConfig {
  id: IndustryType;
  name: string;
  description: string;
  icon: string;
  difficulty: string;
  initialCash: number;
  initialBudget: number;
  initialEmission: number;
  initialCapacity: number;
  emissionFactor: number;
}
