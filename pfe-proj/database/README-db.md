# Database dump and restore (Oracle XE)

Use these scripts to export the Oracle database on one machine and restore it on another (e.g. your other PC).

## Prerequisites

- Docker Compose (Docker Desktop on Windows)
- Oracle service running (`docker compose up -d oracle`; wait for healthy)
- `docker-compose.yml` includes the volume `./db-dump:/opt/oracle/dump` for the `oracle` service (already added)

---

## Windows (PowerShell)

**Export** – from project root:
```powershell
.\scripts\db-dump.ps1
```

**Restore** – put `tij-dump.dmp` in `db-dump\`, then from project root:
```powershell
.\scripts\db-restore.ps1
```
Other dump file: `.\scripts\db-restore.ps1 my-backup.dmp`

---

## Linux / macOS (bash)

**Export** – from project root:
```bash
chmod +x scripts/db-dump.sh
./scripts/db-dump.sh
```

**Restore** – from project root:
```bash
chmod +x scripts/db-restore.sh
./scripts/db-restore.sh
# or: ./scripts/db-restore.sh my-backup.dmp
```

---

## Common

- Optional: set `ORACLE_PASSWORD` in `.env` (default is `oracle`).
- **Export** creates: `db-dump/tij-dump.dmp` and `db-dump/tij-dump.log`. Copy the `db-dump` folder (at least `tij-dump.dmp`) to the other PC.
- **Restore**: ensure Oracle is up (`docker compose up -d oracle`), then run the restore script. After restore: `docker compose up -d`.
