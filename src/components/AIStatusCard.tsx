import { useAI } from '../context/AIContext';

export default function AIStatusCard() {
  const { state } = useAI();
  const { settings, lastActionTime, isRunning, pnl } = state;

  const formatTime = (time: string | null) => {
    if (!time) return 'Never';
    const date = new Date(time);
    return date.toLocaleString();
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">AI Status</h2>
          <p className="card-subtitle">Current model and activity</p>
        </div>
        <span className={`badge ${isRunning ? 'success' : 'danger'}`}>
          {isRunning ? 'Active' : 'Paused'}
        </span>
      </div>

      <div className="grid grid-2">
        <div className="stat-group">
          <span className="stat-label">Model</span>
          <span className="stat-value">{settings.modelName}</span>
        </div>

        <div className="stat-group">
          <span className="stat-label">Mode</span>
          <span className="stat-value">
            {settings.mode === 'LIVE' ? '🔴 Live' : '🟡 Simulated'}
          </span>
        </div>

        <div className="stat-group">
          <span className="stat-label">Last Action</span>
          <span className="stat-value" style={{ fontSize: '1rem' }}>
            {formatTime(lastActionTime)}
          </span>
        </div>

        <div className="stat-group">
          <span className="stat-label">Bankroll</span>
          <span className="stat-value">
            ${pnl.currentEquity.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
