# Agent Note: Linux-only CI

Status: implemented

## Problem

The upstream platform policy ran Windows (native and Wine), macOS, and Linux lanes. This repository targets Linux only, and the shared hosted macOS arm64 pool cancelled queued jobs outright ("The job was not acquired by Runner of type hosted even after multiple attempts" under "capacity constraints"), so macOS lanes burned retries without producing evidence.

## Decision

Every push- and pull-request-triggered workflow runs Linux runners only (`ubuntu-latest`, `ubuntu-24.04`, `ubuntu-24.04-arm`):

- `ci-master.yml` passes `node24-linux-arm64` alone to the Python runtime workflow, drops the Wine `windows` job, and keeps the runner benchmarks on Linux lanes.
- `sandbox.yml` drops the Seatbelt (macOS) e2e leg and the `unit-darwin` job.
- `build-exe-for-python-sdk.yml` supports only the Linux targets; the release callers (`python-release.yml`) request Linux targets.
- `node-addon-system.yml` derives its CI matrix from `prebuilds.json` but filters platform packages to Linux; the release workflow keeps building every platform package.

macOS and Windows artifacts stay publishable through release workflows; CI no longer exercises them.

This decision supersedes the cross-platform platform policy in [the serial cross-platform CI reference](../../archived/process/2026-07-21-serial-cross-platform-ci-reference.md) for this repository; that note remains the upstream rationale record.

## Alternatives considered

- **Keep macOS lanes with retries** - rejected: hosted macOS arm64 capacity cancelled queued jobs repeatedly on this repository's schedule, so retries produced cancelled, not completed, evidence.
- **Cross-compile macOS/Windows targets on Linux** - rejected: CI exists to prove behavior on the target platform, and cross-built binaries would verify packaging, not runtime.

## Consequences

Platform-specific regressions (Seatbelt semantics, darwin unit parity, Wine process behavior) can merge without CI noticing. The Linux lanes keep the full unit, e2e, sandbox, and runtime coverage this repository consumes.
