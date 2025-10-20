import { useAI } from '../context/AIContext';

export default function ActivityFeed() {
  const { state } = useAI();
  const { activityLog } = state;

  const formatTime = (time: string) => {
    const date = new Date(time);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  if (activityLog.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Activity Feed</h2>
            <p className="card-subtitle">Recent AI decisions</p>
          </div>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3 className="empty-state-title">No activity yet</h3>
          <p className="empty-state-text">
            The AI hasn't made any decisions. Activity will appear here once trading begins.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Activity Feed</h2>
          <p className="card-subtitle">{activityLog.length} recent actions</p>
        </div>
      </div>

      <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
        {activityLog.map(log => (
          <div
            key={log.id}
            style={{
              padding: '1rem',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                {log.action}
              </span>
              <span style={{ fontSize: '0.813rem', color: 'var(--color-text-muted)' }}>
                {formatTime(log.timestamp)}
              </span>
            </div>
            <p style={{ fontSize: '0.95rem', lineHeight: 1.5 }}>
              {log.message}
            </p>
            {log.category && (
              <span className="badge info" style={{ marginTop: '0.5rem' }}>
                {log.category}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
