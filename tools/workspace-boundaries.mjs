import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const sourceExtension = /\.(?:[cm]?[jt]sx?)$/;
const ignoredDirectories = new Set([".git", ".next", ".vite", ".turbo", "build", "coverage", "dist", "node_modules", "out"]);

export async function checkWorkspaceBoundaries(root) {
  const apps = await discoverWorkspaces(path.join(root, "apps"));
  const packages = await discoverWorkspaces(path.join(root, "packages"));
  const packagesByName = new Map(packages.map((workspace) => [workspace.name, workspace]));
  const appsByName = new Map(apps.map((workspace) => [workspace.name, workspace]));
  const violations = [];

  for (const app of apps) {
    for (const dependencyName of declaredWorkspaceDependencies(app.manifest)) {
      if (appsByName.has(dependencyName) && dependencyName !== app.name) {
        violations.push(`${path.relative(root, path.join(app.directory, "package.json"))}: dependency "${dependencyName}"; apps must not depend on another app`);
      }
    }
    for (const filePath of await sourceFiles(app.directory)) {
      const source = await readFile(filePath, "utf8");
      for (const specifier of moduleSpecifiers(source)) {
        const resolved = path.resolve(path.dirname(filePath), specifier);
        if (isWithin(path.join(root, "packages"), resolved)) {
          violations.push(formatViolation(root, filePath, specifier, "apps must import workspace libraries by package name"));
          continue;
        }
        if (isWithin(path.join(root, "apps"), resolved) && !isWithin(app.directory, resolved)) {
          violations.push(formatViolation(root, filePath, specifier, "apps must not depend on another app"));
          continue;
        }

        const imported = parseBareSpecifier(specifier);
        if (!imported) continue;

        const library = packagesByName.get(imported.packageName);
        if (library && !isExported(library.manifest.exports, imported.subpath)) {
          violations.push(formatViolation(root, filePath, specifier, `"${library.name}" does not export "${imported.subpath}"`));
          continue;
        }

        const otherApp = appsByName.get(imported.packageName);
        if (otherApp && otherApp.directory !== app.directory) {
          violations.push(formatViolation(root, filePath, specifier, "apps must not depend on another app"));
        }
      }
    }
  }

  for (const workspace of packages) {
    for (const dependencyName of declaredWorkspaceDependencies(workspace.manifest)) {
      if (appsByName.has(dependencyName)) {
        violations.push(`${path.relative(root, path.join(workspace.directory, "package.json"))}: dependency "${dependencyName}"; packages must not depend on apps`);
      }
    }
    for (const filePath of await sourceFiles(workspace.directory)) {
      const source = await readFile(filePath, "utf8");
      for (const specifier of moduleSpecifiers(source)) {
        const resolved = path.resolve(path.dirname(filePath), specifier);
        if (isWithin(path.join(root, "apps"), resolved)) {
          violations.push(formatViolation(root, filePath, specifier, "packages must not depend on apps"));
          continue;
        }

        const imported = parseBareSpecifier(specifier);
        if (imported && appsByName.has(imported.packageName)) {
          violations.push(formatViolation(root, filePath, specifier, "packages must not depend on apps"));
        }
      }
    }
  }

  return violations;
}

async function discoverWorkspaces(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }

  const workspaces = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const workspaceDirectory = path.join(directory, entry.name);
    let manifest;
    try {
      manifest = JSON.parse(await readFile(path.join(workspaceDirectory, "package.json"), "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    if (typeof manifest.name === "string" && manifest.name.length > 0) {
      workspaces.push({ directory: workspaceDirectory, manifest, name: manifest.name });
    }
  }
  return workspaces;
}

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) files.push(...await sourceFiles(path.join(directory, entry.name)));
    } else if (entry.isFile() && sourceExtension.test(entry.name)) {
      files.push(path.join(directory, entry.name));
    }
  }
  return files;
}

function moduleSpecifiers(source) {
  const specifiers = [];
  const pattern = /\b(?:from\s*|import\s*(?:\(\s*)?|require\s*\(\s*)["']([^"']+)["']/g;
  for (const match of source.matchAll(pattern)) specifiers.push(match[1]);
  return specifiers;
}

function declaredWorkspaceDependencies(manifest) {
  return new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.devDependencies ?? {}),
    ...Object.keys(manifest.optionalDependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
  ]);
}

function parseBareSpecifier(specifier) {
  if (specifier.startsWith(".") || specifier.startsWith("/") || specifier.startsWith("node:")) return undefined;
  const parts = specifier.split("/");
  const packagePartCount = parts[0].startsWith("@") ? 2 : 1;
  if (parts.length < packagePartCount) return undefined;
  const packageName = parts.slice(0, packagePartCount).join("/");
  const subpath = parts.length === packagePartCount ? "." : `./${parts.slice(packagePartCount).join("/")}`;
  return { packageName, subpath };
}

function isExported(exportsField, requestedSubpath) {
  if (exportsField === undefined || exportsField === null) return false;
  if (typeof exportsField === "string" || Array.isArray(exportsField)) return requestedSubpath === ".";
  if (typeof exportsField !== "object") return false;

  const keys = Object.keys(exportsField);
  const hasSubpathKeys = keys.some((key) => key.startsWith("."));
  const exportKeys = hasSubpathKeys ? keys.filter((key) => key.startsWith(".")) : ["."];
  return exportKeys.some((key) => {
    if (key !== requestedSubpath && !matchesExportPattern(key, requestedSubpath)) return false;
    return hasExportTarget(exportsField[key]);
  });
}

function hasExportTarget(target) {
  if (typeof target === "string") return target.length > 0;
  if (Array.isArray(target)) return target.some(hasExportTarget);
  if (target === null || typeof target !== "object") return false;
  return Object.values(target).some(hasExportTarget);
}

function matchesExportPattern(exportKey, requestedSubpath) {
  const wildcardIndex = exportKey.indexOf("*");
  if (wildcardIndex < 0) return false;
  const prefix = exportKey.slice(0, wildcardIndex);
  const suffix = exportKey.slice(wildcardIndex + 1);
  return requestedSubpath.startsWith(prefix)
    && requestedSubpath.endsWith(suffix)
    && requestedSubpath.length >= prefix.length + suffix.length;
}

function isWithin(directory, target) {
  const relative = path.relative(directory, target);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
}

function formatViolation(root, filePath, specifier, reason) {
  return `${path.relative(root, filePath)}: import "${specifier}"; ${reason}`;
}
