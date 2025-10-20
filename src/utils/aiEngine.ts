import { Market, Position, Category, AISettings } from '../types';
import { generateMockMarkets } from './mockMarkets';
import { fetchPolymarketMarkets } from './polymarket';

interface TradeOpportunity {
  market: Market;
  side: 'YES' | 'NO';
  score: number;
  reason: string;
}

export async function fetchMarkets(
  mode: 'LIVE' | 'SIMULATED',
  categories: Category[]
): Promise<Market[]> {
  if (mode === 'SIMULATED') {
    return generateMockMarkets(20, categories);
  }

  try {
    return await fetchPolymarketMarkets(categories);
  } catch (error) {
    console.warn('Failed to fetch live markets, falling back to mock data:', error);
    return generateMockMarkets(20, categories);
  }
}

export function scoreMarkets(markets: Market[]): TradeOpportunity[] {
  const opportunities: TradeOpportunity[] = [];

  markets.forEach(market => {
    // Simple rule-based scoring
    // Look for markets with odds that seem favorable

    // Strategy 1: Look for YES odds between 0.55-0.75 (moderate confidence)
    if (market.yesOdds >= 0.55 && market.yesOdds <= 0.75) {
      opportunities.push({
        market,
        side: 'YES',
        score: (0.65 - Math.abs(market.yesOdds - 0.65)) * 100 + (market.volume / 10000),
        reason: `YES at ${(market.yesOdds * 100).toFixed(0)}% looks favorable with strong volume`,
      });
    }

    // Strategy 2: Look for NO odds between 0.55-0.75
    if (market.noOdds >= 0.55 && market.noOdds <= 0.75) {
      opportunities.push({
        market,
        side: 'NO',
        score: (0.65 - Math.abs(market.noOdds - 0.65)) * 100 + (market.volume / 10000),
        reason: `NO at ${(market.noOdds * 100).toFixed(0)}% presents good risk/reward`,
      });
    }

    // Strategy 3: Look for extreme values that might reverse
    if (market.yesOdds >= 0.85) {
      opportunities.push({
        market,
        side: 'NO',
        score: (market.yesOdds - 0.85) * 150 + (market.volume / 10000),
        reason: `Market seems overconfident, betting against at ${(market.noOdds * 100).toFixed(0)}%`,
      });
    }

    if (market.noOdds >= 0.85) {
      opportunities.push({
        market,
        side: 'YES',
        score: (market.noOdds - 0.85) * 150 + (market.volume / 10000),
        reason: `Contrarian play: YES at ${(market.yesOdds * 100).toFixed(0)}% seems undervalued`,
      });
    }
  });

  return opportunities.sort((a, b) => b.score - a.score);
}

export function calculatePositionSize(
  bankroll: number,
  maxRiskPercent: number,
  confidence: number
): number {
  // Kelly Criterion simplified: size = (confidence * maxRisk) / 100
  const riskAmount = (bankroll * maxRiskPercent) / 100;
  const confidenceMultiplier = confidence / 100; // confidence is 0-100
  return riskAmount * confidenceMultiplier;
}

export function createPosition(
  opportunity: TradeOpportunity,
  size: number,
  maxRiskPercent: number
): Position {
  const odds = opportunity.side === 'YES'
    ? opportunity.market.yesOdds
    : opportunity.market.noOdds;

  // Calculate risk level
  const riskPercent = (size / 1000) * 100;
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  if (riskPercent < maxRiskPercent / 2) riskLevel = 'LOW';
  else if (riskPercent < maxRiskPercent * 0.8) riskLevel = 'MEDIUM';
  else riskLevel = 'HIGH';

  return {
    id: `pos_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    marketName: opportunity.market.name,
    side: opportunity.side,
    entryOdds: odds,
    size,
    currentOdds: odds, // Will be updated later
    unrealizedPnL: 0,
    status: 'OPEN',
    riskLevel,
    category: opportunity.market.category,
    entryTime: new Date().toISOString(),
  };
}

export function updatePositionOdds(
  position: Position,
  markets: Market[]
): Position {
  // Find the market for this position
  const market = markets.find(m => m.name === position.marketName);
  if (!market) return position;

  const newOdds = position.side === 'YES' ? market.yesOdds : market.noOdds;
  const pnl = (newOdds - position.entryOdds) * position.size;

  return {
    ...position,
    currentOdds: newOdds,
    unrealizedPnL: Number(pnl.toFixed(2)),
  };
}

export function checkExitConditions(
  position: Position,
  stopLossPercent: number,
  takeProfitPercent: number
): { shouldExit: boolean; reason?: string } {
  if (position.status === 'CLOSED') {
    return { shouldExit: false };
  }

  const pnlPercent = (position.unrealizedPnL / position.size) * 100;

  if (pnlPercent <= -stopLossPercent) {
    return {
      shouldExit: true,
      reason: `Stop loss triggered at ${pnlPercent.toFixed(1)}%`,
    };
  }

  if (pnlPercent >= takeProfitPercent) {
    return {
      shouldExit: true,
      reason: `Take profit triggered at +${pnlPercent.toFixed(1)}%`,
    };
  }

  return { shouldExit: false };
}

export function calculatePnL(
  positions: Position[],
  startingBudget: number
): {
  currentEquity: number;
  totalPnL: number;
  totalPnLPercent: number;
  openPositionsValue: number;
  realizedPnL: number;
} {
  const openPositions = positions.filter(p => p.status === 'OPEN');
  const closedPositions = positions.filter(p => p.status === 'CLOSED');

  const openPositionsValue = openPositions.reduce((sum, p) => sum + p.size, 0);
  const unrealizedPnL = openPositions.reduce((sum, p) => sum + p.unrealizedPnL, 0);
  const realizedPnL = closedPositions.reduce((sum, p) => sum + (p.realizedPnL || 0), 0);

  const currentEquity = startingBudget - openPositionsValue + unrealizedPnL + realizedPnL;
  const totalPnL = currentEquity - startingBudget;
  const totalPnLPercent = (totalPnL / startingBudget) * 100;

  return {
    currentEquity: Number(currentEquity.toFixed(2)),
    totalPnL: Number(totalPnL.toFixed(2)),
    totalPnLPercent: Number(totalPnLPercent.toFixed(2)),
    openPositionsValue: Number(openPositionsValue.toFixed(2)),
    realizedPnL: Number(realizedPnL.toFixed(2)),
  };
}
