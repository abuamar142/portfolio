#!/usr/bin/env bash
# Tulis draf kabar hari ini dan beri tahu lewat Telegram. Dijalankan cron tiap pagi.
set -uo pipefail

export PATH="$HOME/.local/bin:$HOME/.bun/bin:/usr/local/bin:/usr/bin:/bin"
source /opt/ops/lib/notify.sh
cd "$(dirname "$0")/../.."

echo "=== $(date -Is)"
if message=$(bun scripts/news/generate.ts); then
  echo "$message"
  # notify membaca \n dan sejenisnya; teks berita tidak boleh ikut diartikan.
  notify "${message//\\/\\\\}"
else
  notify "⚠️ Draf kabar hari ini gagal dibuat. Log: ~/logs/news.log"
  exit 1
fi
