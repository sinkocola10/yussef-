================================================================================
                AUTH SERVICE — README
      Authentication, Users, Workers, Agencies (Spring Boot)
================================================================================

WHAT IS THIS?
  The auth-service is the MOST IMPORTANT backend service. It handles:
  - User login and registration
  - JWT token creation and validation
  - Admin management of users, workers, and agencies
  - Audit logging of all administrative actions

PORT: 8080 (internal) — accessed via gateway at /auth/ and /admin/

KEY FILES (read in this order):
================================================================================

  1. entity/User.java
     The database table for ALL users (clients, admins, workers).
     Contains: id, firstName, lastName, email, phone, password, authenticator,
     role, profilePicture, etc.

  2. controller/AuthController.java
     Handles: POST /auth/login, POST /auth/register
     This is where login and registration requests arrive.

  3. service/AuthService.java
     Business logic for login (validate password, create JWT) and
     registration (create user, assign role, hash password).

  4. security/JwtUtil.java
     Creates and validates JWT tokens. Contains the JWT_SECRET.
     Used by JwtAuthFilter to check tokens on every request.

  5. security/JwtAuthFilter.java
     A filter that runs BEFORE every request. It reads the "Authorization"
     header, validates the JWT token, and sets the user in the security
     context. If the token is invalid, the request is rejected.

  6. config/SecurityConfig.java
     Defines which endpoints are public (login, register) and which
     require authentication (everything else).

  7. controller/MeController.java
     GET /auth/me — returns the currently logged-in user's profile.
     Used by the frontend to check if the user is still logged in.

  8. entity/Role.java
     Roles: ROLE_USER, ROLE_ADMIN, ROLE_WORKER
     Stored in a separate database table, linked to users.

  9. entity/AdminRole.java
     Granular admin permissions (enum): MANAGE_USERS, MANAGE_LOANS,
     MANAGE_TRANSFERS, VIEW_AUDIT_LOGS, etc.

  10. config/DataInitializer.java
      Runs on first startup. Creates default admin user and roles
      if the database is empty.

HOW LOGIN WORKS (step by step):
================================================================================
  1. Frontend sends POST /auth/login with {authenticator, password}
  2. AuthController receives the request
  3. AuthService finds the user by authenticator code
  4. AuthService checks the password (BCrypt hash comparison)
  5. If valid, JwtUtil creates a JWT token
  6. Token is sent back to the frontend
  7. Frontend stores the token in memory/localStorage
  8. All future requests include: Authorization: Bearer <token>
================================================================================
