import { describe, expect, it } from "vitest";
import { getPilotApplications } from "./pilot";

const attribution = {
  utm_source: "reddit",
  utm_medium: "community",
  utm_campaign: "pilot_2026_12",
};

describe("pilot application links", () => {
  it("keeps GitHub, a private form, and email available together", () => {
    const applications = getPilotApplications({
      issueUrl: "https://github.com/example/repo/issues/new?template=pilot.yml",
      formUrl: "https://forms.example.com/change-pilot/pilot",
      supportEmail: "pilot@example.com",
      price: "$19",
    }, attribution);

    expect(applications.map((application) => application.channel)).toEqual([
      "github",
      "form",
      "email",
    ]);

    const issue = new URL(applications[0].href);
    expect(issue.searchParams.get("template")).toBe("pilot.yml");
    expect(issue.searchParams.get("source")).toBe("reddit / community / pilot_2026_12");

    const form = new URL(applications[1].href);
    expect(form.searchParams.get("utm_source")).toBe("reddit");
    expect(form.searchParams.get("utm_campaign")).toBe("pilot_2026_12");

    const email = new URL(applications[2].href);
    expect(email.protocol).toBe("mailto:");
    expect(email.pathname).toBe("pilot@example.com");
    expect(email.searchParams.get("subject")).toBe("ChangePilot paid pilot");
    expect(email.searchParams.get("body")).toContain("Would you pay $19");
    expect(email.searchParams.get("body")).toContain("Source: reddit / community / pilot_2026_12");
    expect(email.searchParams.get("body")).toContain("sanitized real project");
  });

  it("works without GitHub and preserves an existing form query", () => {
    const applications = getPilotApplications({
      formUrl: "https://forms.example.com/pilot?ref=launch",
      supportEmail: "hello+test@example.co.uk",
    }, {});

    expect(applications.map((application) => application.channel)).toEqual(["form", "email"]);
    const form = new URL(applications[0].href);
    expect(form.searchParams.get("ref")).toBe("launch");
    expect(form.searchParams.has("utm_source")).toBe(false);
  });

  it("ignores malformed and unsafe destinations", () => {
    const applications = getPilotApplications({
      issueUrl: "javascript:alert(1)",
      formUrl: "http://forms.example.com/insecure",
      supportEmail: "bad\r\nBcc: victim@example.com",
    }, attribution);

    expect(applications).toEqual([]);
  });
});
