# Restore Oracle XE database from a Data Pump dump file.
# Run from project root on Windows: .\database\db-restore.ps1 [dumpfile]
# Requires: Docker Desktop, oracle service with ./database/dumps mounted.

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..
$SCRIPT_DIR = Get-Location

if (Test-Path .env) {
    Get-Content .env | ForEach-Object {
        if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
            [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
        }
    }
}
$ORACLE_PASSWORD = if ($env:ORACLE_PASSWORD) { $env:ORACLE_PASSWORD } else { "oracle" }
$DUMP_DIR_HOST = Join-Path $SCRIPT_DIR "database\dumps"
$DUMP_DIR_ORA = "/opt/oracle/dump"
$DUMPFILE = if ($args[0]) { $args[0] } else { "tij-dump.dmp" }
$LOGFILE = "restore.log"

$dumpPath = Join-Path $DUMP_DIR_HOST $DUMPFILE
if (-not (Test-Path $dumpPath)) {
    Write-Host "Error: Dump file not found: $dumpPath"
    Write-Host "Usage: .\database\db-restore.ps1 [dumpfile]   (default: tij-dump.dmp)"
    exit 1
}

Write-Host "Restoring from: $dumpPath"

$sql = @"
CREATE OR REPLACE DIRECTORY DUMP_DIR AS '$DUMP_DIR_ORA';
EXIT;
"@
Write-Host "Creating Oracle directory object (if needed)..."
$sql | docker compose exec -T oracle sqlplus -S "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1"

Write-Host "Running Data Pump import (full=y)..."
docker compose exec -T oracle impdp "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1" directory=DUMP_DIR dumpfile=$DUMPFILE logfile=$LOGFILE full=y

Write-Host "Done. Log: $DUMP_DIR_HOST\$LOGFILE"
