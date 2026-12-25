import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const siteUrl = (
  process.argv[2] ||
  process.env.SITE_URL ||
  "https://alanjacksonv5.github.io/changepilot"
).replace(/\/+$/, "");

const publicDirectory = new URL("../public/", import.meta.url);
const keyFile = readdirSync(publicDirectory).find((name) => /^[a-f0-9]{32}\.txt$/i.test(name));

if (!keyFile) {
  throw new Error("No 32-character IndexNow key file was found in public/.");
}

const key = keyFile.replace(/\.txt$/i, "");
const sitemap = readFileSync(new URL("sitemap.xml", publicDirectory), "utf8");
const urls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1]);

if (urls.length === 0) throw new Error("The sitemap contains no URLs.");

const expectedPrefix = `${siteUrl}/`;
const invalidUrl = urls.find((url) => !url.startsWith(expectedPrefix));
if (invalidUrl) {
  throw new Error(`Sitemap URL does not match ${expectedPrefix}: ${invalidUrl}`);
}

const endpoint = process.env.INDEXNOW_ENDPOINT || "https://api.indexnow.org/indexnow";
const response = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(siteUrl).host,
    key,
    keyLocation: `${siteUrl}/${keyFile}`,
    urlList: urls,
  }),
});

const responseBody = await response.text();
if (!response.ok) {
  throw new Error(`IndexNow returned ${response.status}: ${responseBody.slice(0, 500)}`);
}

console.log(`IndexNow accepted ${urls.length} URLs with HTTP ${response.status}.`);
console.log("Accepted means crawl notification only; indexing and rankings are not guaranteed.");
