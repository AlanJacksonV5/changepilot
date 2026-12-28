import { describe, expect, it } from "vitest";
import {
  attributionLabel,
  readAttribution,
  resolveAttribution,
  withAttribution,
  withIssueSource,
} from "./attribution";

const attribution = {
  utm_source: "reddit",
  utm_medium: "community",
  utm_campaign: "pilot_2026_12",
};

describe("attribution", () => {
  it("reads valid UTM parameters", () => {
    expect(readAttribution("?utm_source=reddit&utm_medium=community&utm_campaign=pilot_2026_12"))
      .toEqual(attribution);
  });

  it("ignores attribution without a source and rejects unsafe free-form values", () => {
    expect(readAttribution("?utm_medium=community")).toEqual({});
    expect(readAttribution("?utm_source=https%3A%2F%2Fexample.com%2Fa")).toEqual({});
    expect(readAttribution(`?utm_source=${"a".repeat(81)}`)).toEqual({});
  });

  it("uses a fallback only when the current URL has no valid source", () => {
    const fallback = { utm_source: "template", utm_medium: "seo" };
    expect(resolveAttribution("?utm_source=hackernews", fallback).utm_source).toBe("hackernews");
    expect(resolveAttribution("", fallback)).toEqual(fallback);
  });

  it("adds UTM parameters without dropping a hash or existing query", () => {
    const result = withAttribution("./pilot.html#pilot", attribution);
    const [pathAndQuery, hash] = result.split("#");
    const query = new URLSearchParams(pathAndQuery.split("?")[1]);

    expect(pathAndQuery.startsWith("./pilot.html?")).toBe(true);
    expect(hash).toBe("pilot");
    expect(query.get("utm_source")).toBe("reddit");
    expect(query.get("utm_campaign")).toBe("pilot_2026_12");
  });

  it("prefills the issue source while preserving the selected form template", () => {
    const url = withIssueSource(
      "https://github.com/AlanJacksonV5/changepilot/issues/new?template=pilot.yml",
      attribution,
    );
    const query = new URL(url).searchParams;

    expect(query.get("template")).toBe("pilot.yml");
    expect(query.get("source")).toBe("reddit / community / pilot_2026_12");
    expect(attributionLabel(attribution)).toBe("reddit / community / pilot_2026_12");
  });

  it("does not overwrite an existing issue source or invent attribution", () => {
    const url = "https://github.com/example/repo/issues/new?source=Existing";
    expect(withIssueSource(url, attribution)).toBe(url);
    expect(withIssueSource(url, {})).toBe(url);
  });
});
