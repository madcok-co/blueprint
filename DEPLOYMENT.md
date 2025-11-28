# Blueprint v2.0 - Production Deployment Guide

This guide covers deploying Blueprint to production environments.

## 📋 Pre-Deployment Checklist

### Security
- [ ] Changed JWT_SECRET to a strong random value
- [ ] Changed MONGO_ROOT_PASSWORD to a strong password
- [ ] Changed SESSION_SECRET to a strong random value
- [ ] Configured proper CORS origins (not *)
- [ ] Enabled HTTPS/TLS
- [ ] Reviewed and limited exposed ports
- [ ] Disabled debug mode (SERVER_ENV=production)

### Infrastructure
- [ ] MongoDB instance ready (7.0+)
- [ ] Sufficient storage for generated projects
- [ ] Backup strategy in place
- [ ] Monitoring setup
- [ ] Log aggregation configured

### Configuration
- [ ] .env file configured for production
- [ ] Database indexes will be created automatically
- [ ] Rate limiting configured
- [ ] Log level set appropriately

## 🐳 Docker Deployment (Recommended)

### Step 1: Prepare Environment

```bash
# Clone repository
git clone <your-repo-url>
cd blueprint

# Copy and configure environment
cp .env.example .env
nano .env  # Edit with your production values
```

### Step 2: Configure Production .env

```bash
# Server
SERVER_ENV=production
BACKEND_PORT=8080
FRONTEND_PORT=80

# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=YOUR_STRONG_PASSWORD_HERE  # CHANGE THIS!
MONGO_PORT=27017

# Security
JWT_SECRET=YOUR_JWT_SECRET_HERE  # Generate with: openssl rand -base64 32
SESSION_SECRET=YOUR_SESSION_SECRET_HERE  # Generate with: openssl rand -base64 32
CORS_ORIGIN=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=100

# Logging
LOG_LEVEL=info
LOG_FORMAT=json
```

### Step 3: Deploy with Docker Compose

```bash
# Build and start all services
docker-compose up -d --build

# Check services are running
docker-compose ps

# View logs
docker-compose logs -f

# Check health
curl http://localhost:8080/health
```

### Step 4: Setup Reverse Proxy (nginx)

Create `/etc/nginx/sites-available/blueprint`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    # SSL Configuration
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Frontend
    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Downloads
    location /downloads {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
    }

    # Max upload size
    client_max_body_size 100M;
}
```

Enable and restart nginx:

```bash
sudo ln -s /etc/nginx/sites-available/blueprint /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 🖥️ Manual Deployment (Without Docker)

### Step 1: Install Dependencies

```bash
# Install Go 1.21+
wget https://go.dev/dl/go1.21.0.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.21.0.linux-amd64.tar.gz
export PATH=$PATH:/usr/local/go/bin

# Install Node.js 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB 7.0
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Step 2: Build Application

```bash
# Build backend
cd backend
go build -o bin/server cmd/server/main.go

# Build frontend
cd ../frontend
npm install
npm run build
```

### Step 3: Setup Systemd Services

**Backend Service** (`/etc/systemd/system/blueprint-backend.service`):

```ini
[Unit]
Description=Blueprint Backend Service
After=network.target mongod.service
Requires=mongod.service

[Service]
Type=simple
User=blueprint
WorkingDirectory=/opt/blueprint/backend
Environment="SERVER_ENV=production"
Environment="MONGO_URI=mongodb://localhost:27017"
Environment="MONGO_DB=blueprint"
EnvironmentFile=/opt/blueprint/backend/.env
ExecStart=/opt/blueprint/backend/bin/server
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

**Start services**:

```bash
sudo systemctl daemon-reload
sudo systemctl enable blueprint-backend
sudo systemctl start blueprint-backend
sudo systemctl status blueprint-backend
```

### Step 4: Serve Frontend with nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /opt/blueprint/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8080;
    }
}
```

## ☁️ Cloud Deployment

### AWS Deployment

#### Using ECS (Elastic Container Service)

1. **Push Images to ECR**:

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and push
docker build -t blueprint-backend ./backend
docker tag blueprint-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/blueprint-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/blueprint-backend:latest
```

2. **Setup MongoDB Atlas** (Recommended):
   - Create cluster at https://www.mongodb.com/cloud/atlas
   - Whitelist ECS IPs
   - Update MONGO_URI in task definition

3. **Create ECS Task Definition**
4. **Create ECS Service**
5. **Setup Application Load Balancer**

### Google Cloud Platform

#### Using Cloud Run

```bash
# Build and push to GCR
gcloud builds submit --tag gcr.io/PROJECT_ID/blueprint-backend ./backend

# Deploy to Cloud Run
gcloud run deploy blueprint-backend \
  --image gcr.io/PROJECT_ID/blueprint-backend \
  --platform managed \
  --region us-central1 \
  --set-env-vars="MONGO_URI=mongodb+srv://..." \
  --allow-unauthenticated
```

### DigitalOcean

#### Using App Platform

1. Connect your repository
2. Configure build settings
3. Add MongoDB database (managed)
4. Set environment variables
5. Deploy

## 📊 Monitoring Setup

### Prometheus & Grafana

Create `docker-compose.monitoring.yml`:

```yaml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana

volumes:
  prometheus_data:
  grafana_data:
```

## 🔄 Backup Strategy

### MongoDB Backup

```bash
# Daily backup script
#!/bin/bash
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mongodump --uri="mongodb://admin:password@localhost:27017" --out /backups/blueprint_$TIMESTAMP

# Cleanup old backups (keep 7 days)
find /backups -name "blueprint_*" -mtime +7 -exec rm -rf {} \;
```

Setup cron:

```bash
# Daily backup at 2 AM
0 2 * * * /opt/scripts/backup-mongodb.sh
```

### Restore from Backup

```bash
mongorestore --uri="mongodb://admin:password@localhost:27017" /backups/blueprint_20240101_020000
```

## 🔍 Health Checks

### Endpoints

- **Backend**: `GET /health` - Returns 200 OK
- **MongoDB**: Check connection on startup

### Monitoring Script

```bash
#!/bin/bash
# health-check.sh

# Check backend
if ! curl -sf http://localhost:8080/health > /dev/null; then
    echo "Backend is down!"
    systemctl restart blueprint-backend
fi

# Check MongoDB
if ! mongosh --eval "db.adminCommand('ping')" > /dev/null; then
    echo "MongoDB is down!"
    systemctl restart mongod
fi
```

## 🚨 Troubleshooting

### Backend Won't Start

```bash
# Check logs
docker-compose logs backend

# Check environment
docker-compose exec backend env

# Verify MongoDB connection
docker-compose exec backend nc -zv mongodb 27017
```

### High Memory Usage

```bash
# Check container stats
docker stats

# Limit memory in docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 512M
```

### Database Connection Issues

```bash
# Test MongoDB connection
mongosh "mongodb://admin:password@localhost:27017"

# Check MongoDB logs
docker-compose logs mongodb

# Verify indexes
mongosh blueprint --eval "db.projects.getIndexes()"
```

## 📈 Performance Tuning

### Backend Optimization

```env
# Increase connection pool
MONGO_MAX_POOL_SIZE=100

# Adjust rate limits
RATE_LIMIT_REQUESTS_PER_MINUTE=500
```

### MongoDB Optimization

```javascript
// In MongoDB shell
db.projects.createIndex({ "created_at": -1 })
db.handler_flows.createIndex({ "project_id": 1, "service_id": 1 })

// Enable profiling
db.setProfilingLevel(1, { slowms: 100 })
```

### nginx Caching

```nginx
# Cache static assets
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## 🔐 Security Hardening

### Firewall Rules

```bash
# UFW
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### MongoDB Security

```javascript
// Create admin user
use admin
db.createUser({
  user: "admin",
  pwd: "strong-password",
  roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase", "readWriteAnyDatabase"]
})

// Enable auth in /etc/mongod.conf
security:
  authorization: enabled
```

## 📝 Maintenance

### Updates

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose up -d --build

# Check health
curl http://localhost:8080/health
```

### Log Rotation

```bash
# /etc/logrotate.d/blueprint
/var/log/blueprint/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 blueprint blueprint
    sharedscripts
    postrotate
        systemctl reload blueprint-backend > /dev/null 2>&1 || true
    endscript
}
```

---

For support, contact: [your-email@example.com]
