export interface LogMetricData {
  outcome?: 'win' | 'loss' | 'breakeven' | 'pending' | null;
  pnl?: number | null;
}

export function calculateMetrics(logs: LogMetricData[]) {
  const closedLogs = logs.filter((l) => l.outcome && l.outcome !== 'pending');
  const totalClosed = closedLogs.length;

  if (totalClosed === 0) {
    return {
      totalLogs: logs.length,
      winRate: 0,
      totalPnL: 0,
      avgPnL: 0,
      profitFactor: 0,
      wins: 0,
      losses: 0,
      breakeven: 0,
    };
  }

  const wins = closedLogs.filter((l) => l.outcome === 'win').length;
  const losses = closedLogs.filter((l) => l.outcome === 'loss').length;
  const breakeven = closedLogs.filter((l) => l.outcome === 'breakeven').length;

  const winRate = (wins / totalClosed) * 100;

  const totalPnL = closedLogs.reduce((acc, log) => acc + (log.pnl || 0), 0);
  const avgPnL = totalPnL / totalClosed;

  const grossProfit = closedLogs
    .filter((l) => (l.pnl || 0) > 0)
    .reduce((acc, l) => acc + (l.pnl || 0), 0);

  const grossLoss = Math.abs(
    closedLogs
      .filter((l) => (l.pnl || 0) < 0)
      .reduce((acc, l) => acc + (l.pnl || 0), 0)
  );

  const profitFactor = grossLoss === 0 ? grossProfit : grossProfit / grossLoss;

  return {
    totalLogs: logs.length,
    winRate: Number(winRate.toFixed(1)),
    totalPnL: Number(totalPnL.toFixed(2)),
    avgPnL: Number(avgPnL.toFixed(2)),
    profitFactor: Number(profitFactor.toFixed(2)),
    wins,
    losses,
    breakeven,
  };
}
