#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TARGET="$(cd "${1:-.}" && pwd)"
if [ ! -f "$TARGET/public/experience.js" ] || [ ! -f "$TARGET/lib/validation.mjs" ]; then
  echo 'Run this from the Greeting Wall project folder (or pass its path).'; exit 1
fi
hash(){ if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | awk '{print $1}'; else sha256sum "$1" | awk '{print $1}'; fi; }
conflicts=0
while IFS=$'\t' read -r old new rel; do
  [ "$(hash "$HERE/files/$rel")" = "$new" ] || { echo "Corrupt patch: $rel"; exit 1; }
  if [ -f "$TARGET/$rel" ]; then
    current="$(hash "$TARGET/$rel")"
    if [ "$current" != "$old" ] && [ "$current" != "$new" ]; then
      echo "Locally changed: $rel"; conflicts=1
    fi
  elif [ "$old" != NEW ]; then
    echo "Missing original file: $rel"; conflicts=1
  fi
done < "$HERE/manifest.tsv"
if [ "$conflicts" = 1 ] && [ "${GW_ALLOW_OVERWRITE:-0}" != 1 ]; then
  echo 'No changes made. Review the listed files first. To deliberately replace them after backup, rerun with GW_ALLOW_OVERWRITE=1.'; exit 1
fi
BACKUP="$(mktemp -d "${TMPDIR:-/tmp}/greeting-wall-backup.XXXXXX")"
while IFS=$'\t' read -r old new rel; do
  if [ -f "$TARGET/$rel" ]; then mkdir -p "$BACKUP/$(dirname "$rel")"; cp -p "$TARGET/$rel" "$BACKUP/$rel"; fi
  mkdir -p "$TARGET/$(dirname "$rel")"; cp "$HERE/files/$rel" "$TARGET/$rel"
done < "$HERE/manifest.tsv"
echo "Original files backed up at: $BACKUP"
cd "$TARGET"
node --check public/experience.js
node --check public/cards.js
node --check public/card-art.js
node --test tests/*.test.mjs
printf '\nUpdate applied. Existing .env files, credentials, database rows, and Git configuration are untouched.\n'
printf 'If Supabase schema already exists, run supabase/upgrade-card-templates.sql in the Supabase SQL Editor before submitting new designs.\n'
printf 'Restart the app and hard refresh.\n'
