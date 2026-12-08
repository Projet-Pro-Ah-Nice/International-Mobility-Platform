# Contributing

This guide covers running the application locally, checking your changes, and submitting a pull request.

## Prerequisites

- Node.js 20 or newer and npm
- Docker Desktop (or Docker Engine) with the Docker Compose plugin
- Git
- On Windows, use Git Bash or WSL for the npm commands below. The test and build scripts use POSIX shell syntax.

## Install dependencies

From the repository root, install the project dependencies:

```sh
npm install
```

## Run the full stack with Docker Compose

This starts the application. The app container runs pending database migrations on startup.

```sh
docker compose up -d --build
```

- Application: <http://localhost:3000>

To follow startup logs, run `docker compose logs -f <service>` depending on the service you want to read logs (backend, db, frontend, mobile). Stop the services with `docker compose down`. Add `-v` only if you also intend to delete the persisted PostgreSQL data.

## Code style: lint and format

The three applications use [oxlint](https://oxc.rs/docs/guide/usage/linter) (linter) and [Prettier](https://prettier.io/) (formatter), configured once at the repository root (see `docs/adr/003-linter-and-formatter.md`):

- `.prettierrc.json` and `.prettierignore`: formatting rules and ignored files, shared by all applications.
- `.oxlintrc.json`: common lint rules. Each application's `.oxlintrc.json` extends it and adds its own plugins (React and accessibility rules for the frontend, React and Jest for mobile).

Every application provides the same scripts, run from its folder:

```sh
npm run lint          # report lint errors (oxlint prints nothing when everything is fine)
npm run format        # rewrite files with Prettier
npm run format:check  # check formatting without changing files (used by the CI)
```

Run `npm run format` and `npm run lint` before pushing: the CI runs `lint` and `format:check` on every pull request and blocks the merge if they fail.

## Branches, commits, and pull requests

- Name branches `type/ticket-number-short-description`, for example `feat/60-user-settings-backend`.
- Use Conventional Commit messages in the form `type: short summary`, such as `feat: add POST /tasks endpoint`.
- Keep a pull request focused on one story, describe what changed and why, and link the story or issue.
- Ensure CI passes and request at least one approval. Pull requests are squash-merged.