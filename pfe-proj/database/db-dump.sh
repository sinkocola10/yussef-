#!/usr/bin/env bash
# Export Oracle XE database to a dump file (Data Pump).
# Run from project root. Requires: docker compose, oracle service with ./database/dumps mounted.
# Output: database/dumps/tij-dump.dmp and database/dumps/tij-dump.log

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
DUMPFILE="tij-dump.dmp"
LOGFILE="tij-dump.log"

mkdir -p "$DUMP_DIR_HOST"
echo "Dump will be written to: ${DUMP_DIR_HOST}/${DUMPFILE}"

# Ensure Oracle container has the volume (docker-compose must have: - ./database/dumps:/opt/oracle/dump)
echo "Creating Oracle directory object (if needed)..."
docker compose exec -T oracle sqlplus -S "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1" <<EOF
CREATE OR REPLACE DIRECTORY DUMP_DIR AS '${DUMP_DIR_ORA}';
EXIT;
EOF

echo "Running Data Pump export (full=y)..."
docker compose exec -T oracle expdp "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1" \
  directory=DUMP_DIR \
  dumpfile="${DUMPFILE}" \
  logfile="${LOGFILE}" \
  full=y

echo "Done. Dump: ${DUMP_DIR_HOST}/${DUMPFILE}"
echo "Log:  ${DUMP_DIR_HOST}/${LOGFILE}"
