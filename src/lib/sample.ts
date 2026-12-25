import type { Project } from "../types";
import { addCalendarDays, makeId, todayISO } from "./calculations";

export function createSampleProject(): Project {
  const now = new Date().toISOString();

  return {
    id: "sample-project",
    name: "Northstar Coffee website",
    client: "Sarah Chen",
    originalScope:
      "Design and build a 5-page marketing website with responsive layouts, a contact form, and one round of revisions.",
    currency: "USD",
    hourlyRate: 95,
    originalDueDate: addCalendarDays(todayISO(), 21),
    senderName: "Alex Morgan",
    senderBusiness: "Morgan Studio",
    orderReference: "CO-001",
    paymentTerms:
      "Approval confirms the additional fee and timeline. Work is scheduled after written approval; 50% of the change order total is due before work begins.",
    isSample: true,
    createdAt: now,
    updatedAt: now,
    requests: [
      {
        id: makeId("request"),
        title: "Add an online store",
        details: "Product catalog, cart, and checkout for up to 20 products.",
        hours: 16,
        hourlyRate: 95,
        delayDays: 5,
        status: "sent",
        included: true,
        createdAt: now,
      },
      {
        id: makeId("request"),
        title: "Create three campaign landing pages",
        details: "Three responsive pages using the approved brand system.",
        hours: 9,
        hourlyRate: 95,
        delayDays: 3,
        status: "draft",
        included: true,
        createdAt: now,
      },
      {
        id: makeId("request"),
        title: "Rewrite the homepage copy",
        details: "Two copywriting rounds after the new brand direction.",
        hours: 4,
        hourlyRate: 95,
        delayDays: 1,
        status: "draft",
        included: false,
        createdAt: now,
      },
    ],
  };
}
