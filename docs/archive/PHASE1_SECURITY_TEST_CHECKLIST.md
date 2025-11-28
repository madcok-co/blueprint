# Phase 1 Security Testing Checklist

## Overview
This checklist covers all security tests that must be performed after implementing Phase 1 security fixes.

**Status:** Ready for Testing  
**Date:** 2025-11-28  
**Implemented By:** Security Team

---

## 🔐 Authorization Tests

### Project Ownership Verification

#### Test 1.1: User Cannot Access Other User's Projects
- [ ] **Setup:**
  - Create User A with email `usera@test.com`
  - Create User B with email `userb@test.com`
  - User A creates Project X
  - User B creates Project Y

- [ ] **Test GET /api/projects/:id**
  - User A tries to GET Project Y (User B's project)
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

- [ ] **Test PUT /api/projects/:id**
  - User A tries to UPDATE Project Y
  - **Expected:** 403 Forbidden with message "Access denied: you do not own this project"
  - **Actual:** ___________

- [ ] **Test DELETE /api/projects/:id**
  - User A tries to DELETE Project Y
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

- [ ] **Test POST /api/projects/:id/generate**
  - User A tries to generate code for Project Y
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

- [ ] **Test GET /api/projects/:id/openapi**
  - User A tries to get OpenAPI spec for Project Y
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

#### Test 1.2: User Can Access Own Projects
- [ ] **Test GET /api/projects/:id**
  - User A gets Project X (their own project)
  - **Expected:** 200 OK with project data
  - **Actual:** ___________

- [ ] **Test PUT /api/projects/:id**
  - User A updates Project X
  - **Expected:** 200 OK with updated project
  - **Actual:** ___________

- [ ] **Test DELETE /api/projects/:id**
  - User A deletes Project X
  - **Expected:** 204 No Content
  - **Actual:** ___________

- [ ] **Test POST /api/projects/:id/generate**
  - User A generates code for their project
  - **Expected:** 200 OK with download URL
  - **Actual:** ___________

#### Test 1.3: Admin Can Access Any Project
- [ ] **Setup:**
  - Create Admin user with role "admin"
  - User A creates Project X

- [ ] **Test GET /api/projects/:id**
  - Admin gets Project X (User A's project)
  - **Expected:** 200 OK
  - **Actual:** ___________

- [ ] **Test PUT /api/projects/:id**
  - Admin updates Project X
  - **Expected:** 200 OK
  - **Actual:** ___________

- [ ] **Test DELETE /api/projects/:id**
  - Admin deletes Project X
  - **Expected:** 204 No Content
  - **Actual:** ___________

---

### Handler Flow Ownership Verification

#### Test 2.1: User Cannot Access Other User's Handler Flows
- [ ] **Setup:**
  - User A creates Project X with Handler H1
  - User B creates Project Y with Handler H2

- [ ] **Test GET /api/projects/:projectId/handlers**
  - User A tries to list handlers for Project Y
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

- [ ] **Test POST /api/projects/:projectId/handlers**
  - User A tries to create handler in Project Y
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

- [ ] **Test GET /api/projects/:projectId/handlers/:handlerId**
  - User A tries to get Handler H2 from Project Y
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

- [ ] **Test PUT /api/projects/:projectId/handlers/:handlerId**
  - User A tries to update Handler H2
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

- [ ] **Test DELETE /api/projects/:projectId/handlers/:handlerId**
  - User A tries to delete Handler H2
  - **Expected:** 403 Forbidden
  - **Actual:** ___________

#### Test 2.2: User Can Manage Own Handler Flows
- [ ] **Test GET /api/projects/:projectId/handlers**
  - User A lists handlers for Project X
  - **Expected:** 200 OK with handler list
  - **Actual:** ___________

- [ ] **Test POST /api/projects/:projectId/handlers**
  - User A creates handler in Project X
  - **Expected:** 201 Created
  - **Actual:** ___________

- [ ] **Test PUT /api/projects/:projectId/handlers/:handlerId**
  - User A updates Handler H1
  - **Expected:** 200 OK
  - **Actual:** ___________

- [ ] **Test DELETE /api/projects/:projectId/handlers/:handlerId**
  - User A deletes Handler H1
  - **Expected:** 204 No Content
  - **Actual:** ___________

---

## 🔑 Authentication Tests

### Token Validation

#### Test 3.1: Unauthenticated Requests Blocked
- [ ] **Test without Authorization header**
  - Try to GET /api/projects
  - **Expected:** 401 Unauthorized
  - **Actual:** ___________

- [ ] **Test with invalid token**
  - Set Authorization: "Bearer invalid-token"
  - Try to GET /api/projects
  - **Expected:** 401 Unauthorized
  - **Actual:** ___________

- [ ] **Test with expired token**
  - Use token that expired > 24 hours ago
  - Try to GET /api/projects
  - **Expected:** 401 Unauthorized
  - **Actual:** ___________

#### Test 3.2: Token Refresh Works
- [ ] **Test refresh token endpoint**
  - POST /api/auth/refresh with valid refresh token
  - **Expected:** 200 OK with new access token
  - **Actual:** ___________

- [ ] **Test refresh token in frontend**
  - Make API call with expired access token
  - **Expected:** Auto-refresh happens, request succeeds
  - **Actual:** ___________

- [ ] **Test failed refresh redirects to login**
  - Make API call with expired access token and invalid refresh token
  - **Expected:** Redirect to login page
  - **Actual:** ___________

---

## 🛡️ Input Validation Tests

### XSS Protection

#### Test 4.1: Script Injection in Project Name
- [ ] **Test XSS in project name**
  - Create project with name: `<script>alert('xss')</script>`
  - **Expected:** Script tags sanitized or escaped
  - **Actual:** ___________

- [ ] **Test XSS in description**
  - Create project with description: `<img src=x onerror=alert('xss')>`
  - **Expected:** Script not executed
  - **Actual:** ___________

### SQL Injection Protection

#### Test 4.2: SQL Injection Attempts
- [ ] **Test in project name**
  - Create project with name: `'; DROP TABLE projects; --`
  - **Expected:** Treated as literal string, no SQL execution
  - **Actual:** ___________

- [ ] **Test in module name**
  - Create project with module: `' OR '1'='1`
  - **Expected:** Validation error or safe handling
  - **Actual:** ___________

### Input Length Validation

#### Test 4.3: Long Input Handling
- [ ] **Test extremely long project name**
  - Create project with 10,000 character name
  - **Expected:** Validation error with reasonable limit
  - **Actual:** ___________

- [ ] **Test extremely long description**
  - Create project with 100,000 character description
  - **Expected:** Validation error or truncation
  - **Actual:** ___________

### Special Characters

#### Test 4.4: Special Characters Handling
- [ ] **Test Unicode in project name**
  - Create project with name: `项目名称 🚀 プロジェクト`
  - **Expected:** Properly stored and retrieved
  - **Actual:** ___________

- [ ] **Test special chars in module name**
  - Create project with module: `github.com/user/project-name_v2`
  - **Expected:** Valid Go module name accepted
  - **Actual:** ___________

---

## 🚦 Rate Limiting Tests

### Rate Limit Verification

#### Test 5.1: Rate Limit Enforcement
- [ ] **Test exceeding rate limit**
  - Make 101 requests in 1 minute
  - **Expected:** 101st request returns 429 Too Many Requests
  - **Actual:** ___________

- [ ] **Test rate limit reset**
  - Hit rate limit, wait 1 minute
  - Make new request
  - **Expected:** Request succeeds
  - **Actual:** ___________

- [ ] **Test rate limit headers**
  - Check response headers for rate limit info
  - **Expected:** X-RateLimit-Limit and X-RateLimit-Remaining headers present
  - **Actual:** ___________

---

## 🔍 Error Handling Tests

### Frontend Error Boundaries

#### Test 6.1: Error Boundary Catches Errors
- [ ] **Trigger React error**
  - Force component to throw error in render
  - **Expected:** Error boundary shows friendly error page
  - **Actual:** ___________

- [ ] **Test reload button**
  - Click "Reload Page" button
  - **Expected:** Page reloads
  - **Actual:** ___________

- [ ] **Test go home button**
  - Click "Go Home" button
  - **Expected:** Redirects to home page
  - **Actual:** ___________

### API Error Responses

#### Test 6.2: Error Response Format
- [ ] **Test 400 Bad Request**
  - Send invalid JSON
  - **Expected:** Consistent error format with code, message
  - **Actual:** ___________

- [ ] **Test 403 Forbidden**
  - Try to access other user's project
  - **Expected:** Clear error message about ownership
  - **Actual:** ___________

- [ ] **Test 500 Internal Server Error**
  - Trigger server error (if possible)
  - **Expected:** Generic error message, no sensitive data leaked
  - **Actual:** ___________

---

## 📊 Database Tests

### Index Performance

#### Test 7.1: Verify Indexes Created
- [ ] **Check MongoDB indexes**
  - Run: `db.projects.getIndexes()`
  - **Expected:** Indexes on user_id, user_id+created_at exist
  - **Actual:** ___________

- [ ] **Test query performance**
  - Create 1000 projects for different users
  - Query projects by user_id
  - **Expected:** Query uses index (check with explain())
  - **Actual:** ___________

---

## 🔒 Security Headers Tests

### HTTP Security Headers

#### Test 8.1: Verify Security Headers Present
- [ ] **Check X-Frame-Options**
  - **Expected:** X-Frame-Options: DENY
  - **Actual:** ___________

- [ ] **Check X-Content-Type-Options**
  - **Expected:** X-Content-Type-Options: nosniff
  - **Actual:** ___________

- [ ] **Check X-XSS-Protection**
  - **Expected:** X-XSS-Protection: 1; mode=block
  - **Actual:** ___________

- [ ] **Check Content-Security-Policy**
  - **Expected:** CSP header present with appropriate directives
  - **Actual:** ___________

---

## 🧪 Integration Test Scenarios

### End-to-End User Flows

#### Test 9.1: Complete User Journey
- [ ] **User Registration and Project Creation**
  1. Register new user
  2. Login
  3. Create project
  4. Add handler flow
  5. Generate code
  6. Logout
  - **Expected:** All steps succeed
  - **Actual:** ___________

#### Test 9.2: Multi-User Isolation
- [ ] **Two users working simultaneously**
  1. User A creates Project A
  2. User B creates Project B
  3. User A lists projects → sees only Project A
  4. User B lists projects → sees only Project B
  5. User A cannot access Project B
  6. User B cannot access Project A
  - **Expected:** Complete isolation
  - **Actual:** ___________

---

## 📝 Test Execution Instructions

### Prerequisites
1. Clean database (drop and recreate)
2. Backend server running on http://localhost:8080
3. Frontend server running on http://localhost:5173
4. MongoDB running on localhost:27017

### Testing Tools Needed
- **HTTP Client:** Postman or curl
- **Browser:** Chrome/Firefox with DevTools
- **MongoDB Client:** mongosh or MongoDB Compass
- **Performance Tool:** MongoDB explain() for query analysis

### How to Run Tests

**Backend API Tests:**
```bash
# Set environment variables
export BACKEND_URL="http://localhost:8080/api"

# Create test users
curl -X POST $BACKEND_URL/auth/register -H "Content-Type: application/json" \
  -d '{"email":"usera@test.com","password":"Password123!","name":"User A"}'

curl -X POST $BACKEND_URL/auth/register -H "Content-Type: application/json" \
  -d '{"email":"userb@test.com","password":"Password123!","name":"User B"}'

# Login as User A
TOKEN_A=$(curl -X POST $BACKEND_URL/auth/login -H "Content-Type: application/json" \
  -d '{"email":"usera@test.com","password":"Password123!"}' | jq -r '.data.token')

# Login as User B
TOKEN_B=$(curl -X POST $BACKEND_URL/auth/login -H "Content-Type: application/json" \
  -d '{"email":"userb@test.com","password":"Password123!"}' | jq -r '.data.token')

# User A creates project
PROJECT_A=$(curl -X POST $BACKEND_URL/projects \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -d '{"name":"Project A","description":"Test","moduleName":"github.com/test/project-a"}' \
  | jq -r '.id')

# User B tries to access User A's project (should fail)
curl -X GET $BACKEND_URL/projects/$PROJECT_A \
  -H "Authorization: Bearer $TOKEN_B" \
  -v  # Should return 403
```

**Frontend Tests:**
1. Open browser to http://localhost:5173
2. Open DevTools Console
3. Register and login
4. Test error boundary by forcing an error
5. Check Network tab for proper headers

**Database Tests:**
```bash
mongosh blueprint

# Check indexes
db.projects.getIndexes()

# Verify user_id index exists
db.projects.getIndexes().filter(idx => idx.key.user_id)

# Test query performance
db.projects.find({user_id: "some-user-id"}).explain("executionStats")
# Should show "indexName": "user_id_1" in winningPlan
```

---

## ✅ Sign-off

### Test Execution Sign-off

- [ ] **All Authorization Tests Passed**
  - Tester: ___________
  - Date: ___________

- [ ] **All Authentication Tests Passed**
  - Tester: ___________
  - Date: ___________

- [ ] **All Input Validation Tests Passed**
  - Tester: ___________
  - Date: ___________

- [ ] **All Rate Limiting Tests Passed**
  - Tester: ___________
  - Date: ___________

- [ ] **All Error Handling Tests Passed**
  - Tester: ___________
  - Date: ___________

- [ ] **All Database Tests Passed**
  - Tester: ___________
  - Date: ___________

- [ ] **All Security Headers Tests Passed**
  - Tester: ___________
  - Date: ___________

- [ ] **All Integration Tests Passed**
  - Tester: ___________
  - Date: ___________

### Final Approval

- [ ] **Phase 1 Security Fixes Approved for Production**
  - Security Lead: ___________
  - Date: ___________
  - Notes: ___________

---

## 🐛 Issues Found

Use this section to track any issues discovered during testing:

| Issue # | Severity | Description | Status | Fixed By |
|---------|----------|-------------|--------|----------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

---

**End of Checklist**
