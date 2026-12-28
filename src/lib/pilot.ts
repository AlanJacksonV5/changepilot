import type { Attribution } from "./attribution";
import { attributionLabel, withAttribution, withIssueSource } from "./attribution";

export type PilotApplicationChannel = "github" | "form" | "email";

export type PilotApplication = {
  channel: PilotApplicationChannel;
  href: string;
};

type PilotApplicationConfig = {
  issueUrl?: string;
  formUrl?: string;
  supportEmail?: string;
  price?: string;
};

function httpsUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" ? trimmed : undefined;
  } catch {
    return undefined;
  }
}

function supportEmail(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || /[\r\n]/.test(trimmed)) return undefined;

  return /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/.test(trimmed)
    ? trimmed
    : undefined;
}

export function getPilotApplications(
  config: PilotApplicationConfig,
  attribution: Attribution,
): PilotApplication[] {
  const applications: PilotApplication[] = [];
  const issueUrl = httpsUrl(config.issueUrl);
  const formUrl = httpsUrl(config.formUrl);
  const email = supportEmail(config.supportEmail);

  if (issueUrl) {
    applications.push({
      channel: "github",
      href: withIssueSource(issueUrl, attribution),
    });
  }

  if (formUrl) {
    applications.push({
      channel: "form",
      href: withAttribution(formUrl, attribution),
    });
  }

  if (email) {
    const sourceLine = attributionLabel(attribution);
    const price = config.price?.replace(/[\r\n]/g, " ").trim() || "$19";
    const body = [
      "Hi,",
      "",
      "I would like to apply for the ChangePilot paid pilot.",
      "",
      "Your role:",
      "Typical projects:",
      "One recent extra request and how you priced and approved it:",
      "How you handle scope changes today:",
      "How often extra requests become billable changes:",
      "Optional impact: extra hours, delay days, and unbilled/discounted amount:",
      "Optional monthly client-work software spend and whether you have paid for similar software:",
      `Would you pay ${price} for a one-time founding license after validating the workflow?`,
      "Would you test one sanitized real project this week, within two weeks, or only with the example for now?",
      sourceLine ? `Source: ${sourceLine}` : undefined,
      "",
      "I understand that I should not include confidential client information, real client contact details, license keys, or payment credentials.",
    ].filter((line): line is string => line !== undefined).join("\n");

    applications.push({
      channel: "email",
      href: `mailto:${email}?subject=${encodeURIComponent("ChangePilot paid pilot")}&body=${encodeURIComponent(body)}`,
    });
  }

  return applications;
}
