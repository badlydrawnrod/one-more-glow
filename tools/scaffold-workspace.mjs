import { access, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const [kind, name, ...extra] = process.argv.slice(2);

if (kind === "--help" || kind === "-h" || process.argv.length === 2) {
  console.log("Usage: npm run create:app -- <name>\n       npm run create:library -- <name>");
  process.exit(0);
}

if (!new Set(["app", "library"]).has(kind) || !name || extra.length > 0) {
  console.error("Choose `app` or `library` and provide one lowercase kebab-case name.");
  process.exit(1);
}

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
  console.error(`Invalid workspace name "${name}". Use lowercase letters, numbers, and single hyphens.`);
  process.exit(1);
}

const directory = resolve(kind === "app" ? "apps" : "packages", name);
try {
  await access(directory);
  console.error(`Workspace directory already exists: ${kind === "app" ? "apps" : "packages"}/${name}`);
  process.exit(1);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const title = name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
const packageName = kind === "library" ? `@one-more-glow/${name}` : name;
const files = kind === "app" ? appFiles() : libraryFiles();

await mkdir(directory, { recursive: true });
for (const [relativePath, contents] of Object.entries(files)) {
  const target = resolve(directory, relativePath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents.replaceAll("{{title}}", title).replaceAll("{{name}}", name).replaceAll("{{packageName}}", packageName));
}

console.log(`Created ${kind} workspace at ${kind === "app" ? "apps" : "packages"}/${name}.`);
console.log("Next: fill in its README and proposed spec, then add it to the root README and architecture.");
console.log("Run npm install after adding the workspace to refresh the workspace lockfile.");
if (kind === "app") {
  console.log(`Include ${packageName} in the root check, build, and test commands. Add Pages configuration only if you choose to publish it.`);
  console.log(`Start it with: npm run dev --workspace=${packageName}`);
} else {
  console.log(`Include ${packageName} in the root check, build:libraries, and test commands.`);
  console.log("Run npm install after adding dependencies.");
}

function appFiles() {
  return {
    "package.json": `${JSON.stringify({
      name: packageName,
      private: true,
      type: "module",
      scripts: {
        dev: "vite",
        check: "tsc --noEmit",
        build: "npm run check && vite build",
        test: "node --test",
        preview: "vite preview",
      },
    }, null, 2)}\n`,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{title}}</title>
  </head>
  <body>
    <main id="app"></main>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
    "tsconfig.json": `${JSON.stringify({
      compilerOptions: {
        target: "es2023",
        module: "esnext",
        lib: ["ES2023", "DOM"],
        types: ["vite/client"],
        skipLibCheck: true,
        moduleResolution: "bundler",
        verbatimModuleSyntax: true,
        noEmit: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        erasableSyntaxOnly: true,
        noFallthroughCasesInSwitch: true,
      },
      include: ["src"],
    }, null, 2)}\n`,
    "src/main.ts": `import "./style.css";

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("App root was not found.");

app.innerHTML = ` + "`<h1>{{title}}</h1><p>Replace this with the app's first useful task.</p>`" + `;
`,
    "src/style.css": `:root {
  color: #f5f5f5;
  background: #171717;
  font: 16px/1.5 system-ui, sans-serif;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
}
`,
    "README.md": `# {{title}}

## Run the app

From the repository root, run:

\`\`\`sh
npm run dev --workspace={{name}}
\`\`\`

Open the local address printed by Vite.

## Try it

TODO: Describe the first useful thing a person can do in this app.

## Common tasks

TODO: Add short instructions for the tasks users need to complete.

## Specification

See [the app specification](docs/specs/SPEC.md) for behavior and decisions.
`,
    "docs/specs/SPEC.md": `# {{title}} specification

## Status

Proposed. Replace this starter with behavior the developer has accepted.

## Purpose

TODO: Describe who this app is for and what they can do.

## Behavior

TODO: Record observable behavior worth preserving.

## Verification

TODO: Describe how to check the important user scenarios.
`,
  };
}

function libraryFiles() {
  return {
    "package.json": `${JSON.stringify({
      name: packageName,
      version: "0.0.0",
      type: "module",
      files: ["dist"],
      exports: { ".": { types: "./dist/index.d.ts", import: "./dist/index.js" } },
      scripts: {
        check: "tsc --noEmit -p tsconfig.json",
        build: "tsc -p tsconfig.build.json",
        test: "node --test",
      },
    }, null, 2)}\n`,
    "tsconfig.json": `${JSON.stringify({
      compilerOptions: {
        target: "ES2023",
        module: "NodeNext",
        moduleResolution: "NodeNext",
        strict: true,
        noEmit: true,
        skipLibCheck: true,
      },
      include: ["src", "tests"],
    }, null, 2)}\n`,
    "tsconfig.build.json": `${JSON.stringify({
      extends: "./tsconfig.json",
      compilerOptions: { noEmit: false, declaration: true, outDir: "dist", rootDir: "src" },
      include: ["src"],
    }, null, 2)}\n`,
    "src/index.ts": `// Export the library's supported public API from this file.\n`,
    "README.md": `# {{title}}

{{packageName}} is a reusable library for TODO: describe its purpose.

## Get started

TODO: State what the example does and any setup it needs.

\`\`\`ts
import { yourPublicApi } from "{{packageName}}";

// Replace this with a working example of the library's first useful task.
yourPublicApi();
\`\`\`

## Common tasks

TODO: Add task-focused guidance where it helps.

## API and behavior

See [the library specification](docs/specs/SPEC.md) for the supported API and
behavior. Add API facts here when a short summary helps readers use the library.
`,
    "docs/specs/SPEC.md": `# {{title}} specification

## Status

Proposed. Replace this starter with behavior the developer has accepted.

## Purpose

TODO: Describe the library's responsibility and intended callers.

## Public API and behavior

TODO: Record observable contracts worth preserving.

## Verification

TODO: Describe how to check important caller scenarios.
`,
  };
}
