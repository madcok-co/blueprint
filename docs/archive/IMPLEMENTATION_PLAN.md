# Blueprint Production-Ready Implementation Plan

## Executive Summary

Based on comprehensive codebase analysis, Blueprint has **good authentication infrastructure (80% complete)** but **critical authorization vulnerabilities** that must be fixed immediately before any production deployment.

**Current Status:**
- ✅ JWT authentication working
- ✅ User registration/login complete
- 🚨 **CRITICAL:** Users can modify/delete other users' projects
- ❌ Zero test coverage
- ❌ No monitoring or observability

**Timeline to Production:** 12-16 weeks with 2-3 engineers

---

## 🔥 PHASE 1: CRITICAL SECURITY FIXES (Week 1-2)

**Goal:** Fix authorization vulnerabilities that allow users to access/modify others' data

### 1.1 Backend Security Fixes

#### Task 1.1.1: Create Project Ownership Middleware ⏱️ 4 hours

**File:** `backend/internal/middleware/ownership.go` (NEW)

**Implementation:**
```go
package middleware

import (
	"github.com/blueprint/backend/internal/services"
	"github.com/blueprint/backend/pkg/response"
	"github.com/gin-gonic/gin"
)

// RequireProjectOwnership verifies user owns the project
// Admins can access any project, regular users only their own
func RequireProjectOwnership(projectService *services.ProjectService) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Extract project ID from URL params
		projectID := c.Param("id")
		if projectID == "" {
			projectID = c.Param("projectId")
		}
		
		if projectID == "" {
			response.BadRequest(c, "Project ID is required")
			c.Abort()
			return
		}

		userID := c.GetString("user_id")
		userRole := c.GetString("user_role")

		// Admin bypass
		if userRole == "admin" {
			c.Next()
			return
		}

		// Verify ownership
		project, err := projectService.GetByUser(c.Request.Context(), projectID, userID)
		if err != nil || project == nil {
			response.Forbidden(c, "Access denied: you do not own this project")
			c.Abort()
			return
		}

		// Cache project in context to avoid duplicate queries
		c.Set("project", project)
		c.Next()
	}
}
```

**Acceptance Criteria:**
- [ ] Middleware created and compiles
- [ ] Admin users can access any project
- [ ] Regular users can only access their own projects
- [ ] Returns 403 Forbidden for unauthorized access
- [ ] Project cached in context for performance

---

#### Task 1.1.2: Update Project Routes with Ownership Middleware ⏱️ 2 hours

**File:** `backend/cmd/server/main.go`

**Change:**
```go
// BEFORE (VULNERABLE):
projects := protected.Group("/projects")
{
    projects.GET("", projectHandler.List)
    projects.POST("", projectHandler.Create)
    projects.GET("/:id", projectHandler.Get)
    projects.PUT("/:id", projectHandler.Update)              // ❌ No ownership check
    projects.DELETE("/:id", projectHandler.Delete)            // ❌ No ownership check
    projects.POST("/:id/generate", projectHandler.Generate)   // ❌ No ownership check
    projects.GET("/:id/openapi", openAPIHandler.GenerateOpenAPI) // ❌ No ownership check
}

// AFTER (SECURE):
projects := protected.Group("/projects")
{
    projects.GET("", projectHandler.List)
    projects.POST("", projectHandler.Create)
    projects.GET("/:id", projectHandler.Get)
    
    // Apply ownership middleware to modification endpoints
    ownershipCheck := middleware.RequireProjectOwnership(projectService)
    projects.PUT("/:id", ownershipCheck, projectHandler.Update)
    projects.DELETE("/:id", ownershipCheck, projectHandler.Delete)
    projects.POST("/:id/generate", ownershipCheck, projectHandler.Generate)
    projects.GET("/:id/openapi", ownershipCheck, openAPIHandler.GenerateOpenAPI)
    
    // Handler flows need ownership checks too
    projects.GET("/:projectId/handlers", ownershipCheck, handlerFlowHandler.List)
    projects.POST("/:projectId/handlers", ownershipCheck, handlerFlowHandler.Create)
    projects.GET("/:projectId/handlers/:handlerId", ownershipCheck, handlerFlowHandler.Get)
    projects.PUT("/:projectId/handlers/:handlerId", ownershipCheck, handlerFlowHandler.Update)
    projects.DELETE("/:projectId/handlers/:handlerId", ownershipCheck, handlerFlowHandler.Delete)
}
```

**Acceptance Criteria:**
- [ ] All project modification endpoints protected
- [ ] All handler flow endpoints protected
- [ ] Code compiles and runs
- [ ] Manual testing confirms ownership checks work

---

#### Task 1.1.3: Add Database Index on user_id ⏱️ 1 hour

**File:** `backend/pkg/database/indexes.go`

**Add to projectIndexes slice:**
```go
// Add index for user_id to improve query performance
{
    Keys: bson.D{
        {Key: "user_id", Value: 1},
    },
    Options: options.Index().SetName("user_id_1"),
},
// Compound index for user queries sorted by date
{
    Keys: bson.D{
        {Key: "user_id", Value: 1},
        {Key: "created_at", Value: -1},
    },
    Options: options.Index().SetName("user_created_compound"),
},
```

**Acceptance Criteria:**
- [ ] Index created on application startup
- [ ] Verify with MongoDB: `db.projects.getIndexes()`
- [ ] Query performance improved for user-specific queries

---

#### Task 1.1.4: Security Testing ⏱️ 4 hours

**Create:** `backend/test/security_test.go`

```go
package test

import (
	"testing"
	"net/http"
	"net/http/httptest"
)

// Test: User cannot access another user's project
func TestCannotAccessOthersProject(t *testing.T) {
	// Setup: Create two users and two projects
	// User A creates Project A
	// User B creates Project B
	
	// Test: User A tries to GET Project B
	// Expected: 403 Forbidden
	
	// Test: User A tries to UPDATE Project B
	// Expected: 403 Forbidden
	
	// Test: User A tries to DELETE Project B
	// Expected: 403 Forbidden
}

// Test: Admin can access any project
func TestAdminCanAccessAnyProject(t *testing.T) {
	// Setup: Create regular user with project
	// Create admin user
	
	// Test: Admin gets user's project
	// Expected: 200 OK
}

// Test: User can access own project
func TestUserCanAccessOwnProject(t *testing.T) {
	// Setup: Create user and project
	
	// Test: User gets own project
	// Expected: 200 OK
	
	// Test: User updates own project
	// Expected: 200 OK
}
```

**Manual Test Checklist:**
- [ ] Create User A and User B
- [ ] User A creates Project X
- [ ] User B creates Project Y
- [ ] User A tries to GET Project Y → Should fail with 403
- [ ] User A tries to PUT Project Y → Should fail with 403
- [ ] User A tries to DELETE Project Y → Should fail with 403
- [ ] User A tries to generate code for Project Y → Should fail with 403
- [ ] Admin user can access both projects
- [ ] Test with invalid/missing project IDs

---

### 1.2 Frontend Security Improvements

#### Task 1.2.1: Fix Inconsistent Token Storage ⏱️ 2 hours

**Problem:** Two different token storage mechanisms cause bugs

**File 1:** `frontend/src/services/authApi.ts`

**Change:**
```typescript
// BEFORE:
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // ❌ Wrong storage key
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// AFTER:
api.interceptors.request.use((config) => {
  const authStorage = localStorage.getItem('auth-storage');
  if (authStorage) {
    try {
      const { state } = JSON.parse(authStorage);
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
    } catch (e) {
      console.error('Auth storage parse error:', e);
      // Clear corrupted storage
      localStorage.removeItem('auth-storage');
    }
  }
  return config;
});
```

**Acceptance Criteria:**
- [ ] Only one auth storage mechanism used
- [ ] All API calls use same token retrieval method
- [ ] Error handling for corrupted storage

---

#### Task 1.2.2: Add Automatic Token Refresh ⏱️ 4 hours

**File:** `frontend/src/services/api.ts`

**Add response interceptor:**
```typescript
// Add AFTER the existing request interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const authStorage = localStorage.getItem('auth-storage');
      if (!authStorage) {
        // No auth data, redirect to login
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { state } = JSON.parse(authStorage);
        if (!state?.refreshToken) {
          throw new Error('No refresh token');
        }

        // Attempt to refresh token
        const response = await authApi.refreshToken(state.refreshToken);
        const { token, refreshToken: newRefreshToken, expiresAt } = response;

        // Update store with new tokens
        const authStore = useAuthStore.getState();
        authStore.login(token, newRefreshToken, state.user);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        console.error('Token refresh failed:', refreshError);
        const authStore = useAuthStore.getState();
        authStore.logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
```

**Acceptance Criteria:**
- [ ] Token auto-refreshes on 401 response
- [ ] Failed refresh redirects to login
- [ ] Original request retried with new token
- [ ] No infinite retry loops (\_retry flag works)

---

#### Task 1.2.3: Add Error Boundaries ⏱️ 3 hours

**File:** `frontend/src/components/ErrorBoundary.tsx` (NEW)

```typescript
import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error boundary caught:', error, errorInfo);
    // TODO: Send to error tracking service (Sentry)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <h1>Something went wrong</h1>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

**Update:** `frontend/src/App.tsx`

```typescript
import { ErrorBoundary } from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      {/* existing app content */}
    </ErrorBoundary>
  );
}
```

**Acceptance Criteria:**
- [ ] Catches React rendering errors
- [ ] Shows user-friendly error message
- [ ] Logs errors to console
- [ ] Reload button works

---

### 1.3 Security Audit Checklist ⏱️ 4 hours

**Manual verification:**

- [ ] **Authorization Tests:**
  - [ ] User A cannot see User B's projects in list
  - [ ] User A cannot get User B's project details
  - [ ] User A cannot update User B's project
  - [ ] User A cannot delete User B's project
  - [ ] User A cannot generate code for User B's project
  - [ ] User A cannot CRUD handlers in User B's project
  - [ ] Admin can access all projects

- [ ] **Authentication Tests:**
  - [ ] Cannot access protected endpoints without token
  - [ ] Invalid token returns 401
  - [ ] Expired token returns 401 and triggers refresh
  - [ ] Refresh token works correctly
  - [ ] Logout clears all tokens

- [ ] **Input Validation:**
  - [ ] XSS protection (test with `<script>alert('xss')</script>` in project name)
  - [ ] SQL injection protection (test with `'; DROP TABLE projects; --`)
  - [ ] Long input handling (10,000 character strings)
  - [ ] Special characters in project names
  - [ ] Invalid email formats rejected

- [ ] **Rate Limiting:**
  - [ ] Rate limit works (100 requests/minute)
  - [ ] Rate limit returns 429 Too Many Requests
  - [ ] Rate limit resets after time window

---

## 📝 PHASE 2: TESTING INFRASTRUCTURE (Week 3-4)

**Goal:** Achieve 70%+ test coverage for critical paths

### 2.1 Backend Testing Setup

#### Task 2.1.1: Setup Test Infrastructure ⏱️ 8 hours

**File:** `backend/test/setup_test.go` (NEW)

```go
package test

import (
	"context"
	"os"
	"testing"

	"github.com/blueprint/backend/pkg/config"
	"github.com/blueprint/backend/pkg/database"
	"go.mongodb.org/mongo-driver/mongo"
)

var (
	testDB     *mongo.Database
	testConfig *config.Config
)

// TestMain runs before all tests
func TestMain(m *testing.M) {
	// Setup test database
	testConfig = &config.Config{
		MongoURI: "mongodb://localhost:27017",
		MongoDB:  "blueprint_test",
	}

	db, err := database.NewMongoDB(testConfig)
	if err != nil {
		panic("Failed to connect to test database: " + err.Error())
	}
	testDB = db

	// Run tests
	code := m.Run()

	// Cleanup
	testDB.Drop(context.Background())

	os.Exit(code)
}

// Helper: Create test user
func createTestUser(t *testing.T, email string, role string) *models.User {
	// Implementation
}

// Helper: Create test project
func createTestProject(t *testing.T, userID string) *models.Project {
	// Implementation
}

// Helper: Get auth token for user
func getAuthToken(t *testing.T, userID string) string {
	// Implementation
}
```

**Dependencies to add:**
```bash
cd backend
go get github.com/stretchr/testify/assert
go get github.com/stretchr/testify/mock
go get github.com/stretchr/testify/suite
```

**Acceptance Criteria:**
- [ ] Test database connection works
- [ ] Helper functions for test data creation
- [ ] Cleanup after tests
- [ ] Can run tests with `go test ./...`

---

#### Task 2.1.2: Unit Tests for Auth Package ⏱️ 8 hours

**File:** `backend/pkg/auth/jwt_test.go` (NEW)

```go
package auth

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
)

func TestGenerateToken(t *testing.T) {
	service := NewTokenService("test-secret", 1*time.Hour)

	token, expiresAt, err := service.GenerateToken("user123", "test@example.com", "user")

	assert.NoError(t, err)
	assert.NotEmpty(t, token)
	assert.True(t, expiresAt.After(time.Now()))
}

func TestValidateToken_Valid(t *testing.T) {
	service := NewTokenService("test-secret", 1*time.Hour)
	token, _, _ := service.GenerateToken("user123", "test@example.com", "user")

	claims, err := service.ValidateToken(token)

	assert.NoError(t, err)
	assert.Equal(t, "user123", claims.UserID)
	assert.Equal(t, "test@example.com", claims.Email)
	assert.Equal(t, "user", claims.Role)
}

func TestValidateToken_Expired(t *testing.T) {
	service := NewTokenService("test-secret", -1*time.Hour) // Expired
	token, _, _ := service.GenerateToken("user123", "test@example.com", "user")

	_, err := service.ValidateToken(token)

	assert.Error(t, err)
	assert.Equal(t, ErrExpiredToken, err)
}

func TestValidateToken_InvalidSignature(t *testing.T) {
	service1 := NewTokenService("secret1", 1*time.Hour)
	service2 := NewTokenService("secret2", 1*time.Hour)
	
	token, _, _ := service1.GenerateToken("user123", "test@example.com", "user")

	_, err := service2.ValidateToken(token) // Different secret

	assert.Error(t, err)
	assert.Equal(t, ErrInvalidToken, err)
}

// Add more tests for:
// - Refresh tokens
// - Invalid token format
// - Missing claims
// - Token tampering
```

**File:** `backend/pkg/auth/password_test.go` (NEW)

```go
package auth

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestHashPassword(t *testing.T) {
	password := "SuperSecret123!"

	hash, err := HashPassword(password)

	assert.NoError(t, err)
	assert.NotEmpty(t, hash)
	assert.NotEqual(t, password, hash)
	assert.True(t, len(hash) > 50) // Bcrypt hashes are long
}

func TestCheckPassword_Correct(t *testing.T) {
	password := "SuperSecret123!"
	hash, _ := HashPassword(password)

	err := CheckPassword(hash, password)

	assert.NoError(t, err)
}

func TestCheckPassword_Incorrect(t *testing.T) {
	hash, _ := HashPassword("correct-password")

	err := CheckPassword(hash, "wrong-password")

	assert.Error(t, err)
}

func TestCheckPassword_InvalidHash(t *testing.T) {
	err := CheckPassword("not-a-valid-hash", "password")

	assert.Error(t, err)
}
```

**Coverage Goal:** 90%+ for auth package

---

#### Task 2.1.3: Integration Tests for Project API ⏱️ 12 hours

**File:** `backend/test/project_api_test.go` (NEW)

```go
package test

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/blueprint/backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/suite"
)

type ProjectAPITestSuite struct {
	suite.Suite
	router *gin.Engine
	userA  *models.User
	userB  *models.User
	admin  *models.User
	tokenA string
	tokenB string
	tokenAdmin string
}

func (s *ProjectAPITestSuite) SetupSuite() {
	// Setup test router and dependencies
	// Create test users
	s.userA = createTestUser(s.T(), "usera@test.com", "user")
	s.userB = createTestUser(s.T(), "userb@test.com", "user")
	s.admin = createTestUser(s.T(), "admin@test.com", "admin")
	
	// Get auth tokens
	s.tokenA = getAuthToken(s.T(), s.userA.ID)
	s.tokenB = getAuthToken(s.T(), s.userB.ID)
	s.tokenAdmin = getAuthToken(s.T(), s.admin.ID)
}

func (s *ProjectAPITestSuite) TearDownTest() {
	// Clean up projects after each test
	testDB.Collection("projects").Drop(context.Background())
}

// Test: Create project
func (s *ProjectAPITestSuite) TestCreateProject() {
	payload := map[string]interface{}{
		"name":        "Test Project",
		"description": "Test Description",
		"moduleName":  "github.com/test/project",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest("POST", "/api/projects", bytes.NewBuffer(body))
	req.Header.Set("Authorization", "Bearer "+s.tokenA)
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	s.router.ServeHTTP(w, req)

	assert.Equal(s.T(), http.StatusCreated, w.Code)
	
	var response models.Project
	json.Unmarshal(w.Body.Bytes(), &response)
	assert.Equal(s.T(), s.userA.ID, response.UserID)
	assert.Equal(s.T(), "Test Project", response.Name)
}

// Test: User cannot update another user's project
func (s *ProjectAPITestSuite) TestCannotUpdateOthersProject() {
	// User A creates a project
	project := createTestProject(s.T(), s.userA.ID)

	// User B tries to update it
	payload := map[string]interface{}{
		"name": "Hacked Project Name",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest("PUT", "/api/projects/"+project.ID, bytes.NewBuffer(body))
	req.Header.Set("Authorization", "Bearer "+s.tokenB) // User B's token
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	s.router.ServeHTTP(w, req)

	// Should be forbidden
	assert.Equal(s.T(), http.StatusForbidden, w.Code)
}

// Test: Admin can update any project
func (s *ProjectAPITestSuite) TestAdminCanUpdateAnyProject() {
	project := createTestProject(s.T(), s.userA.ID)

	payload := map[string]interface{}{
		"name": "Admin Updated Name",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest("PUT", "/api/projects/"+project.ID, bytes.NewBuffer(body))
	req.Header.Set("Authorization", "Bearer "+s.tokenAdmin)
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	s.router.ServeHTTP(w, req)

	assert.Equal(s.T(), http.StatusOK, w.Code)
}

// Add more tests:
// - List projects (user sees only theirs, admin sees all)
// - Get project (ownership check)
// - Delete project (ownership check)
// - Generate code (ownership check)
// - Invalid project ID
// - Missing required fields
// - Duplicate module name

func TestProjectAPITestSuite(t *testing.T) {
	suite.Run(t, new(ProjectAPITestSuite))
}
```

**Coverage Goal:** 80%+ for project handlers and services

---

#### Task 2.1.4: Setup CI/CD with GitHub Actions ⏱️ 6 hours

**File:** `.github/workflows/backend-tests.yml` (NEW)

```yaml
name: Backend Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      mongodb:
        image: mongo:7.0
        ports:
          - 27017:27017
        options: >-
          --health-cmd "mongosh --eval 'db.adminCommand(\"ping\")'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Go
        uses: actions/setup-go@v4
        with:
          go-version: '1.21'

      - name: Cache Go modules
        uses: actions/cache@v3
        with:
          path: ~/go/pkg/mod
          key: ${{ runner.os }}-go-${{ hashFiles('**/go.sum') }}
          restore-keys: |
            ${{ runner.os }}-go-

      - name: Install dependencies
        working-directory: ./backend
        run: go mod download

      - name: Run tests
        working-directory: ./backend
        env:
          MONGO_URI: mongodb://localhost:27017
          MONGO_DB: blueprint_test
        run: go test -v -cover -coverprofile=coverage.out ./...

      - name: Generate coverage report
        working-directory: ./backend
        run: go tool cover -html=coverage.out -o coverage.html

      - name: Upload coverage
        uses: actions/upload-artifact@v3
        with:
          name: coverage-report
          path: backend/coverage.html

      - name: Check coverage threshold
        working-directory: ./backend
        run: |
          COVERAGE=$(go tool cover -func=coverage.out | grep total | awk '{print $3}' | sed 's/%//')
          echo "Total coverage: $COVERAGE%"
          if (( $(echo "$COVERAGE < 70" | bc -l) )); then
            echo "Coverage is below 70%"
            exit 1
          fi
```

**File:** `.github/workflows/frontend-tests.yml` (NEW)

```yaml
name: Frontend Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Cache node modules
        uses: actions/cache@v3
        with:
          path: frontend/node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-node-

      - name: Install dependencies
        working-directory: ./frontend
        run: npm ci

      - name: Run linter
        working-directory: ./frontend
        run: npm run lint

      - name: Build
        working-directory: ./frontend
        run: npm run build

      # TODO: Add unit tests when implemented
      # - name: Run tests
      #   working-directory: ./frontend
      #   run: npm test
```

**Acceptance Criteria:**
- [ ] Tests run automatically on push/PR
- [ ] MongoDB service available in CI
- [ ] Coverage report generated
- [ ] Build fails if coverage < 70%
- [ ] Coverage artifacts uploaded

---

### 2.2 Frontend Testing Setup

#### Task 2.2.1: Setup Vitest ⏱️ 4 hours

**Install dependencies:**
```bash
cd frontend
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

**File:** `frontend/vite.config.ts`

**Add test configuration:**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
      ],
    },
  },
});
```

**File:** `frontend/src/test/setup.ts` (NEW)

```typescript
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Cleanup after each test
afterEach(() => {
  cleanup();
});
```

**Update:** `frontend/package.json`

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage"
  }
}
```

**Acceptance Criteria:**
- [ ] Vitest configured and working
- [ ] Can run tests with `npm test`
- [ ] Coverage reports generated

---

#### Task 2.2.2: Unit Tests for Stores ⏱️ 6 hours

**File:** `frontend/src/stores/__tests__/authStore.test.ts` (NEW)

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../authStore';

describe('authStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useAuthStore.getState().logout();
  });

  it('should start with unauthenticated state', () => {
    const { isAuthenticated, user, token } = useAuthStore.getState();
    
    expect(isAuthenticated).toBe(false);
    expect(user).toBeNull();
    expect(token).toBeNull();
  });

  it('should set authenticated state on login', () => {
    const mockUser = { id: '1', email: 'test@example.com', name: 'Test User', role: 'user' };
    const mockToken = 'mock-jwt-token';
    const mockRefreshToken = 'mock-refresh-token';

    useAuthStore.getState().login(mockToken, mockRefreshToken, mockUser);

    const { isAuthenticated, user, token } = useAuthStore.getState();
    expect(isAuthenticated).toBe(true);
    expect(user).toEqual(mockUser);
    expect(token).toBe(mockToken);
  });

  it('should clear state on logout', () => {
    // Login first
    useAuthStore.getState().login('token', 'refresh', { id: '1', email: 'test@test.com', name: 'Test', role: 'user' });

    // Then logout
    useAuthStore.getState().logout();

    const { isAuthenticated, user, token } = useAuthStore.getState();
    expect(isAuthenticated).toBe(false);
    expect(user).toBeNull();
    expect(token).toBeNull();
  });

  it('should persist to localStorage', () => {
    const mockUser = { id: '1', email: 'test@example.com', name: 'Test User', role: 'user' };
    
    useAuthStore.getState().login('token', 'refresh', mockUser);

    const stored = localStorage.getItem('auth-storage');
    expect(stored).toBeTruthy();
    
    const parsed = JSON.parse(stored!);
    expect(parsed.state.user).toEqual(mockUser);
  });
});
```

**File:** `frontend/src/stores/__tests__/projectStore.test.ts` (NEW)

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useProjectStore } from '../projectStore';
import type { Project } from '../../types/project';

describe('projectStore', () => {
  beforeEach(() => {
    useProjectStore.setState({ projects: [], currentProject: null });
  });

  it('should add project to list', () => {
    const mockProject: Project = {
      id: '1',
      userId: 'user1',
      name: 'Test Project',
      description: 'Test',
      moduleName: 'github.com/test/project',
      createdAt: new Date(),
      updatedAt: new Date(),
      settings: {},
      services: [],
      structs: [],
    };

    useProjectStore.getState().addProject(mockProject);

    const { projects } = useProjectStore.getState();
    expect(projects).toHaveLength(1);
    expect(projects[0]).toEqual(mockProject);
  });

  it('should set current project', () => {
    const mockProject: Project = { /* ... */ };

    useProjectStore.getState().setCurrentProject(mockProject);

    const { currentProject } = useProjectStore.getState();
    expect(currentProject).toEqual(mockProject);
  });

  // Add more tests...
});
```

**Coverage Goal:** 80%+ for stores

---

## 🏗️ PHASE 3: MONITORING & OBSERVABILITY (Week 5-6)

**Goal:** Full visibility into system health and user behavior

### 3.1 Backend Monitoring

#### Task 3.1.1: Add Prometheus Metrics ⏱️ 8 hours

**Install dependency:**
```bash
cd backend
go get github.com/prometheus/client_golang/prometheus
go get github.com/prometheus/client_golang/prometheus/promhttp
```

**File:** `backend/pkg/metrics/metrics.go` (NEW)

```go
package metrics

import (
	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
	"strconv"
	"time"
)

var (
	// HTTP metrics
	httpRequestsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "blueprint_http_requests_total",
			Help: "Total number of HTTP requests",
		},
		[]string{"method", "path", "status"},
	)

	httpRequestDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "blueprint_http_request_duration_seconds",
			Help:    "HTTP request latency in seconds",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"method", "path", "status"},
	)

	// Business metrics
	projectsCreated = promauto.NewCounter(
		prometheus.CounterOpts{
			Name: "blueprint_projects_created_total",
			Help: "Total number of projects created",
		},
	)

	codeGenerations = promauto.NewCounter(
		prometheus.CounterOpts{
			Name: "blueprint_code_generations_total",
			Help: "Total number of code generations",
		},
	)

	activeUsers = promauto.NewGauge(
		prometheus.GaugeOpts{
			Name: "blueprint_active_users",
			Help: "Number of active users",
		},
	)

	// Database metrics
	dbQueryDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "blueprint_db_query_duration_seconds",
			Help:    "Database query latency in seconds",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"collection", "operation"},
	)
)

// Middleware for HTTP metrics
func PrometheusMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()

		c.Next()

		duration := time.Since(start).Seconds()
		status := strconv.Itoa(c.Writer.Status())
		path := c.FullPath()
		if path == "" {
			path = "not_found"
		}

		httpRequestsTotal.WithLabelValues(c.Request.Method, path, status).Inc()
		httpRequestDuration.WithLabelValues(c.Request.Method, path, status).Observe(duration)
	}
}

// Business metric helpers
func IncrementProjectsCreated() {
	projectsCreated.Inc()
}

func IncrementCodeGenerations() {
	codeGenerations.Inc()
}

func SetActiveUsers(count int) {
	activeUsers.Set(float64(count))
}

// Database metric helper
func ObserveDBQuery(collection, operation string, duration time.Duration) {
	dbQueryDuration.WithLabelValues(collection, operation).Observe(duration.Seconds())
}
```

**Update:** `backend/cmd/server/main.go`

```go
import (
	"github.com/blueprint/backend/pkg/metrics"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

func main() {
	// ... existing setup ...

	// Add metrics middleware
	router.Use(metrics.PrometheusMiddleware())

	// Expose metrics endpoint
	router.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// ... rest of setup ...
}
```

**Update service methods to track metrics:**

```go
// In project_service.go
func (s *ProjectService) Create(ctx context.Context, project *models.Project) (*models.Project, error) {
	result, err := s.collection.InsertOne(ctx, project)
	if err == nil {
		metrics.IncrementProjectsCreated() // Track metric
	}
	return project, err
}

// In generator_service.go
func (s *GeneratorService) GenerateProject(ctx context.Context, projectID string) (string, error) {
	// ... generation logic ...
	metrics.IncrementCodeGenerations() // Track metric
	return downloadURL, nil
}
```

**Acceptance Criteria:**
- [ ] Metrics endpoint accessible at `/metrics`
- [ ] HTTP metrics tracked (requests, latency)
- [ ] Business metrics tracked (projects, generations)
- [ ] Database query duration tracked
- [ ] Metrics format compatible with Prometheus

---

#### Task 3.1.2: Add Structured Logging Context ⏱️ 4 hours

**Update:** `backend/pkg/logger/logger.go`

**Add correlation ID and user context:**
```go
// Add to logger package

// WithContext extracts useful fields from gin.Context
func WithContext(c *gin.Context) *zap.Logger {
	fields := []zap.Field{
		zap.String("request_id", c.GetString("RequestID")),
		zap.String("method", c.Request.Method),
		zap.String("path", c.Request.URL.Path),
	}

	if userID := c.GetString("user_id"); userID != "" {
		fields = append(fields, zap.String("user_id", userID))
	}

	if userEmail := c.GetString("user_email"); userEmail != "" {
		fields = append(fields, zap.String("user_email", userEmail))
	}

	return Logger.With(fields...)
}

// LogDBOperation logs database operations
func LogDBOperation(collection, operation string, duration time.Duration, err error) {
	fields := []zap.Field{
		zap.String("collection", collection),
		zap.String("operation", operation),
		zap.Duration("duration", duration),
	}

	if err != nil {
		fields = append(fields, zap.Error(err))
		Error("Database operation failed", fields...)
	} else {
		Debug("Database operation completed", fields...)
	}
}
```

**Update handlers to use context logging:**

```go
// Example in project_handler.go
func (h *ProjectHandler) Create(c *gin.Context) {
	log := logger.WithContext(c)
	
	var project models.Project
	if err := c.ShouldBindJSON(&project); err != nil {
		log.Error("Failed to parse request", zap.Error(err))
		response.BadRequest(c, err.Error())
		return
	}

	created, err := h.service.Create(c.Request.Context(), &project)
	if err != nil {
		log.Error("Failed to create project", zap.Error(err))
		response.InternalServerError(c, "Failed to create project")
		return
	}

	log.Info("Project created", zap.String("project_id", created.ID))
	response.Created(c, created)
}
```

**Acceptance Criteria:**
- [ ] All logs include request_id
- [ ] User context in authenticated requests
- [ ] Database operations logged with timing
- [ ] Consistent log format across codebase

---

#### Task 3.1.3: Add Health Checks ⏱️ 4 hours

**File:** `backend/internal/api/health_handler.go` (UPDATE)

**Enhance existing health check:**
```go
package api

import (
	"context"
	"net/http"
	"time"

	"github.com/blueprint/backend/pkg/database"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/mongo"
)

type HealthHandler struct {
	db *mongo.Database
}

func NewHealthHandler(db *mongo.Database) *HealthHandler {
	return &HealthHandler{db: db}
}

type HealthResponse struct {
	Status    string            `json:"status"`
	Timestamp time.Time         `json:"timestamp"`
	Checks    map[string]string `json:"checks"`
}

// Health returns basic health status
func (h *HealthHandler) Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "healthy",
		"time":   time.Now(),
	})
}

// Readiness checks all dependencies
func (h *HealthHandler) Readiness(c *gin.Context) {
	checks := make(map[string]string)
	status := "healthy"

	// Check database
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	if err := h.db.Client().Ping(ctx, nil); err != nil {
		checks["database"] = "unhealthy: " + err.Error()
		status = "unhealthy"
	} else {
		checks["database"] = "healthy"
	}

	// Check disk space (for generated files)
	// TODO: Implement disk space check

	httpStatus := http.StatusOK
	if status == "unhealthy" {
		httpStatus = http.StatusServiceUnavailable
	}

	c.JSON(httpStatus, HealthResponse{
		Status:    status,
		Timestamp: time.Now(),
		Checks:    checks,
	})
}

// Liveness is a simple ping
func (h *HealthHandler) Liveness(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "alive"})
}
```

**Update:** `backend/cmd/server/main.go`

```go
// Add health endpoints
healthHandler := api.NewHealthHandler(db)
router.GET("/health", healthHandler.Health)
router.GET("/health/ready", healthHandler.Readiness)
router.GET("/health/live", healthHandler.Liveness)
```

**Update:** `docker-compose.yml`

```yaml
backend:
  # ... existing config ...
  healthcheck:
    test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:8080/health/ready"]
    interval: 30s
    timeout: 5s
    retries: 3
    start_period: 40s
```

**Acceptance Criteria:**
- [ ] `/health` returns 200 immediately
- [ ] `/health/ready` checks database connection
- [ ] `/health/live` for Kubernetes liveness probe
- [ ] Returns 503 when unhealthy
- [ ] Docker health check uses readiness endpoint

---

### 3.2 Error Tracking

#### Task 3.2.1: Add Sentry Integration ⏱️ 6 hours

**Backend Sentry Setup:**

```bash
cd backend
go get github.com/getsentry/sentry-go
```

**File:** `backend/pkg/sentry/sentry.go` (NEW)

```go
package sentry

import (
	"time"

	"github.com/getsentry/sentry-go"
	"github.com/gin-gonic/gin"
)

func Init(dsn, environment string) error {
	return sentry.Init(sentry.ClientOptions{
		Dsn:              dsn,
		Environment:      environment,
		TracesSampleRate: 1.0,
		BeforeSend: func(event *sentry.Event, hint *sentry.EventHint) *sentry.Event {
			// Filter out sensitive data
			if event.Request != nil {
				event.Request.Cookies = ""
				if event.Request.Headers != nil {
					delete(event.Request.Headers, "Authorization")
				}
			}
			return event
		},
	})
}

// Middleware captures errors and sends to Sentry
func Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		hub := sentry.CurrentHub().Clone()
		
		// Add user context
		if userID := c.GetString("user_id"); userID != "" {
			hub.Scope().SetUser(sentry.User{
				ID:    userID,
				Email: c.GetString("user_email"),
			})
		}

		// Add request context
		hub.Scope().SetContext("request", map[string]interface{}{
			"url":        c.Request.URL.String(),
			"method":     c.Request.Method,
			"request_id": c.GetString("RequestID"),
		})

		c.Next()

		// Capture errors from context
		if len(c.Errors) > 0 {
			for _, err := range c.Errors {
				hub.CaptureException(err.Err)
			}
		}
	}
}

func Flush() {
	sentry.Flush(2 * time.Second)
}
```

**Update:** `backend/cmd/server/main.go`

```go
import "github.com/blueprint/backend/pkg/sentry"

func main() {
	cfg := config.Load()

	// Initialize Sentry
	if cfg.SentryDSN != "" {
		if err := sentry.Init(cfg.SentryDSN, cfg.ServerEnv); err != nil {
			logger.Error("Failed to initialize Sentry", zap.Error(err))
		}
		defer sentry.Flush()
	}

	router := gin.Default()
	router.Use(sentry.Middleware()) // Add Sentry middleware

	// ... rest of setup ...
}
```

**Add to config:**

```go
// In pkg/config/config.go
type Config struct {
	// ... existing fields ...
	SentryDSN string `env:"SENTRY_DSN"`
}
```

**Frontend Sentry Setup:**

```bash
cd frontend
npm install --save @sentry/react
```

**File:** `frontend/src/lib/sentry.ts` (NEW)

```typescript
import * as Sentry from '@sentry/react';

export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  
  if (!dsn) {
    console.warn('Sentry DSN not configured');
    return;
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    integrations: [
      new Sentry.BrowserTracing(),
      new Sentry.Replay(),
    ],
    tracesSampleRate: 1.0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    beforeSend(event, hint) {
      // Filter sensitive data
      if (event.request) {
        delete event.request.cookies;
        if (event.request.headers) {
          delete event.request.headers['Authorization'];
        }
      }
      return event;
    },
  });
}

export function setUser(user: { id: string; email: string; name: string }) {
  Sentry.setUser({
    id: user.id,
    email: user.email,
    username: user.name,
  });
}

export function clearUser() {
  Sentry.setUser(null);
}

export { Sentry };
```

**Update:** `frontend/src/main.tsx`

```typescript
import { initSentry } from './lib/sentry';

// Initialize Sentry before React
initSentry();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

**Update:** `frontend/src/stores/authStore.ts`

```typescript
import { setUser as setSentryUser, clearUser as clearSentryUser } from '../lib/sentry';

// In login action:
login: (token, refreshToken, user) => {
  set({ token, refreshToken, user, isAuthenticated: true });
  setSentryUser(user); // Track user in Sentry
},

// In logout action:
logout: () => {
  set({ token: null, refreshToken: null, user: null, isAuthenticated: false });
  clearSentryUser(); // Clear Sentry user
},
```

**Acceptance Criteria:**
- [ ] Backend errors sent to Sentry
- [ ] Frontend errors sent to Sentry
- [ ] User context attached to errors
- [ ] Sensitive data filtered (tokens, passwords)
- [ ] Session replay enabled for frontend
- [ ] Error grouping works correctly

---

## 🔐 PHASE 4: PRODUCTION HARDENING (Week 7-8)

**Goal:** Production-ready security, performance, and reliability

### 4.1 Security Enhancements

#### Task 4.1.1: Add CSRF Protection ⏱️ 4 hours

**Install dependency:**
```bash
cd backend
go get github.com/utrack/gin-csrf
```

**File:** `backend/internal/middleware/csrf.go` (NEW)

```go
package middleware

import (
	csrf "github.com/utrack/gin-csrf"
	"github.com/gin-gonic/gin"
)

func CSRF(secret string) gin.HandlerFunc {
	return csrf.Middleware(csrf.Options{
		Secret: secret,
		ErrorFunc: func(c *gin.Context) {
			c.JSON(403, gin.H{"error": "CSRF token mismatch"})
			c.Abort()
		},
	})
}
```

**Update routes that accept POST/PUT/DELETE:**

```go
// Apply to state-changing endpoints
protected.Use(middleware.CSRF(cfg.CSRFSecret))
```

**Frontend update to include CSRF token:**

```typescript
// In api.ts
api.interceptors.request.use((config) => {
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  if (csrfToken) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});
```

---

#### Task 4.1.2: Add Request Size Limits ⏱️ 2 hours

**Update:** `backend/cmd/server/main.go`

```go
// Limit request body size to prevent DOS
router.Use(func(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 10<<20) // 10MB
	c.Next()
})

// Limit JSON payload size
router.MaxMultipartMemory = 8 << 20 // 8MB
```

---

#### Task 4.1.3: Add Content Security Policy ⏱️ 3 hours

**Update:** `backend/internal/middleware/security.go`

**Enhance CSP header:**
```go
func SecurityHeaders() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("X-Frame-Options", "DENY")
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("X-XSS-Protection", "1; mode=block")
		c.Header("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Header("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
		
		// Strict CSP
		csp := "default-src 'self'; " +
			"script-src 'self' 'unsafe-inline' 'unsafe-eval'; " + // React needs unsafe-eval in dev
			"style-src 'self' 'unsafe-inline'; " +
			"img-src 'self' data: https:; " +
			"font-src 'self' data:; " +
			"connect-src 'self' https://api.sentry.io; " +
			"frame-ancestors 'none';"
		c.Header("Content-Security-Policy", csp)
		
		// HSTS for production
		if c.GetString("SERVER_ENV") == "production" {
			c.Header("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload")
		}

		c.Next()
	}
}
```

---

### 4.2 Performance Optimization

#### Task 4.2.1: Add Response Compression ⏱️ 2 hours

**Install:**
```bash
cd backend
go get github.com/gin-contrib/gzip
```

**Update:** `backend/cmd/server/main.go`

```go
import "github.com/gin-contrib/gzip"

router.Use(gzip.Gzip(gzip.DefaultCompression))
```

---

#### Task 4.2.2: Add Database Connection Pooling ⏱️ 4 hours

**Update:** `backend/pkg/database/mongodb.go`

```go
func NewMongoDB(cfg *config.Config) (*mongo.Database, error) {
	clientOptions := options.Client().
		ApplyURI(cfg.MongoURI).
		SetMaxPoolSize(100).          // Max connections
		SetMinPoolSize(10).            // Min connections
		SetMaxConnIdleTime(60 * time.Second). // Close idle connections
		SetServerSelectionTimeout(5 * time.Second)

	// ... rest of connection logic ...
}
```

**Add connection monitoring:**

```go
// Add to database package
func MonitorConnectionPool(client *mongo.Client) {
	go func() {
		ticker := time.NewTicker(30 * time.Second)
		defer ticker.Stop()

		for range ticker.C {
			stats := client.NumberSessionsInProgress()
			logger.Debug("MongoDB connection pool",
				zap.Int("active_connections", stats),
			)
			metrics.SetActiveDBConnections(stats)
		}
	}()
}
```

---

#### Task 4.2.3: Add Redis Caching Layer ⏱️ 12 hours

**Install:**
```bash
cd backend
go get github.com/go-redis/redis/v8
```

**File:** `backend/pkg/cache/redis.go` (NEW)

```go
package cache

import (
	"context"
	"encoding/json"
	"time"

	"github.com/go-redis/redis/v8"
)

type RedisCache struct {
	client *redis.Client
}

func NewRedisCache(addr, password string, db int) (*RedisCache, error) {
	client := redis.NewClient(&redis.Options{
		Addr:         addr,
		Password:     password,
		DB:           db,
		DialTimeout:  5 * time.Second,
		ReadTimeout:  3 * time.Second,
		WriteTimeout: 3 * time.Second,
		PoolSize:     10,
	})

	// Test connection
	if err := client.Ping(context.Background()).Err(); err != nil {
		return nil, err
	}

	return &RedisCache{client: client}, nil
}

func (c *RedisCache) Get(ctx context.Context, key string, dest interface{}) error {
	val, err := c.client.Get(ctx, key).Result()
	if err == redis.Nil {
		return ErrCacheMiss
	}
	if err != nil {
		return err
	}

	return json.Unmarshal([]byte(val), dest)
}

func (c *RedisCache) Set(ctx context.Context, key string, value interface{}, ttl time.Duration) error {
	data, err := json.Marshal(value)
	if err != nil {
		return err
	}

	return c.client.Set(ctx, key, data, ttl).Err()
}

func (c *RedisCache) Delete(ctx context.Context, key string) error {
	return c.client.Del(ctx, key).Err()
}

func (c *RedisCache) Invalidate(ctx context.Context, pattern string) error {
	iter := c.client.Scan(ctx, 0, pattern, 0).Iterator()
	for iter.Next(ctx) {
		if err := c.client.Del(ctx, iter.Val()).Err(); err != nil {
			return err
		}
	}
	return iter.Err()
}

var ErrCacheMiss = errors.New("cache miss")
```

**Update services to use cache:**

```go
// In project_service.go
type ProjectService struct {
	collection *mongo.Collection
	cache      *cache.RedisCache // Add cache
}

func (s *ProjectService) Get(ctx context.Context, id string) (*models.Project, error) {
	// Try cache first
	cacheKey := "project:" + id
	var project models.Project
	
	if err := s.cache.Get(ctx, cacheKey, &project); err == nil {
		return &project, nil // Cache hit
	}

	// Cache miss, query database
	if err := s.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&project); err != nil {
		return nil, err
	}

	// Store in cache (5 minutes TTL)
	s.cache.Set(ctx, cacheKey, &project, 5*time.Minute)

	return &project, nil
}

func (s *ProjectService) Update(ctx context.Context, id string, req *models.UpdateProjectRequest) (*models.Project, error) {
	// ... update logic ...

	// Invalidate cache
	s.cache.Delete(ctx, "project:"+id)
	s.cache.Invalidate(ctx, "projects:user:*") // Invalidate user's project list

	return updatedProject, nil
}
```

**Add to docker-compose.yml:**

```yaml
redis:
  image: redis:7-alpine
  container_name: blueprint-redis
  restart: unless-stopped
  ports:
    - "${REDIS_PORT:-6379}:6379"
  volumes:
    - redis_data:/data
  networks:
    - blueprint-network
  healthcheck:
    test: ["CMD", "redis-cli", "ping"]
    interval: 10s
    timeout: 3s
    retries: 5

volumes:
  redis_data:
```

**Acceptance Criteria:**
- [ ] Redis connection works
- [ ] Cache hit/miss tracked in metrics
- [ ] Project queries cached
- [ ] Cache invalidated on updates
- [ ] Fallback to DB if Redis down

---

## 🚀 PHASE 5: SAAS FEATURES (Week 9-12)

**Goal:** Multi-tenancy, billing, and SaaS-specific features

### 5.1 Multi-Tenancy & User Management

#### Task 5.1.1: Add Organization/Team Model ⏱️ 8 hours

**File:** `backend/internal/models/organization.go` (NEW)

```go
package models

import "time"

type Organization struct {
	ID        string    `json:"id" bson:"_id"`
	Name      string    `json:"name" bson:"name"`
	Plan      string    `json:"plan" bson:"plan"` // free, pro, enterprise
	OwnerID   string    `json:"ownerId" bson:"owner_id"`
	CreatedAt time.Time `json:"createdAt" bson:"created_at"`
	UpdatedAt time.Time `json:"updatedAt" bson:"updated_at"`
	Settings  OrgSettings `json:"settings" bson:"settings"`
}

type OrgSettings struct {
	MaxProjects  int  `json:"maxProjects" bson:"max_projects"`
	MaxUsers     int  `json:"maxUsers" bson:"max_users"`
	MaxGenerations int `json:"maxGenerations" bson:"max_generations"`
}

type OrganizationMember struct {
	ID             string    `json:"id" bson:"_id"`
	OrganizationID string    `json:"organizationId" bson:"organization_id"`
	UserID         string    `json:"userId" bson:"user_id"`
	Role           string    `json:"role" bson:"role"` // owner, admin, member
	InvitedBy      string    `json:"invitedBy,omitempty" bson:"invited_by,omitempty"`
	JoinedAt       time.Time `json:"joinedAt" bson:"joined_at"`
}
```

**Update User model:**

```go
type User struct {
	// ... existing fields ...
	CurrentOrgID string `json:"currentOrgId,omitempty" bson:"current_org_id,omitempty"`
}
```

**Update Project model:**

```go
type Project struct {
	// ... existing fields ...
	OrganizationID string `json:"organizationId,omitempty" bson:"organization_id,omitempty"`
}
```

---

#### Task 5.1.2: Add Usage Tracking ⏱️ 8 hours

**File:** `backend/internal/models/usage.go` (NEW)

```go
package models

import "time"

type UsageRecord struct {
	ID             string    `json:"id" bson:"_id"`
	OrganizationID string    `json:"organizationId" bson:"organization_id"`
	UserID         string    `json:"userId" bson:"user_id"`
	Action         string    `json:"action" bson:"action"` // project_create, code_generate, etc
	Timestamp      time.Time `json:"timestamp" bson:"timestamp"`
	Metadata       map[string]interface{} `json:"metadata,omitempty" bson:"metadata,omitempty"`
}

type UsageSummary struct {
	OrganizationID   string    `json:"organizationId"`
	Period           string    `json:"period"` // month
	ProjectsCreated  int       `json:"projectsCreated"`
	CodeGenerations  int       `json:"codeGenerations"`
	ActiveUsers      int       `json:"activeUsers"`
	CalculatedAt     time.Time `json:"calculatedAt"`
}
```

**File:** `backend/internal/services/usage_service.go` (NEW)

```go
package services

type UsageService struct {
	collection *mongo.Collection
}

func (s *UsageService) Track(ctx context.Context, orgID, userID, action string, metadata map[string]interface{}) error {
	record := &models.UsageRecord{
		ID:             uuid.New().String(),
		OrganizationID: orgID,
		UserID:         userID,
		Action:         action,
		Timestamp:      time.Now(),
		Metadata:       metadata,
	}

	_, err := s.collection.InsertOne(ctx, record)
	return err
}

func (s *UsageService) GetSummary(ctx context.Context, orgID string, period string) (*models.UsageSummary, error) {
	// Aggregate usage data for the period
	// ...
}

func (s *UsageService) CheckQuota(ctx context.Context, orgID string, action string) (bool, error) {
	// Check if organization has exceeded quota
	org, err := s.orgService.Get(ctx, orgID)
	if err != nil {
		return false, err
	}

	summary, err := s.GetSummary(ctx, orgID, "month")
	if err != nil {
		return false, err
	}

	switch action {
	case "project_create":
		return summary.ProjectsCreated < org.Settings.MaxProjects, nil
	case "code_generate":
		return summary.CodeGenerations < org.Settings.MaxGenerations, nil
	default:
		return true, nil
	}
}
```

**Add middleware to track usage:**

```go
// In middleware/usage.go
func TrackUsage(usageService *services.UsageService) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()

		// Track successful operations
		if c.Writer.Status() >= 200 && c.Writer.Status() < 300 {
			userID := c.GetString("user_id")
			orgID := c.GetString("organization_id")

			action := getActionFromRoute(c.Request.Method, c.FullPath())
			if action != "" {
				go usageService.Track(context.Background(), orgID, userID, action, nil)
			}
		}
	}
}
```

---

### 5.2 Billing Integration (Stripe)

#### Task 5.2.1: Add Stripe Integration ⏱️ 16 hours

**Install:**
```bash
cd backend
go get github.com/stripe/stripe-go/v75
```

**File:** `backend/internal/services/billing_service.go` (NEW)

```go
package services

import (
	"github.com/stripe/stripe-go/v75"
	"github.com/stripe/stripe-go/v75/customer"
	"github.com/stripe/stripe-go/v75/subscription"
)

type BillingService struct {
	stripeKey string
}

func NewBillingService(stripeKey string) *BillingService {
	stripe.Key = stripeKey
	return &BillingService{stripeKey: stripeKey}
}

func (s *BillingService) CreateCustomer(email, name, orgID string) (*stripe.Customer, error) {
	params := &stripe.CustomerParams{
		Email: stripe.String(email),
		Name:  stripe.String(name),
		Metadata: map[string]string{
			"organization_id": orgID,
		},
	}

	return customer.New(params)
}

func (s *BillingService) CreateSubscription(customerID, priceID string) (*stripe.Subscription, error) {
	params := &stripe.SubscriptionParams{
		Customer: stripe.String(customerID),
		Items: []*stripe.SubscriptionItemsParams{
			{Price: stripe.String(priceID)},
		},
	}

	return subscription.New(params)
}

func (s *BillingService) CancelSubscription(subscriptionID string) (*stripe.Subscription, error) {
	return subscription.Cancel(subscriptionID, nil)
}

// Handle Stripe webhooks
func (s *BillingService) HandleWebhook(payload []byte, signature string) error {
	event, err := webhook.ConstructEvent(payload, signature, s.webhookSecret)
	if err != nil {
		return err
	}

	switch event.Type {
	case "customer.subscription.created":
		// Handle subscription created
	case "customer.subscription.updated":
		// Handle subscription updated
	case "customer.subscription.deleted":
		// Handle subscription cancelled
	case "invoice.payment_succeeded":
		// Handle successful payment
	case "invoice.payment_failed":
		// Handle failed payment
	}

	return nil
}
```

**Add webhook endpoint:**

```go
// In cmd/server/main.go
router.POST("/webhooks/stripe", billingHandler.WebhookHandler)
```

---

## 📋 PHASE 6: DEPLOYMENT & INFRASTRUCTURE (Week 13-14)

### 6.1 Production Deployment

#### Task 6.1.1: Create Kubernetes Manifests ⏱️ 12 hours

**File:** `k8s/deployment.yaml` (NEW)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: blueprint-backend
  labels:
    app: blueprint-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: blueprint-backend
  template:
    metadata:
      labels:
        app: blueprint-backend
    spec:
      containers:
      - name: backend
        image: blueprint/backend:latest
        ports:
        - containerPort: 8080
        env:
        - name: MONGO_URI
          valueFrom:
            secretKeyRef:
              name: blueprint-secrets
              key: mongo-uri
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: blueprint-secrets
              key: jwt-secret
        - name: REDIS_ADDR
          value: "redis-service:6379"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health/live
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
```

**More K8s files needed:**
- `k8s/service.yaml`
- `k8s/ingress.yaml`
- `k8s/configmap.yaml`
- `k8s/secrets.yaml`
- `k8s/hpa.yaml` (Horizontal Pod Autoscaler)

---

#### Task 6.1.2: Setup CI/CD Pipeline ⏱️ 8 hours

**File:** `.github/workflows/deploy-production.yml` (NEW)

```yaml
name: Deploy to Production

on:
  push:
    tags:
      - 'v*'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Build backend Docker image
        run: docker build -t blueprint/backend:${{ github.ref_name }} ./backend

      - name: Build frontend Docker image
        run: docker build -t blueprint/frontend:${{ github.ref_name }} ./frontend

      - name: Push to registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker push blueprint/backend:${{ github.ref_name }}
          docker push blueprint/frontend:${{ github.ref_name }}

      - name: Deploy to Kubernetes
        uses: azure/k8s-deploy@v1
        with:
          manifests: |
            k8s/deployment.yaml
            k8s/service.yaml
            k8s/ingress.yaml
          images: |
            blueprint/backend:${{ github.ref_name }}
            blueprint/frontend:${{ github.ref_name }}
          kubectl-version: 'latest'
```

---

## ✅ SUCCESS CRITERIA & KPIs

### Security
- [ ] Zero OWASP Top 10 vulnerabilities
- [ ] All endpoints properly authenticated
- [ ] All endpoints properly authorized
- [ ] CSRF protection enabled
- [ ] Rate limiting per user
- [ ] All secrets in environment variables
- [ ] Security headers configured

### Testing
- [ ] 80%+ backend test coverage
- [ ] 70%+ frontend test coverage
- [ ] All critical paths tested
- [ ] Integration tests passing
- [ ] Security tests passing
- [ ] Load tests completed (1000 RPS)

### Monitoring
- [ ] Error rate < 0.1%
- [ ] P95 latency < 200ms
- [ ] Uptime > 99.9%
- [ ] All errors tracked in Sentry
- [ ] Prometheus metrics exposed
- [ ] Grafana dashboards created

### Performance
- [ ] Page load time < 2s
- [ ] API response time < 100ms (cached)
- [ ] Database queries optimized
- [ ] Redis caching implemented
- [ ] Response compression enabled
- [ ] CDN configured for static assets

### DevOps
- [ ] CI/CD pipeline working
- [ ] Automated deployments
- [ ] Blue-green deployment
- [ ] Rollback capability
- [ ] Database backups automated
- [ ] Disaster recovery plan documented

---

## 🗓️ TIMELINE SUMMARY

| Phase | Duration | Team Size | Priority |
|-------|----------|-----------|----------|
| Phase 1: Security Fixes | 2 weeks | 2 devs | 🔴 CRITICAL |
| Phase 2: Testing | 2 weeks | 2-3 devs | 🔴 HIGH |
| Phase 3: Monitoring | 2 weeks | 1-2 devs | 🟡 MEDIUM |
| Phase 4: Hardening | 2 weeks | 1-2 devs | 🟡 MEDIUM |
| Phase 5: SaaS Features | 4 weeks | 2-3 devs | 🟢 LOW |
| Phase 6: Deployment | 2 weeks | 1 devops | 🟡 MEDIUM |

**Total:** 14-16 weeks with 2-3 engineers

---

## 💰 ESTIMATED COSTS (Monthly)

### Infrastructure
- **Kubernetes Cluster**: $150-300 (DigitalOcean/GKE)
- **MongoDB Atlas**: $57+ (M10 cluster)
- **Redis**: $15-30 (managed)
- **CDN**: $20-50 (Cloudflare/CloudFront)
- **Monitoring**: $29+ (Sentry free tier + optional upgrades)
- **Total**: ~$300-500/month

### Development
- **2-3 Engineers**: $20,000-40,000/month
- **Project Manager**: $8,000-12,000/month
- **Total**: $28,000-52,000/month

---

## 🎯 NEXT IMMEDIATE ACTIONS

1. **Create ownership middleware** (4 hours) - CRITICAL
2. **Add database index** (1 hour) - CRITICAL  
3. **Update routes with middleware** (2 hours) - CRITICAL
4. **Manual security testing** (4 hours) - CRITICAL
5. **Fix token storage inconsistency** (2 hours) - HIGH

**First sprint (Week 1):** Complete all Phase 1 tasks to fix security vulnerabilities.

---

**END OF IMPLEMENTATION PLAN**
