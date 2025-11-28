.PHONY: help dev build test docker-build docker-up docker-down clean install

# Default target
help:
	@echo "Blueprint - Available commands:"
	@echo "  make install         - Install dependencies"
	@echo "  make dev             - Run in development mode"
	@echo "  make build           - Build backend and frontend"
	@echo "  make test            - Run tests"
	@echo "  make docker-build    - Build Docker images"
	@echo "  make docker-up       - Start Docker containers"
	@echo "  make docker-down     - Stop Docker containers"
	@echo "  make clean           - Clean build artifacts"
	@echo "  make logs            - Show Docker logs"

# Install dependencies
install:
	@echo "Installing backend dependencies..."
	cd backend && go mod download
	@echo "Installing frontend dependencies..."
	cd frontend && npm install

# Development
dev:
	@echo "Starting development servers..."
	@echo "Make sure MongoDB is running on mongodb://localhost:27017"
	@$(MAKE) -j 2 dev-backend dev-frontend

dev-backend:
	cd backend && go run cmd/server/main.go

dev-frontend:
	cd frontend && npm run dev

# Build
build: build-backend build-frontend

build-backend:
	@echo "Building backend..."
	cd backend && go build -o bin/server cmd/server/main.go

build-frontend:
	@echo "Building frontend..."
	cd frontend && npm run build

# Tests
test: test-backend

test-backend:
	@echo "Running backend tests..."
	cd backend && go test -v -cover ./...

# Docker
docker-build:
	@echo "Building Docker images..."
	docker-compose build

docker-up:
	@echo "Starting Docker containers..."
	docker-compose up -d
	@echo "Waiting for services to be healthy..."
	@sleep 5
	@docker-compose ps

docker-down:
	@echo "Stopping Docker containers..."
	docker-compose down

docker-logs:
	docker-compose logs -f

docker-restart:
	@$(MAKE) docker-down
	@$(MAKE) docker-up

# Production deployment
deploy-prod:
	@echo "Deploying to production..."
	@echo "Make sure .env file is configured!"
	docker-compose -f docker-compose.yml up -d --build

# Clean
clean:
	@echo "Cleaning build artifacts..."
	rm -rf backend/bin
	rm -rf backend/generated
	rm -rf frontend/dist
	rm -rf frontend/node_modules/.cache

# Database
db-up:
	docker run -d -p 27017:27017 --name blueprint-mongo mongo:7.0

db-down:
	docker stop blueprint-mongo && docker rm blueprint-mongo

# Linting
lint:
	@echo "Linting backend..."
	cd backend && go vet ./...
	@echo "Linting frontend..."
	cd frontend && npm run lint

# Format code
fmt:
	@echo "Formatting backend code..."
	cd backend && go fmt ./...
	@echo "Formatting frontend code..."
	cd frontend && npm run format
