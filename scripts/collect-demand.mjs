import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_QUERIES = ['"change order" client', '"scope creep" freelancer', '"extra work" invoice'];
const USER_AGENT = "ChangePilot-DemandResearch/0.1 (+https://github.com/AlanJacksonV5/changepilot)";

export function parseArgs(argv) {
  const options = {
    source: "all",
    sinceDays: 365,
    limit: 10,
    queries: [],
    output: undefined,
  };

  for (const argument of argv) {
    const [rawKey, ...rest] = argument.split("=");
    const value = rest.join("=");
    if (rawKey === "--query" && value) {
      options.queries.push(value);
      continue;
    }
    if (rawKey === "--source" && ["all", "hn", "stackexchange"].includes(value)) {
      options.source = value;
      continue;
    }
    if (rawKey === "--since-days") {
      options.sinceDays = Number(value);
      continue;
    }
    if (rawKey === "--limit") {
      options.limit = Number(value);
      continue;
    }
    if (rawKey === "--output" && value) {
      options.output = value;
      continue;
    }
    throw new Error(`Unknown or invalid argument: ${argument}`);
  }

  if (!Number.isInteger(options.sinceDays) || options.sinceDays < 1 || options.sinceDays > 1825) {
    throw new Error("--since-days must be an integer from 1 to 1825.");
  }
  if (!Number.isInteger(options.limit) || options.limit < 1 || options.limit > 50) {
    throw new Error("--limit must be an integer from 1 to 50.");
  }
  if (options.queries.length > 5) throw new Error("Use at most five queries per run.");
  options.queries = options.queries.length > 0 ? options.queries : DEFAULT_QUERIES;
  return options;
}

export function htmlToPlainText(value) {
  return String(value || "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, "/")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim()
    .slice(0, 600);
}

export function candidateFromHn(hit, query) {
  if (!hit?.objectID || !hit.comment_text) return undefined;
  const candidate = {
    candidate_id: `HN-${hit.objectID}`,
    source: "Hacker News",
    source_type: "public_comment_candidate",
    source_url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
    posted_at: hit.created_at || undefined,
    title: hit.story_title || hit.title || "Hacker News discussion",
    excerpt: htmlToPlainText(hit.comment_text),
    query,
    selection_status: "unreviewed",
  };
  candidate.relevance_hint = inferRelevance(candidate);
  return candidate;
}

export function candidateFromStackExchange(item, query) {
  if (!item?.question_id || !item.link) return undefined;
  const candidate = {
    candidate_id: `SE-${item.question_id}`,
    source: "Stack Exchange",
    source_type: "public_question_candidate",
    source_url: item.link,
    posted_at: item.creation_date ? new Date(item.creation_date * 1000).toISOString() : undefined,
    title: htmlToPlainText(item.title),
    excerpt: htmlToPlainText(item.body),
    query,
    selection_status: "unreviewed",
  };
  candidate.relevance_hint = inferRelevance(candidate);
  return candidate;
}

function inferRelevance(candidate) {
  const text = `${candidate.title} ${candidate.excerpt}`;
  const hasClientContext = /\b(client|freelanc\w*|agency|consult\w*|contract\w*|invoice\w*|statement of work|\bSOW\b)\b/i.test(text);
  const hasChangeContext = /change order|scope creep|extra (?:work|feature|request|revision)|out[- ]of[- ]scope|additional (?:work|feature|revision)/i.test(text);
  return hasClientContext && hasChangeContext ? "possible_client_work" : "low_context_match";
}

export function dedupeCandidates(candidates, knownUrls = []) {
  const seen = new Set(knownUrls);
  const unique = [];
  for (const candidate of candidates) {
    if (!candidate || seen.has(candidate.source_url)) continue;
    seen.add(candidate.source_url);
    unique.push(candidate);
  }
  return unique;
}

async function fetchJson(url, source) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(25_000),
  });

  if (!response.ok) throw new Error(`${source} returned HTTP ${response.status}`);
  const body = await response.json();
  if (body.error_message) throw new Error(`${source}: ${body.error_message}`);
  return body;
}

async function searchHn(query, options, sinceSeconds) {
  const params = new URLSearchParams({
    query,
    tags: "comment",
    hitsPerPage: String(options.limit),
    numericFilters: `created_at_i>${sinceSeconds}`,
  });
  const body = await fetchJson(`https://hn.algolia.com/api/v1/search?${params}`, "Hacker News");
  return (body.hits || []).map((hit) => candidateFromHn(hit, query));
}

async function searchStackExchange(query, options, sinceSeconds) {
  const params = new URLSearchParams({
    pagesize: String(options.limit),
    order: "desc",
    sort: "creation",
    q: query,
    site: "freelancing",
    filter: "withbody",
    fromdate: String(sinceSeconds),
  });
  const body = await fetchJson(`https://api.stackexchange.com/2.3/search/advanced?${params}`, "Stack Exchange");
  return (body.items || []).map((item) => candidateFromStackExchange(item, query));
}

async function readKnownUrls() {
  try {
    const csv = await readFile(resolve(root, "docs/demand-log.csv"), "utf8");
    return parse(csv, { bom: true, columns: true, skip_empty_lines: true, trim: true })
      .map((row) => row.source_url)
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const nowSeconds = Math.floor(Date.now() / 1000);
  const sinceSeconds = nowSeconds - options.sinceDays * 86_400;
  const knownUrls = await readKnownUrls();
  const candidates = [];
  const errors = [];
  let requests = 0;

  const sources = [
    ...(["all", "hn"].includes(options.source) ? [["Hacker News", searchHn]] : []),
    ...(["all", "stackexchange"].includes(options.source) ? [["Stack Exchange", searchStackExchange]] : []),
  ];

  for (const [sourceName, search] of sources) {
    for (const query of options.queries) {
      if (requests > 0) await new Promise((resolveDelay) => setTimeout(resolveDelay, 1_200));
      requests += 1;
      try {
        const results = await search(query, options, sinceSeconds);
        candidates.push(...results);
        console.log(`${sourceName}: ${results.filter(Boolean).length} raw results for "${query}"`);
      } catch (error) {
        errors.push({ source: sourceName, query, message: error.message });
        console.error(`${sourceName}: ${error.message}`);
      }
    }
  }

  const unique = dedupeCandidates(candidates, knownUrls).sort((a, b) => {
    if (a.relevance_hint !== b.relevance_hint) {
      return a.relevance_hint === "possible_client_work" ? -1 : 1;
    }
    return Date.parse(b.posted_at || 0) - Date.parse(a.posted_at || 0);
  });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const output = resolve(
    options.output || resolve(root, `artifacts/demand-candidates-${timestamp}.json`),
  );
  const payload = {
    generated_at: new Date().toISOString(),
    selection_status: "unreviewed",
    notice: "Candidates are not demand evidence. Manually read the full public thread, remove personal identifiers, and add only qualified leads to demand-log.csv plus demand-assessments.csv. No author identities or contact details are collected.",
    options: {
      source: options.source,
      since_days: options.sinceDays,
      limit_per_query: options.limit,
      queries: options.queries,
    },
    requests,
    errors,
    candidate_count: unique.length,
    possible_client_work_count: unique.filter((candidate) => candidate.relevance_hint === "possible_client_work").length,
    candidates: unique,
  };

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`Wrote ${unique.length} unique unreviewed candidates to ${output}`);
  console.log("Next: manually review relevance and context; do not contact authors from this file.");

  if (unique.length === 0 && errors.length > 0) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
