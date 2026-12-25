import type { ChangeRequest, Currency, Project } from "../types";

export interface RequestTotals {
  hours: number;
  amount: number;
  delayDays: number;
  count: number;
}

type BillableRequest = Pick<
  ChangeRequest,
  "hours" | "hourlyRate" | "delayDays"
>;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function requestAmount(request: BillableRequest): number {
  return roundMoney(request.hours * request.hourlyRate);
}

export function calculateTotals(requests: BillableRequest[]): RequestTotals {
  return requests.reduce<RequestTotals>(
    (totals, request) => ({
      hours: roundHours(totals.hours + request.hours),
      amount: roundMoney(totals.amount + requestAmount(request)),
      delayDays: totals.delayDays + Math.max(0, request.delayDays),
      count: totals.count + 1,
    }),
    { hours: 0, amount: 0, delayDays: 0, count: 0 },
  );
}

export function selectedRequests(project: Project): ChangeRequest[] {
  return project.requests.filter((request) => request.included);
}

export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatHours(hours: number): string {
  return `${roundHours(hours).toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })} h`;
}

export function roundHours(hours: number): number {
  return Math.round((hours + Number.EPSILON) * 10) / 10;
}

export function addCalendarDays(dateISO: string, days: number): string {
  if (!dateISO || !Number.isFinite(days)) return "";
  const [year, month, day] = dateISO.split("-").map(Number);
  if (!year || !month || !day) return "";

  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + Math.max(0, Math.trunc(days)));
  return date.toISOString().slice(0, 10);
}

export function formatDate(dateISO: string): string {
  if (!dateISO) return "Not set";
  const [year, month, day] = dateISO.split("-").map(Number);
  if (!year || !month || !day) return "Not set";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function makeId(prefix: string): string {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${id}`;
}
