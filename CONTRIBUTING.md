# Contributing to Blueprint

First off, thank you for considering contributing to Blueprint! 🎉

It's people like you that make Blueprint such a great tool for building microservices visually.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Commit Messages](#commit-messages)
- [Testing Guidelines](#testing-guidelines)

## Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (code snippets, screenshots)
- **Describe the behavior you observed** and what you expected
- **Include your environment details** (OS, Go version, Node version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **List any alternatives you've considered**

### Your First Code Contribution

Unsure where to begin? Look for issues labeled:
- `good first issue` - Simple issues for beginners
- `help wanted` - Issues that need community help
- `documentation` - Documentation improvements

### Pull Requests

1. Fork the repo and create your branch from `main`
2. If you've added code that should be tested, add tests
3. If you've changed APIs, update the documentation
4. Ensure the test suite passes
5. Make sure your code follows our coding standards
6. Issue the pull request!

## Development Setup

### Prerequisites

- Go 1.21+
- Node.js 20+
- MongoDB 7.0+
- Docker (recommended)

### Setup Steps

```bash
# 1. Fork and clone the repository
git clone https://github.com/YOUR_USERNAME/blueprint.git
cd blueprint

# 2. Install dependencies
make install

# 3. Start MongoDB
docker run -d -p 27017:27017 --name blueprint-mongo mongo:7.0

# 4. Copy environment files
cp backend/.env.example backend/.env

# 5. Run development servers
# Terminal 1: Backend
cd backend && go run cmd/server/main.go

# Terminal 2: Frontend
cd frontend && npm run dev
```

### Running Tests

```bash
# Backend tests
cd backend
go test ./... -v -cover

# Frontend tests (when available)
cd frontend
npm test

# Run all tests
make test
```

## Pull Request Process

### 1. Branch Naming

Use descriptive branch names:
- `feature/add-grpc-support` - New features
- `fix/mongodb-connection` - Bug fixes
- `docs/api-documentation` - Documentation
- `refactor/generator-service` - Code refactoring
- `test/handler-generation` - Adding tests

### 2. Before Submitting

- [ ] Run all tests and ensure they pass
- [ ] Run linters: `go fmt`, `npm run lint`
- [ ] Update documentation if needed
- [ ] Add tests for new features
- [ ] Ensure code coverage doesn't decrease (minimum 70%)
- [ ] Update CHANGELOG.md if applicable

### 3. PR Title Format

Use conventional commits format:

```
feat: Add gRPC trigger node support
fix: Resolve MongoDB connection timeout
docs: Update API endpoint documentation
refactor: Simplify code generation logic
test: Add unit tests for JWT service
```

### 4. PR Description Template

```markdown
## Description
Brief description of changes

## Motivation and Context
Why is this change required? What problem does it solve?

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to change)
- [ ] Documentation update

## How Has This Been Tested?
Describe the tests you ran and how to reproduce them

## Screenshots (if applicable)

## Checklist
- [ ] My code follows the code style of this project
- [ ] I have updated the documentation accordingly
- [ ] I have added tests to cover my changes
- [ ] All new and existing tests passed
```

### 5. Review Process

- At least one maintainer review is required
- Address all review comments
- Keep your branch up to date with `main`
- Squash commits if requested

## Coding Standards

### Go (Backend)

```go
// Good: Clear function names, proper error handling
func (s *ProjectService) GetByID(ctx context.Context, id string) (*models.Project, error) {
    if id == "" {
        return nil, errors.New("project ID is required")
    }
    
    var project models.Project
    err := s.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&project)
    if err != nil {
        return nil, fmt.Errorf("failed to get project: %w", err)
    }
    
    return &project, nil
}

// Follow standard Go conventions
// - Use gofmt for formatting
// - Keep functions small and focused
// - Write descriptive error messages
// - Add comments for exported functions
// - Handle errors explicitly, don't ignore them
```

### TypeScript (Frontend)

```typescript
// Good: Type safety, clear naming
interface CreateProjectRequest {
  name: string;
  description?: string;
  moduleName: string;
  services: Service[];
}

export const createProject = async (data: CreateProjectRequest): Promise<Project> => {
  const response = await api.post<Project>('/projects', data);
  return response.data;
};

// Follow project conventions
// - Use TypeScript types, avoid 'any'
// - Use async/await over promises
// - Keep components small and focused
// - Use meaningful variable names
// - Add JSDoc comments for complex logic
```

### File Organization

```
backend/
├── internal/        # Private application code
│   ├── api/        # HTTP handlers only
│   ├── models/     # Data models
│   └── services/   # Business logic
└── pkg/            # Public libraries

frontend/
└── src/
    ├── components/ # React components
    ├── services/   # API clients
    ├── stores/     # State management
    └── types/      # TypeScript types
```

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**

```
feat(editor): Add gRPC trigger node type

- Add gRPC trigger node component
- Implement gRPC code generation
- Add tests for gRPC handlers

Closes #123
```

```
fix(auth): Resolve token refresh infinite loop

The refresh token interceptor was creating an infinite loop
when the refresh token itself was expired. Added proper
error handling to logout user in this case.

Fixes #456
```

## Testing Guidelines

### Backend Tests

```go
func TestProjectService_Create(t *testing.T) {
    // Setup
    service := setupTestService(t)
    defer cleanupTestService(t)
    
    // Test data
    project := &models.Project{
        Name: "Test Project",
        ModuleName: "github.com/test/project",
    }
    
    // Execute
    result, err := service.Create(context.Background(), project)
    
    // Assert
    assert.NoError(t, err)
    assert.NotEmpty(t, result.ID)
    assert.Equal(t, "Test Project", result.Name)
}
```

### Test Coverage

- Minimum coverage: **70%**
- Focus on business logic and critical paths
- Write both positive and negative test cases
- Test error handling thoroughly

### Running Coverage

```bash
# Generate coverage report
go test -coverprofile=coverage.out ./...

# View in browser
go tool cover -html=coverage.out
```

## Documentation

### Code Comments

```go
// Good: Explain WHY, not WHAT
// BuildExecutionOrder performs topological sort to ensure nodes execute
// in correct dependency order. This prevents accessing variables before
// they are set and ensures database transactions complete before response.
func BuildExecutionOrder(nodes []Node, edges []Edge) ([]Node, error) {
    // ...
}
```

### README Updates

When adding features, update:
- Feature list in README.md
- API endpoints section if applicable
- Examples and usage guides
- Screenshots if UI changed

## Adding New Node Types

Complete guide for adding a new node type:

### 1. Frontend (Add Node UI)

```typescript
// frontend/src/types/node.ts
export type NodeType = 
  | 'http_trigger'
  | 'database_query'
  | 'your_new_node';  // Add here

// frontend/src/components/nodes/YourNewNode.tsx
export const YourNewNode = ({ data }: NodeProps) => {
  return (
    <BaseNode
      type="your_new_node"
      label="Your New Node"
      color="#hexcolor"
      icon={<YourIcon />}
    >
      {/* Node configuration UI */}
    </BaseNode>
  );
};

// frontend/src/components/nodes/index.ts
export const nodeTypes = {
  // ...existing nodes
  your_new_node: YourNewNode,
};
```

### 2. Backend (Add Code Generation)

```go
// backend/internal/services/handler_generator.go
func (g *HandlerGenerator) generateNodeCode(node models.Node) (string, error) {
    switch node.Type {
    // ...existing cases
    case "your_new_node":
        return g.generateYourNewNodeCode(node)
    }
}

func (g *HandlerGenerator) generateYourNewNodeCode(node models.Node) (string, error) {
    // Generate Go code for this node type
    return code, nil
}
```

### 3. Add Tests

```go
func TestHandlerGenerator_YourNewNode(t *testing.T) {
    // Test code generation
}
```

### 4. Update Documentation

- Add to node types list in README.md
- Add example usage
- Update PROJECT_STRUCTURE.md

## Getting Help

- **Discord**: [Join our community](https://discord.gg/blueprint) (if you have one)
- **GitHub Discussions**: Ask questions and share ideas
- **Issues**: Report bugs and request features

## Recognition

Contributors will be:
- Listed in our README.md contributors section
- Mentioned in release notes for significant contributions
- Invited to join the core team for sustained contributions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Blueprint! 🚀
