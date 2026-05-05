================================================================================
                    DATABASE — README
          Database Management, Schema, and Scripts
================================================================================

This folder contains everything related to the Oracle database:
  - SQL scripts that CREATE the database tables
  - Foreign key constraints and indexes
  - Demo/seed data
  - Backup and restore scripts
  - Documentation

NOTE: The actual Oracle 19c database runs DIRECTLY on your computer
(not inside Docker). It listens on port 1521 with the service name "orcl".
All backend microservices connect to it via:
  jdbc:oracle:thin:@//host.docker.internal:1521/orcl


IMPORTANT CHANGE: MANUAL SQL MODE
================================================================================

  This project uses MANUAL database management (ddl-auto: none).
  Hibernate does NOT create or modify tables automatically.

  You MUST run the SQL scripts in this folder BEFORE starting the backend
  services for the first time. See HOW_TO_SETUP_DATABASE.txt for instructions.


FOLDER CONTENTS:
================================================================================

  SQL Scripts (The Database Blueprint):
  ─────────────────────────────────────────────
  schema.sql              Creates all 14 tables and 14 sequences.
                          This is the MAIN database blueprint.
                          → Run FIRST on a fresh database.

  constraints.sql         Adds 16 foreign key relationships and
                          16 performance indexes between tables.
                          → Run SECOND after schema.sql.

  data.sql                Inserts seed data (roles, agencies, branches,
                          appointment services). Users are created by
                          the backend's DataInitializer on first startup.
                          → Run THIRD (optional but recommended).


  Documentation:
  ─────────────────────────────────────────────
  HOW_TO_SETUP_DATABASE.txt   Step-by-step setup guide with Oracle
                              SQL Developer and SQL*Plus instructions.

  JPA_VS_SQL_EXPLAINED.txt    Explains why we switched from automatic
                              table creation to manual SQL scripts.
                              Includes pros/cons of both approaches.

  README-db.md                Original database readme with backup/
                              restore operational details.


  Backup & Restore:
  ─────────────────────────────────────────────
  db-dump.ps1             Export database (Windows PowerShell)
  db-dump.sh              Export database (Linux/Mac bash)
  db-restore.ps1          Import database (Windows PowerShell)
  db-restore.sh           Import database (Linux/Mac bash)


  Subfolders:
  ─────────────────────────────────────────────
  dumps/                  Database backup files (.dmp). Place your
                          tij-dump.dmp file here before running restore.

  migrations/             SQL patches for schema evolution.
                          fix_savings_types.sql — fixes saving transaction types.

  test-scripts/           API testing scripts.
                          test-all-api-routes.sh — tests every endpoint.


DATABASE TABLES (14 total):
================================================================================

  Table Name               | Purpose                           | Primary Service
  ─────────────────────────|───────────────────────────────────|────────────────
  roles                    | User role types                   | auth-service
  agencies                 | Bank agency offices               | auth-service
  users                    | All system users                  | auth-service
  audit_logs               | Admin action audit trail          | auth-service
  user_accounts            | Bank account balances             | api-service
  cards                    | Physical/virtual bank cards       | api-service
  account_transactions     | Debit/credit transaction records  | transfers-service
  transfers                | Money transfers between users     | transfers-service
  saving_plans             | User saving goals                 | savings-service
  saving_contributions     | Saving plan deposits/withdrawals  | savings-service
  branches                 | Bank branch locations             | appointments-service
  services                 | Appointment service types         | appointments-service
  appointments             | User appointment bookings         | appointments-service
  loan_applications        | Loan requests                     | loans-service
  loan_documents           | Loan-related uploaded files       | loans-service


WHAT TO READ FIRST:
================================================================================
  1. This README.txt (you're reading it)
  2. HOW_TO_SETUP_DATABASE.txt (if setting up for the first time)
  3. JPA_VS_SQL_EXPLAINED.txt (to understand the approach)
  4. schema.sql (to see all table definitions)
  5. constraints.sql (to see relationships between tables)
================================================================================
