# Engineering principles

## Philosophy

Following Dave Farley’s *Modern Software Engineering*, optimise for learning and for managing complexity.

Work in small, observable steps. Use fast feedback, experiments and evidence to discover what works, and update decisions as understanding improves.

Following John Ousterhout’s *A Philosophy of Software Design*, treat complexity as a central design concern. Aim for software that is easy to understand and change, and for modules that provide useful capabilities behind clear, simple interfaces.

Keep the engineering practices understandable too. Add guidance or automation when it helps, and simplify or remove it when its cost exceeds its value.

Minimise dependence on tacit knowledge. Contributors should not need to know the history of the repository to make changes consistent with its intent, architecture and engineering standards. Make relevant knowledge discoverable and correct practices straightforward. Prefer mechanical enforcement over written guidance where practical. Make it easy for contributors to find the relevant context, make a change and check the result.

Reduce what contributors need to know, not merely what they need to remember.

## Design

- Prefer simple values, explicit state ownership and visible dependencies.
- Use stable contracts and straightforward control flow; avoid speculative generalisation and elaborate type-level programming.
- Write clear, idiomatic TypeScript that expresses meaningful constraints and catches mistakes. Prefer straightforward types and inference; avoid assertions that bypass useful checking and type-level complexity that makes code harder to understand. Apply language idioms with judgement: preserve cohesive modules, clear responsibilities and deliberate boundaries. See Dan Vanderkam’s *Effective TypeScript* and the [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro) for further guidance.
- Handle errors at clear boundaries and optimise based on evidence.

## Public APIs

Keep public APIs small and deliberate. Do not expose implementation-specific types through backend-independent contracts or expand shared interfaces for one implementation. Avoid breaking changes unless justified.

## Modules and dependencies

Give each module a clear responsibility and a simple, deliberate interface. Following John Ousterhout’s *A Philosophy of Software Design*, aim for modules that provide substantial useful functionality while hiding implementation decisions and complexity that callers do not need to manage.

Design boundaries around responsibilities and knowledge, not just file size. Avoid splitting a cohesive operation across modules when doing so exposes more details or makes the behavior harder to follow. A small interface is valuable when it makes the module easier to use; do not minimise the number of methods at the expense of clarity.

Depend on stable abstractions, avoid circular dependencies and do not import implementation details across component boundaries. Introduce a component when it creates a meaningful boundary, and assess whether its interface and dependencies reduce complexity for the system as a whole.

## Testing

Test deterministic, observable behavior at stable boundaries. Test internal invariants only when useful, and share contract tests when multiple implementations must preserve the same behavior. Avoid tests tied to incidental implementation details.

## Complexity

An abstraction or dependency must justify its maintenance cost. Do not add frameworks, factories, registries, dependency-injection systems or configuration layers without a concrete requirement. Prefer small duplication to the wrong abstraction; use standard language and browser APIs where practical.

## Work and documentation

| Artifact | What it answers | Where it belongs |
| --- | --- | --- |
| **Objective** | What should be better when this work is done, and for whom? | In the request, issue, or active plan. A sentence in prose can be enough. |
| **Plan** | How will we achieve the objective, check the result, and resume the work? | In a temporary [active plan](../plans/README.md) when sequencing or handoff warrants one. |
| **Specification** | What behavior should a user, caller, or maintainer be able to rely on? | In the owning app's or package's `docs/specs/`, or in root `docs/specs/` for shared behavior. Use `SPEC.md` as the entry point. |
| **Architecture** | What owns each responsibility, where are the boundaries, and why do they matter? | In [repository architecture](architecture.md) for shared structure and in the owning app or package for local boundaries. |
| **README** | What does the project contain, how can someone run or use it, and what is published? | The root [README](../README.md) introduces the repository and its apps, libraries, commands, and publications. Every reusable library under `packages/` has its own README with a short usage guide; apps have their own README with run and user instructions. Keep detailed behavior and API contracts in the owning specs. |

When a change affects the project's overview, review the root README. This
includes adding, removing or renaming an app or package; changing workspace
commands or published apps; and introducing or changing a reusable library's
user-facing purpose or usage. Update affected sections and remove stale
references so the README reflects the current workspace.

When adding a workspace, start with the matching scaffold:
`npm run create:app -- <name>` or `npm run create:library -- <name>`. It creates
the workspace starter, README, and proposed `docs/specs/SPEC.md`. Complete the
README and spec, then follow the scaffold's printed steps to add the workspace
to root commands, the root README, and architecture. Apps are not published by
default; update the Pages publication list only when publication is intended.

For an app README, explain how to run it and how to try its first useful task.
For a library README, use [Diátaxis](https://diataxis.fr/) to separate a
first-use example, task guidance, API facts and explanation where each helps;
a README does not need all four kinds of content. For both, use the
[ISO 24495-1 plain-language principles](https://www.iso.org/standard/78907.html)
to help readers find, understand and use the information: choose clear,
task-focused headings, familiar words, short paragraphs and examples with
their prerequisites and purpose nearby. Link to specs for complete behavior
and API contracts instead of repeating them. The command
`npm run check:repo-conventions` checks that each workspace has a README and
specification, that each README links to its spec and from the root README, and
that root check/build/test commands include the workspace. It also checks for
a TypeScript usage example in library READMEs. Review organization and clarity
with the intended reader; structural checks cannot establish those qualities.

### Objectives and verification

Start with the agreed objective and identify what would show that it has been
achieved. Use observable success criteria where people could reasonably
interpret the objective in different ways. Account for any relevant behavior
that users or callers already rely on. An agreed objective is enough to start
work on the relevant spec when no spec covers it. Record new behavior as
proposed unless the developer has explicitly accepted it; follow the
[specification rules](#specifications).

Choose checks that exercise the intended outcome. Use automated checks for
repeatable contracts and regressions. Use a manual walkthrough when judging
the presentation or trying real hardware is part of the evidence. Name the
setup and expected result for important scenarios. Keep reusable verification
scenarios in the spec or test suite.

### Verification evidence

To mark a checkpoint passed or claim a change verified, record the checked
state, commands and outcomes in the work item, active plan or change
description. For a review or manual check, name the files or scenarios
covered, relevant setup and what you observed. Identify failed, skipped,
unavailable or outstanding checks. A checkpoint stays open until current
evidence shows it passed. Limit final verification claims to the criteria
that evidence covers.

- **CI or clean checkout.** Cite the CI job and its checked-out commit (a PR
  run can check a merge commit), or record the local commit after confirming
  the checkout is clean, including untracked inputs.
- **Local changes.** Run `npm run --silent verification:tree` before the check
  or review and record the tree ID. It writes Git objects locally, preserving
  the index and working files. It covers Git's view of tracked working
  files and non-ignored untracked files. Identify any additional inputs the
  result depends on, such as an ignored fixture or a generated build tested
  in a browser. Keep inputs stable during the check.

Before relying on an earlier result, compare its state with the candidate.
Capture the current tree with the same command. For example,
`git diff --exit-code <checked-tree> <current-tree> -- <paths>`
returns zero for unchanged paths. Omit the path filter to compare everything.
Include the check, its inputs, shared dependencies, configuration and
applicable criteria in that comparison. If a
change could affect the result or its interpretation, repeat the affected
check or review before making the claim. For unrelated changes, retain the
original evidence and state briefly why it still applies. If the old tree is
unavailable and applicability cannot be established, repeat the check.

CI logs and change descriptions can hold evidence outside the checked tree.
An edit that only records a result leaves that result applicable unless the
record itself was under review. Changes to criteria or code in the same
document still need assessment.

### Specifications

#### When to write or update a spec

Before implementing new behavior or a changed contract, create or update its
spec as the durable record of what users, callers, or maintainers can rely on.
A plan can help develop the behavior and spec. For example, document a game's
rules and controls, a library's public API behavior, or an app's
publication and offline behavior. Include edge cases when callers or users
depend on them. A spec can also capture a proposal that needs a decision
before implementation; label it **Proposed**.

First look for an existing spec in the owning app's or package's `docs/specs/`
and, for shared behavior, the [cross-app index](specs/SPEC.md). For repository
tooling or guidance, consult the relevant root documentation. Update the
relevant capability when it already covers the behavior. Add a capability or
separate spec, linked from the owning `SPEC.md`, when the behavior needs its
own space. Put shared
behavior in root `docs/specs/`. A new workspace starts with a proposed spec
from its scaffold.

A spec is usually unnecessary for a refactor that preserves behavior, a typo
fix, a one-off investigation, or an internal implementation detail that is
not a contract. Use tests for repeatable checks, a plan for temporary steps,
and architecture guidance for lasting ownership and dependency decisions.
If a bug fix restores a behavior already specified, update the spec only if
its contract needs clarification; if the intended behavior is not recorded
and needs to be preserved, document it in the appropriate spec.

Start from the agreed objective, and develop the spec before implementing new
behavior or a changed contract. Update it as lasting behavior and decisions
become clearer during the work.
Describe intent, observable rules, and rationale a future maintainer needs.
Specify controls, values, or mechanisms when they are part of an agreed
contract.

#### Acceptance and status

Consult any relevant spec when changing behavior. Only the developer can accept
a specification or a change to accepted requirements. An agent may record
**Accepted** only when the developer has explicitly approved the relevant
behavior; identify that decision and its scope in the spec or work item. Use
approval already given without asking again. Discussion, an agent's review,
implementation instructions, passing checks or a merge do not by themselves
establish acceptance. If acceptance is unclear, keep the affected behavior
**Proposed** and ask the developer when the decision is needed.

An explicit request to implement behavior authorizes that work, but does not
by itself accept the behavior as a lasting requirement. A proposal in a spec
is not, by itself, an instruction to implement it. An explicit request can
authorize work on a proposed or deferred capability; retain its status unless
the developer separately accepts the requirements. If the request conflicts
with an accepted requirement or leaves the intended change unclear, resolve
that conflict before changing the contract.

Capture newly agreed, lasting behavior in the relevant spec, including decisions
learned through implementation and subsequently approved by the developer.
Keep proposed changes distinct from existing accepted requirements and preserve
unrelated open questions.

Mark maturity at the capability or section level where it matters.

- **Proposed** is a candidate for discussion.
- **Accepted** is behavior explicitly approved by the developer that guides implementation.
- **Deferred** is intentionally postponed.
- **Superseded** has been replaced by another decision. Link to its replacement.

Keep those decisions distinct from implementation and verification. Record
whether an accepted capability is implemented, partial, or still pending.
Identify experiments and meaningful verification gaps separately. Keep these
notes brief and update them when implementation or coverage changes.

### Architecture

Document component responsibilities, public entry points, dependency
direction, and important constraints on how components fit together. Explain
the reasoning where it helps future changes respect the boundary. Update the
architecture with a lasting change to those decisions or to the repository
structure. Routine implementation edits need an architecture update only if
they change something the document claims about the system.
