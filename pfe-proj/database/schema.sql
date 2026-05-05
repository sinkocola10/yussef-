-- ============================================================================
-- TIJ BANKING PLATFORM — DATABASE SCHEMA
-- Oracle 19c SQL
-- ============================================================================
-- This script creates ALL tables needed by the application.
-- Run this FIRST, before constraints.sql and data.sql.
--
-- Execution order:
--   1. schema.sql     (this file — creates tables and sequences)
--   2. constraints.sql (adds foreign keys and indexes)
--   3. data.sql        (inserts seed/demo data)
-- ============================================================================


-- ============================================================================
-- SEQUENCES (used for auto-generating primary key IDs)
-- ============================================================================
-- In Oracle, sequences are separate objects that generate unique numbers.
-- Each table that needs auto-generated IDs has its own sequence.

CREATE SEQUENCE roles_seq         START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE agencies_seq      START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE users_seq         START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE audit_logs_seq    START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE cards_seq         START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE account_tx_seq    START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE transfers_seq     START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE saving_plans_seq  START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE saving_contributions_seq START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE branches_seq      START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE services_seq      START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE appointments_seq  START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE loan_app_seq      START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE loan_doc_seq      START WITH 1 INCREMENT BY 1 NOCACHE;


-- ============================================================================
-- TABLE: roles
-- Service: auth-service
-- Purpose: Defines user role types (USER, SUPER_ADMIN, CHEF_AGENCE, etc.)
-- ============================================================================
CREATE TABLE roles (
    id    NUMBER        DEFAULT roles_seq.NEXTVAL  PRIMARY KEY,
    name  VARCHAR2(30)  NOT NULL  UNIQUE
);


-- ============================================================================
-- TABLE: agencies
-- Service: auth-service
-- Purpose: Bank agency/branch offices where employees work
-- ============================================================================
CREATE TABLE agencies (
    id                NUMBER         DEFAULT agencies_seq.NEXTVAL  PRIMARY KEY,
    code              VARCHAR2(50)   NOT NULL  UNIQUE,
    name              VARCHAR2(200)  NOT NULL,
    governorate_code  VARCHAR2(10)   NOT NULL,
    address           VARCHAR2(500)
);


-- ============================================================================
-- TABLE: users
-- Service: auth-service (primary), read by all other services via UserRef
-- Purpose: All system users — customers, admins, and workers
-- ============================================================================
CREATE TABLE users (
    id                NUMBER         DEFAULT users_seq.NEXTVAL  PRIMARY KEY,
    authenticator     VARCHAR2(50)   NOT NULL  UNIQUE,
    password_hash     VARCHAR2(255)  NOT NULL,
    role              VARCHAR2(20)   DEFAULT 'USER'  NOT NULL,
    role_id           NUMBER,
    first_name        VARCHAR2(100),
    last_name         VARCHAR2(100),
    email             VARCHAR2(255)  UNIQUE,
    phone             VARCHAR2(50)   UNIQUE,
    address           VARCHAR2(500),
    master_agency_id  NUMBER,
    created_at        TIMESTAMP      DEFAULT SYSTIMESTAMP  NOT NULL,
    profile_picture   CLOB
);


-- ============================================================================
-- TABLE: audit_logs
-- Service: auth-service, transfers-service, savings-service, appointments-service
-- Purpose: Records all administrative actions for accountability
-- ============================================================================
CREATE TABLE audit_logs (
    id                    NUMBER         DEFAULT audit_logs_seq.NEXTVAL  PRIMARY KEY,
    admin_authenticator   VARCHAR2(50)   NOT NULL,
    action                VARCHAR2(50)   NOT NULL,
    entity_type           VARCHAR2(50),
    entity_id             NUMBER,
    details               VARCHAR2(500),
    created_at            TIMESTAMP      DEFAULT SYSTIMESTAMP  NOT NULL
);


-- ============================================================================
-- TABLE: user_accounts
-- Service: api-service (primary), transfers-service, savings-service
-- Purpose: Each user's main bank account with current balance
-- ============================================================================
CREATE TABLE user_accounts (
    user_id  NUMBER         PRIMARY KEY,
    balance  NUMBER(19,2)   DEFAULT 0  NOT NULL
);


-- ============================================================================
-- TABLE: cards
-- Service: api-service
-- Purpose: Bank cards (physical or virtual) issued to users
-- ============================================================================
CREATE TABLE cards (
    id                NUMBER         DEFAULT cards_seq.NEXTVAL  PRIMARY KEY,
    user_id           NUMBER         NOT NULL,
    card_type         VARCHAR2(20)   DEFAULT 'physical'  NOT NULL,
    last4             VARCHAR2(4)    NOT NULL,
    expiry            VARCHAR2(5)    NOT NULL,
    card_status       VARCHAR2(20)   DEFAULT 'active'    NOT NULL,
    balance_or_limit  NUMBER(19,2),
    CONSTRAINT uq_cards_last4_expiry UNIQUE (last4, expiry)
);


-- ============================================================================
-- TABLE: account_transactions
-- Service: transfers-service (primary), savings-service
-- Purpose: Individual debit/credit records on a user's account
-- ============================================================================
CREATE TABLE account_transactions (
    id          NUMBER         DEFAULT account_tx_seq.NEXTVAL  PRIMARY KEY,
    user_id     NUMBER         NOT NULL,
    amount      NUMBER(19,2)   NOT NULL,
    type        VARCHAR2(20)   NOT NULL,
    created_at  TIMESTAMP      DEFAULT SYSTIMESTAMP  NOT NULL
);


-- ============================================================================
-- TABLE: transfers
-- Service: transfers-service
-- Purpose: Money transfers between two users
-- ============================================================================
CREATE TABLE transfers (
    id            NUMBER         DEFAULT transfers_seq.NEXTVAL  PRIMARY KEY,
    from_user_id  NUMBER         NOT NULL,
    to_user_id    NUMBER         NOT NULL,
    amount        NUMBER(19,2)   NOT NULL,
    reference     VARCHAR2(500),
    created_at    TIMESTAMP      DEFAULT SYSTIMESTAMP  NOT NULL
);


-- ============================================================================
-- TABLE: saving_plans
-- Service: savings-service (primary), api-service (read-only)
-- Purpose: User saving goals with optional automatic debit scheduling
-- ============================================================================
CREATE TABLE saving_plans (
    id                  NUMBER         DEFAULT saving_plans_seq.NEXTVAL  PRIMARY KEY,
    user_id             NUMBER         NOT NULL,
    name                VARCHAR2(255)  NOT NULL,
    monthly_saving      NUMBER(19,2)   DEFAULT 0  NOT NULL,
    current_amount      NUMBER(19,2)   DEFAULT 0  NOT NULL,
    target_amount       NUMBER(19,2)   DEFAULT 0  NOT NULL,
    period_type         VARCHAR2(20),
    period_interval     NUMBER,
    amount_per_period   NUMBER(19,2),
    currency            VARCHAR2(3)    DEFAULT 'TND',
    auto_debit_enabled  NUMBER(1)      DEFAULT 0  NOT NULL,
    debit_time          TIMESTAMP,
    debit_day_of_week   NUMBER,
    debit_day_of_month  NUMBER,
    next_debit_at       TIMESTAMP
);


-- ============================================================================
-- TABLE: saving_contributions
-- Service: savings-service
-- Purpose: Individual deposits/withdrawals into a saving plan
-- ============================================================================
CREATE TABLE saving_contributions (
    id               NUMBER         DEFAULT saving_contributions_seq.NEXTVAL  PRIMARY KEY,
    saving_plan_id   NUMBER         NOT NULL,
    user_id          NUMBER         NOT NULL,
    amount           NUMBER(19,2)   NOT NULL,
    type             VARCHAR2(30)   NOT NULL,
    created_at       TIMESTAMP      DEFAULT SYSTIMESTAMP  NOT NULL
);


-- ============================================================================
-- TABLE: branches
-- Service: appointments-service
-- Purpose: Physical bank branch locations where appointments can be booked
-- ============================================================================
CREATE TABLE branches (
    id       NUMBER         DEFAULT branches_seq.NEXTVAL  PRIMARY KEY,
    code     VARCHAR2(50)   NOT NULL  UNIQUE,
    name     VARCHAR2(200)  NOT NULL,
    address  VARCHAR2(500)
);


-- ============================================================================
-- TABLE: services
-- Service: appointments-service
-- Purpose: Types of services offered at branches (e.g., "Credit & Loans")
-- ============================================================================
CREATE TABLE services (
    id           NUMBER         DEFAULT services_seq.NEXTVAL  PRIMARY KEY,
    service_key  VARCHAR2(50)   UNIQUE,
    name         VARCHAR2(200)  NOT NULL
);


-- ============================================================================
-- TABLE: appointments
-- Service: appointments-service
-- Purpose: User bookings at bank branches for specific services
-- ============================================================================
CREATE TABLE appointments (
    id                 NUMBER        DEFAULT appointments_seq.NEXTVAL  PRIMARY KEY,
    user_id            NUMBER        NOT NULL,
    service_id         NUMBER        NOT NULL,
    branch_id          NUMBER        NOT NULL,
    appointment_date   DATE          NOT NULL,
    appointment_time   TIMESTAMP     NOT NULL,
    appointment_status VARCHAR2(20)  DEFAULT 'awaiting'  NOT NULL,
    created_at         TIMESTAMP     DEFAULT SYSTIMESTAMP
);


-- ============================================================================
-- TABLE: loan_applications
-- Service: loans-service
-- Purpose: Loan requests from users with status tracking
-- ============================================================================
CREATE TABLE loan_applications (
    id                   NUMBER         DEFAULT loan_app_seq.NEXTVAL  PRIMARY KEY,
    user_id              NUMBER         NOT NULL,
    loan_type            VARCHAR2(30)   NOT NULL,
    amount_requested     NUMBER(19,2)   NOT NULL,
    duration_months      NUMBER         NOT NULL,
    purpose              VARCHAR2(500),
    employment_type      VARCHAR2(30)   NOT NULL,
    monthly_income       NUMBER(19,2)   NOT NULL,
    vehicle_fiscal_power NUMBER,
    vehicle_value        NUMBER(19,2),
    property_value       NUMBER(19,2),
    status               VARCHAR2(20)   DEFAULT 'PENDING'  NOT NULL,
    admin_notes          VARCHAR2(1000),
    submitted_at         TIMESTAMP      NOT NULL,
    updated_at           TIMESTAMP
);


-- ============================================================================
-- TABLE: loan_documents
-- Service: loans-service
-- Purpose: Documents uploaded by users as part of a loan application
-- ============================================================================
CREATE TABLE loan_documents (
    id                   NUMBER         DEFAULT loan_doc_seq.NEXTVAL  PRIMARY KEY,
    loan_application_id  NUMBER         NOT NULL,
    user_id              NUMBER         NOT NULL,
    doc_type             VARCHAR2(50)   NOT NULL,
    file_name            VARCHAR2(255)  NOT NULL,
    file_data            BLOB           NOT NULL,
    content_type         VARCHAR2(100),
    uploaded_at          TIMESTAMP      NOT NULL
);


-- ============================================================================
-- END OF SCHEMA
-- Next step: Run constraints.sql to add foreign keys and indexes.
-- ============================================================================
