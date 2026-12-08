# ADR 003: Linter and formatter — oxlint and Prettier, with shared configuration

* **Status:** Accepted
* **Superseded decision:** None
* **Date:** 05/12/2026
* **Authors:** Andrej

## Context
The three applications (backend, frontend, mobile) are written in TypeScript and must follow the same code quality rules. The subject requires a linter and a formatter applied automatically (pre-commit hook or CI), and an accessible product (WCAG 2.2 AA), for which automated accessibility checks are useful evidence.

A **linter** analyses code without running it and reports likely bugs (unused variables, comparisons that are always false, missing `alt` text…). A **formatter** only rewrites the layout of the code (indentation, quotes, line breaks) so that every contributor produces the same style.

When this decision was recorded, the backend and frontend already used oxlint and Prettier, each with its own configuration (or none), and the mobile app used oxlint without Prettier. Each application has its own `package.json` (see ADR 001).

## Options Considered
* **Option 1: ESLint + Prettier**
  * **Pros:** the historical standard, the largest ecosystem of plugins (including `eslint-plugin-react-native-a11y` for mobile accessibility), well known by most developers.
  * **Cons:** much slower; flat-config setup across three applications is verbose; would replace tools already in place.
* **Option 2: Biome** (linter and formatter in one tool)
  * **Pros:** a single fast tool for both jobs, one configuration file.
  * **Cons:** fewer rules than ESLint/oxlint, partial accessibility coverage, no React Native-specific rules; would replace both tools already in place.
* **Option 3: oxlint + Prettier, with configuration shared at the repository root**
  * **Pros:** already used by the team; oxlint is very fast and supports type-aware rules, React rules and the `jsx-a11y` accessibility rules; Prettier is the de facto standard formatter; a shared root configuration removes duplication between applications.
  * **Cons:** two tools instead of one; oxlint has no React Native accessibility rules (the `jsx-a11y` rules target HTML elements only); oxlint's ecosystem is younger than ESLint's.

## Decision
We keep **Option 3: oxlint + Prettier**, and share their configuration at the repository root:

* **Prettier:** a single `.prettierrc.json` at the root (Prettier looks for its configuration in parent folders, so every application uses it) and a single `.prettierignore`, passed explicitly with `--ignore-path ../.prettierignore`.
* **oxlint:** a root `.oxlintrc.json` with the common base (TypeScript and oxc rules, `correctness` rules as **errors**, ignored folders). Each application has its own `.oxlintrc.json` that `extends` it and adds its plugins: React and `jsx-a11y` for the frontend, React and Jest for mobile.
* **Same scripts everywhere:** `lint`, `format` and `format:check` in each application, called identically by the CI.

The `correctness` rules are set to `error` because oxlint reports them as warnings by default and exits successfully, so the CI would not fail on likely bugs.

## Consequences
* **Positive:** one source of truth for code style; the frontend is automatically checked for common accessibility mistakes (missing `alt`, invalid ARIA attributes…); fast enough to run on every commit; no change of tools for the team.
* **Negative / Risks:** accessibility of the mobile app is not covered by the linter and must be checked manually (TalkBack/VoiceOver tests, part of the accessibility audit), or later through an ESLint plugin loaded by oxlint's JavaScript plugin support; Prettier and oxlint versions must be kept aligned between the three applications (Dependabot can help).
