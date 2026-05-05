.PHONY: build-all build-tij-user build-tij-admin build-tij-auth build-tij-ai build-tij-api build-tij-savings build-tij-gateway build-tij-appointments build-tij-loans build-tij-transfers up up-tij-ai down down-tij-ai

build-all: build-tij-user build-tij-admin build-tij-auth build-tij-api build-tij-savings build-tij-gateway build-tij-appointments build-tij-loans build-tij-transfers
	@echo "All Docker images built."

# Run all services — force-recreate ensures latest built images are always used
up:
	docker compose up -d --force-recreate

# Run tij-ai alone (requires tij-auth on host at 8080; set GEMINI_PRO_API_KEY)
up-tij-ai:
	cd backend/ai-service && docker compose up -d

# Stop all services
down:
	docker compose down

# Stop tij-ai
down-tij-ai:
	cd backend/ai-service && docker compose down

build-tij-gateway:
	@echo "Building tij-gateway..."
	cd backend/gateway && docker build -t tij-gateway:latest .
	@echo "tij-gateway built."

build-tij-user:
	@echo "Building tij-user..."
	cd frontend/user-app && docker build -t tij-user:latest .
	@echo "tij-user built."

build-tij-admin:
	@echo "Building tij-admin..."
	cd frontend/admin-dashboard && docker build -t tij-admin:latest .
	@echo "tij-admin built."

build-tij-auth:
	@echo "Building tij-auth..."
	cd backend/auth-service && docker build -t tij-auth:latest .
	@echo "tij-auth built."

build-tij-ai:
	@echo "Building tij-ai..."
	cd backend/ai-service && docker build -t tij-ai:latest .
	@echo "tij-ai built."

build-tij-api:
	@echo "Building tij-api..."
	cd backend/api-service && docker build -t tij-api:latest .
	@echo "tij-api built."

build-tij-savings:
	@echo "Building tij-savings..."
	cd backend/savings-service && docker build -t tij-savings:latest .
	@echo "tij-savings built."

build-tij-appointments:
	@echo "Building tij-appointments..."
	cd backend/appointments-service && docker build -t tij-appointments:latest .
	@echo "tij-appointments built."

build-tij-loans:
	@echo "Building tij-loans..."
	cd backend/loans-service && docker build -t tij-loans:latest .
	@echo "tij-loans built."

build-tij-transfers:
	@echo "Building tij-transfers..."
	cd backend/transfers-service && docker build -t tij-transfers:latest .
	@echo "tij-transfers built."
