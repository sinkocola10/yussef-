================================================================================
                    BACKEND — README
          The Server-Side Microservices
================================================================================

This folder contains ALL the backend server logic. It is organized as
8 independent "microservices" — each one is a small server that handles
one specific area of the banking platform.


FOLDER CONTENTS:
================================================================================

gateway/                (Nginx Reverse Proxy — the traffic router)
  ├── nginx.conf            (routing rules — which URL goes where)
  └── Dockerfile            (Docker build file)

auth-service/           (Authentication & User Management — Spring Boot)
  ├── src/main/java/com/attijari/tijauth/
  │   ├── config/
  │   │   ├── SecurityConfig.java     (which routes need authentication)
  │   │   ├── JwtProperties.java      (JWT configuration)
  │   │   ├── DataInitializer.java    (seeds default admin user on first run)
  │   │   ├── CorsConfig.java         (cross-origin settings)
  │   │   └── CorsFilter.java         (CORS request filter)
  │   ├── controller/
  │   │   ├── AuthController.java     (login, register endpoints)
  │   │   ├── MeController.java       (get current user profile)
  │   │   ├── AdminUsersController.java   (admin: manage customers)
  │   │   ├── AdminWorkersController.java (admin: manage employees)
  │   │   ├── AdminAgenciesController.java (admin: manage agencies)
  │   │   └── AdminAuditLogsController.java (admin: view logs)
  │   ├── entity/
  │   │   ├── User.java               (user database table)
  │   │   ├── Role.java               (role database table)
  │   │   ├── AdminRole.java          (granular admin permissions enum)
  │   │   ├── Agency.java             (bank agency table)
  │   │   └── AuditLog.java           (audit log table)
  │   ├── repository/
  │   │   ├── UserRepository.java     (user database queries)
  │   │   ├── RoleRepository.java     (role queries)
  │   │   ├── AgencyRepository.java   (agency queries)
  │   │   └── AuditLogRepository.java (audit log queries)
  │   ├── service/
  │   │   ├── AuthService.java        (login/register business logic)
  │   │   ├── AdminUserService.java   (admin user management logic)
  │   │   └── AuditService.java       (audit logging helper)
  │   ├── security/
  │   │   ├── JwtAuthFilter.java      (intercepts requests, validates JWT)
  │   │   └── JwtUtil.java            (create/validate JWT tokens)
  │   └── dto/                        (Data Transfer Objects — request/response shapes)
  ├── src/main/resources/
  │   └── application.yml             (Spring Boot configuration)
  ├── pom.xml                         (Java dependencies — like package.json)
  └── Dockerfile                      (Docker build)

api-service/            (Core Banking API — Spring Boot)
  Handles: bank accounts, cards, user context for AI
  ├── controller/
  │   ├── UserAccountController.java  (user bank account endpoints)
  │   ├── UserCardsController.java    (user card management)
  │   ├── AdminCardsController.java   (admin card management)
  │   └── UserContextController.java  (aggregated user data for AI)
  ├── entity/
  │   ├── UserAccount.java            (bank account table)
  │   ├── Card.java                   (bank card table)
  │   ├── AccountTransaction.java     (transaction records)
  │   ├── Transfer.java               (transfer records)
  │   ├── SavingPlan.java             (saving plan records)
  │   ├── SavingContribution.java     (saving deposits)
  │   ├── Appointment.java            (appointment records)
  │   ├── Branch.java, Service.java   (branch & service info)
  │   ├── UserRef.java                (reference to auth user)
  │   └── AgencyRef.java              (reference to agency)
  └── repository/ + dto/ + security/ + config/

appointments-service/   (Appointments — Spring Boot)
  Handles: booking, branches, services
  ├── controller/
  │   ├── UserAppointmentsController.java  (user booking)
  │   ├── AdminAppointmentsController.java (admin management)
  │   ├── UserBranchesController.java      (list branches)
  │   ├── AdminBranchesController.java     (manage branches)
  │   ├── UserServicesController.java      (list services)
  │   └── AdminServicesController.java     (manage services)
  ├── entity/
  │   ├── Appointment.java
  │   ├── Branch.java
  │   ├── Service.java
  │   └── UserRef.java, AgencyRef.java, AuditLog.java
  └── repository/ + dto/ + security/ + config/

transfers-service/      (Transfers & Transactions — Spring Boot)
  Handles: money transfers, transaction history, beneficiary search
  ├── controller/
  │   ├── UserTransfersController.java     (user sends money)
  │   ├── UserTransactionsController.java  (user views history)
  │   ├── AdminTransfersController.java    (admin views all transfers)
  │   ├── AdminTransactionsController.java (admin views all transactions)
  │   └── AdminAccountsController.java    (admin deposit/withdraw)
  ├── entity/
  │   ├── Transfer.java
  │   ├── AccountTransaction.java
  │   ├── UserAccount.java
  │   └── UserRef.java, AuditLog.java
  └── repository/ + dto/ + security/ + config/

savings-service/        (Saving Plans — Spring Boot)
  Handles: saving plans, auto-debit, contributions
  ├── controller/
  │   ├── UserSavingPlansController.java   (user saving plan CRUD)
  │   └── AdminSavingPlansController.java  (admin overview)
  ├── service/
  │   ├── SavingPlanAutoDebitService.java   (scheduled auto-debit)
  │   └── AuditService.java
  ├── entity/
  │   ├── SavingPlan.java
  │   ├── SavingContribution.java
  │   ├── UserAccount.java
  │   └── AccountTransaction.java, UserRef.java, AuditLog.java
  └── repository/ + dto/ + security/ + config/ + util/

loans-service/          (Loan Applications — Spring Boot)
  Handles: loan applications, document uploads, admin review
  ├── controller/
  │   ├── UserLoanController.java     (user applies for loans)
  │   └── AdminLoanController.java    (admin approves/rejects)
  ├── entity/
  │   ├── LoanApplication.java        (loan request table)
  │   ├── LoanDocument.java           (uploaded documents table)
  │   └── UserRef.java
  └── repository/ + dto/ + security/ + config/

ai-service/             (AI Chatbot — Python/FastAPI)
  Handles: AI-powered financial assistant using Google Gemini
  ├── main.py                (FastAPI app, REST endpoints)
  ├── llm.py                 (Google Gemini API integration)
  ├── tools.py               (AI tool definitions for function calling)
  ├── db.py                  (SQLite database for chat history)
  ├── auth.py                (JWT validation via auth-service)
  ├── user_context.py        (fetches user bank data from api-service)
  ├── config.py              (environment configuration)
  ├── requirements.txt       (Python dependencies)
  └── Dockerfile             (Docker build)


KEY CONCEPTS:
================================================================================

1. EACH SERVICE FOLLOWS THE SAME PATTERN (Spring Boot):

   Controller  →  receives HTTP requests, returns responses
   Service     →  contains business logic
   Repository  →  talks to the database
   Entity      →  represents a database table
   DTO         →  data shape for requests/responses (no database mapping)
   Security    →  JWT validation (JwtAuthFilter + JwtUtil)
   Config      →  Spring Boot configuration

   Flow: HTTP Request → Controller → Service → Repository → Database

2. THE GATEWAY IS THE ONLY PUBLIC ENTRY POINT:
   Browsers never call backend services directly.
   All traffic goes through gateway/ (Nginx on port 8000).
   nginx.conf maps URL prefixes to backend service addresses.

3. JWT IS SHARED:
   The auth-service creates JWT tokens.
   Every other service validates tokens independently.
   They all share the same JWT_SECRET key.

4. ALL SERVICES SHARE ONE DATABASE:
   Even though they're separate servers, they all connect to the
   same Oracle database at localhost:1521.


WHAT TO READ FIRST:
================================================================================
  1. This README.txt
  2. gateway/README.txt (understand routing)
  3. auth-service/README.txt (understand authentication)
  4. Look at AuthController.java → User.java → UserRepository.java
  5. Then explore other services following the same pattern
================================================================================
