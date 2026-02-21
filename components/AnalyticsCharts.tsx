'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import Card from '@/components/ui/Card';

const COLORS = ['#FF2E2E', '#3A3A42', '#5A5A66', '#2B2B31'];

function pearson(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 2) return 0;
  const sum = (x: number[]) => x.reduce((s, v) => s + v, 0);
  const sumSq = (x: number[]) => x.reduce((s, v) => s + v * v, 0);
  const sumProd = a.slice(0, n).reduce((s, _, i) => s + a[i] * b[i], 0);
  const num = n * sumProd - sum(a.slice(0, n)) * sum(b.slice(0, n));
  const den = Math.sqrt((n * sumSq(a.slice(0, n)) - sum(a.slice(0, n)) ** 2) * (n * sumSq(b.slice(0, n)) - sum(b.slice(0, n)) ** 2));
  return den === 0 ? 0 : num / den;
}

export default function AnalyticsCharts({ data }: { data: any[] }) {
  const monthlyPnL = data.reduce((acc: Record<string, number>, log: any) => {
    const month = new Date(log.created_at).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + (log.pnl || 0);
    return acc;
  }, {});

  const barData = Object.keys(monthlyPnL).map((key) => ({
    name: key,
    pnl: monthlyPnL[key],
  }));

  const outcomes = data.reduce((acc: Record<string, number>, log: any) => {
    const outcome = log.outcome || 'pending';
    acc[outcome] = (acc[outcome] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(outcomes).map((key) => ({
    name: key,
    value: outcomes[key],
  }));

  const sortedByDate = [...data].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
  let cum = 0;
  const equityCurveData = sortedByDate.map((log) => {
    cum += Number(log.pnl || 0);
    return {
      date: new Date(log.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      cumulative: cum,
    };
  });

  const strategyPnL = data.reduce((acc: Record<string, number>, log: any) => {
    const s = log.strategy_slug || 'other';
    acc[s] = (acc[s] || 0) + Number(log.pnl || 0);
    return acc;
  }, {});
  const strategyBreakdownData = Object.entries(strategyPnL).map(([name, pnl]) => ({ name, pnl }));

  const assets = Array.from(new Set(data.map((l: any) => (l.asset_symbol || 'OTHER') as string)));
  const weekKeys = Array.from(
    new Set(
      data.map((l: any) => {
        const d = new Date(l.created_at);
        d.setHours(0, 0, 0, 0);
        const start = new Date(d);
        start.setDate(start.getDate() - start.getDay());
        return start.getTime();
      })
    )
   ).sort((a, b) => a - b);
  const assetWeekly: Record<string, number[]> = {};
  assets.forEach((a) => {
    assetWeekly[a] = weekKeys.map(() => 0);
  });
  data.forEach((log: any) => {
    const a = (log.asset_symbol || 'OTHER') as string;
    const d = new Date(log.created_at);
    d.setHours(0, 0, 0, 0);
    const start = new Date(d);
    start.setDate(start.getDate() - start.getDay());
    const idx = weekKeys.indexOf(start.getTime());
    if (idx >= 0 && assetWeekly[a]) assetWeekly[a][idx] += Number(log.pnl || 0);
  });
  const correlationMatrix: { assetA: string; assetB: string; correlation: number }[] = [];
  for (let i = 0; i < assets.length; i++) {
    for (let j = i + 1; j < assets.length; j++) {
      const r = pearson(assetWeekly[assets[i]] || [], assetWeekly[assets[j]] || []);
      correlationMatrix.push({ assetA: assets[i], assetB: assets[j], correlation: Math.round(r * 100) / 100 });
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="h-80">
          <h3 className="mb-4 font-display text-lg font-bold text-text">Monthly PnL</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2B2B31" />
              <XAxis dataKey="name" stroke="#A3A3AD" tick={{ fill: '#A3A3AD' }} />
              <YAxis stroke="#A3A3AD" tick={{ fill: '#A3A3AD' }} />
              <Tooltip
                contentStyle={{ background: '#141418', border: '1px solid #2B2B31', color: '#F2F2F2' }}
                labelStyle={{ color: '#F2F2F2' }}
              />
              <Bar dataKey="pnl" fill="#FF2E2E" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="h-80">
          <h3 className="mb-4 font-display text-lg font-bold text-text">Outcome Ratio</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(((percent ?? 0) as number) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#FF2E2E"
                dataKey="value"
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#141418', border: '1px solid #2B2B31', color: '#F2F2F2' }}
                labelStyle={{ color: '#F2F2F2' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {equityCurveData.length > 0 && (
        <Card className="h-80">
          <h3 className="mb-4 font-display text-lg font-bold text-text">Equity curve (cumulative PnL)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={equityCurveData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2B2B31" />
              <XAxis dataKey="date" stroke="#A3A3AD" tick={{ fill: '#A3A3AD' }} />
              <YAxis stroke="#A3A3AD" tick={{ fill: '#A3A3AD' }} />
              <Tooltip
                contentStyle={{ background: '#141418', border: '1px solid #2B2B31', color: '#F2F2F2' }}
                labelStyle={{ color: '#F2F2F2' }}
              />
              <Legend />
              <Line type="monotone" dataKey="cumulative" stroke="#FF2E2E" strokeWidth={2} dot={false} name="Cumulative PnL" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {strategyBreakdownData.length > 0 && (
        <Card>
          <h3 className="mb-4 font-display text-lg font-bold text-text">Strategy breakdown (PnL by strategy)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={strategyBreakdownData} layout="vertical" margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2B2B31" />
              <XAxis type="number" stroke="#A3A3AD" tick={{ fill: '#A3A3AD' }} />
              <YAxis type="category" dataKey="name" stroke="#A3A3AD" tick={{ fill: '#A3A3AD' }} width={70} />
              <Tooltip
                contentStyle={{ background: '#141418', border: '1px solid #2B2B31', color: '#F2F2F2' }}
                labelStyle={{ color: '#F2F2F2' }}
              />
              <Bar dataKey="pnl" fill="#FF2E2E" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {correlationMatrix.length > 0 && (
        <Card>
          <h3 className="mb-4 font-display text-lg font-bold text-text">Asset correlation metrics</h3>
          <p className="mb-4 text-sm text-muted">
            Weekly PnL correlation between assets. Closer to 1 or -1 means stronger relationship.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 text-left font-medium text-muted">Asset A</th>
                  <th className="py-2 text-left font-medium text-muted">Asset B</th>
                  <th className="py-2 text-right font-medium text-muted">Correlation</th>
                </tr>
              </thead>
              <tbody>
                {correlationMatrix.map((row) => (
                  <tr key={`${row.assetA}-${row.assetB}`} className="border-b border-border/50">
                    <td className="py-2 text-text">{row.assetA}</td>
                    <td className="py-2 text-text">{row.assetB}</td>
                    <td className="py-2 text-right tabular-nums">
                      <span className={row.correlation >= 0 ? 'text-text' : 'text-red'}>{row.correlation}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
