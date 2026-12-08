# Contributing

This guide covers running the application locally, checking your changes, and submitting a pull request.

## Prerequisites

- Node.js 22 (the version is pinned in `.nvmrc`; with [nvm](https://github.com/nvm-sh/nvm) or [fnm](https://github.com/Schniz/fnm), run `nvm use` / `fnm use` at the root) and npm
- Docker Desktop (or Docker Engine) with the Docker Compose plugin
- Git
- On Windows, use Git Bash or WSL for the npm commands below. The test and build scripts use POSIX shell syntax.

## Editor setup

The repository ships shared editor settings so everyone formats code the same way:

- `.editorconfig`: indentation, line endings and final newline, read by most editors (VS Code needs the EditorConfig extension).
- `.gitattributes`: Git stores every text file with LF line endings, even on Windows.

The `.vscode/` folder is not committed: editor settings and extensions stay personal. Enabling **format on save** with Prettier as the default formatter is recommended: in VS Code, open the settings and turn on `Editor: Format On Save`, then set `Editor: Default Formatter` to Prettier.

Recommended VS Code extensions: Prettier (`esbenp.prettier-vscode`), Oxc (`oxc.oxc-vscode`), EditorConfig (`editorconfig.editorconfig`), Prisma (`prisma.prisma`), Expo Tools (`expo.vscode-expo-tools`), Vitest (`vitest.explorer`), Docker (`ms-azuretools.vscode-docker`) and GitHub Actions (`github.vscode-github-actions`).

## Dependencies and lockfiles

- Each app (`backend/`, `frontend/`, `mobile/`) has its own `package.json` and `package-lock.json`. Lockfiles are always committed.
- To add or update a dependency, run `npm install <package>` inside the app folder and commit the updated `package-lock.json` with your change.
- Docker and CI use `npm ci`, which installs exactly what the lockfile says and fails if it is out of date.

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

## Branches, commits, and pull requests

- Name branches `type/ticket-number-short-description`, for example `feat/60-user-settings-backend`.
- Use Conventional Commit messages in the form `type: short summary`, such as `feat: add POST /tasks endpoint`.
- Keep a pull request focused on one story, describe what changed and why, and link the story or issue.
- Ensure CI passes and request at least one approval. Pull requests are squash-merged.