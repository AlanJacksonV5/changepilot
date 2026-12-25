import { spawnSync } from "node:child_process";

const clientId = "178c6fc778ccc68e1d6a";
const repositoryName = process.env.GITHUB_REPOSITORY_NAME || "changepilot";
const expectedLogin = "AlanJacksonV5";
const scope = "repo workflow read:user";

let accessToken = "";

async function request(url, options = {}) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ChangePilot-Deployment",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...options.headers,
  };
  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { message: text };
    }
  }
  return { response, body };
}

async function githubJson(path, options = {}) {
  const { response, body } = await request(`https://api.github.com${path}`, options);
  if (!response.ok) {
    const error = new Error(body?.message || `GitHub API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

function runGit(args, options = {}) {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    stdio: options.inherit ? "inherit" : ["pipe", "pipe", "pipe"],
    input: options.input,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
  if (result.status !== 0) {
    const detail = options.inherit ? "" : String(result.stderr || "").replaceAll(accessToken, "[redacted]");
    throw new Error(`git ${args[0]} failed. ${detail}`.trim());
  }
  return result.stdout || "";
}

const device = await request("https://github.com/login/device/code", {
  method: "POST",
  headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: clientId, scope }).toString(),
});

if (!device.response.ok) {
  throw new Error(`Could not start GitHub device flow: ${JSON.stringify(device.body)}`);
}

console.log(`\nGITHUB_DEVICE_CODE=${device.body.user_code}`);
console.log(`Open ${device.body.verification_uri} and authorize GitHub CLI.\n`);

const expiresAt = Date.now() + device.body.expires_in * 1000;
let intervalMs = Math.max(5, device.body.interval || 5) * 1000;

while (Date.now() < expiresAt) {
  await new Promise((resolve) => setTimeout(resolve, intervalMs));
  const poll = await request("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      device_code: device.body.device_code,
      grant_type: "urn:ietf:params:oauth:grant-type:device_code",
    }).toString(),
  });

  if (poll.body?.access_token) {
    accessToken = poll.body.access_token;
    break;
  }
  if (poll.body?.error === "authorization_pending") continue;
  if (poll.body?.error === "slow_down") {
    intervalMs += 5000;
    continue;
  }
  throw new Error(`GitHub authorization failed: ${poll.body?.error_description || poll.body?.error}`);
}

if (!accessToken) throw new Error("GitHub device code expired before authorization.");
console.log("GitHub authorization received.");

const user = await githubJson("/user");
if (user.login !== expectedLogin) {
  throw new Error(`Authenticated as ${user.login}, but production issue URLs expect ${expectedLogin}.`);
}
console.log(`Authenticated as ${user.login}.`);

try {
  await githubJson(`/repos/${user.login}/${repositoryName}`);
  throw new Error(`Repository ${user.login}/${repositoryName} already exists; refusing to modify it automatically.`);
} catch (error) {
  if (error.status !== 404) throw error;
}

const repository = await githubJson("/user/repos", {
  method: "POST",
  body: JSON.stringify({
    name: repositoryName,
    description: "ChangePilot turns extra client requests into priced change orders and client messages.",
    private: false,
    has_issues: true,
    has_projects: false,
    has_wiki: false,
    auto_init: false,
  }),
});
console.log(`Created ${repository.full_name}.`);

runGit(["credential", "approve"], {
  input: `protocol=https\nhost=github.com\nusername=${user.login}\npassword=${accessToken}\n\n`,
});

const remotes = runGit(["remote"]);
if (!remotes.split(/\r?\n/).includes("origin")) {
  runGit(["remote", "add", "origin", repository.clone_url]);
}
runGit(["push", "-u", "origin", "main"], { inherit: true });
console.log("Pushed main.");

try {
  await githubJson(`/repos/${repository.full_name}/pages`, {
    method: "POST",
    body: JSON.stringify({ build_type: "workflow" }),
  });
  console.log("Enabled GitHub Pages with GitHub Actions.");
} catch (error) {
  if (error.status === 409) {
    console.log("GitHub Pages is already enabled.");
  } else {
    throw error;
  }
}

const pagesUrl = `https://${user.login.toLowerCase()}.github.io/${repositoryName}/`;
await githubJson(`/repos/${repository.full_name}`, {
  method: "PATCH",
  body: JSON.stringify({ homepage: pagesUrl }),
});

console.log(`PAGES_URL=${pagesUrl}`);
console.log("DEPLOYMENT_WORKFLOW=https://github.com/" + repository.full_name + "/actions");
