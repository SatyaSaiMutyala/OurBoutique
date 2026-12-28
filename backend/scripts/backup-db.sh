#!/bin/sh
# Phase 10 — database backup. One compressed file per run, old ones removed.
#
#   npm run db:backup                       (reads DATABASE_URL from backend/.env)
#   BACKUP_DIR=/var/backups/ourboutique BACKUP_KEEP_DAYS=14 npm run db:backup
#   BACKUP_S3_URI=s3://my-bucket/db npm run db:backup      (also copies it to S3; needs the aws CLI)
#
# On the server, run it every night from cron (see backend/docs/OPERATIONS.md).
# --single-transaction: a consistent copy without locking the shop while it runs.
set -eu

cd "$(dirname "$0")/.."
if [ -z "${DATABASE_URL:-}" ] && [ -f .env ]; then
  DATABASE_URL=$(grep -E '^DATABASE_URL=' .env | head -1 | cut -d= -f2- | tr -d '"'"'"'')
fi
[ -n "${DATABASE_URL:-}" ] || { echo "DATABASE_URL is not set" >&2; exit 1; }

# mysql://user:password@host:port/database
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

BACKUP_DIR=${BACKUP_DIR:-backups}
KEEP=${BACKUP_KEEP_DAYS:-14}
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
FILE="$BACKUP_DIR/$DB_NAME-$(date -u +%Y%m%d-%H%M%S).sql.gz"

# The password goes through a private options file, never the command line (other users could see it).
OPTS=$(mktemp)
trap 'rm -f "$OPTS"' EXIT
chmod 600 "$OPTS"
printf '[client]\nuser=%s\npassword=%s\nhost=%s\nport=%s\n' "$DB_USER" "$DB_PASS" "$DB_HOST" "$DB_PORT" > "$OPTS"

DUMP=${MYSQLDUMP:-mysqldump}
"$DUMP" --defaults-extra-file="$OPTS" --single-transaction --quick --routines --triggers --no-tablespaces --default-character-set=utf8mb4 "$DB_NAME" | gzip -9 > "$FILE.part"
mv "$FILE.part" "$FILE"
chmod 600 "$FILE"
gzip -t "$FILE"
echo "Backup saved: $FILE ($(du -h "$FILE" | cut -f1))"

if [ -n "${BACKUP_S3_URI:-}" ]; then
  aws s3 cp "$FILE" "$BACKUP_S3_URI/$(basename "$FILE")" --only-show-errors
  echo "Copied to $BACKUP_S3_URI"
fi

find "$BACKUP_DIR" -name "$DB_NAME-*.sql.gz" -type f -mtime +"$KEEP" -delete
