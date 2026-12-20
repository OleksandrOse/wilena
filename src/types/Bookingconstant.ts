export const PET_FEE = 20;
export const COT_FEE = 10;

export type Salutation = "" | "frau" | "herr";

export const RATE_LABELS: Record<string, string> = {
  flexible: "Flexible Rate",
  nonrefundable: "Non-Refundable Rate",
};

export const STATUS_LABELS: Record<string, string> = {
  requested: "Anfrage",
  awaiting_payment: "Wartet auf Zahlung",
  paid: "Bezahlt",
  declined: "Abgelehnt",
};

export const plusDaysISO = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export type PanelMode = "edit" | "confirm" | "decline";
export type ActivePanel = { id: string; mode: PanelMode } | null;
