import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useAI } from '../context/AIContext';
import { Category } from '../types';

export default function Admin() {
  const navigate = useNavigate();
  const { state, updateSettings, resetState } = useAI();
  const { settings } = state;

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    updateSettings(localSettings);
    alert('Settings saved successfully!');
  };

  const handleReset = () => {
    resetState();
    setShowResetConfirm(false);
    alert('AI state has been reset to starting conditions.');
  };

  const toggleCategory = (category: Category) => {
    const current = localSettings.approvedCategories;
    const updated = current.includes(category)
      ? current.filter(c => c !== category)
      : [...current, category];
    setLocalSettings({ ...localSettings, approvedCategories: updated });
  };

  return (
    <div>
      <Header />
      <main className="main-content">
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">AI Settings</h2>
                <p className="card-subtitle">
                  Configure how the AI trades on Polymarket
                </p>
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
              {/* Budget Settings */}
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>
                  Budget & Risk
                </h3>

                <div className="form-group">
                  <label className="form-label">Starting Budget ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={localSettings.startingBudget}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      startingBudget: Number(e.target.value)
                    })}
                    min="100"
                    step="100"
                  />
                  <span className="form-help">
                    How much the AI starts with when reset
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Max Risk Per Trade (%)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={localSettings.maxRiskPerTrade}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      maxRiskPerTrade: Number(e.target.value)
                    })}
                    min="1"
                    max="20"
                    step="1"
                  />
                  <span className="form-help">
                    Limits how much of the bankroll the AI can bet on one market (1-20%)
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Max Concurrent Positions</label>
                  <input
                    type="number"
                    className="form-control"
                    value={localSettings.maxConcurrentPositions}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      maxConcurrentPositions: Number(e.target.value)
                    })}
                    min="1"
                    max="50"
                  />
                  <span className="form-help">
                    Maximum number of open positions at once
                  </span>
                </div>
              </div>

              {/* Exit Rules */}
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>
                  Exit Rules
                </h3>

                <div className="form-group">
                  <label className="form-label">Stop Loss (%)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={localSettings.stopLossPercent}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      stopLossPercent: Number(e.target.value)
                    })}
                    min="5"
                    max="50"
                  />
                  <span className="form-help">
                    Automatically close positions at this loss threshold
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Take Profit (%)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={localSettings.takeProfitPercent}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      takeProfitPercent: Number(e.target.value)
                    })}
                    min="5"
                    max="100"
                  />
                  <span className="form-help">
                    Lock in profits when positions reach this gain
                  </span>
                </div>
              </div>

              {/* Trading Behavior */}
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>
                  Trading Behavior
                </h3>

                <div className="form-group">
                  <label className="form-label">Trade Frequency (minutes)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={localSettings.tradeFrequency}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      tradeFrequency: Number(e.target.value)
                    })}
                    min="1"
                    max="60"
                  />
                  <span className="form-help">
                    How often the AI checks for new opportunities
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Approved Categories</label>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    {(['SPORTS', 'POLITICS', 'CRYPTO', 'TECH'] as Category[]).map(cat => (
                      <label
                        key={cat}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 1rem',
                          background: localSettings.approvedCategories.includes(cat)
                            ? 'var(--color-primary)'
                            : 'var(--color-surface-light)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={localSettings.approvedCategories.includes(cat)}
                          onChange={() => toggleCategory(cat)}
                          style={{ cursor: 'pointer' }}
                        />
                        <span>{cat}</span>
                      </label>
                    ))}
                  </div>
                  <span className="form-help">
                    The AI will only trade in selected categories
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Trading Mode</label>
                  <select
                    className="form-control"
                    value={localSettings.mode}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      mode: e.target.value as 'LIVE' | 'SIMULATED'
                    })}
                  >
                    <option value="SIMULATED">Simulated (Mock Data)</option>
                    <option value="LIVE">Live (Real Polymarket)</option>
                  </select>
                  <span className="form-help">
                    Simulated uses fake markets for testing, Live connects to real Polymarket data
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div style={{
                display: 'flex',
                gap: '1rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid var(--color-border)'
              }}>
                <button type="submit" className="btn btn-primary">
                  Save Settings
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/')}
                >
                  Back to Dashboard
                </button>
                <div style={{ marginLeft: 'auto' }}>
                  {!showResetConfirm ? (
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => setShowResetConfirm(true)}
                    >
                      Reset AI State
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                        Are you sure?
                      </span>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={handleReset}
                      >
                        Yes, Reset
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowResetConfirm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
