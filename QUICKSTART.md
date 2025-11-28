# Blueprint v2.0 - Quick Start Guide

Get Blueprint up and running in 5 minutes!

## 🎯 Option 1: Docker (Recommended)

**Prerequisites:** Docker & Docker Compose installed

```bash
# 1. Clone repository
git clone <your-repo-url>
cd blueprint

# 2. Configure environment
cp .env.example .env
# Edit .env and change these values:
# - MONGO_ROOT_PASSWORD=your-secure-password
# - JWT_SECRET=$(openssl rand -base64 32)
# - SESSION_SECRET=$(openssl rand -base64 32)

# 3. Start everything
make docker-up

# 4. Access the app
# Frontend: http://localhost
# Backend: http://localhost:8080
# Health: http://localhost:8080/health
```

**That's it! You're running Blueprint.** 🎉

### Stopping

```bash
make docker-down
```

### Viewing Logs

```bash
make docker-logs
```

---

## 🎯 Option 2: Local Development

**Prerequisites:** 
- Go 1.21+
- Node.js 20+
- MongoDB 7.0+

### Step 1: Install Dependencies

```bash
# Install all dependencies
make install
```

### Step 2: Start MongoDB

```bash
# Using Docker
make db-up

# OR install MongoDB locally
# macOS: brew install mongodb-community@7.0
# Ubuntu: sudo apt install mongodb-org
```

### Step 3: Configure Backend

```bash
cd backend
cp .env.example .env

# Edit .env
nano .env

# Minimum config:
SERVER_PORT=8080
MONGO_URI=mongodb://localhost:27017
MONGO_DB=blueprint
LOG_LEVEL=info
```

### Step 4: Start Development Servers

```bash
# From project root
make dev

# This starts both:
# - Backend on http://localhost:8080
# - Frontend on http://localhost:5173
```

**Access:** http://localhost:5173

---

## 🎬 First Steps After Installation

### 1. Create Your First Project

1. Click **"Create Project"**
2. Fill in details:
   - **Name**: My First Service
   - **Module Name**: github.com/yourname/myservice
   - **Description**: My awesome microservice
3. Click **"Create"**

### 2. Add a Service

1. In the project, go to **Services** tab
2. Click **"Add Service"**
3. Configure:
   - **Name**: API Service
   - **Port**: 8080
4. Click **"Save"**

### 3. Create a Handler Flow

1. Select your service
2. Click **"Flows"** tab
3. Click **"Create Handler"**
4. Drag nodes from the palette:
   - Start with **HTTP Trigger**
   - Add **Transform** or **Database Query**
   - End with **HTTP Response**
5. Connect the nodes
6. Configure each node
7. Click **"Save"**

### 4. Define Structs (Optional)

1. Go to **"Structs"** tab
2. Click **"Add Struct"**
3. Define your request/response types:
   - Name: CreateUserRequest
   - Add fields: Name, Email, Password
   - Set JSON tags and validation
4. Click **"Save"**

### 5. Generate Code

1. Click **"Generate Code"**
2. Wait for generation
3. Download the ZIP file
4. Extract and explore the generated Go code!

---

## 📁 Understanding the Generated Code

```
myservice/
├── services/
│   └── api_service/
│       ├── cmd/
│       │   └── main.go           # Service entry point
│       ├── internal/
│       │   ├── handlers/         # Your generated handlers
│       │   │   └── my_handler.go
│       │   └── models/           # Your defined structs
│       │       └── models.go
│       └── Dockerfile
├── pkg/
│   ├── config/                   # Configuration
│   └── client/                   # Inter-service client
├── go.mod
└── docker-compose.yml            # Multi-service setup
```

### Running Generated Code

```bash
cd myservice
go mod download
go run services/api_service/cmd/main.go
```

---

## 🔧 Common Tasks

### View Logs

```bash
# Docker
make docker-logs

# Local backend
cd backend && go run cmd/server/main.go

# Local frontend
cd frontend && npm run dev
```

### Reset Everything

```bash
# Stop and remove all containers
make docker-down

# Clean build artifacts
make clean

# Remove database (WARNING: loses all data)
docker volume rm blueprint_mongodb_data
```

### Update Code

```bash
# Pull latest
git pull origin main

# Rebuild Docker images
make docker-build

# Restart
make docker-restart
```

---

## 🐛 Troubleshooting

### "Port already in use"

```bash
# Change ports in .env
BACKEND_PORT=8081
FRONTEND_PORT=3001

# Restart
make docker-restart
```

### "Cannot connect to MongoDB"

```bash
# Check MongoDB is running
docker ps | grep mongo

# Check connection in .env
MONGO_URI=mongodb://admin:password@mongodb:27017

# Restart MongoDB
docker-compose restart mongodb
```

### "Frontend shows blank page"

```bash
# Check backend is running
curl http://localhost:8080/health

# Check CORS in backend/.env
CORS_ORIGIN=http://localhost:5173

# Clear browser cache and reload
```

### "Generated code doesn't compile"

This is expected in current version. Generated code is a template.
You may need to:
- Add imports
- Fix syntax
- Add business logic

---

## 📚 Next Steps

### Learn More
- Read [README.md](README.md) for full documentation
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- Check [PRODUCTION_READY.md](PRODUCTION_READY.md) for production status

### Explore Features
- Try different node types
- Create multi-service projects
- Define complex struct types
- Generate OpenAPI specs
- Use validation nodes

### Get Help
- GitHub Issues: [your-repo-url]/issues
- Documentation: [your-docs-url]
- Email: [your-email]

---

## 🎯 Quick Command Reference

```bash
# Development
make dev              # Start dev servers
make build            # Build both apps
make test             # Run tests
make clean            # Clean artifacts

# Docker
make docker-build     # Build images
make docker-up        # Start containers
make docker-down      # Stop containers
make docker-logs      # View logs
make docker-restart   # Restart all

# Database
make db-up            # Start MongoDB
make db-down          # Stop MongoDB
```

---

**Need help?** Check the [README](README.md) or [open an issue](your-repo-url/issues)

**Happy Building! 🚀**
