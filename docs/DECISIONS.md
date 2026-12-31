# Decisions

## 2026-12-31 — Fork baseline, publish guard, and SSRF hardening

- **Context**: `antigravity-plugin-context-mode` is zero-dependency Node 22+ with 104 passing Windows tests, but `publish.yml` lacks a repo guard and `lib/tools.js` `fetchUrlText()` lacks redirect/host validation.
- **Decision**: Fork as isolated maintenance copy (not installed globally), guard `publish.yml`, harden `fetchUrlText()`, preserve upstream `CHANGELOG.md`, and add fleet CI/CodeQL/upstream checks.
- **Consequence**: Upstream sync stays minimal and auditable via `docs/DIVERGENCE.md`.
