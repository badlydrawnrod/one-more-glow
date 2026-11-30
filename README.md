# One More Glow

One More Glow is a TypeScript repository using npm workspaces to manage its
apps and reusable libraries. It contains a drawing library, a shared keyboard
and gamepad input library, a rendering workbench, and three games.

[Try an app online](#try-an-app-online) ·
[Run an app locally](#run-an-app-locally) ·
[Making changes](#making-changes) ·
[Use the drawing library](#use-the-drawing-library) ·
[Use the input library](#use-the-input-library)

## Try an app online

- [Play Very Angry Robots](https://badlydrawnrod.github.io/one-more-glow/very-angry-robots/)
  and fight robots as you move through connected rooms.
- [Open Test Card](https://badlydrawnrod.github.io/one-more-glow/test-card/)
  to see how the renderer draws lines, curves, and bright points. Switch to
  **Canvas & Environment** to check sizing and clipping on your display.

## Run an app locally

Use Node.js 22.12 or later with npm. In a local checkout, open a terminal in
the folder containing this README and run these commands.

```sh
npm install
npm run dev
```

Run `npm install` again after adding an app or library, or changing its
dependencies, so npm updates the workspace links and lockfile.

Open the local URL printed in the terminal. The diagnostics app opens on
**Canvas & Environment**. To see the Test Card, open **Renderer & Performance**
and select **Test card**. See the [diagnostics guide](apps/diagnostics/README.md)
for links that open each study directly.

To start a game, run its command from the same folder and open the URL it prints.

| Game | Command |
| --- | --- |
| [Asteroids](apps/asteroids-demo/README.md) | `npm run dev:asteroids` |
| [Gyruss](apps/gyruss-demo/README.md) | `npm run dev:gyruss` |
| [Very Angry Robots](apps/very-angry-robots/README.md) | `npm run dev:robots` |

## Making changes

Start by describing what you want to improve and how you will know it worked.
Then choose the path that fits: ask for help, or make the change yourself.

> [!NOTE]
> **Engineering for the unfamiliar contributor**
>
> This repository is designed to support contributors who have little or no prior knowledge of its history, whether they are interns, early-career developers, experienced developers joining the project, or coding agents.
>
> We aim to make intent discoverable, correct engineering practices straightforward, and violations of established constraints difficult.
>
> Rather than relying on accumulated tacit knowledge, we preserve intent through durable specifications, explicit architectural boundaries, repeatable procedures and mechanical enforcement.
>
> These are good software engineering practices, not merely accommodations for AI.

### Ask for a change

Start a Codex chat or [open a GitHub issue](https://github.com/badlydrawnrod/one-more-glow/issues/new).
Describe in your own words what you’re trying to do and what you’d see or be
able to do if it worked. For example:

> When part of the diagnostics test card disappears, I want to know whether
> scrolling will reveal it or whether the test area is clipping it. I’d like
> to try both cases and see the right explanation on-screen and in the copied
> report.

| If you’re starting with… | What to ask for | What you can expect |
| --- | --- | --- |
| Something broken | Say what you expected and what happened. Include steps to reproduce if you have them. | A verified fix or an explanation of what’s blocking it. |
| A clear improvement | Describe the outcome you want and give an example of success. | A checked change, with lasting behavior recorded in the spec where it matters. |
| A sense that something is off | Ask for a review and describe where it feels confusing or falls short. | Findings and options you can use to decide what to change. |
| An idea for a new app | Say who it’s for and what they should be able to do in the first version. Mention if you also want to [publish it](#publish-an-app). | An app you can run locally, with instructions for trying the first scenario. |

See [work and documentation](docs/engineering.md#work-and-documentation) for
how changes are planned, checked, and documented. The
[skills catalog](docs/skills.md) lists focused reviews and automated safeguards.

### Make a change

If you are implementing the change yourself:

1. Find the relevant app or library in [Repository layout](#repository-layout)
   or the app and library links above; its README links to its specification.
   Check the [cross-app specifications](docs/specs/SPEC.md) for shared behavior.
2. For new behavior, write or update the spec before implementing it. The spec
   is the lasting record of the behavior; a plan can help develop it. Check for
   overlapping active work and whether a plan is useful in the
   [plan guide](plans/README.md). See [when to write or update a spec](docs/engineering.md#when-to-write-or-update-a-spec)
   and the [acceptance rules](docs/engineering.md#acceptance-and-status).
3. Follow the applicable [engineering guidance](docs/engineering.md) and
   consult the [architecture](docs/architecture.md) when changing boundaries
   or dependencies. Make the change, choose checks that demonstrate the outcome, and record
   their results as described in [verification evidence](docs/engineering.md#verification-evidence).
   Find commands in [Repository commands](#repository-commands). Update the
   affected documentation and specs according to [work and documentation](docs/engineering.md#work-and-documentation).

## Use the drawing library

Import the public API from `one-more-glow` and draw through `DrawingContext`.
The package includes a WebGL2 renderer, shape helpers, display settings and
segment text. Start with the [package guide](packages/one-more-glow/README.md)
for a first drawing and common tasks. The
[specification index](packages/one-more-glow/docs/specs/SPEC.md) links to the
full drawing contracts. Try display settings and text in the diagnostics app's
**Display profile** and **Segment text** studies.

## Use the input library

Import `InputDevices` from `@one-more-glow/game-input` to read keyboard and
gamepad state once per frame. Apps adapt browser input and map device state to
their own controls. See the [package guide](packages/game-input/README.md) for
a working example and common tasks, and the
[specification](packages/game-input/docs/specs/SPEC.md) for the full frame
contract and input behavior.

## Publish an app

The [GitHub Pages site](https://badlydrawnrod.github.io/one-more-glow/) hosts
Very Angry Robots and Test Card. To publish another app, add it to
[`tools/pages-publication.mjs`](tools/pages-publication.mjs) and give it a
public route, a web app manifest, and a service worker. See the
[publication requirements](docs/specs/github-pages-pwa.md) for the assets and
checks each app needs.

### Preview the site locally

Build the site from the repository root, then start the preview server.

```sh
PAGES_BASE=/ npm run build:pages
npm exec vite -- preview --outDir .pages-output
```

Open the URL printed in the terminal. The landing page links to Very Angry
Robots and Test Card. Open both links to check that the apps load.

### Deploy the site

Before the first deployment, select **GitHub Actions** under **Settings → Pages**
in the repository. Pushes to the default branch deploy automatically. To
deploy a specific branch, select it in a manual workflow run. Pull requests
build and upload the site for validation.

The Pages workflow uses the repository path as `PAGES_BASE`, for example
`/one-more-glow/`. To publish at the root of a custom domain, set the
repository Actions variable `PAGES_BASE` to `/`. Each app's Vite base combines
this path with its `APP_ROUTE`.

## Repository commands

Run these commands from the repository root.

### Run and preview

| Command | Purpose |
| --- | --- |
| `npm run create:app -- <name>` | Create a starter app registered as an npm workspace. |
| `npm run create:library -- <name>` | Create a starter library registered as an npm workspace. |
| `npm run dev` | Build both libraries and start diagnostics. |
| `npm run dev:asteroids` | Build both libraries and start Asteroids. |
| `npm run dev:gyruss` | Build both libraries and start Gyruss. |
| `npm run dev:robots` | Build both libraries and start Very Angry Robots. |
| `npm run preview` | Preview the production diagnostics build. |
| `npm run preview:asteroids` | Preview the production Asteroids build. |
| `npm run preview:gyruss` | Preview the production Gyruss build. |
| `npm run preview:robots` | Preview the production Very Angry Robots build. |

### Check and test

| Command | Purpose |
| --- | --- |
| `npm run check` | Check repository conventions and workspace boundaries, build both libraries, type-check all apps, and run all behavioral tests. |
| `npm run check:repo-conventions` | Check app and library READMEs, specs, root links and command coverage, plus skill metadata and repository tool placement. |
| `npm run check:boundaries` | Check that apps use library exports and that apps and libraries follow workspace dependency boundaries. |
| `npm run verification:tree` | Print the Git tree ID for local [verification evidence](docs/engineering.md#verification-evidence), including uncommitted source. |
| `npm run check:asteroids` | Build both libraries and type-check Asteroids. |
| `npm run check:gyruss` | Build both libraries and type-check Gyruss. |
| `npm run check:robots` | Build both libraries and type-check Very Angry Robots. |
| `npm test` | Run workspace boundary regression tests and behavioral tests for libraries and apps. |
| `npm run test --workspace=@one-more-glow/game-input` | Run the device-state contract tests. |
| `npm run test --workspace=diagnostics` | Run the diagnostics sizing and frame-timing tests. |
| `npm run test --workspace=asteroids-demo` | Run the Asteroids simulation and input tests. |
| `npm run test --workspace=gyruss-demo` | Run the Gyruss input adapter and mapping tests. |
| `npm run test --workspace=very-angry-robots` | Run the Very Angry Robots tests. |
| `npm run pr:merge [-- --title <title>] [--body-file <file>]` | Push the current branch, open a PR with the supplied title and description, watch its checks, then squash-merge it. Without `--title`, the title is filled from commits. The description must include non-empty **Summary** and **Verification** sections; see the [prepare-pr skill](.agents/skills/prepare-pr/SKILL.md). |

The PR description can come from stdin when `--body-file` is omitted, for
example `cat pr-description.md | npm run pr:merge` or
`npm run pr:merge < pr-description.md`.

### Build

| Command | Purpose |
| --- | --- |
| `npm run build` | Build both libraries and all production apps. |
| `npm run build:libraries` | Build the drawing and game input packages. |
| `npm run build:asteroids` | Build both libraries and production Asteroids app. |
| `npm run build:gyruss` | Build both libraries and the production Gyruss app. |
| `npm run build:robots` | Build both libraries and production Very Angry Robots app. |
| `npm run build:pages` | Build the apps selected for GitHub Pages and assemble the site in `.pages-output/`. |

### Add an app or library

Choose a lowercase, hyphenated name. From the repository root, run one of:

```sh
npm run create:app -- my-game
npm run create:library -- text-tools
```

The app is created under `apps/`; the library is created under `packages/` with
an `@one-more-glow/` package name. Both starters include a manifest, source
files, README and proposed specification. Explain how to run and try the app,
or give the library a working TypeScript example and task guidance. Complete
the spec, and keep unaccepted behavior marked Proposed. Follow the
[documentation guidance](docs/engineering.md#work-and-documentation).

Then finish the workspace integration:

- Add the app to the root `check`, `build` and `test` commands. Add convenient
  run, check, build and preview commands as needed, and list them in this
  README.
- Add the library to the root `check`, `build:libraries` and `test` commands.
- Link its README from this README and describe its responsibility in
  [repository architecture](docs/architecture.md).
- Run `npm install` to update the workspace lockfile. If you intend to publish
  an app, follow the [publication requirements](docs/specs/github-pages-pwa.md);
  adding an app does not publish it automatically.

Run `npm run check` and `npm run build` to check the root workflows, tests and
production builds.

## Repository layout

- [`apps/`](apps/) contains the demos and the diagnostics app. Each app owns
  its behavior and imports libraries by package name.
- [`packages/one-more-glow/`](packages/one-more-glow/) contains the reusable
  drawing library, its [package guide](packages/one-more-glow/README.md),
  tests, and specifications. The library build writes
  JavaScript and TypeScript declarations to `packages/one-more-glow/dist/`.
- [`packages/game-input/`](packages/game-input/) contains the reusable keyboard
  and gamepad device-state library, consumed by Diagnostics, Asteroids, Gyruss,
  and Very Angry Robots. See its [package guide](packages/game-input/README.md)
  and [specification](packages/game-input/docs/specs/SPEC.md).
- [Repository architecture](docs/architecture.md) explains which parts of the
  repository own each responsibility and how they depend on one another.
