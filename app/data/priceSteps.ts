export function buildPriceSteps(
  { min = 0, max = 5_000_000, step = 25_000 }: { min?: number; max?: number; step?: number } = {},
): number[] {
  const out: number[] = [];
  for (let v = min; v <= max; v += step) out.push(v);
  return out;
}
