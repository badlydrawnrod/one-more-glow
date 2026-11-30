import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkWorkspaceBoundaries } from "./workspace-boundaries.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const violations = await checkWorkspaceBoundaries(root);

if (violations.length > 0) {
  console.error(violations.map((violation) => `- ${violation}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log("Workspace dependency boundaries are valid.");
}
