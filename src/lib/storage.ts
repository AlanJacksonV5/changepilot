import type {
  ChangeRequest,
  Project,
  ProState,
  RequestStatus,
  Workspace,
} from "../types";
import { CURRENCIES } from "../types";
import { createSampleProject } from "./sample";

const STORAGE_KEY = "changepilot.workspace.v1";
const STATUSES: RequestStatus[] = ["draft", "sent", "approved", "declined"];
export const MAX_BACKUP_FILE_BYTES = 2 * 1024 * 1024;

export function createInitialWorkspace(): Workspace {
  const sample = createSampleProject();
  return {
    version: 1,
    projects: [sample],
    activeProjectId: sample.id,
    pro: { unlocked: false },
  };
}

export function loadWorkspace(): Workspace {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Browser storage is unavailable.", error);
    return createInitialWorkspace();
  }
  if (!raw) return createInitialWorkspace();

  try {
    return parseWorkspace(raw);
  } catch (error) {
    console.warn("Could not restore the saved workspace.", error);
    return createInitialWorkspace();
  }
}

export function saveWorkspace(workspace: Workspace): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    return true;
  } catch (error) {
    console.warn("Could not save the workspace.", error);
    return false;
  }
}

export function parseWorkspace(raw: string): Workspace {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Invalid JSON backup.");
  }
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.projects)) {
    throw new Error("Unsupported workspace format.");
  }

  const projects = value.projects.map(parseProject);
  const requestedActiveId =
    typeof value.activeProjectId === "string" ? value.activeProjectId : null;
  const activeProjectId = projects.some(
    (project) => project.id === requestedActiveId,
  )
    ? requestedActiveId
    : (projects[0]?.id ?? null);
  const pro = isRecord(value.pro)
    ? {
        unlocked: value.pro.unlocked === true,
        activatedAt:
          typeof value.pro.activatedAt === "string"
            ? value.pro.activatedAt
            : undefined,
        instanceId:
          typeof value.pro.instanceId === "string"
            ? value.pro.instanceId
            : undefined,
      }
    : { unlocked: false };

  return { version: 1, projects, activeProjectId, pro };
}

export function importWorkspace(raw: string, currentPro: ProState): Workspace {
  const imported = parseWorkspace(raw);
  const realProjectCount = imported.projects.filter(
    (project) => !project.isSample,
  ).length;

  if (!currentPro.unlocked && realProjectCount > 1) {
    throw new Error(
      "This backup contains more than one client project. Activate Pro before importing it.",
    );
  }

  return {
    ...imported,
    pro: { ...currentPro },
  };
}

export function downloadBackup(workspace: Workspace): void {
  const backup = JSON.stringify(workspace, null, 2);
  const blob = new Blob([backup], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `changepilot-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function parseProject(value: unknown): Project {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.client !== "string" ||
    !Array.isArray(value.requests)
  ) {
    throw new Error("Invalid project data.");
  }

  const now = new Date().toISOString();
  return {
    id: value.id,
    name: value.name,
    client: value.client,
    originalScope: stringValue(value.originalScope),
    currency: CURRENCIES.includes(value.currency as (typeof CURRENCIES)[number])
      ? (value.currency as Project["currency"])
      : "USD",
    hourlyRate: numberValue(value.hourlyRate),
    originalDueDate: stringValue(value.originalDueDate),
    senderName: stringValue(value.senderName),
    senderBusiness: stringValue(value.senderBusiness),
    orderReference: stringValue(value.orderReference, "CO-001"),
    paymentTerms: stringValue(value.paymentTerms),
    isSample: value.isSample === true,
    requests: value.requests.map(parseRequest),
    createdAt: stringValue(value.createdAt, now),
    updatedAt: stringValue(value.updatedAt, now),
  };
}

function parseRequest(value: unknown): ChangeRequest {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string"
  ) {
    throw new Error("Invalid change request data.");
  }

  const now = new Date().toISOString();
  return {
    id: value.id,
    title: value.title,
    details: stringValue(value.details),
    hours: Math.max(0, numberValue(value.hours)),
    hourlyRate: Math.max(0, numberValue(value.hourlyRate)),
    delayDays: Math.max(0, Math.trunc(numberValue(value.delayDays))),
    status: STATUSES.includes(value.status as RequestStatus)
      ? (value.status as RequestStatus)
      : "draft",
    included: value.included !== false,
    createdAt: stringValue(value.createdAt, now),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function stringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function numberValue(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}
