================================================================================
                API SERVICE — README
      Core Banking API: Accounts, Cards, User Context (Spring Boot)
================================================================================

WHAT IS THIS?
  The api-service handles core banking data:
  - User bank account information (balance, account number)
  - Bank card management (issue, block, update limits)
  - Aggregated user context (used by the AI chatbot)

PORT: 9000 (internal) — accessed via gateway at /api/user/account,
  /api/user/cards, /api/admin/cards

KEY FILES:
================================================================================

  controller/UserAccountController.java
    GET /api/user/account — returns the user's bank account summary
    (balance, account number, recent transactions)

  controller/UserCardsController.java
    GET /api/user/cards — lists all cards for the current user

  controller/AdminCardsController.java
    Admin endpoints for card management (issue, block, update)

  controller/UserContextController.java
    Returns aggregated user data (account + cards + transactions + savings)
    Used by the AI service to understand the user's financial situation

  entity/UserAccount.java
    Database table for bank accounts (balance, RIB number, currency)

  entity/Card.java
    Database table for bank cards (type, number, status, limit)

  entity/AccountTransaction.java
    Database table for transaction records

SPECIAL ROLE:
  This service acts as a "data aggregator" — it has read-access to
  entities from other services (SavingPlan, Transfer, Appointment, etc.)
  to provide a unified view for the AI chatbot.
================================================================================
