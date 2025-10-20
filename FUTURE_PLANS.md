# Future Plans

This document outlines how we'll scale AI Polytrader beyond the MVP.

---

## Phase 1: Full Polymarket Integration (V1)

**Goal:** Connect to real Polymarket markets and enable live trading.

### What We'll Add:
1. **Polymarket API Client**
   - Fetch real markets with current odds
   - WebSocket connection for live odds updates
   - Filter by categories, volume, trending status

2. **Wallet Integration**
   - Connect user's wallet (MetaMask, WalletConnect)
   - Approve the AI to trade on their behalf
   - Display transaction history

3. **Real Trade Execution**
   - Place buy/sell orders via Polymarket's contracts
   - Handle gas fees and slippage
   - Confirm transactions on-chain

4. **Error Handling**
   - Graceful fallback to simulated mode if API fails
   - Retry logic for failed transactions
   - User notifications for trade confirmations

### Implementation Notes:
- Update `src/utils/polymarket.ts` with real API calls
- Add environment variables for API keys
- Test with small amounts first
- Keep simulated mode as default until thoroughly tested

---

## Phase 2: Multiple AI Models (V2)

**Goal:** Run multiple AI models in parallel and compare their performance.

### What We'll Add:
1. **Model System**
   - Support multiple models trading simultaneously
   - Each model has its own bankroll and settings
   - Models can use different strategies:
     - **Rule-Based**: Current simple heuristics
     - **LLM-Based**: Use Claude/GPT to analyze markets and make decisions
     - **ML-Based**: Train a classifier on historical Polymarket data
     - **Sentiment-Based**: Scrape Twitter/Reddit sentiment and bet accordingly

2. **Leaderboard**
   - Rank models by PnL, win rate, Sharpe ratio
   - Show side-by-side comparison cards
   - Filter by time period (daily, weekly, all-time)

3. **Model Cards**
   - Each model gets its own dashboard card
   - Shows strategy type, current PnL, active positions
   - Click to drill down into model-specific activity

4. **Admin Panel Updates**
   - Add/remove models
   - Configure per-model settings
   - Pause/start individual models

### Data Model Changes:
```typescript
interface AIModel {
  id: string;
  name: string;
  type: 'RULE_BASED' | 'LLM_BASED' | 'ML_BASED' | 'SENTIMENT_BASED';
  settings: AISettings;
  positions: Position[];
  activityLog: ActivityLogEntry[];
  pnl: PnLSnapshot;
  isRunning: boolean;
}

// Global state becomes:
interface AppState {
  models: AIModel[];
  selectedModelId: string | null;
}
```

### UI Updates:
- Dashboard shows all models in a grid
- Click a model to see its positions/activity
- Leaderboard component at the top

---

## Phase 3: User Betting on Models (V3)

**Goal:** Let users bet on which AI model will perform better.

### What We'll Add:
1. **User Accounts**
   - Sign in with wallet or email
   - Track user's bets and balances
   - User profile page

2. **Model Betting Markets**
   - Create prediction markets: "Will Model A outperform Model B this week?"
   - Users can bet YES or NO
   - Resolve markets automatically based on actual PnL

3. **Social Features**
   - Comment on model performance
   - Follow favorite models
   - Share positions on Twitter

4. **Rewards & Incentives**
   - Leaderboard for top bettors
   - Rewards for correctly predicting model winners
   - Referral bonuses

### New Pages:
- `/models` - Browse all models and their stats
- `/models/:id` - Deep dive into a single model
- `/bets` - User's active bets
- `/profile` - User profile and history

---

## Phase 4: Supabase + Persistence (V4)

**Goal:** Move from in-memory state to a real database for persistence, history, and scale.

### Why Supabase?
- Easy setup (no backend code needed)
- Real-time subscriptions (live updates)
- Auth built-in
- PostgreSQL (powerful queries)
- Free tier is generous

### Database Schema:

#### `models` Table
```sql
CREATE TABLE models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  settings JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  is_running BOOLEAN DEFAULT false
);
```

#### `positions` Table
```sql
CREATE TABLE positions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID REFERENCES models(id),
  market_name TEXT NOT NULL,
  side TEXT NOT NULL,
  entry_odds NUMERIC NOT NULL,
  size NUMERIC NOT NULL,
  current_odds NUMERIC NOT NULL,
  unrealized_pnl NUMERIC DEFAULT 0,
  status TEXT NOT NULL,
  risk_level TEXT NOT NULL,
  category TEXT NOT NULL,
  entry_time TIMESTAMP DEFAULT NOW(),
  exit_time TIMESTAMP,
  exit_odds NUMERIC,
  realized_pnl NUMERIC
);
```

#### `activity_logs` Table
```sql
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID REFERENCES models(id),
  action TEXT NOT NULL,
  message TEXT NOT NULL,
  market_name TEXT,
  category TEXT,
  timestamp TIMESTAMP DEFAULT NOW()
);
```

#### `daily_snapshots` Table
```sql
CREATE TABLE daily_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID REFERENCES models(id),
  date DATE NOT NULL,
  starting_equity NUMERIC NOT NULL,
  ending_equity NUMERIC NOT NULL,
  pnl NUMERIC NOT NULL,
  pnl_percent NUMERIC NOT NULL,
  num_trades INTEGER DEFAULT 0,
  win_rate NUMERIC DEFAULT 0
);
```

#### `users` Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wallet_address TEXT UNIQUE,
  email TEXT UNIQUE,
  username TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### `model_bets` Table
```sql
CREATE TABLE model_bets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  market_name TEXT NOT NULL,
  side TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  odds NUMERIC NOT NULL,
  status TEXT DEFAULT 'OPEN',
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);
```

### Implementation Steps:
1. **Set up Supabase project**
   - Create account, new project
   - Run schema migrations
   - Get API keys

2. **Update Context to use Supabase**
   - Replace `useState` with Supabase queries
   - Use Supabase real-time subscriptions for live updates
   - Keep localStorage as fallback for offline

3. **Add Auth**
   - Supabase Auth for user login
   - Protect Admin routes
   - User-specific settings

4. **Migrate Data**
   - `addPosition` → `supabase.from('positions').insert()`
   - `updatePosition` → `supabase.from('positions').update()`
   - Subscribe to changes: `supabase.from('positions').on('*', callback)`

5. **Historical Analysis**
   - Query old positions and snapshots
   - Build charts (daily PnL, win rate over time)
   - Backtest strategies

### Benefits:
- State persists across sessions and devices
- Multiple users can view the same models
- Historical data for analysis
- Scale to many models without memory issues
- Real-time updates across all connected clients

---

## Phase 5: Advanced Features (Future)

### 1. Backtesting
- Upload historical Polymarket data
- Run models against past markets
- Compare strategies without risking real money

### 2. Strategy Marketplace
- Users can create and share their own strategies
- Others can subscribe to strategies
- Revenue sharing for top strategy creators

### 3. Mobile App
- React Native or PWA
- Push notifications for trades
- Mobile-friendly charts

### 4. API for Developers
- Public API to fetch model performance
- Webhooks for trade events
- Embed widgets on other sites

### 5. Partnerships
- Integrate with other prediction markets (Manifold, Metaculus)
- Cross-platform leaderboards
- Aggregated liquidity

---

## Timeline (Rough Estimate)

| Phase | Scope | Estimated Time |
|-------|-------|----------------|
| V0 (MVP) | Current state - simulated, no DB | ✅ Complete |
| V1 | Polymarket integration | 1-2 weeks |
| V2 | Multiple models | 2-3 weeks |
| V3 | User betting | 3-4 weeks |
| V4 | Supabase + persistence | 1-2 weeks |
| V5 | Advanced features | Ongoing |

---

## Key Principles

1. **Ship fast, iterate**: MVP first, perfect later
2. **Transparency**: Always show what the AI is thinking
3. **User-friendly**: No jargon, plain language, clean UI
4. **Extensible**: Make it easy to add new models and strategies
5. **Fun**: This should be engaging and entertaining

---

Let's build the future of transparent AI trading! 🚀
