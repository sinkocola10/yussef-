================================================================================
            TRANSFERS SERVICE — README
      Money Transfers, Transactions, Accounts (Spring Boot)
================================================================================

WHAT IS THIS?
  Handles all money movement in the platform:
  - User-to-user transfers (by RIB number or authenticator code)
  - Transaction history tracking
  - Beneficiary search
  - Admin deposit/withdraw operations
  - Admin view of all accounts, transfers, and transactions

PORT: 9002 (internal) — accessed via gateway at /api/user/transfers,
  /api/user/transactions, /api/user/beneficiaries, /api/admin/transfers,
  /api/admin/transactions, /api/admin/accounts

KEY FILES:
================================================================================

  controller/UserTransfersController.java
    POST /api/user/transfers — send money to another user
    GET  /api/user/transfers — list user's transfer history

  controller/UserTransactionsController.java
    GET /api/user/transactions — list all debit/credit transactions

  controller/AdminTransfersController.java
    Admin view of all transfers in the system

  controller/AdminTransactionsController.java
    Admin view of all transactions

  controller/AdminAccountsController.java
    Admin deposit/withdraw: POST /api/admin/accounts/{id}/deposit
    Admin list all accounts: GET /api/admin/accounts

  entity/Transfer.java
    Database table: sender, receiver, amount, reference, status, date

  entity/AccountTransaction.java
    Database table: userId, type (CREDIT/DEBIT), amount, balance, date

  entity/UserAccount.java
    Database table: userId, balance, RIB, currency

HOW A TRANSFER WORKS:
  1. User sends POST /api/user/transfers with {recipientId, amount, reference}
  2. Controller validates the JWT token
  3. Checks sender has enough balance
  4. Deducts from sender's account, adds to receiver's account
  5. Creates two AccountTransaction records (DEBIT for sender, CREDIT for receiver)
  6. Creates a Transfer record
  7. Returns success
================================================================================
