import { describe, expect, it } from "vitest";
import {
  candidateFromHn,
  candidateFromStackExchange,
  dedupeCandidates,
  htmlToPlainText,
  parseArgs,
} from "./collect-demand.mjs";

describe("demand collector", () => {
  it("parses conservative defaults and rejects excessive limits", () => {
    const options = parseArgs([]);
    expect(options.source).toBe("all");
    expect(options.sinceDays).toBe(365);
    expect(options.limit).toBe(10);
    expect(options.queries).toHaveLength(3);
    expect(() => parseArgs(["--limit=500"])).toThrow("--limit");
    expect(() => parseArgs(["--source=private-scraper"])).toThrow("Unknown");
  });

  it("normalizes public candidates without author fields", () => {
    const hn = candidateFromHn({
      objectID: "123",
      created_at: "2026-12-30T00:00:00Z",
      story_title: "Client scope",
      comment_text: "<p>My client asked for <b>extra work</b>.</p>",
      author: "must_not_be_collected",
    }, "scope");
    expect(hn.source_url).toBe("https://news.ycombinator.com/item?id=123");
    expect(hn.excerpt).toBe("My client asked for extra work.");
    expect(hn).not.toHaveProperty("author");
    expect(hn.relevance_hint).toBe("possible_client_work");

    const stack = candidateFromStackExchange({
      question_id: 456,
      link: "https://freelancing.stackexchange.com/questions/456/test",
      creation_date: 1767225600,
      title: "Extra work",
      body: "<p>How do I approve it?</p>",
      owner: { display_name: "must_not_be_collected" },
    }, "extra");
    expect(stack.candidate_id).toBe("SE-456");
    expect(stack.excerpt).toBe("How do I approve it?");
    expect(stack).not.toHaveProperty("owner");
    expect(stack.relevance_hint).toBe("low_context_match");
  });

  it("deduplicates across queries and existing evidence", () => {
    const first = { source_url: "https://example.com/1" };
    const second = { source_url: "https://example.com/2" };
    expect(dedupeCandidates([first, first, second], ["https://example.com/2"])).toEqual([first]);
    expect(htmlToPlainText("<style>.x{}</style><p>Hello &amp; welcome</p>")).toBe("Hello & welcome");
  });
});
