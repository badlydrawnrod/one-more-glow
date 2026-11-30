# Enforce workspace dependency boundaries

## Objective

Make the existing workspace boundary rules fail in the repository check when an app imports a library through an undeclared internal path, or when a library depends on app code. This lets a newly added library receive the same protection without editing a list of known package names in the checker.

**Success criteria**

- Boundary checks discover app and library names from workspace manifests.
- Apps may import a library's declared public exports and may not import its unexported internals.
- Libraries may not import app code through relative paths or app workspace package names.
- Focused positive and negative cases prove the rules; current workspaces pass the repository checks.

## Scope and references

- Preserve the accepted boundaries in [repository architecture](../../docs/architecture.md#repository-layout): apps use package names and exports; packages do not depend on apps.
- Start at `tools/check-app-imports.mjs`, `package.json`, and the root README command documentation.
- Keep this as repository tooling work. No application behavior, package API, or architecture decision changes are intended.
- Honor declared `exports` entries, including supported subpath exports, rather than treating every subpath as private. Avoid adding a parser dependency unless existing source syntax demonstrates that the current import scanner cannot safely cover the needed cases.

## Work

- [ ] **Make the checker workspace-driven.** Discover app and library package names from manifests. For app imports, allow only paths declared by each library's `exports` map; reject undeclared package subpaths. For library imports, reject references into `apps/`, including relative paths and app workspace package names. Exclude generated output and dependency directories from source scanning. Rename the checker file if needed to describe both app and package checks, and update its root script and README description.
- [ ] **Add boundary regression cases.** Use focused fixtures to show that declared package exports pass, an undeclared deep import fails, relative and package-name app imports from a library fail, and valid app-to-library imports plus same-workspace relative imports pass. Wire these checks into the repository's existing test/check workflow.
- [ ] **Run and review the checks.** Run `npm run check:boundaries`, the focused checker tests, and `npm run check`. Confirm failures identify the importing file and the violated boundary. Review the diff for unintended changes.
- [ ] **Close the plan.** Apply the closure rule in `plans/README.md` before reporting completion or preparing the final PR.

## Verification

The focused regression cases should demonstrate both accepted and rejected imports. `npm run check:boundaries` should pass on the current workspace tree. `npm run check` should pass with the new tests and boundary scan included. Record actual commands, outcomes, and any gaps here before closing.

## Next action

Refactor the current import checker into testable workspace-aware validation, starting with its hard-coded library subpath checks and its app-only source scan.
