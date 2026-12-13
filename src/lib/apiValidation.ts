export function positiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function boundedInt(
  value: string | null,
  fallback: number,
  max: number,
): number {
  return Math.min(positiveInt(value, fallback), max);
}
