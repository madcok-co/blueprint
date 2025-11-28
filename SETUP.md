# Setup & Verification Guide

Panduan lengkap untuk setup dan memastikan semua fitur Blueprint berjalan dengan baik.

## Prerequisites Check

Sebelum mulai, pastikan semua dependency terinstall:

```bash
# Check Node.js
node --version  # Should be 18+

# Check Go
go version  # Should be 1.21+

# Check Docker (untuk MongoDB)
docker --version
```

## Installation Steps

### 1. Clone/Navigate ke Project

```bash
cd /path/to/blueprint
```

### 2. Start MongoDB

```bash
# Menggunakan Docker (Recommended)
docker run -d -p 27017:27017 --name blueprint-mongo mongo:7

# Verify MongoDB is running
docker ps | grep blueprint-mongo

# Or check connection
mongosh --eval "db.adminCommand('ping')"
```

### 3. Setup Backend

```bash
cd backend

# Check .env file exists
ls -la .env

# If not, it's already created from .env.example
# Content should be:
# SERVER_PORT=8080
# MONGO_URI=mongodb://localhost:27017
# MONGO_DB=blueprint
# CORS_ORIGIN=http://localhost:5173

# Install Go dependencies
go mod download

# Verify build
go build -o server cmd/server/main.go
echo "✅ Backend builds successfully"

# Clean up
rm server
```

### 4. Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Verify build
npm run build
echo "✅ Frontend builds successfully"
```

## Running Development Environment

### Option A: Using Startup Script

```bash
# From project root
./start-dev.sh
```

You should see:
```
🚀 Starting Blueprint Development Environment...
📦 Checking MongoDB...
✅ MongoDB already running
🔧 Starting Backend (Go)...
✅ Backend started
⚛️  Starting Frontend (React)...
✅ Frontend started

═══════════════════════════════════════════════════════
✨ Blueprint is running!
═══════════════════════════════════════════════════════

🌐 Frontend:  http://localhost:5173
🔌 Backend:   http://localhost:8080
💾 MongoDB:   mongodb://localhost:27017
```

### Option B: Manual Start (Recommended for Development)

Terminal 1 - Backend:
```bash
cd backend
go run cmd/server/main.go
```

Expected output:
```
Server starting on :8080
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v*.*.* ready in *** ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

## Verification Tests

### 1. Backend Health Check

```bash
curl http://localhost:8080/health
```

Expected response:
```json
{"status":"ok"}
```

### 2. Frontend Access

Open browser: `http://localhost:5173`

You should see Blueprint UI with "Projects" page.

### 3. Create Test Project

1. Click "**+ New Project**"
2. Fill form:
   - Name: `Test Project`
   - Module Name: `github.com/test/project`
3. Click "**+ Add Service**" under Microservices
4. Add service:
   - Name: `user-service`
   - Port: `8081`
5. Click "**Create Project**"

✅ **Success**: Project card appears in list

### 4. Test Visual Editor

1. Click on "Test Project"
2. You should see:
   - Service selector showing "user-service"
   - Node Palette on left
   - Empty canvas in center
   - Service badge showing "user-service" with color

✅ **Success**: Editor loads without errors

### 5. Test Node Creation

1. From Node Palette, click "**HTTP Trigger**"
2. Node should appear on canvas
3. Click the node
4. Right panel (Node Properties) should open

✅ **Success**: Node created and configurable

### 6. Test Multi-Service

1. Go back to projects (← Back to Projects)
2. Edit your test project
3. Add another service:
   - Name: `order-service`
   - Port: `8082`
4. Save and enter editor
5. Service dropdown should show both services

✅ **Success**: Multiple services working

### 7. Test Service Call Node

1. Select "order-service" from dropdown
2. Add "Service Call" node from "Inter-Service" category
3. Click the node
4. In properties:
   - Target Service dropdown should show "user-service"
   - Can configure endpoint and method

✅ **Success**: Inter-service communication ready

### 8. Test Code Generation (Backend Only - No Download Yet)

This test verifies backend generator works:

```bash
# From backend directory
cd backend

# Create test to verify generator
cat > test_generator.go << 'EOF'
package main

import (
    "fmt"
    "github.com/blueprint/backend/internal/models"
    "github.com/blueprint/backend/internal/services"
)

func main() {
    gen := services.NewGeneratorService("./test_output")
    
    project := &models.Project{
        ID: "test-123",
        Name: "Test Project",
        ModuleName: "github.com/test/project",
        Services: []models.Service{
            {
                ID: "svc-1",
                Name: "user-service",
                Port: 8081,
                Color: "#10b981",
            },
        },
    }
    
    handlers := []*models.HandlerFlow{}
    
    url, err := gen.GenerateProject(project, handlers)
    if err != nil {
        fmt.Printf("❌ Error: %v\n", err)
        return
    }
    
    fmt.Printf("✅ Generated: %s\n", url)
}
EOF

go run test_generator.go
rm test_generator.go
rm -rf test_output
```

✅ **Success**: Should print "✅ Generated: /downloads/test-123.zip"

## Common Issues & Solutions

### Issue 1: MongoDB Connection Failed

**Error**: `Failed to connect to MongoDB`

**Solution**:
```bash
# Check MongoDB is running
docker ps | grep mongo

# If not running, start it
docker run -d -p 27017:27017 --name blueprint-mongo mongo:7

# If port conflict
docker rm -f blueprint-mongo
docker run -d -p 27017:27017 --name blueprint-mongo mongo:7
```

### Issue 2: Port 8080 Already in Use

**Error**: `bind: address already in use`

**Solution**:
```bash
# Find what's using port 8080
lsof -i :8080

# Kill it or change backend port in .env
# Edit backend/.env:
SERVER_PORT=8081

# Also update frontend/.env:
VITE_API_BASE_URL=http://localhost:8081/api
```

### Issue 3: Frontend CORS Error

**Error**: CORS policy blocked

**Solution**:
```bash
# Check backend/.env CORS_ORIGIN matches frontend URL
CORS_ORIGIN=http://localhost:5173

# Restart backend after changing
```

### Issue 4: Node Module Errors

**Error**: Module not found

**Solution**:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Issue 5: Go Module Errors

**Error**: Package not found

**Solution**:
```bash
cd backend
go mod tidy
go mod download
```

## Development Tips

### Hot Reload

- **Frontend**: Vite auto-reloads on file changes
- **Backend**: Use `air` for hot reload:
  ```bash
  go install github.com/cosmtrek/air@latest
  cd backend
  air
  ```

### Debug Mode

**Frontend**:
- Open browser DevTools (F12)
- Check Console for errors
- Check Network tab for API calls

**Backend**:
- Check terminal for Go errors
- Add logging:
  ```go
  log.Printf("Debug: %+v", data)
  ```

### Database Inspection

```bash
# Connect to MongoDB
mongosh mongodb://localhost:27017/blueprint

# List collections
show collections

# View projects
db.projects.find().pretty()

# View handlers
db.handler_flows.find().pretty()
```

## Ready for Development!

Jika semua tests di atas PASS, Blueprint siap digunakan! 🎉

Next steps:
- Baca [QUICKSTART.md](./QUICKSTART.md) untuk tutorial
- Baca [MULTI_SERVICE_GUIDE.md](./MULTI_SERVICE_GUIDE.md) untuk multi-service architecture
- Mulai build your first microservices! 🚀
