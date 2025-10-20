import { useAI } from '../context/AIContext';

export default function PnLCard() {
  const { state } = useAI();
  const { pnl } = state;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Profit & Loss</h2>
          <p className="card-subtitle">Performance overview</p>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="stat-group">
          <span className="stat-label">Starting Budget</span>
          <span className="stat-value">
            ${pnl.startingBudget.toFixed(2)}
          </span>
        </div>

        <div className="stat-group">
          <span className="stat-label">Current Equity</span>
          <span className="stat-value">
            ${pnl.currentEquity.toFixed(2)}
          </span>
        </div>

        <div className="stat-group">
          <span className="stat-label">Daily Change</span>
          <span className={`stat-value ${pnl.dailyChange >= 0 ? 'positive' : 'negative'}`}>
            {pnl.dailyChange >= 0 ? '+' : ''}${pnl.dailyChange.toFixed(2)}
          </span>
          <span className={`stat-change ${pnl.dailyChangePercent >= 0 ? 'positive' : 'negative'}`}>
            {pnl.dailyChangePercent >= 0 ? '+' : ''}{pnl.dailyChangePercent.toFixed(2)}%
          </span>
        </div>

        <div className="stat-group">
          <span className="stat-label">Total PnL</span>
          <span className={`stat-value ${pnl.totalPnL >= 0 ? 'positive' : 'negative'}`}>
            {pnl.totalPnL >= 0 ? '+' : ''}${pnl.totalPnL.toFixed(2)}
          </span>
          <span className={`stat-change ${pnl.totalPnLPercent >= 0 ? 'positive' : 'negative'}`}>
            {pnl.totalPnLPercent >= 0 ? '+' : ''}{pnl.totalPnLPercent.toFixed(2)}%
          </span>
        </div>
      </div>
    </div>
  );
}
