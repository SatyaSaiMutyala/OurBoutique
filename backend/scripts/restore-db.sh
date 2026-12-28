#!/bin/sh
# Phase 10 — put a backup back into a database.
#
#   npm run db:restore -- backups/ourboutique-20270101-020000.sql.gz
#
# It REPLACES the tables in DATABASE_URL's database. Stop the API first, and try it on a spare
# database before you ever need it on the live one (see backend/docs/OPERATIONS.md).
set -eu

cd "$(dirname "$0")/.."
FILE=${1:-}
[ -n "$FILE" ] && [ -f "$FILE" ] || { echo "Usage: npm run db:restore -- <backup.sql.gz>" >&2; exit 1; }
gzip -t "$FILE"

if [ -z "${DATABASE_URL:-}" ] && [ -f .env ]; then
  DATABASE_URL=$(grep -E '^DATABASE_URL=' .env | head -1 | cut -d= -f2- | tr -d '"'"'"'')
fi
[ -n "${DATABASE_URL:-}" ] || { echo "DATABASE_URL is not set" >&2; exit 1; }
rest=${DATABASE_URL#*://}
creds=${rest%%@*}
hostpart=${rest#*@}
DB_USER=${creds%%:*}
DB_PASS=${creds#*:}
[ "$DB_PASS" = "$creds" ] && DB_PASS=""
hostport=${hostpart%%/*}
DB_NAME=${hostpart#*/}
DB_NAME=${DB_NAME%%\?*}
DB_HOST=${hostport%%:*}
DB_PORT=${hostport#*:}
[ "$DB_PORT" = "$hostport" ] && DB_PORT=3306

if [ "${RESTORE_YES:-}" != "yes" ]; then
  printf 'This replaces every table in "%s" on %s with %s.\nType the database name to go on: ' "$DB_NAME" "$DB_HOST" "$FILE"
  read -r answer
  [ "$answer" = "$DB_NAME" ] || { echo "Stopped. Nothing was changed."; exit 1; }
fi

OPTS=$(mktemp)
trap 'rm -f "$OPTS"' EXIT
chmod 600 "$OPTS"
printf '[client]\nuser=%s\npassword=%s\nhost=%s\nport=%s\n' "$DB_USER" "$DB_PASS" "$DB_HOST" "$DB_PORT" > "$OPTS"

gunzip -c "$FILE" | "${MYSQL:-mysql}" --defaults-extra-file="$OPTS" --default-character-set=utf8mb4 "$DB_NAME"
echo "Restored $FILE into $DB_NAME."
