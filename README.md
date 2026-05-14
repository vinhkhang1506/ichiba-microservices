# 🏯 Ichiba Microservices — Full-Stack E-Commerce Platform

> Production-grade E-Commerce platform built with **Spring Boot 3.4**, **Spring Cloud**, **Kafka**, **Next.js 15**, **Tailwind CSS v4**, and **TypeScript**.

## 📐 Architecture

```
┌─────────────────┐        ┌──────────────────────────────────────────────┐
│  Next.js 15     │───────▶│         API Gateway (:8080)                  │
│  Storefront     │        │  JWT Validation · CORS · Circuit Breaker     │
│  Admin Panel    │        └──┬───────┬──────┬──────────┬────────────────┘
│  :3000          │           │       │      │          │
└─────────────────┘    ┌──────▼──┐ ┌──▼───┐ ┌▼───────┐ ┌▼──────────┐
                       │Identity │ │Prod- │ │Order   │ │Payment   │
                       │Service  │ │uct   │ │Service │ │Service   │
                       │:8081    │ │:8082 │ │:8083   │ │:8084     │
                       └────┬────┘ └──┬───┘ └──┬──┬──┘ └────┬─────┘
                            │        │      │  │       │
                       ┌────▼───┐ ┌──▼──┐   │  │  ┌───▼───────────┐
                       │identity│ │prod_│   │  │  │ Apache Kafka  │
                       │_db     │ │db + │   │  │  │  Event Bus    │
                       └────────┘ │Redis│   │  │  └───┬───────────┘
                                  └─────┘   │  │      │
                                       ┌────▼──▼──┐ ┌─▼──────────┐
                                       │ order_db │ │Notification│
                                       └─────────┘ │Service     │
                                                    │:8085       │
                                                    └────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Java 21+, Maven 3.9+, Node.js 18+, Docker

### 1. Start Infrastructure
```bash
docker compose up -d
```

### 2. Build & Run Backend
```bash
cd backend
mvn clean package -DskipTests

# Start in order:
cd eureka-server && mvn spring-boot:run &
cd config-server && mvn spring-boot:run &
cd api-gateway && mvn spring-boot:run &
cd identity-service && mvn spring-boot:run &
cd product-service && mvn spring-boot:run &
cd order-service && mvn spring-boot:run &
cd payment-service && mvn spring-boot:run &
cd notification-service && mvn spring-boot:run &
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Access
| URL | Service |
|-----|---------|
| http://localhost:3000 | Storefront + Admin |
| http://localhost:8761 | Eureka Dashboard |
| http://localhost:8080/swagger-ui.html | API Docs |
| http://localhost:9411 | Zipkin Tracing |
| http://localhost:3001 | Grafana |
| http://localhost:8025 | MailHog |

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, Tailwind CSS v4, TypeScript, Zustand |
| Gateway | Spring Cloud Gateway, JWT, Resilience4j |
| Services | Spring Boot 3.4, Spring Data JPA, OpenFeign |
| Auth | Spring Security, JWT + Refresh Token |
| Messaging | Apache Kafka |
| Cache | Redis |
| Database | PostgreSQL (5 instances) |
| Docs | SpringDoc OpenAPI / Swagger |
| Tracing | Micrometer + Zipkin |
| Monitoring | Prometheus + Grafana |
| Email | MailHog |

## 📝 License
MIT
