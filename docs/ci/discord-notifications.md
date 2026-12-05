# Discord notifications for pull requests

Every pull request is announced in the team's Discord channel. The same message is then edited to follow the pull request's status, so the channel always shows where each PR stands.

| Event | Message status | Color |
|---|---|---|
| PR opened, reopened or marked ready for review | 🔵 Waiting for review | Blue |
| CI passed *(once the CI pipeline calls the script)* | ✅ CI passing, waiting for review | Blue |
| CI failed *(once the CI pipeline calls the script)* | ❌ CI failing | Red |
| PR merged | 👍 Merged into `<base branch>` | Green |
| PR closed without merging | ✖️ Closed without merging | Grey |

Draft pull requests are not announced until they are marked "ready for review".

## How it works

- **Workflow:** [`.github/workflows/pr-discord-notify.yml`](../../.github/workflows/pr-discord-notify.yml) runs on `pull_request` events (`opened`, `reopened`, `ready_for_review`, `closed`) and works out the status.
- **Script:** [`.github/scripts/discord-pr-notify.sh`](../../.github/scripts/discord-pr-notify.sh) builds the message and sends it to a Discord **webhook**.
  - On `opened`, it posts a new message with `?wait=true`, so Discord returns the message ID, and saves that ID in a PR comment (`📣 Announced on Discord.` with a hidden `<!-- discord-message-id: … -->` marker).
  - On every other status, it reads the ID from that comment and **edits** the existing message. If no message was posted (for example, a PR opened before this workflow existed), nothing happens.
- **Why edit instead of reacting:** a Discord webhook can edit its own messages but cannot add reactions, which would require a bot with a token. Editing also always shows the *current* status, where reactions would pile up (❌ then ✅).

## Setup

1. In Discord: **Channel settings → Integrations → Webhooks → New Webhook**, then copy the webhook URL.
2. Store it as a repository secret named `DISCORD_WEBHOOK_URL`:
   ```sh
   gh secret set DISCORD_WEBHOOK_URL
   ```
   or **Repository Settings → Secrets and variables → Actions → New repository secret**.

Never commit the webhook URL: anyone who has it can post in the channel. If it leaks, delete the webhook in Discord and create a new one.

## Security and robustness

- **No script injection:** PR data (title, branch names, author) is passed to the step through `env:` and to `jq` as arguments, never written with `${{ }}` inside `run:`. A PR titled `"; rm -rf / #` is displayed as text, not executed.
- **No mass mentions:** `allowed_mentions` is empty, so a PR title containing `@everyone` pings nobody.
- **Least privilege:** the workflow only has `contents: read` and `pull-requests: write` (to write the comment).
- **Best effort:** if the secret is missing or Discord fails, the script logs a warning and exits successfully. A notification problem never blocks a pull request.
- **Ordering:** runs for the same PR are queued (`concurrency`), so a quick close cannot run before the announcement is posted.
- **Forks:** pull requests from forks don't receive repository secrets, so they are not announced.

## Reporting CI results (to do with the CI pipeline, #5)

Add a last job to the CI workflow that depends on all the others and calls the same script with `ci_passing` or `ci_failing`:

```yaml
  notify-discord:
    needs: [lint, test, build] # every CI job
    if: always() && github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: read
    steps:
      - uses: actions/checkout@v5
        with:
          sparse-checkout: .github/scripts
      - name: Notify Discord
        env:
          DISCORD_WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK_URL }}
          GH_TOKEN: ${{ github.token }}
          STATUS: ${{ contains(needs.*.result, 'failure') && 'ci_failing' || 'ci_passing' }}
          PR_NUMBER: ${{ github.event.pull_request.number }}
          PR_TITLE: ${{ github.event.pull_request.title }}
          PR_URL: ${{ github.event.pull_request.html_url }}
          PR_AUTHOR: ${{ github.event.pull_request.user.login }}
          PR_HEAD: ${{ github.event.pull_request.head.ref }}
          PR_BASE: ${{ github.event.pull_request.base.ref }}
        run: bash .github/scripts/discord-pr-notify.sh "$STATUS"
```

## Testing a change to the script

Open a pull request against `dev` and check the channel: the message must appear, then change when the PR is merged or closed. The workflow logs (**Actions** tab) show `Discord message … posted/updated` or a warning explaining what went wrong.
