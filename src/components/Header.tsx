import { Link } from 'react-router-dom';
import { useAI } from '../context/AIContext';

export default function Header() {
  const { state, setMode } = useAI();
  const { mode } = state.settings;

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <h1>AI Polytrader</h1>
          <p className="header-tagline">
            Watch an AI trade on Polymarket in real-time
          </p>
        </div>
        <div className="header-nav">
          <div className="mode-indicator">
            <span className={`mode-badge ${mode.toLowerCase()}`}></span>
            <span>{mode === 'LIVE' ? 'Live Trading' : 'Simulated'}</span>
          </div>
          <Link to="/" className="btn btn-secondary">
            Dashboard
          </Link>
          <Link to="/admin" className="btn btn-primary">
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
}
