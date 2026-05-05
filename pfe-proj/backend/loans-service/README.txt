================================================================================
               LOANS SERVICE — README
      Loan Applications & Document Management (Spring Boot)
================================================================================

WHAT IS THIS?
  Handles the loan application lifecycle:
  - Users apply for loans (personal, auto, housing, etc.)
  - Users upload required documents (ID, payslips, etc.)
  - Admins review, approve, or reject applications
  - Status flow: DRAFT → PENDING → APPROVED / REJECTED

PORT: 9004 (internal) — accessed via gateway at /api/user/loans,
  /api/admin/loans

KEY FILES:
================================================================================

  controller/UserLoanController.java
    POST /api/user/loans — create a new loan application (starts as DRAFT)
    POST /api/user/loans/{id}/submit — submit draft → PENDING
    POST /api/user/loans/{id}/documents — upload documents
    DELETE /api/user/loans/{id} — cancel an application
    GET  /api/user/loans — list user's loan applications

  controller/AdminLoanController.java
    GET  /api/admin/loans — list ALL loan applications
    GET  /api/admin/loans/{id} — view loan details + documents
    PATCH /api/admin/loans/{id}/status — approve or reject

  entity/LoanApplication.java
    Database table: userId, type, amount, duration, status, notes

  entity/LoanDocument.java
    Database table: loanId, fileName, fileData (BLOB), contentType

LOAN STATUS FLOW:
  DRAFT → (user uploads docs, then submits) → PENDING
  PENDING → (admin reviews) → APPROVED or REJECTED
  Users can CANCEL their own applications at any stage
================================================================================
