import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/**
 * Walk up from `startDir` until `signs_index.json` exists (works when cwd or
 * relative `../../..` would miss the repo root on some installs).
 */
function findRepoRoot(startDir) {
  let dir = startDir;
  for (let i = 0; i < 14; i++) {
    if (fs.existsSync(path.join(dir, "signs_index.json"))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(__dirname, "../../..");
}

function buildPaths(root) {
  const pluginData = path.join(root, "plugin", "data");
  return {
    root,
    signsIndex: path.join(root, "signs_index.json"),
    tagDefinitions: path.join(root, "data", "tag_definitions.json"),
    situations: path.join(pluginData, "situations.json"),
  };
}

/**
 * Resolve paths:
 * - signs_index.json: repo root (verkeersborden/signs_index.json)
 * - tag_definitions.json: repo data/
 * - situations.json: plugin/data/
 */
export function resolvePaths() {
  const fromEnv = process.env.VERKEERSBORDEN_DATA_DIR
    ? path.resolve(process.env.VERKEERSBORDEN_DATA_DIR)
    : null;
  if (fromEnv && fs.existsSync(path.join(fromEnv, "signs_index.json"))) {
    return buildPaths(fromEnv);
  }
  if (fromEnv) {
    console.warn(
      "[verkeersborden-api] VERKEERSBORDEN_DATA_DIR has no signs_index.json — using discovered repo root"
    );
  }
  return buildPaths(findRepoRoot(__dirname));
}

let cache = null;

export function loadData() {
  if (cache) return cache;

  const paths = resolvePaths();
  const index = readJson(paths.signsIndex);
  const signs = Array.isArray(index.signs) ? index.signs : [];

  let tagDefinitions = { tags: [] };
  try {
    tagDefinitions = readJson(paths.tagDefinitions);
  } catch {
    /* optional */
  }

  let situations = { situations: [] };
  try {
    situations = readJson(paths.situations);
  } catch {
    /* optional */
  }

  const categories = [...new Set(signs.map((s) => s.category).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "nl")
  );

  cache = {
    schemaVersion: index.schema_version,
    count: signs.length,
    signs,
    tagDefinitions,
    situations: Array.isArray(situations.situations)
      ? situations.situations
      : [],
    categories,
    paths,
  };

  return cache;
}

export function reloadData() {
  cache = null;
  return loadData();
}
