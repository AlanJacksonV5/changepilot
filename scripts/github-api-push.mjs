import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const owner = "AlanJacksonV5";
const repository = "changepilot";
const branch = "main";
let token = process.env.GITHUB_TOKEN;

if (!token) {
  const credential = spawnSync("git", ["credential", "fill"], {
    input: "protocol=https\nhost=github.com\n\n",
    encoding: "utf8",
  });
  if (credential.status === 0) {
    token = credential.stdout
      .split(/\r?\n/)
      .find((line) => line.startsWith("password="))
      ?.slice("password=".length);
  }
}

if (!token) throw new Error("Set GITHUB_TOKEN or store a valid GitHub credential in Git.");

async function api(path, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "ChangePilot-Deployment",
      "X-GitHub-Api-Version": "2022-11-28",
      ...options.headers,
    },
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(body?.message || `GitHub API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

const listed = spawnSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
  encoding: "utf8",
});
if (listed.status !== 0) throw new Error("Could not list workspace files.");

const paths = listed.stdout
  .split("\0")
  .filter(Boolean)
  .filter((path) => !/(^|\/)\.env($|\.local$)/.test(path))
  .filter((path) => !path.endsWith(".env.local"));

console.log(`Uploading ${paths.length} files as Git blobs.`);

try {
  await api(`/repos/${owner}/${repository}/git/ref/heads/${branch}`);
} catch (error) {
  if (error.status !== 404 && error.status !== 409) throw error;
  await api(`/repos/${owner}/${repository}/contents/.gitkeep`, {
    method: "PUT",
    body: JSON.stringify({
      message: "Initialize repository",
      content: "",
      branch,
    }),
  });
  console.log("Created the initial repository commit.");
}

const tree = [];
const chunkSize = 6;

for (let index = 0; index < paths.length; index += chunkSize) {
  const chunk = paths.slice(index, index + chunkSize);
  const entries = await Promise.all(chunk.map(async (path) => {
    const content = readFileSync(path).toString("base64");
    const blob = await api(`/repos/${owner}/${repository}/git/blobs`, {
      method: "POST",
      body: JSON.stringify({ content, encoding: "base64" }),
    });
    return { path, mode: "100644", type: "blob", sha: blob.sha };
  }));
  tree.push(...entries);
}

const createdTree = await api(`/repos/${owner}/${repository}/git/trees`, {
  method: "POST",
  body: JSON.stringify({ tree }),
});

let parentSha;
try {
  const ref = await api(`/repos/${owner}/${repository}/git/ref/heads/${branch}`);
  parentSha = ref.object.sha;
} catch (error) {
  if (error.status !== 404 && error.status !== 409) throw error;
}

const commit = await api(`/repos/${owner}/${repository}/git/commits`, {
  method: "POST",
  body: JSON.stringify({
    message: parentSha ? "Update ChangePilot pilot experiment" : "Build ChangePilot and paid pilot validation flow",
    tree: createdTree.sha,
    parents: parentSha ? [parentSha] : [],
  }),
});

if (parentSha) {
  await api(`/repos/${owner}/${repository}/git/refs/heads/${branch}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha, force: false }),
  });
} else {
  await api(`/repos/${owner}/${repository}/git/refs`, {
    method: "POST",
    body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }),
  });
}

console.log(`REMOTE_COMMIT=${commit.sha}`);

try {
  await api(`/repos/${owner}/${repository}/pages`, {
    method: "POST",
    body: JSON.stringify({ build_type: "workflow" }),
  });
  console.log("Enabled GitHub Pages with Actions.");
} catch (error) {
  if (error.status === 409) console.log("GitHub Pages already enabled.");
  else if (error.status === 404) console.log("Pages endpoint not available yet; enable it after the first workflow run.");
  else throw error;
}

const pagesUrl = `https://${owner.toLowerCase()}.github.io/${repository}/`;
await api(`/repos/${owner}/${repository}`, {
  method: "PATCH",
  body: JSON.stringify({ homepage: pagesUrl }),
});
console.log(`PAGES_URL=${pagesUrl}`);
