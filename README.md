# Blueprint v2.0 - Visual Microservice Builder

Blueprint is a powerful visual development platform for building Go microservices using the Unicorn framework. Design your backend flows visually and generate production-ready Go code.

## 🚀 Features

### Core Features
- 🎨 **Visual Flow Editor** - Drag-and-drop interface for building microservices
- 🔄 **Multi-Trigger Support** - HTTP, Message Queue, Cron, gRPC triggers
- 📊 **Struct Definition Manager** - Define request/response types visually
- 🏗️ **Service Architecture** - Multi-service project support
- 📦 **Code Generation** - Generate production-ready Go code with Unicorn framework
- 🔗 **OpenAPI Generation** - Auto-generate API documentation

### Production-Ready
- 🔒 **Security** - Rate limiting, security headers, input validation
- 📝 **Structured Logging** - JSON logging with zap
- 🐳 **Docker Support** - Production-ready Docker images
- 🔍 **Error Handling** - Comprehensive error handling and recovery
- 📊 **Database Indexes** - Optimized MongoDB queries
- 🌐 **CORS** - Configurable CORS support

### Advanced Capabilities
- 🔄 **Transaction Management** - Database transaction support
- 🛡️ **Resilience Patterns** - Circuit breaker, retry, rate limiting
- 🔌 **Middleware** - Logger, compression, CORS, CSRF
- 💬 **Message Broker** - Kafka/RabbitMQ integration
- ✅ **Validation Nodes** - Email, URL, phone, custom validators
- 🗄️ **Database Operations** - Query, execute, transactions

## 📋 Prerequisites

- **Go** 1.21 or higher
- **Node.js** 18+ (recommended 20+)
- **MongoDB** 7.0 or higher
- **Docker** (optional, for containerized deployment)

## 🏃 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd blueprint
```

### 2. Install Dependencies

```bash
make install
```

### 3. Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your configuration
# IMPORTANT: Change JWT_SECRET and MONGO_ROOT_PASSWORD in production!
```

### 4. Start MongoDB

```bash
# Using Docker
make db-up

# OR use your existing MongoDB instance
```

### 5. Run Development Servers

```bash
# Start both backend and frontend
make dev

# OR start separately
cd backend && go run cmd/server/main.go
cd frontend && npm run dev
```

Access the application:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080
- **Health Check**: http://localhost:8080/health

## 🐳 Docker Deployment

### Production Deployment with Docker Compose

```bash
# 1. Configure environment
cp .env.example .env
# Edit .env with production values

# 2. Build and start containers
make docker-up

# 3. Check status
docker-compose ps

# 4. View logs
make docker-logs
```

### Stop Containers

```bash
make docker-down
```

## 📁 Project Structure

```
blueprint/
├── backend/                 # Go backend
│   ├── cmd/
│   │   └── server/         # Main application entry
│   ├── internal/
│   │   ├── api/            # HTTP handlers
│   │   ├── middleware/     # Middleware (auth, logging, etc.)
│   │   ├── models/         # Data models
│   │   └── services/       # Business logic
│   ├── pkg/
│   │   ├── config/         # Configuration
│   │   ├── database/       # Database connection
│   │   ├── logger/         # Logging utilities
│   │   ├── response/       # Response utilities
│   │   └── validator/      # Input validation
│   └── Dockerfile
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── stores/         # State management
│   │   ├── services/       # API services
│   │   └── types/          # TypeScript types
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml      # Docker orchestration
├── Makefile               # Build automation
└── README.md
```

## 🔧 Configuration

### Environment Variables

See `.env.example` for all available configuration options.

**Critical Production Settings:**

```bash
# MUST change these in production!
JWT_SECRET=your-super-secret-jwt-key-here
MONGO_ROOT_PASSWORD=strong-password-here
SESSION_SECRET=another-secret-here

# Recommended production settings
SERVER_ENV=production
LOG_LEVEL=info
LOG_FORMAT=json
RATE_LIMIT_ENABLED=true
```

## 🛠️ Development

### Available Commands

```bash
make help              # Show all commands
make install           # Install dependencies
make dev              # Run development servers
make build            # Build backend and frontend
make test             # Run tests
make docker-build     # Build Docker images
make docker-up        # Start Docker containers
make docker-down      # Stop Docker containers
make clean            # Clean build artifacts
```

### Running Tests

```bash
# Backend tests
cd backend && go test -v ./...

# Frontend tests
cd frontend && npm test
```

### Code Formatting

```bash
# Backend
cd backend && go fmt ./...

# Frontend
cd frontend && npm run format
```

## 📊 Database

### MongoDB Collections

- `projects` - User projects
- `handler_flows` - Flow definitions

### Indexes

The application automatically creates optimized indexes on startup:
- Projects: name, module_name (unique), created_at, updated_at
- Handlers: project_id, service_id, compound indexes

## 🔐 Security

### Production Security Checklist

- ✅ Change all default secrets (JWT_SECRET, MONGO_ROOT_PASSWORD, SESSION_SECRET)
- ✅ Enable rate limiting
- ✅ Use HTTPS in production
- ✅ Configure proper CORS origins
- ✅ Enable security headers
- ✅ Use strong MongoDB passwords
- ✅ Keep dependencies updated
- ✅ Review and limit exposed ports

### Security Features

- Rate limiting (100 req/min default)
- Security headers (X-Frame-Options, CSP, etc.)
- Input validation and sanitization
- CORS configuration
- Panic recovery
- Structured error logging

## 📖 API Documentation

API documentation is available at `/api/docs` when running the server (coming soon).

### Main Endpoints

**Projects**
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/generate` - Generate code
- `GET /api/projects/:id/openapi` - Get OpenAPI spec

**Handlers**
- `GET /api/projects/:projectId/handlers` - List handlers
- `POST /api/projects/:projectId/handlers` - Create handler
- `GET /api/projects/:projectId/handlers/:handlerId` - Get handler
- `PUT /api/projects/:projectId/handlers/:handlerId` - Update handler
- `DELETE /api/projects/:projectId/handlers/:handlerId` - Delete handler

## 🚀 Production Deployment

### Recommended Setup

1. **Use Docker Compose** for easy orchestration
2. **Setup reverse proxy** (nginx/Caddy) for SSL/TLS
3. **Configure monitoring** (Prometheus, Grafana)
4. **Setup log aggregation** (ELK stack, Loki)
5. **Regular backups** of MongoDB
6. **Use managed MongoDB** (MongoDB Atlas) for production

### Scaling Considerations

- Backend is stateless and can be horizontally scaled
- Use MongoDB replica set for high availability
- Consider Redis for session storage (future enhancement)
- Use CDN for frontend static assets

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Failed**
```bash
# Check MongoDB is running
docker ps | grep mongo

# Check connection string in .env
MONGO_URI=mongodb://localhost:27017
```

**Port Already in Use**
```bash
# Change port in .env
BACKEND_PORT=8081
FRONTEND_PORT=3001
```

**Build Fails**
```bash
# Clean and rebuild
make clean
make build
```

## 📝 License

[Your License Here]

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines first.

## 📧 Support

For issues and questions:
- GitHub Issues: [Your Repo URL]
- Email: [Your Email]
- Documentation: [Your Docs URL]

## 🎯 Roadmap

- [ ] Authentication & Authorization (JWT, OAuth)
- [ ] User management
- [ ] Project templates
- [ ] Real-time collaboration
- [ ] CI/CD integration
- [ ] Kubernetes deployment
- [ ] Plugin system
- [ ] More database adapters
- [ ] GraphQL support

---

**Built with ❤️ using Go, React, and the Unicorn Framework**
