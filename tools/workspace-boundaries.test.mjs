import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { checkWorkspaceBoundaries } from "./workspace-boundaries.mjs";

const libraryExports = {
  ".": { types: "./dist/index.d.ts", import: "./dist/index.js" },
  "./math": { import: "./dist/math.js" },
  "./features/*": { import: "./dist/features/*.js" },
  "./hidden": null,
};

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), "one-more-glow-boundaries-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await addWorkspace(root, "apps", "demo", { name: "demo", private: true }, {
    "src/main.ts": "export const start = true;\n",
    "src/helper.ts": "export const helper = true;\n",
  });
  await addWorkspace(root, "packages", "draw", { name: "@one-more-glow/draw", exports: libraryExports }, {
    "src/index.ts": 'import "./private.js";\n',
    "src/private.ts": "export const privateValue = true;\n",
  });
  return root;
}

async function addWorkspace(root, kind, directoryName, manifest, files) {
  const workspace = path.join(root, kind, directoryName);
  await mkdir(workspace, { recursive: true });
  await writeFile(path.join(workspace, "package.json"), JSON.stringify(manifest));
  for (const [relativePath, contents] of Object.entries(files)) {
    const filePath = path.join(workspace, relativePath);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, contents);
  }
  return workspace;
}

test("allows declared package exports, same-app imports, and package internals", async (t) => {
  const root = await fixture(t);
  await writeFile(path.join(root, "apps/demo/src/main.ts"), [
    'import "@one-more-glow/draw";',
    'import "@one-more-glow/draw/math";',
    'import "@one-more-glow/draw/features/path";',
    'import "./helper.js";',
  ].join("\n"));

  assert.deepEqual(await checkWorkspaceBoundaries(root), []);
});

test("rejects undeclared package subpaths and app imports of package source", async (t) => {
  const root = await fixture(t);
  await writeFile(path.join(root, "apps/demo/src/main.ts"), [
    'import "@one-more-glow/draw/src/private.js";',
    'await import("@one-more-glow/draw/secret.js");',
    'import "@one-more-glow/draw/hidden";',
    'import "../../../packages/draw/src/private.js";',
  ].join("\n"));

  const violations = await checkWorkspaceBoundaries(root);
  assert.equal(violations.length, 4);
  assert.ok(violations.some((violation) => violation.includes('"@one-more-glow/draw" does not export "./src/private.js"')));
  assert.ok(violations.some((violation) => violation.includes('"@one-more-glow/draw" does not export "./secret.js"')));
  assert.ok(violations.some((violation) => violation.includes('"@one-more-glow/draw" does not export "./hidden"')));
  assert.ok(violations.some((violation) => violation.includes("apps must import workspace libraries by package name")));
});

test("rejects package dependencies on apps by relative path and workspace name", async (t) => {
  const root = await fixture(t);
  const packageManifestPath = path.join(root, "packages/draw/package.json");
  const packageManifest = JSON.parse(await readFile(packageManifestPath, "utf8"));
  packageManifest.dependencies = { demo: "*" };
  await writeFile(packageManifestPath, JSON.stringify(packageManifest));
  await writeFile(path.join(root, "packages/draw/src/index.ts"), [
    'import "../../../apps/demo/src/main.js";',
    'const app = require("demo");',
    'import "./private.js";',
  ].join("\n"));

  const violations = await checkWorkspaceBoundaries(root);
  assert.equal(violations.length, 3);
  assert.ok(violations.every((violation) => violation.includes("packages must not depend on apps")));
});

test("keeps apps independent from other app workspaces", async (t) => {
  const root = await fixture(t);
  await addWorkspace(root, "apps", "other-demo", { name: "other-demo", private: true }, {
    "src/main.ts": "export const other = true;\n",
  });
  const appManifestPath = path.join(root, "apps/demo/package.json");
  const appManifest = JSON.parse(await readFile(appManifestPath, "utf8"));
  appManifest.dependencies = { "other-demo": "*" };
  await writeFile(appManifestPath, JSON.stringify(appManifest));
  await writeFile(path.join(root, "apps/demo/src/main.ts"), [
    'import "other-demo";',
    'import "../../other-demo/src/main.js";',
  ].join("\n"));

  const violations = await checkWorkspaceBoundaries(root);
  assert.equal(violations.length, 3);
  assert.ok(violations.every((violation) => violation.includes("apps must not depend on another app")));
});
