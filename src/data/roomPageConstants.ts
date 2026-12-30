export const GOOD_TO_KNOW_KEYS = ["know1", "know2", "know3", "know4", "know5"] as const;

export type AvailabilityStatus = "idle" | "available" | "unavailable" | "invalid";
export type RateType = "flexible" | "nonrefundable" | "early";
export const EARLY_BOOKING_DAYS = 30;

export const KURTAX_RATE_PER_NIGHT = 4.5;
export const KURTAX_MIN_AGE = 16;
export const PET_FEE = 20;
export const COT_FEE = 10;
export const NR_DISCOUNT_RATE = 0.1;
export const WISHES_MAX = 1000;

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const eur = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export function buildMatrix(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = (first.getDay() + 6) % 7;
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= last.getDate(); d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}
