-- ============================================================================
-- TIJ BANKING PLATFORM — FOREIGN KEYS & INDEXES
-- Oracle 19c SQL
-- ============================================================================
-- Run this AFTER schema.sql.
-- This script adds foreign key relationships and performance indexes.
-- ============================================================================


-- ============================================================================
-- FOREIGN KEYS
-- ============================================================================
-- A foreign key (FK) links a column in one table to the primary key
-- of another table, enforcing referential integrity.
-- Example: users.role_id MUST point to a valid roles.id

-- users → roles (each user has a role)
ALTER TABLE users
    ADD CONSTRAINT fk_users_role
    FOREIGN KEY (role_id) REFERENCES roles(id);

-- users → agencies (each user may belong to an agency)
ALTER TABLE users
    ADD CONSTRAINT fk_users_agency
    FOREIGN KEY (master_agency_id) REFERENCES agencies(id);

-- user_accounts → users (each account belongs to a user)
ALTER TABLE user_accounts
    ADD CONSTRAINT fk_user_accounts_user
    FOREIGN KEY (user_id) REFERENCES users(id);

-- cards → users (each card belongs to a user)
ALTER TABLE cards
    ADD CONSTRAINT fk_cards_user
    FOREIGN KEY (user_id) REFERENCES users(id);

-- account_transactions → users (each transaction belongs to a user)
ALTER TABLE account_transactions
    ADD CONSTRAINT fk_account_tx_user
    FOREIGN KEY (user_id) REFERENCES users(id);

-- transfers → users (sender)
ALTER TABLE transfers
    ADD CONSTRAINT fk_transfers_from_user
    FOREIGN KEY (from_user_id) REFERENCES users(id);

-- transfers → users (receiver)
ALTER TABLE transfers
    ADD CONSTRAINT fk_transfers_to_user
    FOREIGN KEY (to_user_id) REFERENCES users(id);

-- saving_plans → users (each saving plan belongs to a user)
ALTER TABLE saving_plans
    ADD CONSTRAINT fk_saving_plans_user
    FOREIGN KEY (user_id) REFERENCES users(id);

-- saving_contributions → saving_plans (each contribution is for a plan)
ALTER TABLE saving_contributions
    ADD CONSTRAINT fk_saving_contrib_plan
    FOREIGN KEY (saving_plan_id) REFERENCES saving_plans(id);

-- saving_contributions → users (each contribution is by a user)
ALTER TABLE saving_contributions
    ADD CONSTRAINT fk_saving_contrib_user
    FOREIGN KEY (user_id) REFERENCES users(id);

-- appointments → users (each appointment is booked by a user)
ALTER TABLE appointments
    ADD CONSTRAINT fk_appointments_user
    FOREIGN KEY (user_id) REFERENCES users(id);

-- appointments → services (each appointment is for a service type)
ALTER TABLE appointments
    ADD CONSTRAINT fk_appointments_service
    FOREIGN KEY (service_id) REFERENCES services(id);

-- appointments → branches (each appointment is at a branch)
ALTER TABLE appointments
    ADD CONSTRAINT fk_appointments_branch
    FOREIGN KEY (branch_id) REFERENCES branches(id);

-- loan_applications → users (each loan is requested by a user)
ALTER TABLE loan_applications
    ADD CONSTRAINT fk_loan_app_user
    FOREIGN KEY (user_id) REFERENCES users(id);

-- loan_documents → loan_applications (each document belongs to a loan)
ALTER TABLE loan_documents
    ADD CONSTRAINT fk_loan_doc_application
    FOREIGN KEY (loan_application_id) REFERENCES loan_applications(id);

-- loan_documents → users (each document is uploaded by a user)
ALTER TABLE loan_documents
    ADD CONSTRAINT fk_loan_doc_user
    FOREIGN KEY (user_id) REFERENCES users(id);


-- ============================================================================
-- INDEXES (improve query performance)
-- ============================================================================
-- Oracle automatically creates indexes for PRIMARY KEY and UNIQUE constraints.
-- These additional indexes speed up common WHERE and JOIN queries.

-- Fast lookup: find all cards for a user
CREATE INDEX idx_cards_user_id ON cards(user_id);

-- Fast lookup: find all transactions for a user
CREATE INDEX idx_account_tx_user_id ON account_transactions(user_id);

-- Fast lookup: find all transactions in date order
CREATE INDEX idx_account_tx_created ON account_transactions(created_at);

-- Fast lookup: find all transfers by sender or receiver
CREATE INDEX idx_transfers_from_user ON transfers(from_user_id);
CREATE INDEX idx_transfers_to_user   ON transfers(to_user_id);
CREATE INDEX idx_transfers_created   ON transfers(created_at);

-- Fast lookup: find all saving plans for a user
CREATE INDEX idx_saving_plans_user_id ON saving_plans(user_id);

-- Fast lookup: find contributions for a plan
CREATE INDEX idx_saving_contrib_plan ON saving_contributions(saving_plan_id);
CREATE INDEX idx_saving_contrib_user ON saving_contributions(user_id);

-- Fast lookup: find appointments for a user
CREATE INDEX idx_appointments_user_id ON appointments(user_id);
CREATE INDEX idx_appointments_date    ON appointments(appointment_date);

-- Fast lookup: find loan applications for a user
CREATE INDEX idx_loan_app_user_id ON loan_applications(user_id);
CREATE INDEX idx_loan_app_status  ON loan_applications(status);

-- Fast lookup: find documents for a loan
CREATE INDEX idx_loan_doc_app_id ON loan_documents(loan_application_id);

-- Fast lookup: find audit logs by date (newest first)
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);


-- ============================================================================
-- END OF CONSTRAINTS
-- Next step: (Optional) Run data.sql to insert demo/seed data.
-- ============================================================================
