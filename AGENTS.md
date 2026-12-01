# AGENTS.md

Kinetick Harness is an all-plugin Cordis agent harness. Read [docs/architecture.md](docs/architecture.md) before
changing `packages/`, and [docs/testing.md](docs/testing.md) before changing tests.

## Repository layout

```
apps/        desktop shell, desktop Host, CLI, web
packages/    @kinetick-labs/kh-<pkg> workspaces at packages/<group>/<pkg>/ (README: packages/README.md)
vendor/      vendored Cordis and third-party sources
native/      node-addon sources
snapshots/   recorded-session replay fixtures
.agents/     agent skills and decision notes
docs/        architecture, testing, and cookbooks
```

## Commands

```sh
pnpm install             # node ^24.22.3 || >=26.13.1
pnpm run test            # unit tests
pnpm run test:coverage    # per-file 100% coverage gate
pnpm run typecheck
pnpm run lint
pnpm run build            # artifacts + build check
pnpm kh --profile headless "task"   # run one task from source
```

### Run relevant checks locally

Match evidence to the surface: focused behavior tests, recorded-session snapshots for model-visible changes,
`doc-sync` for docs. CI owns the exhaustive matrix; do not default to the full suite before a push.

- `pnpm run test:coverage`, not `pnpm run test`, is the coverage gate.
- Develop with `build:artifacts`; run `build:check` before claiming completion.
- Every gate above is enforced by the `ci-static` lane of `scripts/run-gates.ts`.

## Conventions

- Packages are `@kinetick-labs/kh-<name>`; vendored packages keep their own scope. ESM everywhere
  (`"type": "module"`), package names across packages, `.ts` extensions in relative imports.
- **Trust TypeScript at typed same-process boundaries.** Validate at parser, config, durable-file, worker,
  process, and wire boundaries only.
- **No new assertions to `unknown`**; narrow with a typed value or a guard instead.
- Every module and export carries concise JSDoc; function-like exports include `@param`/`@returns`.
- Errors are typed and structured, with an actionable message; never include file contents or secrets.
- Files end with exactly one trailing newline.
- Client UI copy is locale-owned: route product text through typed dictionaries, never hardcode it.
- Tests describe behavior; change obsolete behavior with its tests and explain why in the PR.
- Keep comments local: do not restate code or narrate control flow.

## Telemetry

This fork ships no telemetry, product analytics, or anonymous identity packages. Do not reintroduce them, and do
not add a dependency that phones home.
