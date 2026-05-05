================================================================================
              SAVINGS SERVICE — README
      Saving Plans, Auto-Debit, Contributions (Spring Boot)
================================================================================

WHAT IS THIS?
  Manages saving plans where users set aside money periodically.
  Supports manual deposits/withdrawals and automatic monthly debits.

PORT: 9003 (internal) — accessed via gateway at /api/user/saving-plans,
  /api/admin/saving-plans

KEY FILES:
================================================================================

  controller/UserSavingPlansController.java
    CRUD for saving plans + manual deposit/withdraw/contributions

  controller/AdminSavingPlansController.java
    Admin can view all saving plans across all users

  service/SavingPlanAutoDebitService.java
    Scheduled service that runs periodically and automatically debits
    the user's account based on their saving plan configuration
    (e.g., "save 100 TND every month on the 15th")

  entity/SavingPlan.java
    Database table: name, targetAmount, currentAmount, monthlySaving,
    frequency, nextDebitAt, status

  entity/SavingContribution.java
    Database table: planId, amount, type (MANUAL_DEPOSIT/AUTO_DEBIT), date

  util/NextDebitAtCalculator.java
    Calculates the next auto-debit date based on frequency settings
================================================================================
