# AI Polytrader - Demo Script

Use this script to film a walkthrough or give a live demo.

---

## Setup (Before Recording)

1. Open the app: `http://localhost:5173`
2. Make sure you're on the Dashboard (not Admin)
3. Clear any old data: Go to Admin → Reset AI State → Confirm
4. Return to Dashboard
5. Ready to start!

---

## Script

### 1. Introduction (15 seconds)

**Say:**
> "This is AI Polytrader—a web app that shows an AI trading on Polymarket in real-time. Anyone can watch the AI's positions, profit and loss, and see why it made each trade."

**Do:**
- Point to the header: "AI Polytrader"
- Point to the tagline: "Watch an AI trade on Polymarket in real-time"
- Point to the mode indicator (🟡 Simulated or 🔴 Live)

---

### 2. Load Demo Data (30 seconds)

**Say:**
> "Right now the AI hasn't made any trades yet. Let me load some demo data so you can see what it looks like in action."

**Do:**
- Click **"Load Demo Data"** button
- Watch the cards populate with data

**Say:**
> "There we go. Now we have some positions, PnL stats, and activity logs."

---

### 3. Dashboard Overview (60 seconds)

#### AI Status Card
**Point and say:**
> "This card shows the AI's current status. We're running a rule-based model in simulated mode. It last acted a few minutes ago, and has about $875 in bankroll left."

#### PnL Card
**Point and say:**
> "Here's the profit and loss. Started with $1,000, currently at $883. That's a small loss of about $17, or -1.7%. The daily change is green, so it's been improving."

#### Positions Table
**Scroll through table and say:**
> "This table shows every position the AI has taken. You can see the market name, which side it bet on (YES or NO), the odds it entered at, and the current odds. The unrealized PnL column shows how much each bet is up or down. Risk badges tell you if it's a low, medium, or high-risk position."

**Interact:**
- Click the category filter dropdown: "You can filter by category—Sports, Politics, Crypto, Tech."
- Click the status filter: "Or filter by open vs closed positions."

#### Activity Feed
**Scroll and say:**
> "Down here is the activity feed. Every decision the AI makes gets logged in plain language. Like this one: 'Opened YES on Bitcoin reaching $100k at 0.65 with $50.' It explains why it took the trade and what the odds were."

---

### 4. Admin Panel (90 seconds)

**Say:**
> "Let me show you how to configure the AI."

**Do:**
- Click **"Admin"** button in the header

**Say:**
> "This is the admin panel. Here you can tune how aggressive or conservative the AI is."

#### Budget & Risk
**Point and say:**
> "Starting budget is how much the AI gets when you reset it. Max risk per trade limits how much of the bankroll it can bet on one market—right now it's 5%. Max concurrent positions caps how many bets it can have open at once."

#### Exit Rules
**Point and say:**
> "Stop-loss and take-profit are your exit rules. If a position drops 15%, the AI closes it automatically. If it hits +25%, it locks in profit. Simple risk management."

#### Trading Behavior
**Point and say:**
> "Trade frequency is how often the AI checks for new opportunities. Every 5 minutes right now. You can approve which categories it trades—Sports, Politics, Crypto, Tech. Just check or uncheck them."

**Point to mode dropdown:**
> "And here's the mode. Simulated uses fake markets for testing. Live would connect to real Polymarket data—that's coming next."

#### Save & Reset
**Say:**
> "Save settings applies your changes. The big red button resets everything—clears positions, returns bankroll to starting value. Let's not click that now."

**Do:**
- Click **"Back to Dashboard"** button

---

### 5. Start Live Trading (45 seconds)

**Say:**
> "Now let's actually turn on the AI and watch it trade."

**Do:**
- Click **"Start Trading"** button

**Say:**
> "The AI is now active. It's running on an interval—every few minutes it'll fetch markets, score them, and decide whether to open or close positions."

**Watch the Activity Feed:**
- If a new log appears, point it out: "There it is—new activity. The AI just scanned markets and decided to open a position."
- If nothing happens yet: "It checks every 5 minutes, so we might need to wait. But when it does act, you'll see it log right here in real-time."

**Say:**
> "You can leave this running and it'll keep trading on its own. All decisions are logged and positions update automatically."

---

### 6. Pause & Reset (30 seconds)

**Say:**
> "If you want to pause it, just click Pause Trading. And if you want to start over..."

**Do:**
- Click **"Admin"** button
- Click **"Reset AI State"**
- Confirm the reset

**Say:**
> "Everything's cleared. Back to $1,000, zero positions, fresh start. Now you're ready to tune the settings and try a different strategy."

---

### 7. Closing (15 seconds)

**Say:**
> "That's AI Polytrader. A transparent way to watch an AI trade on prediction markets. Right now it's using simple rules and simulated data, but the plan is to add real Polymarket integration, smarter AI models, and even let users bet on which model performs best."

**Show the screen one more time:**
> "Everything's open source, no database required, works out of the box. Thanks for watching!"

---

## Tips for Recording

- **Go slow**: Pause between sections so viewers can absorb what they're seeing
- **Use your cursor**: Circle or hover over elements you're talking about
- **If the AI doesn't trade immediately**: Explain that it runs every X minutes, or just cut that part and record it again after manually triggering a trade
- **Show personality**: This is a fun project—let your enthusiasm show!

---

**Total Time: ~4 minutes**
