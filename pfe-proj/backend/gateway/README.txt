================================================================================
                    GATEWAY — README
          Nginx Reverse Proxy (Traffic Router)
================================================================================

WHAT IS THIS?
  The Gateway is the "front door" of the entire backend. It is an Nginx
  web server that receives ALL requests from the frontend browsers and
  routes each one to the correct backend microservice.

  Think of it as a receptionist: you tell them what you need, and they
  direct you to the right department.

WHY DO WE NEED IT?
  Without the gateway, the frontend would need to know the address of
  every backend service (auth at :8080, api at :9000, transfers at :9002...).
  With the gateway, the frontend only needs ONE address: http://localhost:8000

FILES:
  nginx.conf  (the routing rules — THIS IS THE MOST IMPORTANT FILE)
  Dockerfile  (packages Nginx + config into a Docker container)

HOW NGINX.CONF WORKS:
  Each "location" block matches a URL prefix and forwards to a service:

    /auth/                    → tij-auth:8080    (login, register)
    /admin/                   → tij-auth:8080    (admin management)
    /api/user/cards           → tij-api:9000     (card management)
    /api/user/account         → tij-api:9000     (account info)
    /api/user/transfers       → tij-transfers:9002 (money transfers)
    /api/user/transactions    → tij-transfers:9002 (transaction history)
    /api/user/saving-plans    → tij-savings:9003 (saving plans)
    /api/user/loans           → tij-loans:9004   (loan applications)
    /api/user/appointments    → tij-appointments:9001 (bookings)
    /api/admin/...            → same services (admin endpoints)
    /ai/                      → tij-ai:8000      (AI chatbot)

  Nginx uses Docker service names (e.g., "tij-auth") as hostnames.
  Docker's internal DNS resolves these to the right container IP.

KEY DETAILS:
  - Port 80 (inside container) is mapped to port 8000 (on your machine)
  - client_max_body_size 50M allows large file uploads (loan documents)
  - proxy_set_header Authorization passes the JWT token to backend services
  - resolver 127.0.0.11 uses Docker's DNS for service name resolution
================================================================================
