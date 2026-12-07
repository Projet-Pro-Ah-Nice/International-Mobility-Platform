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

## Branch strategy

```
feat/42-…  ─┐
fix/57-…   ─┼──► dev ──(release PR)──► main ──► online environment + tagged release
chore/61-… ─┘
```

| Branch | Role | Who writes to it |
|---|---|---|
| `main` | Released, deployed version. Every merge deploys the online environment and creates a tagged release. | Only release PRs from `dev` |
| `dev` | Integration branch and **default branch** of the repository. Always working: every change arrives through a reviewed PR with green CI. | PRs from work branches |
| `type/<issue>-<description>` | One branch per issue, created from `dev`, deleted after merge. | Its author |

- **Start a branch** from an up-to-date `dev`: `git switch dev && git pull && git switch -c feat/42-short-description`.
- **Keep it up to date** with `dev` while you work, by merging (`git merge origin/dev`) or with the **Update branch** button on the PR.
- **Release:** when `dev` holds a version worth publishing, open a PR from `dev` to `main`. Its merge deploys the platform and publishes the release.
- `main` and `dev` are protected: no direct push, no force-push, no deletion.

## Branches, commits, and pull requests

- **Branch names:** `type/issue-number-short-description`, for example `feat/60-user-settings-backend`. Types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `ci`.
- **Commit messages** follow [Conventional Commits](https://www.conventionalcommits.org/): `type(optional scope): short summary`, such as `feat(backend): add POST /wishes endpoint`. Use the same types as branch names, plus `style` for formatting-only changes.
- **One pull request per issue**, targeting `dev`. Fill in the short PR template: link the issue with `Closes #<number>` (the issue then closes automatically on merge), explain what changed and why, and how to test it. If you used an AI tool in a new way, add it to the "AI usage" section of the README.
- **Merging** requires a green CI ("CI result" check) and at least one approval from another team member. Pull requests are merged with a **merge commit**, so every commit of the branch is kept in the history. The branch is deleted automatically after the merge.

## Issues

Create issues from the templates (**Feature**, **Bug** or **Task**): each asks for a description and a definition of done. Assign yourself when you start working on an issue, and keep its status up to date on the GitHub Projects board.