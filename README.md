# yussef-

# Tijeri

A comprehensive microservices-based application containing user and admin portals, financial services (transfers, savings), appointments, and AI-powered features. 

## 🏗 System Architecture

The project is built using a modern microservices architecture orchestrated by Docker Compose.

### Frontends (Next.js)
- **tij-user**: User-facing application accessible on port `3001`.
- **tij-admin**: Admin dashboard accessible on port `3000`.

### API Gateway
- **tij-gateway**: Acts as the single entry point for all frontend requests, routing traffic (`http://localhost:8000`) to the appropriate backend microservices.

### Backend Microservices (Spring Boot & Others)
- **tij-auth**: Handles user authentication, registration, and JWT generation (internal port `8080`).
- **tij-api**: Core backend operations (internal port `9000`).
- **tij-appointments**: Manages scheduling and appointments (internal port `9001`).
- **tij-transfers**: Manages financial transfers and transactions (internal port `9002`).
- **tij-savings**: Manages user savings accounts (internal port `9003`).
- **tij-ai**: AI backend integration powered by the Gemini API for smart features and chatbots.

### Database
- **Oracle Database**: Uses Oracle XE 21c (`gvenzl/oracle-xe:21-slim`) for persistent data storage.
- **DBeaver (CloudBeaver)**: A web-based database management tool accessible on port `8978` to inspect and manage the database easily.

## 🚀 Getting Started

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)
- Make (optional, but recommended for ease of use)

### Configuration
1. Ensure you have the `GEMINI_PRO_API_KEY` configured in your environment or a `.env` file for AI capabilities.
2. Customize passwords and structural configurations in `.env` if necessary.

### Running the Project

You can use the provided `Makefile` to quickly build and start the project.

1. **Build all Docker images:**
   ```bash
   make build-all
   ```

2. **Start the environment in detached mode:**
   ```bash
   make up
   ```
   **Note**: All the microservices, frontends, and database will boot up automatically.

3. **Stop the environment:**
   ```bash
   make down
   ```

Alternatively, you can manage the application directly with Docker Compose:
- To build and start: `docker compose up -d --build`
- To stop: `docker compose down`

## 🔑 Environment Variables

The `docker-compose.yml` expects a few environment variables. You can set these in a `.env` file at the root level:
- `ORACLE_PASSWORD`: The sys/admin password for the Oracle Database (default: `oracle`).
- `JWT_SECRET`: Secure secret string used for signing authentication tokens.
- `GEMINI_PRO_API_KEY`: Required for the `tij-ai` service in order to interact with Google's Gemini Models.
- `GEMINI_MODEL`: Specifies the Gemini model to utilize (default: `gemini-2.5-flash`).

## 📁 Project Structure

- `/tij-admin` - Admin frontend source code
- `/tij-user` - User frontend source code
- `/tij-gateway` - API Gateway configuration
- `/tij-auth` - Authentication microservice
- `/tij-api` - Core API microservice
- `/tij-appointments` - Appointments service
- `/tij-transfers` - Transfers service
- `/tij-savings` - Savings account management
- `/tij-ai` - AI chatbot and services
- `/scripts` - Miscellaneous setup or utility scripts
- `/db-dump` - Database backup/restore directory
