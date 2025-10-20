import { Market, Category } from '../types';

const marketTemplates = {
  SPORTS: [
    'Will {team1} beat {team2} in the {event}?',
    'Will {player} win the {tournament}?',
    'Over/Under: Will {team} score more than {number} points?',
    'Will {team} make the playoffs this season?',
  ],
  POLITICS: [
    'Will {candidate} win the {election}?',
    'Will {policy} pass before {date}?',
    'Will {politician} be re-elected?',
    'Will {country} reach a trade deal with {country2}?',
  ],
  CRYPTO: [
    'Will Bitcoin reach ${price} by year end?',
    'Will {token} hit ${price} this quarter?',
    'Will Ethereum surpass {milestone}?',
    'Will {exchange} launch before {date}?',
  ],
  TECH: [
    'Will {company} announce {product} this year?',
    'Will {tech} be adopted by {number}M users?',
    'Will {startup} reach unicorn status?',
    'Will {platform} integrate {feature}?',
  ],
};

const placeholders: Record<string, string[]> = {
  team1: ['Lakers', 'Warriors', 'Celtics', 'Heat', 'Nets'],
  team2: ['Bulls', 'Mavs', 'Suns', 'Clippers', 'Bucks'],
  team: ['Patriots', 'Chiefs', '49ers', 'Cowboys', 'Packers'],
  player: ['LeBron James', 'Steph Curry', 'Giannis', 'Luka Doncic'],
  event: ['Finals', 'Conference Finals', 'Semifinals'],
  tournament: ['Masters', 'US Open', 'Championship'],
  number: ['100', '50', '75', '25', '200'],
  candidate: ['Smith', 'Johnson', 'Williams'],
  election: ['2024 Presidential Race', 'Senate Race', 'Governor Election'],
  policy: ['Healthcare Reform', 'Climate Bill', 'Tax Reform'],
  politician: ['Senator Davis', 'Mayor Thompson', 'Governor Martinez'],
  country: ['USA', 'China', 'EU', 'India'],
  country2: ['Japan', 'Canada', 'Mexico', 'UK'],
  date: ['Q4 2024', 'year end', 'March 2025', 'next quarter'],
  price: ['100k', '50k', '75k', '200k', '5k'],
  token: ['ETH', 'SOL', 'AVAX', 'MATIC'],
  milestone: ['$5k', '10M transactions', '1M validators'],
  exchange: ['Coinbase', 'Kraken', 'Gemini'],
  company: ['Apple', 'Google', 'Meta', 'Tesla', 'Amazon'],
  product: ['VR headset', 'AI chip', 'new phone', 'EV model'],
  tech: ['AI tool', 'VR platform', 'crypto wallet'],
  startup: ['TechCo', 'InnovateAI', 'NextGen Labs'],
  platform: ['Twitter', 'Instagram', 'LinkedIn'],
  feature: ['AI chatbot', 'video calls', 'subscriptions'],
};

function fillTemplate(template: string): string {
  let result = template;
  const matches = template.match(/\{(\w+)\}/g);
  if (matches) {
    matches.forEach(match => {
      const key = match.slice(1, -1);
      const options = placeholders[key];
      if (options) {
        const value = options[Math.floor(Math.random() * options.length)];
        result = result.replace(match, value);
      }
    });
  }
  return result;
}

export function generateMockMarkets(count: number, categories: Category[]): Market[] {
  const markets: Market[] = [];

  for (let i = 0; i < count; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const templates = marketTemplates[category];
    const template = templates[Math.floor(Math.random() * templates.length)];
    const name = fillTemplate(template);

    // Generate realistic odds (between 0.1 and 0.9)
    const yesOdds = 0.1 + Math.random() * 0.8;
    const noOdds = 1 - yesOdds;

    // Generate volume (between $1k and $500k)
    const volume = 1000 + Math.random() * 499000;

    markets.push({
      id: `market_${Date.now()}_${i}`,
      name,
      category,
      yesOdds: Number(yesOdds.toFixed(2)),
      noOdds: Number(noOdds.toFixed(2)),
      volume: Math.round(volume),
    });
  }

  return markets;
}

export function generateDemoPositions() {
  // This will be used for quick demo mode
  const demoMarkets = [
    {
      name: 'Will Bitcoin reach $100k by year end?',
      category: 'CRYPTO' as Category,
      side: 'YES' as const,
      entryOdds: 0.65,
      currentOdds: 0.72,
      size: 50,
    },
    {
      name: 'Will Lakers make the playoffs?',
      category: 'SPORTS' as Category,
      side: 'YES' as const,
      entryOdds: 0.58,
      currentOdds: 0.54,
      size: 35,
    },
    {
      name: 'Will Apple announce VR headset this year?',
      category: 'TECH' as Category,
      side: 'NO' as const,
      entryOdds: 0.42,
      currentOdds: 0.38,
      size: 40,
    },
  ];

  return demoMarkets.map((market, i) => {
    const pnl = (market.currentOdds - market.entryOdds) * market.size;
    const riskPercent = (market.size / 1000) * 100;

    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    if (riskPercent < 3) riskLevel = 'LOW';
    else if (riskPercent < 6) riskLevel = 'MEDIUM';
    else riskLevel = 'HIGH';

    return {
      id: `demo_${i}`,
      marketName: market.name,
      side: market.side,
      entryOdds: market.entryOdds,
      size: market.size,
      currentOdds: market.currentOdds,
      unrealizedPnL: Number(pnl.toFixed(2)),
      status: 'OPEN' as const,
      riskLevel,
      category: market.category,
      entryTime: new Date(Date.now() - Math.random() * 3600000 * 24).toISOString(),
    };
  });
}
