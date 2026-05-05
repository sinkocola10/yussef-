# Export Oracle XE database to a Data Pump dump file.
# Run from project root on Windows: .\database\db-dump.ps1
# Output: database\dumps\tij-dump.dmp and database\dumps\tij-dump.log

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
$DUMPFILE = "tij-dump.dmp"
$LOGFILE = "tij-dump.log"

New-Item -ItemType Directory -Force -Path $DUMP_DIR_HOST | Out-Null
Write-Host "Dump will be written to: $DUMP_DIR_HOST\$DUMPFILE"

$sql = @"
CREATE OR REPLACE DIRECTORY DUMP_DIR AS '$DUMP_DIR_ORA';
EXIT;
"@
Write-Host "Creating Oracle directory object (if needed)..."
$sql | docker compose exec -T oracle sqlplus -S "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1"

Write-Host "Running Data Pump export (full=y)..."
docker compose exec -T oracle expdp "system/${ORACLE_PASSWORD}@//localhost:1521/XEPDB1" directory=DUMP_DIR dumpfile=$DUMPFILE logfile=$LOGFILE full=y

Write-Host "Done. Dump: $DUMP_DIR_HOST\$DUMPFILE"
Write-Host "Log:  $DUMP_DIR_HOST\$LOGFILE"
