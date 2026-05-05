#!/usr/bin/env bash
# Restore Oracle XE database from a Data Pump dump file.
# Run from project root. Requires: docker compose, oracle service with ./database/dumps mounted.
# Expects: database/dumps/tij-dump.dmp (or pass as first arg).

set -e
cd "$(dirname "$0")/.."
SCRIPT_DIR="$(pwd)"

# Load ORACLE_PASSWORD from .env if present
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi
ORACLE_PASSWORD="${ORACLE_PASSWORD:-oracle}"
DUMP_DIR_HOST="${SCRIPT_DIR}/database/dumps"
DUMP_DIR_ORA="/opt/oracle/dump"
DUMPFILE="${1:-tij-dump.dmp}"
LOGFILE="restore.log"

if [ ! -f "${DUMP_DIR_HOST}/${DUMPFILE}" ]; then
  echo "Error: Dump file not found: ${DUMP_DIR_HOST}/${DUMPFILE}"
  echo "Usage: $0 [dumpfile]   (default: tij-dump.dmp)"
  exit 1
fi

echo "Restoring from: ${DUMP_DIR_HOST}/${DUMPFILE}"

# Create directory object in the database
echo "Creating Oracle directory object (if needed)..."
docker compose exec -T oracle sqlplus -S "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1" <<EOF
CREATE OR REPLACE DIRECTORY DUMP_DIR AS '${DUMP_DIR_ORA}';
EXIT;
EOF

echo "Running Data Pump import (full=y)..."
docker compose exec -T oracle impdp "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1" \
  directory=DUMP_DIR \
  dumpfile="${DUMPFILE}" \
  logfile="${LOGFILE}" \
  full=y

echo "Done. Log: ${DUMP_DIR_HOST}/${LOGFILE}"
