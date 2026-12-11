// boost-x-daily-20261210-2000
//
// Validates the POSTS.json manifest that sits next to this file and copies
// it, unchanged, into the make.fun output directory. The manifest lists the
// X status URLs submitted for this bounty; this program only checks their
// shape locally and never touches the network.

import { chmod, copyFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MAX_POSTS = 4;
const ALLOWED_HOSTS = new Set([
  "x.com",
  "www.x.com",
  "mobile.x.com",
  "twitter.com",
  "www.twitter.com",
  "mobile.twitter.com",
]);

// /<handle>/status/<id> or /i/web/status/<id>, optional trailing slash.
// Query strings and fragments are not part of the pathname, so they are
// naturally ignored by this check.
const STATUS_PATH = /^(?:\/([A-Za-z0-9_]{1,15})\/status|\/i\/web\/status)\/([0-9]+)\/?$/;

class ManifestError extends Error {}

function statusIdOf(value, index) {
  if (typeof value !== "string") {
    throw new ManifestError(`error: posts[${index}] must be a string URL`);
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new ManifestError(`error: invalid X status URL: ${value}`);
  }

  const match = STATUS_PATH.exec(url.pathname);
  if (
    url.protocol !== "https:" ||
    !ALLOWED_HOSTS.has(url.hostname) ||
    url.username !== "" ||
    url.password !== "" ||
    url.port !== "" ||
    match === null
  ) {
    throw new ManifestError(`error: invalid X status URL: ${value}`);
  }

  return match[2];
}

function validateManifest(data) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new ManifestError(
      'error: POSTS.json must contain an object shaped like {"posts":[...]}',
    );
  }

  const keys = Object.keys(data);
  if (keys.length !== 1 || keys[0] !== "posts" || !Array.isArray(data.posts)) {
    throw new ManifestError(
      'error: POSTS.json must contain an object shaped like {"posts":[...]}',
    );
  }

  const posts = data.posts;
  if (posts.length > MAX_POSTS) {
    throw new ManifestError(
      `error: POSTS.json lists ${posts.length} posts; at most ${MAX_POSTS} are allowed`,
    );
  }

  const seenIds = new Set();
  for (let index = 0; index < posts.length; index += 1) {
    const id = statusIdOf(posts[index], index);
    if (seenIds.has(id)) {
      throw new ManifestError(`error: duplicate X status id: ${id}`);
    }
    seenIds.add(id);
  }

  return posts;
}

async function main() {
  const entryDir = path.dirname(fileURLToPath(import.meta.url));
  const sourcePath = path.join(entryDir, "POSTS.json");

  let raw;
  try {
    raw = await readFile(sourcePath, "utf8");
  } catch (err) {
    if (err && err.code === "ENOENT") {
      throw new ManifestError("error: POSTS.json not found next to main.ts");
    }
    throw new ManifestError("error: could not read POSTS.json");
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new ManifestError("error: POSTS.json is not valid JSON");
  }

  const posts = validateManifest(data);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const destinationPath = path.join(outputDir, "POSTS.json");
  try {
    await mkdir(outputDir, { recursive: true });
    if (path.resolve(destinationPath) !== path.resolve(sourcePath)) {
      await copyFile(sourcePath, destinationPath);
    }
    await chmod(destinationPath, 0o644);
  } catch {
    throw new ManifestError(
      `error: could not copy POSTS.json to output directory: ${outputDir}`,
    );
  }

  for (let index = 0; index < posts.length; index += 1) {
    console.log(`${index + 1}. ${posts[index]}`);
  }
  console.log(`posts: ${posts.length} (${posts.length} valid)`);
}

try {
  await main();
} catch (err) {
  if (err instanceof ManifestError) {
    console.error(err.message);
  } else {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
  }
  process.exitCode = 1;
}
