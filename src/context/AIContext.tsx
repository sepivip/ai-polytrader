import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AIState, AISettings, Position, ActivityLogEntry, PnLSnapshot, Mode, Category } from '../types';

interface AIContextType {
  state: AIState;
  updateSettings: (settings: Partial<AISettings>) => void;
  addPosition: (position: Position) => void;
  updatePosition: (id: string, updates: Partial<Position>) => void;
  closePosition: (id: string, exitOdds: number, realizedPnL: number) => void;
  addLog: (log: Omit<ActivityLogEntry, 'id' | 'timestamp'>) => void;
  updatePnL: (pnl: Partial<PnLSnapshot>) => void;
  resetState: () => void;
  setMode: (mode: Mode) => void;
  setIsRunning: (isRunning: boolean) => void;
}

const defaultSettings: AISettings = {
  modelName: 'Rule-Based AI v1',
  mode: 'SIMULATED',
  startingBudget: 1000,
  maxRiskPerTrade: 5,
  maxConcurrentPositions: 10,
  tradeFrequency: 5,
  approvedCategories: ['SPORTS', 'POLITICS', 'CRYPTO', 'TECH'],
  stopLossPercent: 15,
  takeProfitPercent: 25,
};

const defaultPnL: PnLSnapshot = {
  startingBudget: 1000,
  currentEquity: 1000,
  dailyChange: 0,
  dailyChangePercent: 0,
  totalPnL: 0,
  totalPnLPercent: 0,
};

const defaultState: AIState = {
  settings: defaultSettings,
  positions: [],
  activityLog: [],
  pnl: defaultPnL,
  lastActionTime: null,
  isRunning: false,
};

const AIContext = createContext<AIContextType | undefined>(undefined);

export const AIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AIState>(() => {
    // Try to load from localStorage
    const saved = localStorage.getItem('ai-polytrader-state');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return defaultState;
      }
    }
    return defaultState;
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('ai-polytrader-state', JSON.stringify(state));
  }, [state]);

  const updateSettings = (settings: Partial<AISettings>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...settings },
    }));
  };

  const addPosition = (position: Position) => {
    setState(prev => ({
      ...prev,
      positions: [...prev.positions, position],
    }));
  };

  const updatePosition = (id: string, updates: Partial<Position>) => {
    setState(prev => ({
      ...prev,
      positions: prev.positions.map(p =>
        p.id === id ? { ...p, ...updates } : p
      ),
    }));
  };

  const closePosition = (id: string, exitOdds: number, realizedPnL: number) => {
    setState(prev => ({
      ...prev,
      positions: prev.positions.map(p =>
        p.id === id
          ? {
              ...p,
              status: 'CLOSED' as const,
              exitOdds,
              exitTime: new Date().toISOString(),
              realizedPnL,
            }
          : p
      ),
    }));
  };

  const addLog = (log: Omit<ActivityLogEntry, 'id' | 'timestamp'>) => {
    const newLog: ActivityLogEntry = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    };
    setState(prev => ({
      ...prev,
      activityLog: [newLog, ...prev.activityLog].slice(0, 100), // Keep last 100 logs
      lastActionTime: newLog.timestamp,
    }));
  };

  const updatePnL = (pnl: Partial<PnLSnapshot>) => {
    setState(prev => ({
      ...prev,
      pnl: { ...prev.pnl, ...pnl },
    }));
  };

  const resetState = () => {
    const freshState = {
      ...defaultState,
      settings: state.settings, // Keep settings
      pnl: {
        ...defaultPnL,
        startingBudget: state.settings.startingBudget,
        currentEquity: state.settings.startingBudget,
      },
    };
    setState(freshState);
  };

  const setMode = (mode: Mode) => {
    updateSettings({ mode });
  };

  const setIsRunning = (isRunning: boolean) => {
    setState(prev => ({ ...prev, isRunning }));
  };

  return (
    <AIContext.Provider
      value={{
        state,
        updateSettings,
        addPosition,
        updatePosition,
        closePosition,
        addLog,
        updatePnL,
        resetState,
        setMode,
        setIsRunning,
      }}
    >
      {children}
    </AIContext.Provider>
  );
};

export const useAI = () => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within AIProvider');
  }
  return context;
};
