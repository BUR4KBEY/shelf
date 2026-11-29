// What Settings → About shows, fixed when the dashboard is built (by `wrangler deploy`, Workers Builds or the preview).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const git = (...args: string[]) => {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null;
  } catch {
    return null; // not a git checkout
  }
};

export function buildInfo() {
  const wrangler = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  // Workers Builds clones shallow, without tags: fetch the history and tags so `git describe` can find the release.
  if (git("rev-parse", "--is-shallow-repository") === "true") git("fetch", "--quiet", "--unshallow", "--tags");
  // The newest release tag (cli/ tags excluded) and how many commits this build is past it.
  const described = git("describe", "--tags", "--long", "--match", "v[0-9]*")?.match(/^(.+)-(\d+)-g[0-9a-f]+$/);
  const ahead = Number(described?.[2]);
  return {
    // The Docker image has no .git, so CI passes the release tag in as SHELF_VERSION.
    version: described ? (ahead ? `${described[1]} + ${ahead} commit${ahead === 1 ? "" : "s"}` : described[1]) : process.env.SHELF_VERSION || null,
    // Workers Builds sets WORKERS_CI_COMMIT_SHA, in case its checkout has no git.
    commit: git("rev-parse", "HEAD") ?? process.env.WORKERS_CI_COMMIT_SHA ?? null,
    commitDate: git("log", "-1", "--format=%cI"),
    builtAt: new Date().toISOString(),
    node: process.version,
    compatibilityDate: wrangler.match(/"compatibility_date":\s*"([^"]+)"/)?.[1] ?? null,
    cleanupCron: wrangler.match(/"crons":\s*\[\s*"([^"]+)"/)?.[1] ?? null,
  };
}
