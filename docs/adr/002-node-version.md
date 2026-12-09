# ADR 002: Node.js version — Node 22

* **Status:** Accepted
* **Superseded decision:** None
* **Date:** 05/12/2026
* **Authors:** Andrej

## Context
The developers' machines, the Docker images and the CI must all run the same Node.js version, otherwise code can work in one place and fail in another. At the time of this decision, the documentation stated "Node 20+", the Dockerfiles used `node:22-alpine`, and developers had various local versions installed (up to Node 26).

Node.js publishes a new major version every six months; even-numbered versions become Long-Term Support (LTS) releases, maintained for about 30 months. The project ends with a defense at the end of January 2027.

## Options Considered
* **Option 1: Node 22** (LTS, in maintenance, end of life around April 2027)
  * **Pros:** already used by the Dockerfiles, so no change to the images; supported by every tool of the stack (NestJS, Prisma, Vite, Expo) for a long time; supported until after the defense.
  * **Cons:** the oldest supported LTS; reaches end of life a few months after the project, so any continuation would require an upgrade.
* **Option 2: Node 24** (LTS, in maintenance, end of life around April 2028)
  * **Pros:** supported for longer; widely supported by the stack.
  * **Cons:** requires updating the Dockerfiles and re-checking the builds, for no functional gain within the project's timeline.
* **Option 3: Node 26** (Active LTS since October 2026)
  * **Pros:** newest LTS, longest support; already installed on some developers' machines.
  * **Cons:** recently promoted to LTS, so libraries of the stack may still have compatibility issues; any such issue would be found by us, under a fixed deadline.

## Decision
We use **Node 22**.

It is what the Docker images already run, it is supported until after the defense, and it carries no compatibility risk. The version is pinned in `.nvmrc` at the repository root and enforced with `"engines": { "node": ">=22" }` in each application's `package.json`. The CI reads the version from `.nvmrc` (`actions/setup-node` with `node-version-file`).

## Consequences
* **Positive:** one version everywhere (local, Docker, CI); no change to existing images; developers using nvm or fnm switch automatically with `nvm use` / `fnm use`.
* **Negative / Risks:** the version is declared in two places (`.nvmrc` and the Dockerfiles' `FROM` lines) that must be updated together; developers with a newer local Node are not blocked by `engines` (npm only warns), so they must switch manually; Node 22 reaches end of life around April 2027, so a later continuation of the project should upgrade to Node 24 or newer through a new ADR.
