# Multi-Service Architecture Guide

Blueprint sekarang mendukung **multi-service architecture** yang memungkinkan Anda membuat multiple microservices dalam satu project!

## Konsep

**1 Project = 1 Complete Backend System** dengan multiple microservices yang bisa berkomunikasi satu sama lain.

```
Project: "E-Commerce Backend"
│
├── Service: user-service (port 8081)
│   ├── Handler: RegisterUser
│   ├── Handler: Login
│   └── Handler: GetUserProfile
│
├── Service: order-service (port 8082)
│   ├── Handler: CreateOrder
│   ├── Handler: GetOrders
│   └── Handler: UpdateOrderStatus
│
└── Service: payment-service (port 8083)
    ├── Handler: ProcessPayment
    └── Handler: GetPaymentStatus
```

## Cara Menggunakan

### 1. Create Project dengan Multiple Services

Saat membuat project baru:

1. Klik **"+ New Project"**
2. Isi informasi project
3. Di bagian **"Microservices"**, klik **"+ Add Service"**
4. Tambahkan services yang Anda butuhkan:

```
Service 1:
- Name: user-service
- Description: User authentication and management
- Port: 8081

Service 2:
- Name: order-service  
- Description: Order processing
- Port: 8082

Service 3:
- Name: payment-service
- Description: Payment processing
- Port: 8083
```

5. Setiap service akan memiliki warna berbeda untuk identifikasi visual

### 2. Create Handlers per Service

1. Setelah masuk ke editor, pilih service dari dropdown di header
2. Setiap handler yang dibuat akan terikat ke service yang dipilih
3. Visual indicator menunjukkan handler mana yang belong ke service mana

### 3. Inter-Service Communication

Untuk komunikasi antar service, gunakan **Service Call node**:

#### Contoh Flow: Order Service memanggil User Service

```
[HTTP Trigger: POST /orders] (order-service)
         ↓
[Service Call: GET user-service/users/:id]
         ↓
[Transform: Validate user]
         ↓
[Database Execute: Insert order]
         ↓
[HTTP Response: 201 Created]
```

#### Konfigurasi Service Call Node:

- **Target Service**: Pilih service tujuan (misal: user-service)
- **Target Endpoint**: `/users/:id`
- **Method**: GET, POST, PUT, DELETE
- **Request Body**: (optional, untuk POST/PUT)

### 4. Generated Project Structure

Ketika Anda generate code, struktur yang dihasilkan:

```
my-ecommerce-backend/
├── go.mod                          # Root module
├── docker-compose.yml              # Multi-service orchestration
│
├── pkg/                            # Shared packages
│   ├── config/
│   │   └── config.go              # Shared configuration
│   └── client/
│       └── service_client.go      # Inter-service HTTP client
│
├── services/
│   ├── user_service/
│   │   ├── cmd/
│   │   │   └── main.go            # Service entry point
│   │   ├── internal/
│   │   │   ├── handlers/
│   │   │   │   ├── register_user_handler.go
│   │   │   │   ├── login_handler.go
│   │   │   │   └── get_user_profile_handler.go
│   │   │   └── models/
│   │   └── Dockerfile
│   │
│   ├── order_service/
│   │   ├── cmd/
│   │   │   └── main.go
│   │   ├── internal/
│   │   │   ├── handlers/
│   │   │   │   ├── create_order_handler.go
│   │   │   │   ├── get_orders_handler.go
│   │   │   │   └── update_order_status_handler.go
│   │   │   └── models/
│   │   └── Dockerfile
│   │
│   └── payment_service/
│       ├── cmd/
│       │   └── main.go
│       ├── internal/
│       │   ├── handlers/
│       │   │   ├── process_payment_handler.go
│       │   │   └── get_payment_status_handler.go
│       │   └── models/
│       └── Dockerfile
```

## Running Generated Services

### Option 1: Docker Compose (Recommended)

```bash
# Extract generated zip
unzip my-ecommerce-backend.zip
cd my-ecommerce-backend

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop all services
docker-compose down
```

Semua services akan berjalan dan bisa communicate dengan menggunakan service names sebagai hostnames:
- user-service: http://user-service:8081
- order-service: http://order-service:8082
- payment-service: http://payment-service:8083

### Option 2: Manual (Development)

Terminal 1 - User Service:
```bash
cd services/user_service
go run cmd/main.go
# Running on :8081
```

Terminal 2 - Order Service:
```bash
cd services/order_service
go run cmd/main.go
# Running on :8082
```

Terminal 3 - Payment Service:
```bash
cd services/payment_service
go run cmd/main.go
# Running on :8083
```

## Inter-Service Communication Code

Generated code untuk Service Call node akan seperti ini:

```go
package handlers

import (
    "github.com/mycompany/ecommerce/pkg/client"
    "github.com/madcok-co/unicorn/core/pkg/context"
)

func CreateOrder(ctx *context.Context, req CreateOrderRequest) (*Order, error) {
    // Call user-service to verify user
    userClient := client.NewServiceClient("http://user-service:8081")
    userData, err := userClient.Call("GET", "/users/" + req.UserID, nil)
    if err != nil {
        return nil, err
    }
    
    // Process order...
    order := &Order{
        ID:     "order-123",
        UserID: req.UserID,
        Amount: req.Amount,
    }
    
    // Save to database
    db := ctx.DB("primary")
    if err := db.Create(order).Error; err != nil {
        return nil, err
    }
    
    return order, nil
}
```

## Use Cases

### 1. Typical E-Commerce Backend

```
- user-service: Authentication, user profile
- product-service: Product catalog
- order-service: Order management
- payment-service: Payment processing
- notification-service: Email/SMS notifications
```

### 2. Social Media Platform

```
- auth-service: Login, registration
- profile-service: User profiles
- post-service: Posts, comments
- feed-service: Timeline generation
- notification-service: Push notifications
```

### 3. SaaS Application

```
- auth-service: Multi-tenant authentication
- tenant-service: Tenant management
- billing-service: Subscription, invoicing
- analytics-service: Usage metrics
- admin-service: Admin dashboard
```

## Best Practices

### 1. Service Boundaries

Setiap service harus punya **single responsibility**:
- ✅ user-service handles authentication & user management
- ✅ order-service handles order processing
- ❌ Jangan campur user logic di order-service

### 2. Database per Service

Setiap service sebaiknya punya database sendiri:
- user-service → user_db
- order-service → order_db
- payment-service → payment_db

Konfigurasi di Project Settings → Adapters → buat multiple database adapters.

### 3. API Gateway (Optional)

Untuk production, tambahkan API Gateway di depan:

```
Client → API Gateway (nginx/traefik) → Services
                                      ├─ user-service:8081
                                      ├─ order-service:8082
                                      └─ payment-service:8083
```

### 4. Service Discovery

Untuk production-scale, consider using:
- Consul
- Kubernetes Service Discovery
- AWS ECS Service Discovery

### 5. Error Handling

Service calls bisa gagal, pastikan handle dengan baik:

```
[Service Call]
    ↓
[Condition: Check error]
   ├─ Success → Continue
   └─ Error → [Error Handler] → [HTTP Response: 503]
```

## Environment Variables

Setiap service bisa punya environment variables sendiri:

```yaml
# docker-compose.yml
services:
  user_service:
    environment:
      USER_SERVICE_PORT: 8081
      DB_HOST: postgres
      DB_NAME: user_db
      
  order_service:
    environment:
      ORDER_SERVICE_PORT: 8082
      DB_HOST: postgres
      DB_NAME: order_db
      USER_SERVICE_URL: http://user-service:8081
```

## Monitoring & Observability

Blueprint generated services support:
- Structured logging (via Unicorn logger)
- Metrics (via Unicorn metrics)
- Tracing (via Unicorn tracing)

Example monitoring setup dengan docker-compose:

```yaml
services:
  # Your services...
  
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
      
  grafana:
    image: grafana/grafana
    ports:
      - "3000:3000"
```

## Scaling Services

Dengan Docker Compose:

```bash
# Scale order-service to 3 instances
docker-compose up -d --scale order-service=3

# Add load balancer
# Update docker-compose.yml to include nginx/traefik
```

## Troubleshooting

### Service can't connect to another service

1. Check service is running:
```bash
docker-compose ps
```

2. Check network:
```bash
docker network ls
docker network inspect <network_name>
```

3. Use service name as hostname (not localhost):
```go
// ✅ Correct
client := client.NewServiceClient("http://user-service:8081")

// ❌ Wrong (won't work in Docker)
client := client.NewServiceClient("http://localhost:8081")
```

### Port conflicts

Each service needs unique port. Check Project Settings → Services and ensure no duplicate ports.

### Database connections

Each service needs its own database adapter configuration in Project Settings.

## Migration dari Single Service

Jika Anda sudah punya project single-service, Anda bisa:

1. Edit project
2. Add services
3. Assign existing handlers ke services yang sesuai
4. Re-generate code

## Future Enhancements

Fitur yang akan datang:
- [ ] gRPC inter-service communication
- [ ] Message broker integration (Kafka, RabbitMQ)
- [ ] API Gateway generation
- [ ] Service mesh support (Istio)
- [ ] Kubernetes manifests generation

## Questions?

Check the main [README.md](./README.md) or [QUICKSTART.md](./QUICKSTART.md) for more information.

Happy building microservices! 🚀
