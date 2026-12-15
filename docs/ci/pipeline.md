# CI pipeline

Every pull request, and every push to `dev` and `main`, runs the quality checks of the applications it touches. A pull request whose checks fail shows a red ❌ and, once branch protection requires the check, cannot be merged.

Workflow: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml). Status badge: in the README.

## What runs

| Job | Runs when | Steps |
|---|---|---|
| **Detect changes** | always | Lists which applications have changed files |
| **Backend** | `backend/` or a shared file changed | install → generate Prisma client → lint → format → build → test |
| **Frontend** | `frontend/` or a shared file changed | install → lint → format → build → test |
| **Mobile** | `mobile/` or a shared file changed | install → lint → format → typecheck → test |
| **CI result** | always | Updates the PR's Discord message, then fails if any job above failed |

"Shared files" are the files that affect every application: this workflow, `.nvmrc`, `.oxlintrc.json`, `.prettierrc.json` and `.prettierignore`. Changing one of them runs all three applications.

Each step calls the application's own npm script (`npm run lint`, `npm run format:check`, `npm run build`, `npm test`…), so **the CI runs exactly what a developer runs locally**. To reproduce a CI failure, run the same script in the application's folder.

## Design choices

- **Only touched applications are checked** ([dorny/paths-filter](https://github.com/dorny/paths-filter)). A frontend-only PR does not wait for the mobile install (over 1,000 packages). Jobs that are not needed show as *skipped*.
- **All checks run even if one fails.** If lint fails, format, build and tests still run, so the PR shows every problem at once instead of one per push. Only a failed install stops the job, since nothing else could run.
- **One stable check for branch protection: "CI result".** Required checks in GitHub must always report; a skipped job would block merging. "CI result" always runs, succeeds when every job passed or was skipped, and fails otherwise. It is the only check to mark as required.
- **Node version from `.nvmrc`**, the same file developers use with `nvm use` (see ADR 002). Dependencies are installed with `npm ci` from the lockfiles and cached between runs.
- **Least privilege:** the workflow can only read the repository and pull requests. Secrets are only used by the Discord notification.
- **Cancel outdated runs:** pushing again to a PR cancels the run in progress for that PR. Runs on `dev` and `main` always complete.

## Specific steps

- **Backend — Prisma client:** the backend code imports the database client that Prisma generates from `prisma/schema.prisma`. The CI runs `npx prisma generate` before building, with a placeholder `DATABASE_URL` (Prisma requires the variable, but no database is contacted). The backend Dockerfile does the same.
- **Backend — tests:** the backend has no unit test yet, so `npm test` uses `--passWithNoTests`. **Remove this flag as soon as the first `*.spec.ts` test exists**, otherwise a misconfiguration that finds no tests would go unnoticed.
- **Mobile — `expo-env.d.ts`:** Expo creates this gitignored file when you first run `npx expo start`; it declares Expo's types (for example, importing `.css` files). The CI creates it before the typecheck. On a fresh clone, run `npx expo start` once (or create the file with `/// <reference types="expo/types" />`) before running `npm run typecheck`.
- **Pull requests only:** the "CI result" job edits the PR's Discord message to ✅ / ❌ (see [Discord notifications](discord-notifications.md)).

## Adding a check

Add an npm script to the application(s) concerned, check it passes locally, then add a step calling it in the application's job, with the same `if:` condition as the other checks so it runs even when another check fails.
