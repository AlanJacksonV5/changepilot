import { describe, expect, it } from "vitest";
import type { Project } from "../types";
import { buildClientMessage } from "./message";

const project: Project = {
  id: "project-1",
  name: "Website redesign",
  client: "Sarah Chen",
  originalScope: "Five pages",
  currency: "USD",
  hourlyRate: 95,
  originalDueDate: "2026-12-20",
  senderName: "Alex Morgan",
  senderBusiness: "Morgan Studio",
  orderReference: "CO-001",
  paymentTerms: "",
  requests: [
    {
      id: "request-1",
      title: "Add online store",
      details: "",
      hours: 10,
      hourlyRate: 95,
      delayDays: 4,
      status: "draft",
      included: true,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
    {
      id: "request-2",
      title: "Excluded copywriting",
      details: "",
      hours: 3,
      hourlyRate: 95,
      delayDays: 1,
      status: "draft",
      included: false,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  ],
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("client message", () => {
  it("includes only selected work, the total, and revised date", () => {
    const message = buildClientMessage(project);

    expect(message).toContain("Hi Sarah,");
    expect(message).toContain("Add online store");
    expect(message).toContain("$950.00");
    expect(message).toContain("4 calendar days");
    expect(message).toContain("Dec 24, 2026");
    expect(message).toContain("Please reply with “Approved”");
    expect(message).not.toContain("Excluded copywriting");
  });

  it("uses a discovery holding message when nothing is selected", () => {
    const message = buildClientMessage({
      ...project,
      requests: project.requests.map((request) => ({
        ...request,
        included: false,
      })),
    });

    expect(message).toContain("reviewing how this request");
    expect(message).not.toContain("Additional total");
  });
});
