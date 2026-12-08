#!/usr/bin/env bash
# Post or update the Discord message that announces a pull request.
#
# Usage: discord-pr-notify.sh <opened|ci_passing|ci_failing|merged|closed>
#
# Required environment variables:
#   GH_TOKEN, GITHUB_REPOSITORY             (provided by GitHub Actions)
#   PR_NUMBER, PR_TITLE, PR_URL, PR_AUTHOR, PR_HEAD, PR_BASE
# Optional:
#   DISCORD_WEBHOOK_URL                     (the script does nothing if empty)#
# One Discord message is posted per pull request ("opened"). Its ID is saved
# in a PR comment, so later runs edit that same message instead of posting
# new ones.
#
# Best effort: every failure is reported as a warning and the script exits 0,
# so a Discord problem never fails a pull request's checks.
set -uo pipefail

STATUS="${1:-}"
MARKER="discord-message-id"

warn() {
  echo "::warning title=Discord notification::$*"
  exit 0
}

[ -n "${DISCORD_WEBHOOK_URL:-}" ] || warn "DISCORD_WEBHOOK_URL is not set, skipping."

case "$STATUS" in
  opened)     COLOR=5793266;  LINE="🔵 Waiting for review" ;;
  ci_passing) COLOR=5793266;  LINE="✅ CI passing, waiting for review" ;;
  ci_failing) COLOR=15548997; LINE="❌ CI failing" ;;
  merged)     COLOR=5763719;  LINE="👍 Merged into \`$PR_BASE\`" ;;
  closed)     COLOR=10070709; LINE="✖️ Closed without merging" ;;
  *)          warn "Unknown status '$STATUS'." ;;
esac

# GitHub's social preview card for the PR (title, author's picture, stats),
# the same image Discord shows when a PR link is pasted. Only works for public
# repositories. The first path segment is a free cache key: changing it on
# every run makes GitHub and Discord fetch an up-to-date image.
PREVIEW_IMAGE="https://opengraph.githubassets.com/$(date +%s)/$GITHUB_REPOSITORY/pull/$PR_NUMBER"

# GitHub renders this image on the first request for a given URL, which can be
# too slow for Discord right after a PR is opened: Discord gives up and shows
# no image. Requesting it here first (with a few retries) means Discord gets an
# image that is already rendered. A failure here only means no image.
for attempt in 1 2 3 4 5; do
  if curl -fsS -o /dev/null --max-time 20 "$PREVIEW_IMAGE"; then
    break
  fi
  echo "Preview image not ready (attempt $attempt/5), retrying..."
  sleep 3
done

# PR data is passed to jq as arguments, never interpolated into JSON by hand,
# so quotes or special characters in a PR title cannot break the payload.
PAYLOAD=$(jq -n \
  --arg title "#$PR_NUMBER $PR_TITLE" \
  --arg url "$PR_URL" \
  --arg desc "**$PR_AUTHOR** wants to merge \`$PR_HEAD\` into \`$PR_BASE\`"$'\n\n'"$LINE" \
  --arg image "$PREVIEW_IMAGE" \
  --argjson color "$COLOR" \
  '{
    allowed_mentions: { parse: [] },
    embeds: [{
      title: ($title | .[0:256]),
      url: $url,
      description: $desc,
      color: $color,
      image: { url: $image }
    }]
  }') || warn "Could not build the Discord message."

# Look for the message ID saved by a previous run.
MESSAGE_ID=$(gh api "repos/$GITHUB_REPOSITORY/issues/$PR_NUMBER/comments" --paginate \
  --jq ".[].body | capture(\"<!-- $MARKER: (?<id>[0-9]+) -->\").id" 2>/dev/null | head -n 1)

if [ -n "$MESSAGE_ID" ]; then
  curl -fsS -X PATCH -H "Content-Type: application/json" -d "$PAYLOAD" \
    "$DISCORD_WEBHOOK_URL/messages/$MESSAGE_ID" > /dev/null \
    || warn "Could not edit Discord message $MESSAGE_ID."
  echo "Discord message $MESSAGE_ID updated ($STATUS)."

elif [ "$STATUS" = "opened" ]; then
  # ?wait=true makes Discord return the created message, including its ID.
  RESPONSE=$(curl -fsS -H "Content-Type: application/json" -d "$PAYLOAD" \
    "$DISCORD_WEBHOOK_URL?wait=true") || warn "Could not post the Discord message."
  MESSAGE_ID=$(jq -r '.id // empty' <<< "$RESPONSE")
  [ -n "$MESSAGE_ID" ] || warn "Discord did not return a message ID."

  gh pr comment "$PR_NUMBER" --repo "$GITHUB_REPOSITORY" \
    --body "📣 Announced on Discord. <!-- $MARKER: $MESSAGE_ID -->" > /dev/null \
    || warn "Message posted, but its ID could not be saved on the pull request."
  echo "Discord message $MESSAGE_ID posted."

else
  echo "No Discord message found for PR #$PR_NUMBER, nothing to update."
fi
