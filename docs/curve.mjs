// Store ten-thousandths of one R so rounding can't invent a new high or drawdown.
const unit = 10000;
const maxTrades = 5000;

export function parse(text) {
  const tokens = text.trim().split(/[\s,;]+/).filter(Boolean);
  if (!tokens.length) throw new Error('Enter at least one result.');
  if (tokens.length > maxTrades) throw new Error('Enter up to 5,000 trades.');
  return tokens.map((token, index) => {
    const number = token.replace(/r$/i, '').replace(/^−/, '-');
    if (!/^[+-]?(?:\d+(?:\.\d{1,4})?|\.\d{1,4})$/.test(number) || Math.abs(Number(number)) > 10000) {
      throw new Error(`Check trade ${index + 1}. Use a value like -1 or +1.25R, up to 10,000R in either direction and four decimal places.`);
    }
    return Number(number);
  });
}

export function review(text) {
  const results = parse(text);
  let balance = 0, high = 0, worst = 0, wins = 0, losses = 0;
  const points = [{ result: 0, total: 0, drawdown: 0 }];
  for (const result of results) {
    balance += Math.round(result * unit);
    high = Math.max(balance, high);
    worst = Math.min(worst, balance - high);
    if (result > 0) wins++;
    if (result < 0) losses++;
    points.push({ result, total: balance / unit, drawdown: (balance - high) / unit });
  }
  return {
    points, wins, losses, count: results.length,
    flat: results.length - wins - losses,
    total: balance / unit, maxDrawdown: worst / unit,
    winRate: wins / results.length, average: balance / (unit * results.length)
  };
}

export function axisTicks(low, high) {
  // Tick labels show at most four decimals, so leave at least 0.0001R between them.
  const intervals = Math.min(4, Math.round((high - low) * unit));
  if (!intervals) return [high];
  return Array.from({ length: intervals + 1 }, (_, i) => high - (high - low) * i / intervals);
}

export function csv(points) {
  return ['Trade,Result (R),Cumulative (R),Drawdown (R)',
    ...points.slice(1).map(({ result, total, drawdown }, i) =>
      [i + 1, result, total, drawdown].join(','))].join('\n') + '\n';
}
