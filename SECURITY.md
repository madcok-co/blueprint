# 🔒 Security Guide

## 🚨 CRITICAL: Before Production

### Must Change These Values!

```bash
# backend/.env
JWT_SECRET=<your-64-character-random-secret>
MONGO_ROOT_PASSWORD=<strong-database-password>
SESSION_SECRET=<another-random-secret>
SERVER_ENV=production
```

**Generate secrets:**
```bash
# Generate 64-char secret
openssl rand -base64 64

# Or use: https://randomkeygen.com/
```

---

## ✅ Security Features (Already Implemented)

### 1. Authentication
- ✅ JWT tokens (access + refresh)
- ✅ Bcrypt password hashing (cost: 12)
- ✅ Token expiration (24 hours default)
- ✅ Secure password requirements

### 2. Authorization
- ✅ User isolation (users can't access others' data)
- ✅ Project ownership validation
- ✅ Admin role support
- ✅ Protected endpoints

### 3. Security Headers
- ✅ X-Frame-Options: DENY
- ✅ X-Content-Type-Options: nosniff
- ✅ X-XSS-Protection: 1; mode=block
- ✅ Content-Security-Policy
- ✅ CORS configuration

### 4. Rate Limiting
- ✅ 100 requests/minute per IP (default)
- ✅ Configurable via environment
- ✅ 429 response on limit exceeded

### 5. Input Validation
- ✅ Request validation
- ✅ Email format validation
- ✅ Password strength requirements
- ✅ MongoDB injection prevention

### 6. Error Handling
- ✅ No sensitive data in error messages
- ✅ Panic recovery
- ✅ Structured error logging
- ✅ Generic error responses

---

## ⚙️ Production Configuration

### Environment Variables

```bash
# Security
JWT_SECRET=<random-64-chars>              # REQUIRED
SESSION_SECRET=<random-64-chars>          # REQUIRED
BCRYPT_COST=12                            # Recommended: 10-14

# Database
MONGO_URI=mongodb://user:pass@host:port   # Use strong password
MONGO_DB=blueprint                        # Your DB name

# Server
SERVER_ENV=production                     # IMPORTANT!
SERVER_PORT=8080
CORS_ORIGIN=https://your-domain.com       # Your frontend URL

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=100

# Logging
LOG_LEVEL=info                            # Don't use 'debug' in production
LOG_FORMAT=json
```

---

## 🔐 Password Requirements

**Current Rules:**
- Minimum: 8 characters
- Maximum: 72 characters (bcrypt limit)
- Required: Mix of letters & numbers recommended

**Enforce in validation:**
```go
// backend validation already includes:
validate:"required,min=8,max=72"
```

---

## 🛡️ Security Best Practices

### ✅ DO:
- Change all default secrets
- Use HTTPS in production
- Set proper CORS origins
- Keep dependencies updated
- Use strong database passwords
- Enable rate limiting
- Review logs regularly
- Use environment variables for secrets

### ❌ DON'T:
- Commit secrets to Git
- Use default passwords
- Expose admin endpoints publicly
- Allow unlimited requests
- Return detailed errors to users
- Use weak JWT secrets
- Run as root in Docker
- Disable security features

---

## 🔍 Security Checklist

### Before Deployment

- [ ] Changed JWT_SECRET
- [ ] Changed MONGO_ROOT_PASSWORD
- [ ] Changed SESSION_SECRET
- [ ] Set SERVER_ENV=production
- [ ] Configured proper CORS_ORIGIN
- [ ] Using HTTPS
- [ ] Rate limiting enabled
- [ ] Strong database password
- [ ] Reviewed exposed ports
- [ ] No secrets in code/Git
- [ ] Updated all dependencies
- [ ] Enabled security headers
- [ ] Configured proper logging
- [ ] Set up monitoring/alerts

---

## 🚨 Vulnerability Response

### If You Find a Security Issue:

1. **DO NOT** create a public issue
2. Email: [your-security-email]
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We'll respond within 48 hours.

---

## 📊 Security Audit Log

| Date | Action | Status |
|------|--------|--------|
| 2025-11-28 | Phase 1 Security Fixes | ✅ Complete |
| 2025-11-28 | Authorization Implementation | ✅ Complete |
| 2025-11-28 | Security Testing | ✅ 27/27 tests passing |
| 2025-11-28 | Code Coverage | ✅ 78.1% |

---

## 🔄 Regular Security Tasks

### Weekly:
- Review access logs
- Check for failed login attempts
- Monitor rate limit hits

### Monthly:
- Update dependencies (`go get -u`, `npm update`)
- Review user permissions
- Check for CVEs in dependencies

### Quarterly:
- Full security audit
- Penetration testing
- Review and update secrets
- Security training

---

## 🛠️ Security Tools

### Backend
```bash
# Vulnerability scan
govulncheck ./...

# Security audit
gosec ./...

# Dependencies
go list -m all | nancy sleuth
```

### Frontend
```bash
# Audit dependencies
npm audit

# Fix auto-fixable issues
npm audit fix

# Check for outdated packages
npm outdated
```

---

## 📚 Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Go Security Checklist](https://github.com/securego/gosec)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [MongoDB Security](https://docs.mongodb.com/manual/security/)

---

**Last Updated:** 2025-11-28  
**Security Status:** ✅ Hardened
