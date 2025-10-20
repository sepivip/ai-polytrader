import Header from '../components/Header';
import AIStatusCard from '../components/AIStatusCard';
import PnLCard from '../components/PnLCard';
import PositionsTable from '../components/PositionsTable';
import ActivityFeed from '../components/ActivityFeed';
import DemoControls from '../components/DemoControls';
import { useAITrader } from '../hooks/useAITrader';

export default function Dashboard() {
  // Initialize the AI trading loop
  useAITrader();

  return (
    <div>
      <Header />
      <main className="main-content">
        <DemoControls />

        <div className="grid" style={{ marginBottom: '1.5rem' }}>
          <AIStatusCard />
          <PnLCard />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <PositionsTable />
        </div>

        <div>
          <ActivityFeed />
        </div>
      </main>
    </div>
  );
}
