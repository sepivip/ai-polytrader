import { useAI } from '../context/AIContext';
import { generateDemoPositions } from '../utils/mockMarkets';

export default function DemoControls() {
  const { state, addPosition, addLog, updatePnL, setIsRunning } = useAI();
  const { isRunning } = state;

  const loadDemoData = () => {
    // Generate demo positions
    const demoPositions = generateDemoPositions();

    demoPositions.forEach(pos => {
      addPosition(pos);
    });

    // Add some demo activity logs
    addLog({
      action: 'Demo Mode Activated',
      message: 'Loaded sample positions and activity for demonstration purposes.',
    });

    addLog({
      action: 'Market Analysis',
      message: 'Scanned 15 markets across Sports, Politics, Crypto, and Tech categories.',
    });

    addLog({
      action: 'Strategy Note',
      message: 'Focusing on moderate-confidence opportunities with 3-5% position sizing.',
    });

    // Update PnL to reflect demo positions
    const totalSize = demoPositions.reduce((sum, p) => sum + p.size, 0);
    const totalUnrealizedPnL = demoPositions.reduce((sum, p) => sum + p.unrealizedPnL, 0);
    const currentEquity = 1000 - totalSize + totalUnrealizedPnL;

    updatePnL({
      currentEquity,
      totalPnL: totalUnrealizedPnL,
      totalPnLPercent: (totalUnrealizedPnL / 1000) * 100,
      dailyChange: totalUnrealizedPnL * 0.6, // Simulate daily change
      dailyChangePercent: (totalUnrealizedPnL * 0.6 / 1000) * 100,
    });
  };

  const toggleTrading = () => {
    setIsRunning(!isRunning);
    addLog({
      action: isRunning ? 'Trading Paused' : 'Trading Started',
      message: isRunning
        ? 'AI trading loop has been paused. Existing positions remain open.'
        : 'AI trading loop is now active. Scanning for opportunities...',
    });
  };

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <h3 style={{ marginBottom: '0.25rem' }}>Demo & Controls</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            Load sample data or control the AI trading loop
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={loadDemoData}
            className="btn btn-secondary"
          >
            Load Demo Data
          </button>
          <button
            onClick={toggleTrading}
            className={`btn ${isRunning ? 'btn-danger' : 'btn-primary'}`}
          >
            {isRunning ? 'Pause Trading' : 'Start Trading'}
          </button>
        </div>
      </div>
    </div>
  );
}
