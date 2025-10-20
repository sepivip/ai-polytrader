# Quick Start Guide

Get AI Polytrader running in 30 seconds.

---

## Step 1: Install & Run

```bash
npm install
npm run dev
```

Open **http://localhost:5173** (or the port shown in your terminal)

---

## Step 2: Load Demo Data

1. Click **"Load Demo Data"** button at the top of the dashboard
2. Watch the positions, PnL, and activity logs populate
3. Explore the cards:
   - **AI Status**: Model info and current bankroll
   - **PnL**: Profit/loss summary
   - **Positions Table**: All trades (filter by category or status)
   - **Activity Feed**: AI decisions explained

---

## Step 3: Start Live Trading (Simulated)

1. Click **"Start Trading"** button
2. The AI will now check for opportunities every 5 minutes
3. Watch the Activity Feed for new decisions
4. Positions will update automatically

---

## Step 4: Tune the Settings

1. Click **"Admin"** in the header
2. Adjust:
   - Starting Budget
   - Max Risk Per Trade
   - Stop-Loss & Take-Profit percentages
   - Trade Frequency
   - Approved Categories
3. Click **"Save Settings"**
4. Go back to Dashboard

---

## Step 5: Reset & Try Again

1. In Admin, click **"Reset AI State"**
2. Confirm the reset
3. Back to Dashboard—everything's cleared
4. Change settings and start a fresh run

---

## What's Next?

- **Film a demo**: Use [DEMO_SCRIPT.md](DEMO_SCRIPT.md) as a guide
- **Add Polymarket integration**: See [FUTURE_PLANS.md](FUTURE_PLANS.md) Phase 1
- **Add more AI models**: See [FUTURE_PLANS.md](FUTURE_PLANS.md) Phase 2
- **Deploy**: `npm run build` then host on Vercel/Netlify

---

## Tips

- **Demo Mode**: Great for testing and showing stakeholders
- **Simulated Mode**: Uses mock markets—no API needed
- **Live Mode**: Ready for Polymarket API (not yet implemented)
- **State Persists**: Saved in localStorage—survives page refresh
- **Mobile Friendly**: Works on phones and tablets

---

Enjoy! 🚀
