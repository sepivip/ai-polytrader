# AI Polytrader

Watch an AI trade on Polymarket in real-time. A public dashboard showing an AI agent's positions, PnL, and trading decisions.

## What Is This?

AI Polytrader is a web app that shows an AI agent trading on prediction markets. Visitors can watch:
- Live positions and profit/loss
- AI trading decisions explained in plain language
- Real-time market analysis across Sports, Politics, Crypto, and Tech

Think of it as a transparent, always-on trading bot that shows its work.

## Quick Start

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Open http://localhost:5173 (or the port shown in terminal)
```

## Features (V0)

### Public Dashboard
- **AI Status**: See the model, mode (Live/Simulated), last action, and current bankroll
- **PnL Summary**: Starting budget, current equity, daily change, total profit/loss
- **Positions Table**: All trades with entry/current odds, size, unrealized PnL, and risk level
- **Activity Feed**: Recent AI decisions with human-readable explanations
- **Filters**: Filter positions by category or status

### Admin Panel
Navigate to `/admin` to configure the AI:
- **Budget & Risk**: Starting budget, max risk per trade, max concurrent positions
- **Exit Rules**: Stop-loss and take-profit thresholds
- **Trading Behavior**: How often to check markets, which categories to trade
- **Mode**: Simulated (mock data) or Live (real Polymarket integration)
- **Reset**: Clear all positions and return to starting conditions

### Demo Mode
Click **"Load Demo Data"** on the dashboard to instantly populate with sample positions and activity—perfect for demos and testing.

### AI Trading Loop
The AI runs automatically when you click **"Start Trading"**:
1. Fetches markets (live or simulated)
2. Scores them using simple rules (odds ranges, volume, contrarian plays)
3. Opens positions within risk limits
4. Updates existing positions with new odds
5. Closes positions that hit stop-loss or take-profit
6. Logs every decision in plain language

## Project Structure

```
src/
├── components/        # UI components (cards, tables, feed, etc.)
├── pages/            # Dashboard and Admin pages
├── context/          # Global state management (AIContext)
├── hooks/            # useAITrader hook for trading loop
├── types/            # TypeScript interfaces
├── utils/
│   ├── aiEngine.ts      # Core trading logic
│   ├── mockMarkets.ts   # Mock market generator
│   └── polymarket.ts    # Polymarket API integration (placeholder)
├── App.tsx           # Main app with routing
└── main.tsx          # Entry point
```

## How It Works

### State Management
Everything lives in `AIContext` (React Context):
- AI settings (budget, risk, categories, etc.)
- Positions array
- Activity log
- PnL snapshot
- Running status

Changes in Admin instantly update the Dashboard. State persists in `localStorage` so refreshing doesn't lose data.

### Trading Logic
The `useAITrader` hook runs on an interval (based on Trade Frequency setting):
1. Fetch markets from Polymarket API (or mock data if unavailable)
2. Update all open positions with current odds
3. Check exit conditions (stop-loss/take-profit)
4. Score available markets using rule-based strategies
5. Open new positions if within risk limits
6. Log everything to Activity Feed

### Rule-Based Strategies (V0)
The AI uses simple heuristics:
- Look for odds between 0.55-0.75 (moderate confidence)
- Contrarian bets on extreme odds (>0.85)
- Favor markets with high volume
- Position sizing based on confidence and max risk

Future versions will use smarter models (LLMs, ML classifiers, etc.).

## Polymarket Integration

### Current Status (V0)
- **Simulated Mode**: Uses mock markets by default—works out of the box
- **Live Mode**: Placeholder ready for Polymarket API integration

### Adding Live Trading
To connect to real Polymarket:
1. Get API access from Polymarket (if required)
2. Update `src/utils/polymarket.ts` with actual API calls
3. Add wallet connection for placing trades
4. Switch mode to "Live" in Admin panel

The architecture is ready—just plug in the API.

## Roadmap

### V1: Full Polymarket Integration
- Real market data via Polymarket API
- WebSocket for live odds updates
- Wallet integration for actual trades

### V2: Multiple AI Models
- Run multiple models in parallel (rule-based, LLM-based, ML-based)
- Side-by-side leaderboard
- Compare strategies

### V3: User Betting on Models
- Users can "bet" on which model will perform better
- Leaderboards for models and users
- Social features (comments, follows)

### V4: Supabase + Persistence
- Move from in-memory state to Supabase
- Tables: `trades`, `positions`, `snapshots`, `models`, `users`
- Historical analysis and backtesting

## Demo Script (For Videos)

### Intro (15 seconds)
1. Open dashboard
2. Point out header: "AI Polytrader - Watch an AI trade on Polymarket in real-time"
3. Note the mode indicator (Simulated/Live)

### Load Demo Data (30 seconds)
1. Click "Load Demo Data"
2. Watch positions populate
3. Point out Activity Feed showing AI decisions
4. Highlight PnL card (green = profit, red = loss)

### Explain Dashboard (45 seconds)
1. AI Status Card: model name, mode, last action, bankroll
2. PnL Card: starting budget, current equity, daily/total changes
3. Positions Table: filter by category/status, show risk badges
4. Activity Feed: human-readable explanations for each action

### Admin Panel (60 seconds)
1. Navigate to `/admin`
2. Show budget settings (starting budget, max risk per trade)
3. Show exit rules (stop-loss, take-profit)
4. Show categories (check/uncheck to control what AI trades)
5. Show trade frequency slider
6. Show Live vs Simulated toggle
7. Click "Save Settings"

### Live Trading (30 seconds)
1. Back to dashboard
2. Click "Start Trading"
3. Watch AI Status change to "Active"
4. Wait a moment for first trade (or explain it runs every X minutes)
5. Show new position appear
6. Show Activity Feed log the decision

### Reset & Close (15 seconds)
1. Go to Admin
2. Click "Reset AI State"
3. Confirm reset
4. Back to dashboard—everything cleared
5. End with tagline: "AI Polytrader—transparent, automated trading"

**Total: ~3 minutes**

## Tech Stack

- **React** + **TypeScript**: Modern, type-safe UI
- **Vite**: Fast dev server and builds
- **React Router**: Client-side routing
- **Context API**: Global state (no external libraries needed for V0)
- **CSS**: Custom styles (no UI framework—keeps it lightweight)

## Contributing

This is an MVP. Future PRs could add:
- Real Polymarket API integration
- Smarter AI strategies (LLMs, ML models)
- Better visualizations (charts, graphs)
- Supabase backend
- Multi-model support
- User accounts and betting

## License

MIT

---

Built with ❤️ for transparent, automated trading.
