---
id: AgDR-0001
timestamp: 2026-12-21T08:45:00Z
agent: claude
model: claude-opus-5-5
trigger: user-prompt
status: executed
---

# Sandbox CI: one test job on GitHub-hosted Linux

> In the context of a public test app for ApexYard hosted runs, facing the need for a green CI result on each run PR, I decided to run `npm test` in one GitHub Actions job on `ubuntu-latest`, to achieve a cheap and fast check, accepting that the job tests only the unit tests.

## Context

- Hosted runs on staging end with a PR that needs green CI.
- The repository is public, so Linux runner minutes are free.
- The app has no dependencies. `node --test` needs no install step.

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| One `npm test` job on `ubuntu-latest` | Free on a public repo, fast, no secrets | Unit tests only |
| A matrix of Node versions and systems | Wider cover | Slower, and macOS runners cost money |
| No CI | No cost | A run could not show green CI |

## Decision

Chosen: **one `npm test` job on `ubuntu-latest`**, because it gives the run PRs a real CI result at no cost, and the token has read access only.

## Consequences

- Each PR and each push to any branch runs the unit tests. Until 30 December 2026, a push started them only on `main`.
- The workflow token has `contents: read` only.
- No macOS runner is used.

## Artifacts

- `.github/workflows/test.yml`
