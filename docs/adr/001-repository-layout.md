# ADR 001: Repository layout — one folder per application

* **Status:** Accepted
* **Superseded decision:** None
* **Date:** 05/12/2026
* **Authors:** Andrej

## Context
The project ships three applications that live in the same Git repository: a NestJS backend, a React + Vite frontend and a React Native + Expo mobile app. We had to decide how their dependencies, configuration and scripts are organized.

The subject requires that a new contributor can install the project, launch it and run the tests in less than 15 minutes, that tests run with a single command, and that the CI builds each application. The team is new to the JavaScript ecosystem, and the backend and frontend were already scaffolded with their official generators when this decision was recorded.

## Options Considered
* **Option 1: Independent folders** — `backend/`, `frontend/` and `mobile/` each have their own `package.json`, `package-lock.json` and `node_modules/`, installed with npm.
  * **Pros:** each folder is a standard project, identical to the official NestJS, Vite and Expo documentation; no extra tooling to learn; simple Dockerfiles (each image only copies its own folder); simple CI per application using path filters; already in place.
  * **Cons:** shared configuration (Prettier, oxlint, TypeScript) must be kept in sync manually; code such as API types cannot be imported from one application into another; dependency versions can drift between applications; several `npm install` to run.
* **Option 2: Monorepo with workspaces** (npm or pnpm workspaces, optionally Turborepo) — one root `package.json` and one lockfile, applications in `apps/`, shared code in `packages/`.
  * **Pros:** shared packages (API types, configuration) importable by every application, so a breaking API change fails at compile time; one install and one command for all tests; one lockfile and consistent versions; build caching and "affected only" CI with Turborepo.
  * **Cons:** more concepts to learn (workspaces, dependency hoisting, task pipelines); Expo's bundler (Metro) may need extra configuration to resolve hoisted dependencies; Dockerfiles must be built from the repository root; migration cost (moving folders, merging lockfiles, rewriting Dockerfiles) while feature branches are open.

## Decision
We keep **Option 1: independent folders installed with npm**.

It is the simplest layout for a team discovering the ecosystem, it matches what the generators produce, and it is already working. The time a monorepo migration would cost is better spent on the product before the January defense.

The main drawback, sharing API types between the backend and the clients, will be addressed by generating the frontend and mobile types from the backend's OpenAPI specification (required by the subject anyway), which does not need a shared package. Configuration drift is limited by shared config files at the repository root (see issue #14).

## Consequences
* **Positive:** no migration; each application can be understood, built and containerized on its own; CI jobs map one-to-one to folders.
* **Negative / Risks:** a root script or Docker Compose is needed to provide the "single command" for installs and tests; API types can get out of sync if the OpenAPI generation is not set up; if type mismatches become frequent, switching to npm workspaces should be reconsidered early, through a new ADR superseding this one.
