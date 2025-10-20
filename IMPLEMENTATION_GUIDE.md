# Implementation Guide: Demo → Real Polymarket Trading

This guide takes you from the current simulated MVP to live Polymarket integration.

---

## Overview

**Current State (V0):**
- Simulated mode with mock markets
- Rule-based AI decisions
- No external API calls
- In-memory state

**Target State (V1):**
- Live Polymarket market data
- Real trade execution
- Wallet integration
- Position tracking on-chain

---

## Understanding Polymarket

### What is Polymarket?
Polymarket is a decentralized prediction market built on Polygon. Users bet on real-world events using USDC.

### Key Concepts:
- **Market**: A question with YES/NO outcomes (e.g., "Will Bitcoin hit $100k by year end?")
- **Shares**: You buy YES or NO shares at a price (odds)
- **Resolution**: Markets resolve when the event happens (or deadline passes)
- **Payout**: If you're right, each share pays $1. If wrong, $0.

### Technical Stack:
- **Blockchain**: Polygon (formerly Matic)
- **Currency**: USDC
- **Smart Contracts**: CTF (Conditional Token Framework)
- **API**: Polymarket's CLOB (Central Limit Order Book) API

---

## Phase 1: Research & Setup

### 1.1 Understand Polymarket's Architecture

**Read the docs:**
- [Polymarket Docs](https://docs.polymarket.com/)
- [CLOB API](https://docs.polymarket.com/#clob-api)
- [Trading Guide](https://docs.polymarket.com/#trading)

**Key endpoints we need:**
- `GET /markets` - List available markets
- `GET /markets/:id` - Get market details
- `GET /prices/:market_id` - Get current odds
- `POST /orders` - Place a trade

### 1.2 Get API Access

**Option A: Public API (Read-Only)**
- No auth needed for fetching markets and prices
- Perfect for displaying data
- Can't place trades

**Option B: Authenticated API (Trading)**
- Requires API key (if available)
- Can place orders
- Check Polymarket's current API status (they've had changes)

**Option C: On-Chain Direct**
- Interact with smart contracts directly
- No API key needed
- More complex but fully decentralized

**Recommended for V1:** Start with public API for data, add trading later.

### 1.3 Set Up Development Environment

```bash
# Install web3 libraries
npm install ethers viem wagmi @web3modal/ethereum

# Install Polymarket SDK (if available)
npm install @polymarket/sdk

# Install environment variables management
npm install dotenv
```

Create `.env` file:
```env
VITE_POLYGON_RPC_URL=https://polygon-rpc.com
VITE_POLYMARKET_API_URL=https://api.polymarket.com
VITE_POLYMARKET_API_KEY=your_key_here (if needed)
```

---

## Phase 2: Fetch Real Market Data

### 2.1 Create Polymarket API Client

Update `src/utils/polymarket.ts`:

```typescript
import { Market, Category } from '../types';

const POLYMARKET_API = import.meta.env.VITE_POLYMARKET_API_URL || 'https://gamma-api.polymarket.com';

interface PolymarketMarket {
  condition_id: string;
  question: string;
  description: string;
  outcomes: string[];
  outcomePrices: string[];
  volume: string;
  category?: string;
  active: boolean;
}

// Map Polymarket categories to our categories
function mapCategory(polyCategory?: string): Category {
  if (!polyCategory) return 'CRYPTO';

  const lower = polyCategory.toLowerCase();
  if (lower.includes('sport') || lower.includes('nfl') || lower.includes('nba')) return 'SPORTS';
  if (lower.includes('politic') || lower.includes('election')) return 'POLITICS';
  if (lower.includes('crypto') || lower.includes('bitcoin') || lower.includes('ethereum')) return 'CRYPTO';
  if (lower.includes('tech') || lower.includes('ai') || lower.includes('science')) return 'TECH';

  return 'CRYPTO'; // Default
}

export async function fetchPolymarketMarkets(categories: Category[]): Promise<Market[]> {
  try {
    // Fetch active markets from Polymarket
    const response = await fetch(`${POLYMARKET_API}/markets?active=true&limit=100`);

    if (!response.ok) {
      throw new Error(`Polymarket API error: ${response.status}`);
    }

    const data: PolymarketMarket[] = await response.json();

    // Transform to our Market type
    const markets: Market[] = data
      .filter(m => m.outcomes.length === 2) // Only binary markets
      .map(m => {
        const category = mapCategory(m.category);

        // Parse prices (they come as strings like "0.65")
        const yesOdds = parseFloat(m.outcomePrices[0]) || 0.5;
        const noOdds = parseFloat(m.outcomePrices[1]) || 0.5;

        return {
          id: m.condition_id,
          name: m.question,
          category,
          yesOdds: Number(yesOdds.toFixed(2)),
          noOdds: Number(noOdds.toFixed(2)),
          volume: parseFloat(m.volume) || 0,
        };
      })
      .filter(m => categories.includes(m.category)); // Filter by approved categories

    return markets;
  } catch (error) {
    console.error('Failed to fetch Polymarket markets:', error);
    throw error;
  }
}

// Fetch single market for position updates
export async function fetchMarketById(marketId: string): Promise<Market | null> {
  try {
    const response = await fetch(`${POLYMARKET_API}/markets/${marketId}`);

    if (!response.ok) return null;

    const m: PolymarketMarket = await response.json();

    return {
      id: m.condition_id,
      name: m.question,
      category: mapCategory(m.category),
      yesOdds: parseFloat(m.outcomePrices[0]) || 0.5,
      noOdds: parseFloat(m.outcomePrices[1]) || 0.5,
      volume: parseFloat(m.volume) || 0,
    };
  } catch (error) {
    console.error('Failed to fetch market:', error);
    return null;
  }
}
```

### 2.2 Update AI Engine to Handle Real Data

Modify `src/utils/aiEngine.ts`:

```typescript
export async function fetchMarkets(
  mode: 'LIVE' | 'SIMULATED',
  categories: Category[]
): Promise<Market[]> {
  if (mode === 'SIMULATED') {
    return generateMockMarkets(20, categories);
  }

  try {
    // Try to fetch live markets
    const liveMarkets = await fetchPolymarketMarkets(categories);

    if (liveMarkets.length === 0) {
      console.warn('No live markets found, falling back to mock');
      return generateMockMarkets(20, categories);
    }

    return liveMarkets;
  } catch (error) {
    console.error('Failed to fetch live markets, using mock data:', error);
    return generateMockMarkets(20, categories);
  }
}
```

### 2.3 Test Live Data Fetching

1. Go to Admin panel
2. Switch mode to "Live"
3. Save settings
4. Back to Dashboard
5. Click "Start Trading"
6. Check Activity Feed for logs
7. If successful, you'll see real Polymarket markets!

**Expected behavior:**
- AI fetches real markets from Polymarket
- Positions show actual market names and odds
- If API fails, gracefully falls back to simulated mode

---

## Phase 3: Add Wallet Connection (Read-Only First)

### 3.1 Install Wallet Libraries

```bash
npm install @rainbow-me/rainbowkit wagmi viem@2.x
```

### 3.2 Set Up Wallet Provider

Create `src/providers/WalletProvider.tsx`:

```typescript
import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { polygon } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { ReactNode } from 'react';

const config = getDefaultConfig({
  appName: 'AI Polytrader',
  projectId: 'YOUR_WALLETCONNECT_PROJECT_ID', // Get from WalletConnect Cloud
  chains: [polygon],
  ssr: false,
});

const queryClient = new QueryClient();

export function WalletProvider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

### 3.3 Add Wallet Button to Header

Update `src/components/Header.tsx`:

```typescript
import { ConnectButton } from '@rainbow-me/rainbowkit';

// Add to header-nav:
<ConnectButton />
```

### 3.4 Wrap App with Wallet Provider

Update `src/main.tsx`:

```typescript
import { WalletProvider } from './providers/WalletProvider';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <WalletProvider>
      <AIProvider>
        <App />
      </AIProvider>
    </WalletProvider>
  </React.StrictMode>,
)
```

**Test:**
- Refresh app
- See "Connect Wallet" button in header
- Click and connect MetaMask
- Check that connection persists

---

## Phase 4: Execute Real Trades (CAREFUL!)

### 4.1 Understand Polymarket Trading

**Two approaches:**

**A. Using Polymarket's CLOB API (Easier)**
- Submit order to Polymarket's order book
- They match and execute
- Requires API authentication

**B. Direct smart contract interaction (Harder but decentralized)**
- Approve USDC
- Call CTF contract to buy shares
- Handle gas, slippage, etc.

**Recommended:** Start with CLOB API if available, or wait for Polymarket SDK.

### 4.2 Add Trade Execution Function

Add to `src/utils/polymarket.ts`:

```typescript
import { parseUnits } from 'viem';

export async function placePolymarketTrade(
  marketId: string,
  side: 'YES' | 'NO',
  amount: number,
  walletAddress: string
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  try {
    // This is a placeholder - actual implementation depends on Polymarket's API

    // Step 1: Check user has enough USDC
    // Step 2: Build the order
    const order = {
      market: marketId,
      side: side === 'YES' ? 'BUY_YES' : 'BUY_NO',
      size: amount,
      price: 0.5, // Would fetch current price
    };

    // Step 3: Sign the order with wallet
    // Step 4: Submit to Polymarket API
    const response = await fetch(`${POLYMARKET_API}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${walletAddress}`, // Simplified - real auth is more complex
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      throw new Error(`Trade failed: ${response.statusText}`);
    }

    const result = await response.json();

    return {
      success: true,
      transactionId: result.orderId,
    };
  } catch (error) {
    console.error('Trade execution error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
```

### 4.3 Update AI Engine to Execute Trades

Modify `src/hooks/useAITrader.ts`:

Add a setting for "Paper Trading" vs "Real Trading":

```typescript
// In Admin settings, add:
tradingMode: 'PAPER' | 'REAL'

// In trading loop:
if (settings.tradingMode === 'REAL' && walletAddress) {
  // Execute real trade
  const result = await placePolymarketTrade(
    bestOpportunity.market.id,
    bestOpportunity.side,
    finalSize,
    walletAddress
  );

  if (!result.success) {
    addLog({
      action: 'Trade Failed',
      message: `Failed to execute trade: ${result.error}`,
    });
    return;
  }

  // Log successful trade
  addLog({
    action: 'Trade Executed',
    message: `Successfully placed $${finalSize} on ${bestOpportunity.market.name}. Tx: ${result.transactionId}`,
  });
}
```

---

## Phase 5: Safety & Testing

### 5.1 Add Safety Checks

Create `src/utils/safetyChecks.ts`:

```typescript
export function validateTrade(
  amount: number,
  bankroll: number,
  maxRiskPercent: number
): { valid: boolean; error?: string } {
  // Check 1: Amount is positive
  if (amount <= 0) {
    return { valid: false, error: 'Amount must be positive' };
  }

  // Check 2: Within risk limits
  const riskPercent = (amount / bankroll) * 100;
  if (riskPercent > maxRiskPercent) {
    return { valid: false, error: `Exceeds max risk (${maxRiskPercent}%)` };
  }

  // Check 3: Minimum trade size (e.g., $10)
  if (amount < 10) {
    return { valid: false, error: 'Below minimum trade size ($10)' };
  }

  // Check 4: Maximum trade size (e.g., $500 per trade)
  if (amount > 500) {
    return { valid: false, error: 'Exceeds maximum trade size ($500)' };
  }

  return { valid: true };
}

export function checkCircuitBreaker(
  totalLoss: number,
  startingBudget: number,
  dailyLossLimit: number = 20 // percent
): boolean {
  const lossPercent = Math.abs(totalLoss / startingBudget) * 100;
  return lossPercent >= dailyLossLimit;
}
```

### 5.2 Add Circuit Breaker

In `src/hooks/useAITrader.ts`:

```typescript
// Before opening new positions:
if (checkCircuitBreaker(pnlCalc.totalPnL, settings.startingBudget, 20)) {
  setIsRunning(false);
  addLog({
    action: 'CIRCUIT BREAKER TRIGGERED',
    message: 'Trading stopped: Daily loss limit reached (20%). Manual review required.',
  });
  return;
}
```

### 5.3 Testing Strategy

**Week 1: Data Only**
- Mode: Live
- Trading Mode: Paper
- Fetch real markets, score them, log decisions
- No actual trades
- Verify data accuracy

**Week 2: Small Paper Trades**
- Continue paper trading
- Run for 7 days
- Track if hypothetical trades would profit
- Tune strategies

**Week 3: Tiny Real Trades**
- Switch to Real trading mode
- Set starting budget to $50
- Max risk per trade: 2% ($1 per trade)
- Run for 3-5 days
- Monitor closely

**Week 4: Scale Up Gradually**
- If profitable: increase to $100, then $200, then $500
- If losing: pause, review strategy, go back to paper
- Never risk more than you can afford to lose

---

## Phase 6: Advanced Features

### 6.1 WebSocket for Live Odds

Markets change fast. Use WebSockets for real-time updates:

```typescript
// src/utils/polymarketWebSocket.ts
export function subscribeToMarketUpdates(
  marketIds: string[],
  onUpdate: (marketId: string, newOdds: { yes: number; no: number }) => void
) {
  const ws = new WebSocket('wss://ws.polymarket.com/markets');

  ws.onopen = () => {
    ws.send(JSON.stringify({
      type: 'subscribe',
      markets: marketIds,
    }));
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    onUpdate(data.marketId, { yes: data.yesOdds, no: data.noOdds });
  };

  return () => ws.close();
}
```

### 6.2 Position Tracking On-Chain

Query the blockchain to verify positions:

```typescript
import { createPublicClient, http } from 'viem';
import { polygon } from 'viem/chains';

const client = createPublicClient({
  chain: polygon,
  transport: http(),
});

export async function getOnChainPositions(walletAddress: string) {
  // Query CTF contract for user's shares
  // Match with our internal positions
  // Reconcile any discrepancies
}
```

### 6.3 Transaction History

```typescript
export async function fetchUserTrades(walletAddress: string) {
  const response = await fetch(
    `${POLYMARKET_API}/trades?maker=${walletAddress}`
  );
  const trades = await response.json();
  return trades;
}
```

---

## Phase 7: Production Checklist

Before going live with real money:

### Code & Testing
- [ ] All API calls have error handling
- [ ] Fallback to simulated mode works
- [ ] Circuit breaker tested
- [ ] Safety checks prevent over-risking
- [ ] Wallet connection is secure (no private keys in code)
- [ ] Environment variables for sensitive data

### Security
- [ ] No API keys committed to GitHub
- [ ] Rate limiting for API calls
- [ ] Input validation on all trades
- [ ] Audit logs for all actions
- [ ] Emergency stop button in Admin

### User Experience
- [ ] Clear indicators: Live vs Simulated vs Paper
- [ ] Warnings before enabling real trading
- [ ] Confirmation dialogs for risky actions
- [ ] Error messages are helpful
- [ ] Loading states everywhere

### Monitoring
- [ ] Log all trades to a file
- [ ] Daily PnL alerts
- [ ] Circuit breaker notifications
- [ ] API error tracking
- [ ] Wallet balance monitoring

### Legal & Compliance
- [ ] Disclaimer: "This is experimental software"
- [ ] Terms of service
- [ ] Privacy policy (if collecting data)
- [ ] Check local regulations on automated trading

---

## Deployment

### Environment Variables

```env
# Production .env
VITE_POLYGON_RPC_URL=https://polygon-mainnet.infura.io/v3/YOUR_KEY
VITE_POLYMARKET_API_URL=https://api.polymarket.com
VITE_POLYMARKET_API_KEY=your_production_key
VITE_WALLETCONNECT_PROJECT_ID=your_walletconnect_id
VITE_ENABLE_REAL_TRADING=false  # Kill switch
```

### Build & Deploy

```bash
# Build for production
npm run build

# Test the build locally
npm run preview

# Deploy to Vercel
vercel --prod

# Or Netlify
netlify deploy --prod --dir=dist
```

### Post-Deployment

1. Test with wallet on testnet first
2. Verify all features work
3. Start with paper trading
4. Monitor for 24 hours
5. Enable real trading with small amounts
6. Scale gradually

---

## Common Pitfalls

### 1. API Rate Limits
**Problem:** Polymarket API throttles you
**Solution:** Cache market data, add delays between requests

### 2. Stale Odds
**Problem:** Odds change between fetch and trade
**Solution:** Use limit orders, set acceptable slippage

### 3. Gas Fees
**Problem:** High gas costs eat profits
**Solution:** Batch trades, wait for low gas periods

### 4. Impermanent Market Changes
**Problem:** Market resolves while you're trading
**Solution:** Check market status before each trade

### 5. Over-Trading
**Problem:** Too many small trades, fees add up
**Solution:** Increase minimum trade size, reduce frequency

---

## Resources

### Polymarket
- [Docs](https://docs.polymarket.com/)
- [API Reference](https://docs.polymarket.com/#api)
- [Discord](https://discord.gg/polymarket)
- [GitHub](https://github.com/Polymarket)

### Web3 Tools
- [RainbowKit](https://www.rainbowkit.com/)
- [Wagmi](https://wagmi.sh/)
- [Viem](https://viem.sh/)

### Trading Strategy
- [Kelly Criterion](https://en.wikipedia.org/wiki/Kelly_criterion)
- [Prediction Market Strategies](https://www.lesswrong.com/posts/Tbd4ZiMjygJKM6Jor/prediction-market-strategies)

---

## Next Steps

1. **Read Polymarket docs** thoroughly
2. **Test with mock data** for a week
3. **Implement API client** (Phase 2)
4. **Add wallet connection** (Phase 3)
5. **Paper trade** for a month
6. **Start tiny real trades** ($1-5)
7. **Scale gradually** only if profitable

**Remember:** This is experimental. Start small, move slow, and never risk more than you can afford to lose.

---

Good luck! 🚀
