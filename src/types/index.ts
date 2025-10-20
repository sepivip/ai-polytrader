// Core data types for AI Polytrader

export type TradeSide = 'YES' | 'NO';
export type PositionStatus = 'OPEN' | 'CLOSED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type Category = 'SPORTS' | 'POLITICS' | 'CRYPTO' | 'TECH';
export type Mode = 'LIVE' | 'SIMULATED';

export interface Position {
  id: string;
  marketName: string;
  side: TradeSide;
  entryOdds: number;
  size: number;
  currentOdds: number;
  unrealizedPnL: number;
  status: PositionStatus;
  riskLevel: RiskLevel;
  category: Category;
  entryTime: string;
  exitTime?: string;
  exitOdds?: number;
  realizedPnL?: number;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action: string;
  message: string;
  marketName?: string;
  category?: Category;
}

export interface PnLSnapshot {
  startingBudget: number;
  currentEquity: number;
  dailyChange: number;
  dailyChangePercent: number;
  totalPnL: number;
  totalPnLPercent: number;
}

export interface AISettings {
  modelName: string;
  mode: Mode;
  startingBudget: number;
  maxRiskPerTrade: number; // percentage
  maxConcurrentPositions: number;
  tradeFrequency: number; // minutes
  approvedCategories: Category[];
  stopLossPercent: number;
  takeProfitPercent: number;
}

export interface AIState {
  settings: AISettings;
  positions: Position[];
  activityLog: ActivityLogEntry[];
  pnl: PnLSnapshot;
  lastActionTime: string | null;
  isRunning: boolean;
}

export interface Market {
  id: string;
  name: string;
  category: Category;
  yesOdds: number;
  noOdds: number;
  volume: number;
}
