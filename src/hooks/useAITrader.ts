import { useEffect, useRef } from 'react';
import { useAI } from '../context/AIContext';
import {
  fetchMarkets,
  scoreMarkets,
  calculatePositionSize,
  createPosition,
  updatePositionOdds,
  checkExitConditions,
  calculatePnL,
} from '../utils/aiEngine';

export function useAITrader() {
  const {
    state,
    addPosition,
    updatePosition,
    closePosition,
    addLog,
    updatePnL,
  } = useAI();

  const { settings, positions, isRunning } = state;
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Initial run
    runTradingCycle();

    // Set up interval
    intervalRef.current = window.setInterval(() => {
      runTradingCycle();
    }, settings.tradeFrequency * 60 * 1000); // Convert minutes to milliseconds

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, settings.tradeFrequency]);

  const runTradingCycle = async () => {
    try {
      // Step 1: Fetch markets
      const markets = await fetchMarkets(settings.mode, settings.approvedCategories);

      // Step 2: Update existing positions with new odds
      const updatedPositions = positions.map(p => {
        if (p.status === 'OPEN') {
          return updatePositionOdds(p, markets);
        }
        return p;
      });

      // Update each position
      updatedPositions.forEach(p => {
        if (p.id && positions.find(orig => orig.id === p.id)?.currentOdds !== p.currentOdds) {
          updatePosition(p.id, {
            currentOdds: p.currentOdds,
            unrealizedPnL: p.unrealizedPnL,
          });
        }
      });

      // Step 3: Check exit conditions for open positions
      const openPositions = updatedPositions.filter(p => p.status === 'OPEN');
      openPositions.forEach(position => {
        const exitCheck = checkExitConditions(
          position,
          settings.stopLossPercent,
          settings.takeProfitPercent
        );

        if (exitCheck.shouldExit) {
          closePosition(position.id, position.currentOdds, position.unrealizedPnL);
          addLog({
            action: 'Position Closed',
            message: `Closed ${position.side} on "${position.marketName}" at ${position.currentOdds.toFixed(2)}. ${exitCheck.reason}. PnL: ${position.unrealizedPnL >= 0 ? '+' : ''}$${position.unrealizedPnL.toFixed(2)}`,
            marketName: position.marketName,
            category: position.category,
          });
        }
      });

      // Step 4: Calculate current PnL
      const pnlCalc = calculatePnL(updatedPositions, settings.startingBudget);
      updatePnL({
        currentEquity: pnlCalc.currentEquity,
        totalPnL: pnlCalc.totalPnL,
        totalPnLPercent: pnlCalc.totalPnLPercent,
      });

      // Step 5: Check if we can open new positions
      const currentOpenPositions = updatedPositions.filter(p => p.status === 'OPEN').length;
      if (currentOpenPositions >= settings.maxConcurrentPositions) {
        addLog({
          action: 'Skipped Trading',
          message: `Max concurrent positions reached (${settings.maxConcurrentPositions}). Waiting for exits.`,
        });
        return;
      }

      // Step 6: Score markets and find opportunities
      const opportunities = scoreMarkets(markets);
      if (opportunities.length === 0) {
        addLog({
          action: 'No Opportunities',
          message: 'Scanned markets but found no favorable opportunities matching our criteria.',
        });
        return;
      }

      // Step 7: Take the best opportunity
      const bestOpportunity = opportunities[0];
      const availableBankroll = pnlCalc.currentEquity - pnlCalc.openPositionsValue;

      if (availableBankroll <= 0) {
        addLog({
          action: 'Insufficient Funds',
          message: 'Not enough available bankroll to open new positions.',
        });
        return;
      }

      // Calculate position size
      const confidence = Math.min(bestOpportunity.score, 100); // Cap at 100
      const positionSize = calculatePositionSize(
        pnlCalc.currentEquity,
        settings.maxRiskPerTrade,
        confidence
      );

      // Make sure we don't exceed available bankroll
      const finalSize = Math.min(positionSize, availableBankroll * 0.9); // Use max 90% of available

      if (finalSize < 10) {
        addLog({
          action: 'Position Too Small',
          message: 'Calculated position size is too small to be worthwhile.',
        });
        return;
      }

      // Create and add the position
      const newPosition = createPosition(bestOpportunity, finalSize, settings.maxRiskPerTrade);
      addPosition(newPosition);

      addLog({
        action: 'New Position',
        message: `Opened ${newPosition.side} on "${newPosition.marketName}" at ${newPosition.entryOdds.toFixed(2)} with $${finalSize.toFixed(2)}. ${bestOpportunity.reason}`,
        marketName: newPosition.marketName,
        category: newPosition.category,
      });

    } catch (error) {
      console.error('Trading cycle error:', error);
      addLog({
        action: 'Error',
        message: `Trading cycle encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
    }
  };

  return null;
}
