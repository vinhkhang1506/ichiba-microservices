# 🚀 ScaleCommerce Microservices

> A production-grade Microservices E-commerce Platform built with **Spring Boot 3.4+**, **Spring Cloud**, **Apache Kafka**, and **Docker**.

[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.1-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2024.0.0-blue.svg)](https://spring.io/projects/spring-cloud)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📐 Architecture

```
┌─────────────┐     ┌──────────────────────────────────────────────────────┐
│   Client    │────▶│            API Gateway (:8080)                       │
│  Browser    │     │   Spring Security + JWT + Circuit Breaker            │
└─────────────┘     └─────┬──────────┬──────────┬──────────────────────────┘
                          │          │          │
              ┌───────────▼──┐  ┌────▼─────┐  ┌▼───────────┐
              │   Product    │  │  Order    │  │  Payment   │
              │   Service    │  │  Service  │  │  Service   │
              │   (:8081)    │  │  (:8082)  │  │  (:8083)   │
              │  + Redis     │  │  + Kafka  │  │  + Retry   │
              └──────┬───────┘  └────┬──┬───┘  └──┬─────────┘
                     │               │  │         │
         ┌───────────▼──┐            │  │    ┌────▼─────────┐
         │  product_db  │            │  │    │  payment_db  │
         │ (PostgreSQL) │            │  │    │ (PostgreSQL)  │
         └──────────────┘            │  │    └──────────────┘
                                     │  │
                              ┌──────▼──▼───────┐
                              │  Apache Kafka    │
                              │  (Event Bus)     │
                              └────────┬─────────┘
                                       │
                              ┌────────▼─────────┐
                              │  Notification    │
                              │  Service (:8084) │
                              │  + Email/SMS     │
                              └────────┬─────────┘
                                       │
                              ┌────────▼─────────┐
                              │ notification_db  │
                              │  (PostgreSQL)    │
                              └──────────────────┘
```

## 🏗️ Services

| Service | Port | Description | Key Tech |
|---------|------|-------------|----------|
| **Eureka Server** | 8761 | Service Discovery & Registry | Netflix Eureka |
| **Config Server** | 8888 | Centralized Configuration | Spring Cloud Config |
| **API Gateway** | 8080 | Routing, Auth, Rate Limiting | Spring Cloud Gateway + JWT |
| **Product Service** | 8081 | Product CRUD + Search | Redis Cache, PostgreSQL |
| **Order Service** | 8082 | Order Lifecycle Management | Kafka, Feign, Circuit Breaker |
| **Payment Service** | 8083 | Payment Processing | Kafka, Resilience4j Retry |
| **Notification Service** | 8084 | Event-driven Notifications | Kafka Consumer, Email |

## 🔄 Event-Driven Flow

```
Order Created → [Kafka: order.created] → Payment Service processes payment
                                        → Notification Service sends confirmation

Payment Done → [Kafka: payment.completed] → Order Service updates status (PAID/FAILED)
                                           → Notification Service sends result

Order Updated → [Kafka: order.status.updated] → Notification Service sends update
```

## 🛡️ Resilience Patterns

- **Circuit Breaker** (Resilience4j) — Prevents cascading failures between services
- **Retry with Exponential Backoff** — Payment processing retries up to 3 times
- **Fallback Responses** — Gateway returns graceful degradation responses
- **Idempotent Processing** — Payment deduplication by orderId

## 🚀 Getting Started

### Prerequisites

- Java 21+
- Maven 3.9+
- Docker & Docker Compose

### 1. Start Infrastructure

```bash
docker-compose up -d
```

This starts: PostgreSQL (4 instances), Redis, Kafka + Zookeeper, Zipkin, Prometheus, Grafana, MailHog.

### 2. Build the Project

```bash
mvn clean package -DskipTests
```

### 3. Start Services (in order)

```bash
# 1. Service Discovery
cd eureka-server && mvn spring-boot:run

# 2. Config Server
cd config-server && mvn spring-boot:run

# 3. API Gateway
cd api-gateway && mvn spring-boot:run

# 4. Business Services (can start in parallel)
cd product-service && mvn spring-boot:run
cd order-service && mvn spring-boot:run
cd payment-service && mvn spring-boot:run
cd notification-service && mvn spring-boot:run
```

### 4. Verify

| URL | Service |
|-----|---------|
| http://localhost:8761 | Eureka Dashboard |
| http://localhost:9411 | Zipkin Tracing |
| http://localhost:9090 | Prometheus |
| http://localhost:3000 | Grafana (admin/admin) |
| http://localhost:8025 | MailHog (Email UI) |

## 🧪 API Testing

### Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

### Create Product

```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "name": "MacBook Pro 16",
    "description": "Apple M3 Max, 36GB RAM",
    "price": 2499.99,
    "stockQuantity": 50,
    "category": "Electronics"
  }'
```

### Create Order

```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "items": [
      {"productId": "<PRODUCT_ID>", "quantity": 1}
    ],
    "shippingAddress": "123 Main Street, City",
    "customerEmail": "customer@example.com"
  }'
```

## 🏛️ Clean Architecture

Each service follows a 4-layer clean architecture:

```
service/
├── domain/           # Business entities & repository interfaces
│   ├── model/        # JPA Entities with business logic
│   └── repository/   # Spring Data JPA interfaces
├── application/      # Use cases & orchestration
│   ├── service/      # Business logic implementations
│   └── client/       # Feign clients for inter-service calls
├── infrastructure/   # Technical concerns
│   ├── config/       # Spring configurations
│   ├── kafka/        # Event producers & consumers
│   └── exception/    # Global error handling
└── presentation/     # API layer
    ├── controller/   # REST controllers
    └── dto/          # Request/Response DTOs
```

## 📊 Monitoring & Observability

- **Distributed Tracing**: Micrometer Tracing + Zipkin — trace requests across all services
- **Metrics**: Spring Boot Actuator + Prometheus — JVM, HTTP, Kafka metrics
- **Dashboards**: Grafana — visualize system health and performance
- **Email Testing**: MailHog — capture and view notification emails

## 🧪 Running Tests

```bash
# Unit tests only
mvn test

# Integration tests
mvn verify

# Specific module
mvn test -pl order-service
```

## 📋 Git Workflow (Conventional Commits)

```bash
git commit -m "feat(order): add order creation with Kafka event publishing"
git commit -m "fix(payment): handle duplicate payment processing"
git commit -m "docs: update README with architecture diagram"
git commit -m "test(order): add integration tests for order flow"
git commit -m "chore: update Spring Boot to 3.4.1"
```

## 📝 License

This project is licensed under the MIT License.
