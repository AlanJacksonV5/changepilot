import type { Project } from "../types";
import {
  addCalendarDays,
  formatDate,
  formatHours,
  formatMoney,
  requestAmount,
  selectedRequests,
} from "./calculations";

export function buildClientMessage(project: Project): string {
  const requests = selectedRequests(project);
  const totalHours = requests.reduce((sum, item) => sum + item.hours, 0);
  const totalAmount = requests.reduce(
    (sum, item) => sum + requestAmount(item),
    0,
  );
  const delayDays = requests.reduce(
    (sum, item) => sum + Math.max(0, item.delayDays),
    0,
  );
  const revisedDate = addCalendarDays(project.originalDueDate, delayDays);
  const greeting = project.client.trim().split(/\s+/)[0] || "there";

  if (requests.length === 0) {
    return [
      `Hi ${greeting},`,
      "",
      "Thanks for the update. I am reviewing how this request affects the original scope, timeline, and cost, and will send a written change order shortly.",
      "",
      "Best,",
      project.senderName || project.senderBusiness,
    ].join("\n");
  }

  const lines = requests.map((request) => {
    return `- ${request.title}: ${formatHours(request.hours)} x ${formatMoney(request.hourlyRate, project.currency)}/hour = ${formatMoney(requestAmount(request), project.currency)}`;
  });

  const timeline = revisedDate
    ? `The additional work adds ${delayDays} calendar day${delayDays === 1 ? "" : "s"} to the timeline, moving the target delivery date to ${formatDate(revisedDate)}.`
    : `The additional work adds ${delayDays} calendar day${delayDays === 1 ? "" : "s"} to the timeline.`;

  return [
    `Hi ${greeting},`,
    "",
    `Thanks for the additional details. The following work is outside the original scope for ${project.name}:`,
    "",
    ...lines,
    "",
    `Additional total: ${formatMoney(totalAmount, project.currency)} (${formatHours(totalHours)}).`,
    timeline,
    "",
    "Please reply with “Approved” to confirm the added fee and revised timeline. I will schedule the work once written approval is received.",
    "",
    "Best,",
    project.senderName || project.senderBusiness,
    project.senderBusiness,
  ]
    .filter((line, index, all) => line !== "" || all[index - 1] !== "")
    .join("\n");
}
