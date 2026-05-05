-- ============================================================================
-- TIJ BANKING PLATFORM — DROP ALL TABLES AND SEQUENCES
-- Oracle 19c SQL
-- ============================================================================
-- Run this to DELETE everything and start fresh.
-- After running this, run: schema.sql → constraints.sql → data.sql
--
-- WARNING: This will DELETE ALL DATA permanently!
-- ============================================================================


-- ============================================================================
-- DROP TABLES (in reverse dependency order to avoid FK errors)
-- ============================================================================
-- CASCADE CONSTRAINTS means: "also drop any foreign keys pointing to this table"

DROP TABLE loan_documents CASCADE CONSTRAINTS;
DROP TABLE loan_applications CASCADE CONSTRAINTS;
DROP TABLE appointments CASCADE CONSTRAINTS;
DROP TABLE saving_contributions CASCADE CONSTRAINTS;
DROP TABLE saving_plans CASCADE CONSTRAINTS;
DROP TABLE transfers CASCADE CONSTRAINTS;
DROP TABLE account_transactions CASCADE CONSTRAINTS;
DROP TABLE cards CASCADE CONSTRAINTS;
DROP TABLE user_accounts CASCADE CONSTRAINTS;
DROP TABLE audit_logs CASCADE CONSTRAINTS;
DROP TABLE users CASCADE CONSTRAINTS;
DROP TABLE services CASCADE CONSTRAINTS;
DROP TABLE branches CASCADE CONSTRAINTS;
DROP TABLE agencies CASCADE CONSTRAINTS;
DROP TABLE roles CASCADE CONSTRAINTS;


-- ============================================================================
-- DROP SEQUENCES
-- ============================================================================

DROP SEQUENCE roles_seq;
DROP SEQUENCE agencies_seq;
DROP SEQUENCE users_seq;
DROP SEQUENCE audit_logs_seq;
DROP SEQUENCE cards_seq;
DROP SEQUENCE account_tx_seq;
DROP SEQUENCE transfers_seq;
DROP SEQUENCE saving_plans_seq;
DROP SEQUENCE saving_contributions_seq;
DROP SEQUENCE branches_seq;
DROP SEQUENCE services_seq;
DROP SEQUENCE appointments_seq;
DROP SEQUENCE loan_app_seq;
DROP SEQUENCE loan_doc_seq;


-- ============================================================================
-- DONE! The database is now empty.
-- Next steps:
--   1. Run schema.sql      (creates fresh tables and sequences)
--   2. Run constraints.sql  (adds foreign keys and indexes)
--   3. Run data.sql         (inserts seed data)
-- ============================================================================
