export const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD"] as const;

export type Currency = (typeof CURRENCIES)[number];

export type RequestStatus = "draft" | "sent" | "approved" | "declined";

export interface ChangeRequest {
  id: string;
  title: string;
  details: string;
  hours: number;
  hourlyRate: number;
  delayDays: number;
  status: RequestStatus;
  included: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  originalScope: string;
  currency: Currency;
  hourlyRate: number;
  originalDueDate: string;
  senderName: string;
  senderBusiness: string;
  orderReference: string;
  paymentTerms: string;
  isSample?: boolean;
  requests: ChangeRequest[];
  createdAt: string;
  updatedAt: string;
}

export type ProjectInput = Omit<
  Project,
  "id" | "requests" | "createdAt" | "updatedAt" | "isSample"
>;

export type RequestInput = Pick<
  ChangeRequest,
  "title" | "details" | "hours" | "hourlyRate" | "delayDays" | "status"
>;

export interface ProState {
  unlocked: boolean;
  activatedAt?: string;
  instanceId?: string;
}

export interface Workspace {
  version: 1;
  projects: Project[];
  activeProjectId: string | null;
  pro: ProState;
}
