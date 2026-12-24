#!/bin/zsh
# Deploy Leo's Game Park to Cloudflare Workers as a static-assets Worker named "leo-games".
# Copies only the site files into .cf-dist/leo-games/public (git-ignored) and deploys them with Wrangler.
# black-hole/ (original with other children's names) and poster-assets/ are never uploaded.
# Usage: ./deploy-cloudflare.sh            (deploy)
#        ./deploy-cloudflare.sh --dry-run  (check only)
set -e
cd "$(dirname "$0")"
OUT=".cf-dist/leo-games"
rm -rf "$OUT/public" && mkdir -p "$OUT/public"
rsync -a --exclude '.*' --exclude '*.md' --exclude '*.sh' --exclude 'package*.json' --exclude 'node_modules' --exclude '/black-hole/' --exclude '/poster-assets/' ./ "$OUT/public/"
echo "Files to deploy:" && (cd "$OUT/public" && find . -type f | sort)
cd "$OUT"
[ -x node_modules/.bin/wrangler ] || npm install --silent --no-fund --no-audit --no-save wrangler@4
./node_modules/.bin/wrangler deploy --name leo-games --assets ./public --compatibility-date 2026-12-06 "$@"
