export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: {
    name: string;
    role: string;
    image: string;
  };
  image: string;
  tags: string[];
  body: string[];
}

function toSvgDataUri(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'why-most-traders-fail',
    title: 'Why Most Traders Fail (And How Research Logs Fix It)',
    excerpt: 'The psychological gap between guessing and knowing is bridged by documentation. Learn how structured logging transforms impulsive gambling into a repeatable business process.',
    date: '2025-02-15',
    readTime: '5 min read',
    author: {
      name: 'Dr. Sarah Chen',
      role: 'Chief Research Officer',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    },
    image: toSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#131722"/>
            <stop offset="100%" stop-color="#0f1220"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="675" fill="url(#g1)"/>
        <polyline points="70,520 210,450 350,480 500,360 650,390 810,250 980,280 1130,180" fill="none" stroke="#ff2e2e" stroke-width="10"/>
        <polyline points="70,560 210,540 350,530 500,500 650,470 810,420 980,360 1130,320" fill="none" stroke="#d1d5db" stroke-width="4" opacity="0.8"/>
        <rect x="0" y="560" width="1200" height="115" fill="#ff2e2e"/>
        <text x="600" y="630" text-anchor="middle" fill="white" font-size="56" font-family="Arial, sans-serif" font-weight="700">Learning from Losses</text>
      </svg>`
    ),
    tags: ['Psychology', 'Risk Management', 'Methodology'],
    body: [
      'The vast majority of retail traders fail not because they lack technical knowledge, but because they lack a systematic process for improvement. The market is a feedback loop, but without documentation, that feedback is lost in the noise of emotion.',
      'Most losing streaks are not random. They are repeated process errors. A trader might revenge trade after a stop-out, or size up too aggressively after a win. These are behavioral patterns that remain invisible until they are written down.',
      'When entries, invalidation points, and post-trade lessons are documented, emotional decisions become visible and measurable. You can no longer hide from your own data. "I felt like it would go up" is replaced by "The setup met 3 out of 5 criteria."',
      'LabLoss focuses on evidence-first logging so traders can improve by process, not by hype. By forcing you to articulate your thesis before the trade, we introduce a "cooling off" period for impulse. By forcing a post-mortem, we ensure the tuition paid to the market actually buys a lesson.',
      'Transitioning from a gambler to a researcher means shifting your focus from the PnL of the current trade to the expectancy of your strategy over the next 100 trades. The log is your laboratory notebook.',
    ],
  },
  {
    slug: 'evidence-over-signals',
    title: 'Evidence Over Signals: The LabLoss Philosophy',
    excerpt: 'Signals are fleeting. Process is permanent. Learn why we banned signal calling and built a platform dedicated entirely to evidence-based research and peer review.',
    date: '2025-02-18',
    readTime: '4 min read',
    author: {
      name: 'Mark Volkov',
      role: 'Head of Strategy',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mark',
    },
    image: toSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
        <defs>
          <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#10141f"/>
            <stop offset="100%" stop-color="#1b1320"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="675" fill="url(#g2)"/>
        <rect x="190" y="140" width="820" height="370" rx="18" fill="#0b0f19" stroke="#4b5563" stroke-width="3"/>
        <circle cx="385" cy="315" r="95" fill="none" stroke="#f3f4f6" stroke-width="14"/>
        <line x1="448" y1="382" x2="540" y2="468" stroke="#f3f4f6" stroke-width="16" stroke-linecap="round"/>
        <path d="M560,265 L660,300 L760,230 L860,280" stroke="#ff2e2e" stroke-width="8" fill="none"/>
        <rect x="0" y="560" width="1200" height="115" fill="#ff2e2e"/>
        <text x="600" y="630" text-anchor="middle" fill="white" font-size="54" font-family="Arial, sans-serif" font-weight="700">Evidence Over Signals</text>
      </svg>`
    ),
    tags: ['Philosophy', 'Community', 'Alpha'],
    body: [
      'The internet is flooded with "signals groups" promising 1000% APY. They sell fish, often rotten, instead of teaching you how to fish. At LabLoss, we took a radical stance: No signals. Only evidence.',
      'Signals promise certainty in uncertain markets and often amplify impulsive behavior. "Buy now!" triggers FOMO. "Sell now!" triggers panic. This dependency atrophy\'s a trader\'s own decision-making muscle.',
      'Evidence-based logs encourage deliberate review: what happened, why it happened, and what to change. When you share a log on LabLoss, you aren\'t saying "Follow me." You are saying "Here is my hypothesis, here is my data, challenge me."',
      'This peer-review model creates a different kind of community. One focused on finding truth rather than finding a guru. It filters out the noise and attracts serious practitioners who treat trading as a profession.',
      'Over time, this builds a durable research habit. You stop looking for the next hot tip and start looking for the next repeatable edge. That is the only way to survive long-term.',
    ],
  },
  {
    slug: 'building-your-trading-desk',
    title: 'Designing the Perfect Trading Environment',
    excerpt: 'Your environment dictates your discipline. From monitor setups to mental state, we explore how professional traders optimize their physical and digital workspace for peak performance.',
    date: '2025-02-20',
    readTime: '6 min read',
    author: {
      name: 'Alex Rivera',
      role: 'Senior Analyst',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    },
    image: toSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
        <defs>
          <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f1420"/>
            <stop offset="100%" stop-color="#111827"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="675" fill="url(#g3)"/>
        <rect x="130" y="120" width="290" height="250" rx="14" fill="#1f2937" stroke="#374151"/>
        <rect x="455" y="105" width="290" height="270" rx="14" fill="#1f2937" stroke="#374151"/>
        <rect x="780" y="130" width="290" height="245" rx="14" fill="#1f2937" stroke="#374151"/>
        <polyline points="155,320 210,285 250,305 300,250 360,265 400,220" fill="none" stroke="#22c55e" stroke-width="5"/>
        <polyline points="485,320 535,300 580,318 640,250 690,240 735,210" fill="none" stroke="#ff2e2e" stroke-width="7"/>
        <polyline points="810,320 860,295 905,280 960,240 1010,245 1060,210" fill="none" stroke="#38bdf8" stroke-width="5"/>
        <rect x="0" y="560" width="1200" height="115" fill="#ff2e2e"/>
        <text x="600" y="630" text-anchor="middle" fill="white" font-size="52" font-family="Arial, sans-serif" font-weight="700">Trading Environment</text>
      </svg>`
    ),
    tags: ['Setup', 'Productivity', 'Tools'],
    body: [
      'A trading desk is more than just monitors and a keyboard. It is a cockpit designed for decision making under pressure. If your environment is cluttered, your mind will be cluttered.',
      'Ergonomics matter. You cannot maintain high-level focus for 4 hours if your back hurts or your eyes are straining. Professional traders treat their body as part of their edge.',
      'Information hierarchy is critical. Do you need 6 monitors? Probably not. You need the right information, at the right time. Too much data leads to analysis paralysis. Too little leads to blind spots.',
      'Digital minimalism is the new alpha. Turn off Discord notifications. Close Twitter. Your charts and your execution terminal should be the only things fighting for your attention during the session.',
      'Finally, the "trading environment" includes your mental state. A pre-session ritual—reviewing yesterday\'s logs, checking the calendar, breathing exercises—is just as important as the refresh rate of your monitor.',
    ],
  },
];
