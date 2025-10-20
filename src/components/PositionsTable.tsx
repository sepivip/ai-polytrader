import { useState } from 'react';
import { useAI } from '../context/AIContext';
import { Category, PositionStatus } from '../types';

export default function PositionsTable() {
  const { state } = useAI();
  const { positions } = state;

  const [categoryFilter, setCategoryFilter] = useState<Category | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<PositionStatus | 'ALL'>('ALL');

  const filteredPositions = positions.filter(p => {
    const categoryMatch = categoryFilter === 'ALL' || p.category === categoryFilter;
    const statusMatch = statusFilter === 'ALL' || p.status === statusFilter;
    return categoryMatch && statusMatch;
  });

  if (positions.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Positions</h2>
            <p className="card-subtitle">Active and closed positions</p>
          </div>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <h3 className="empty-state-title">No positions yet</h3>
          <p className="empty-state-text">
            The AI hasn't taken any positions. Check back soon or enable Demo Mode.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Positions</h2>
          <p className="card-subtitle">{filteredPositions.length} of {positions.length} positions</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as Category | 'ALL')}
          >
            <option value="ALL">All Categories</option>
            <option value="SPORTS">Sports</option>
            <option value="POLITICS">Politics</option>
            <option value="CRYPTO">Crypto</option>
            <option value="TECH">Tech</option>
          </select>
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as PositionStatus | 'ALL')}
          >
            <option value="ALL">All Status</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Market</th>
              <th>Category</th>
              <th>Side</th>
              <th>Entry Odds</th>
              <th>Size</th>
              <th>Current Odds</th>
              <th>PnL</th>
              <th>Risk</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredPositions.map(position => (
              <tr key={position.id}>
                <td style={{ maxWidth: '250px' }}>
                  {position.marketName}
                </td>
                <td>
                  <span className="badge info">{position.category}</span>
                </td>
                <td>
                  <span className={`badge ${position.side === 'YES' ? 'success' : 'danger'}`}>
                    {position.side}
                  </span>
                </td>
                <td>{position.entryOdds.toFixed(2)}</td>
                <td>${position.size.toFixed(2)}</td>
                <td>{position.currentOdds.toFixed(2)}</td>
                <td>
                  <span style={{ color: position.unrealizedPnL >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                    {position.unrealizedPnL >= 0 ? '+' : ''}${position.unrealizedPnL.toFixed(2)}
                  </span>
                </td>
                <td>
                  <span className={`badge ${position.riskLevel.toLowerCase()}`}>
                    {position.riskLevel}
                  </span>
                </td>
                <td>
                  <span className={`badge ${position.status === 'OPEN' ? 'success' : 'info'}`}>
                    {position.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
