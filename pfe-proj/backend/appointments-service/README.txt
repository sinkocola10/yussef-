================================================================================
            APPOINTMENTS SERVICE — README
      Appointment Booking, Branches, Services (Spring Boot)
================================================================================

WHAT IS THIS?
  Manages bank appointment bookings, branch locations, and service types.
  Users can book appointments at specific branches for specific services.
  Admins can manage branches, services, and appointment statuses.

PORT: 9001 (internal) — accessed via gateway at /api/user/appointments,
  /api/admin/appointments, /api/user/branches, /api/admin/branches,
  /api/user/services, /api/admin/services

KEY FILES:
================================================================================

  controller/UserAppointmentsController.java
    User can: list their appointments, book new ones, cancel

  controller/AdminAppointmentsController.java
    Admin can: list all appointments, update status (confirm/complete/cancel)

  controller/UserBranchesController.java  /  AdminBranchesController.java
    List and manage bank branch locations

  controller/UserServicesController.java  /  AdminServicesController.java
    List and manage appointment service types (e.g., "Account Opening")

  entity/Appointment.java
    Database table: id, userId, branchId, serviceId, date, time, status

  entity/Branch.java
    Database table: id, code, name, address

  entity/Service.java
    Database table: id, key, name

  config/DataInitializer.java
    Seeds default branches and services on first startup
================================================================================
