# Project Structure Documentation

## Overview

Blueprint adalah full-stack application yang terdiri dari:
- **Frontend**: React + TypeScript dengan React Flow visual editor
- **Backend**: Go API server dengan code generation engine
- **Database**: MongoDB untuk menyimpan projects dan handler flows

## Directory Structure

```
blueprint/
├── frontend/                    # React Frontend Application
│   ├── src/
│   │   ├── components/         # React Components
│   │   │   ├── editor/        # Visual Flow Editor
│   │   │   │   ├── FlowEditor.tsx      # Main flow editor component
│   │   │   │   ├── NodePalette.tsx     # Node palette sidebar
│   │   │   │   └── NodeEditor.tsx      # Node configuration panel
│   │   │   ├── nodes/         # Custom React Flow Nodes
│   │   │   │   ├── BaseNode.tsx        # Base node component
│   │   │   │   ├── HTTPTriggerNode.tsx # HTTP trigger node
│   │   │   │   ├── DatabaseNode.tsx    # Database nodes
│   │   │   │   ├── TransformNode.tsx   # Logic nodes
│   │   │   │   ├── ResponseNode.tsx    # Response nodes
│   │   │   │   └── index.ts            # Node type registry
│   │   │   └── project/       # Project Management
│   │   │       ├── ProjectList.tsx     # Project list view
│   │   │       └── CreateProjectModal.tsx  # Create project form
│   │   ├── services/          # API Services
│   │   │   └── api.ts                 # API client (Axios)
│   │   ├── stores/            # State Management (Zustand)
│   │   │   ├── projectStore.ts        # Project state
│   │   │   └── flowStore.ts           # Flow editor state
│   │   ├── types/             # TypeScript Types
│   │   │   ├── project.ts             # Project models
│   │   │   └── node.ts                # Node & Flow models
│   │   ├── App.tsx            # Main App component
│   │   └── main.tsx           # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env
│
├── backend/                     # Go Backend Application
│   ├── cmd/
│   │   └── server/
│   │       └── main.go        # Application entry point
│   ├── internal/              # Internal packages (not importable)
│   │   ├── api/              # HTTP Handlers
│   │   │   ├── project_handler.go      # Project CRUD endpoints
│   │   │   └── handler_flow_handler.go # Handler flow endpoints
│   │   ├── models/           # Data Models
│   │   │   ├── project.go              # Project model
│   │   │   └── handler.go              # Handler flow model
│   │   └── services/         # Business Logic
│   │       ├── project_service.go      # Project service
│   │       ├── handler_flow_service.go # Handler flow service
│   │       ├── generator_service.go    # Code generator orchestrator
│   │       └── handler_generator.go    # Handler code generator
│   ├── pkg/                  # Public packages (importable)
│   │   ├── config/
│   │   │   └── config.go              # Configuration loader
│   │   └── database/
│   │       └── mongodb.go             # MongoDB client
│   ├── go.mod
│   ├── go.sum
│   ├── Dockerfile
│   └── .env.example
│
├── generated/                   # Generated Unicorn Projects (output)
│
├── docker-compose.yml          # Docker Compose configuration
├── .gitignore
├── README.md                   # Main documentation
├── QUICKSTART.md              # Quick start guide
└── PROJECT_STRUCTURE.md       # This file
```

## Frontend Architecture

### Component Hierarchy

```
App
├── ProjectList (view mode: 'projects')
│   └── CreateProjectModal
└── FlowEditor (view mode: 'editor')
    ├── NodePalette (sidebar left)
    ├── ReactFlow (canvas center)
    │   └── Custom Nodes
    │       ├── HTTPTriggerNode
    │       ├── DatabaseNode
    │       ├── TransformNode
    │       └── ResponseNode
    └── NodeEditor (sidebar right)
```

### State Management

**Zustand Stores:**

1. **projectStore.ts**
   - Manages: Current project, project list
   - Actions: setCurrentProject, addProject, updateProject, deleteProject

2. **flowStore.ts**
   - Manages: Current handler, nodes, edges
   - Actions: Node/edge CRUD operations, flow state updates
   - Integrates with React Flow

### Data Flow

```
User Action → Store Action → API Call → Backend → Database
                                                      ↓
User sees update ← Store Update ← API Response ← Backend
```

## Backend Architecture

### Layered Architecture

```
HTTP Request
    ↓
API Handler (internal/api/)
    ↓
Service Layer (internal/services/)
    ↓
Database Layer (pkg/database/)
    ↓
MongoDB
```

### Code Generation Pipeline

```
Project + Handler Flows
    ↓
GeneratorService.GenerateProject()
    ↓
1. generateProjectStructure()    # Create folders & go.mod
2. generateHandler() (for each)   # Generate handler code
3. generateMain()                 # Generate main.go
4. zipProject()                   # Create .zip file
    ↓
Download URL
```

### Handler Generation Logic

```
HandlerFlow (nodes + edges)
    ↓
HandlerGenerator.Generate()
    ↓
1. buildContext()                 # Extract metadata from trigger node
2. buildExecutionOrder()          # Topological sort of nodes
3. generateNodeCode()             # Generate Go code for each node
4. renderTemplate()               # Render handler template
    ↓
Generated Go Handler File
```

## Database Schema (MongoDB)

### Collections

#### 1. projects
```javascript
{
  _id: "uuid",
  name: "Project Name",
  description: "Description",
  module_name: "github.com/user/project",
  created_at: ISODate,
  updated_at: ISODate,
  settings: {
    adapters: [
      {
        name: "primary",
        type: "database",
        config: {...}
      }
    ],
    environment: {...},
    dependencies: [...]
  }
}
```

#### 2. handler_flows
```javascript
{
  _id: "uuid",
  project_id: "uuid",
  name: "Handler Name",
  description: "Description",
  nodes: [
    {
      id: "node-1",
      type: "http_trigger",
      position: {x: 100, y: 100},
      data: {
        label: "HTTP Trigger",
        type: "http_trigger",
        config: {
          method: "POST",
          path: "/users",
          requestType: "CreateUserRequest",
          responseType: "User"
        }
      }
    }
  ],
  edges: [
    {
      id: "edge-1",
      source: "node-1",
      target: "node-2"
    }
  ],
  created_at: ISODate,
  updated_at: ISODate
}
```

## API Endpoints

### Projects

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List all projects |
| POST | `/api/projects` | Create new project |
| GET | `/api/projects/:id` | Get project by ID |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| POST | `/api/projects/:id/generate` | Generate code |

### Handler Flows

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects/:projectId/handlers` | List handlers |
| POST | `/api/projects/:projectId/handlers` | Create handler |
| GET | `/api/projects/:projectId/handlers/:handlerId` | Get handler |
| PUT | `/api/projects/:projectId/handlers/:handlerId` | Update handler |
| DELETE | `/api/projects/:projectId/handlers/:handlerId` | Delete handler |

## Node Types Reference

### Trigger Nodes (Green)
- `http_trigger` - HTTP endpoint trigger
- `message_trigger` - Message broker trigger
- `cron_trigger` - Scheduled task trigger
- `grpc_trigger` - gRPC service trigger

### Logic Nodes (Purple/Yellow)
- `transform` - Data transformation
- `condition` - Conditional branching
- `loop` - Iteration
- `variable` - Variable storage

### Infrastructure Nodes (Blue)
- `database_query` - SELECT queries
- `database_execute` - INSERT/UPDATE/DELETE
- `cache_get` - Cache retrieval
- `cache_set` - Cache storage
- `message_publish` - Publish to message broker

### Utility Nodes (Gray/Green)
- `log` - Logging
- `validate` - Data validation
- `error_handler` - Error handling

### Response Nodes (Dark Green)
- `http_response` - HTTP response
- `message_response` - Message response
- `grpc_response` - gRPC response

## Generated Project Structure

When code is generated, the output follows this structure:

```
{project-name}/
├── cmd/
│   └── server/
│       └── main.go              # App entry point with handler registration
├── internal/
│   ├── handlers/
│   │   ├── {handler1}_handler.go
│   │   ├── {handler2}_handler.go
│   │   └── ...
│   └── models/
│       └── types.go             # Request/Response types
├── pkg/
│   └── config/
│       └── config.go
├── go.mod                       # Module definition
└── go.sum                       # Dependencies
```

## Dependencies

### Frontend
- `react`: ^18.3.1
- `react-dom`: ^18.3.1
- `reactflow`: Latest
- `zustand`: Latest
- `axios`: Latest
- `@tanstack/react-query`: Latest
- `vite`: Latest

### Backend
- `github.com/gin-gonic/gin`: Web framework
- `github.com/gin-contrib/cors`: CORS middleware
- `go.mongodb.org/mongo-driver`: MongoDB driver
- `github.com/google/uuid`: UUID generation

## Environment Variables

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:8080/api
```

### Backend (.env)
```
SERVER_PORT=8080
MONGO_URI=mongodb://localhost:27017
MONGO_DB=blueprint
CORS_ORIGIN=http://localhost:5173
```

## Development Workflow

1. **Add New Node Type**:
   - Add to `NodeType` enum in `frontend/src/types/node.ts`
   - Create component in `frontend/src/components/nodes/`
   - Add to `nodeTypes` registry
   - Add to `NodePalette.tsx`
   - Implement code generation in `backend/internal/services/handler_generator.go`

2. **Add New Feature**:
   - Define types in `types/`
   - Create API endpoint in `backend/internal/api/`
   - Implement service logic in `backend/internal/services/`
   - Add frontend API call in `services/api.ts`
   - Create UI components

3. **Modify Code Generation**:
   - Update templates in `handler_generator.go`
   - Modify `generateNodeCode()` for specific nodes
   - Update project scaffolding in `generator_service.go`

## Build & Deploy

### Development
```bash
# Frontend
cd frontend && npm run dev

# Backend
cd backend && go run cmd/server/main.go
```

### Production
```bash
# Using Docker Compose
docker-compose up -d

# Manual build
cd frontend && npm run build
cd backend && go build -o server cmd/server/main.go
```

## Testing

### Frontend
```bash
cd frontend
npm run test
```

### Backend
```bash
cd backend
go test ./...
```

## Contributing

When contributing:
1. Follow existing code structure
2. Add proper error handling
3. Update documentation
4. Write tests for new features
5. Keep generated code clean and maintainable
