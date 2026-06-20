# Smart Energy Management System (SEMS)

## 📋 Overview

Le Smart Energy Management System (SEMS) est une plateforme enterprise distribuée construite sur une architecture microservices **simplifiée**. Le système est conçu pour gérer des millions de points de données provenant de capteurs IoT simulés, fournir des analyses en temps réel, et générer des alertes intelligentes pour optimiser la consommation énergétique.

**Architecture simplifiée** : Pas de hiérarchie complexe (Building/Zone/Device), juste **Tenant → Sensors** directement.

## 🏗️ Architecture

### Services Métier (4 services)

1. **Auth Service** (Port: 8081)
   - Authentification et autorisation (JWT)
   - Gestion des utilisateurs et rôles
   - Gestion des tenants (multi-tenant)
   - Gestion des sensors metadata

2. **Ingestion Service** (Port: 8082)
   - Collecte des données IoT
   - Validation et persistence dans TimescaleDB
   - Publication vers Kafka

3. **Analytics Service** (Port: 8083)
   - Agrégations en temps réel
   - Détection d'anomalies
   - Calcul des KPIs énergétiques

4. **Alert Service** (Port: 8084)
   - Évaluation des règles d'alerte
   - Notifications multi-canal
   - Recommandations d'optimisation

### Services Infrastructure (3 services)

1. **API Gateway** (Port: 8080)
   - Point d'entrée unique
   - Authentification JWT
   - Rate limiting & Circuit breaker

2. **Eureka Server** (Port: 8761)
   - Service Discovery
   - Health checking

3. **Config Service** (Port: 8888)
   - Configuration centralisée
   - Support multi-environnement

## 🛠️ Technology Stack

**Backend:**
- Java 21
- Spring Boot 3.5.7
- Spring Cloud 2023.0.x
- Apache Kafka (Message Broker)
- PostgreSQL (données relationnelles)
- TimescaleDB (time-series data)
- MongoDB (analytics)
- Redis (caching)
- Maven

**Frontend:**
- Angular 17+
- TypeScript, RxJS
- Angular Material / PrimeNG
- Chart.js / Apache ECharts
- NgRx (state management)

**Infrastructure:**
- Docker & Docker Compose
- Kubernetes (production)
- Prometheus & Grafana (monitoring)
- ELK Stack (logging)

## 📁 Project Structure

```
smart-energy-management-system/
├── pom.xml                     # Parent POM
├── README.md                   # This file
├── docker-compose.yml          # Docker Compose for local dev
├── .gitignore
│
├── infrastructure/             # Infrastructure services
│   ├── gateway/               # API Gateway (Spring Cloud Gateway)
│   ├── config/                # Config Service (Spring Cloud Config)
│   ├── eureka_server/         # Service Discovery (Eureka)
│   └── config-repo/           # Git repo for configurations
│
├── services/                   # Business microservices
│   ├── auth/                  # Auth Service (Users + Tenants + Sensors)
│   ├── ingestion/             # Ingestion Service (IoT Data)
│   ├── analytics/             # Analytics Service (Aggregations + Anomalies)
│   └── alert/                 # Alert Service (Alerts + Recommendations)
│
├── frontend/                   # Frontend application
│   └── angular-app/           # Angular 17+ application
│
├── shared/                     # Shared libraries
│   └── common-lib/            # Common DTOs, utilities, exceptions
│
└── deployment/                 # Deployment configurations
    ├── kubernetes/            # Kubernetes manifests
    └── docker/                # Dockerfiles
```

## 🚀 Getting Started

### Prerequisites

- Java 21 (JDK)
- Maven 3.9+
- Docker & Docker Compose
- Node.js 18+ (for frontend)

### Build the Project

```bash
# Build all services
mvn clean install

# Build specific service
cd services/auth
mvn clean install
```

### Run with Docker Compose (Development)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### Run Services Individually (Development)

1. **Start Infrastructure Services:**

```bash
# Eureka Server
cd infrastructure/eureka_server
mvn spring-boot:run

# Config Service
cd infrastructure/config
mvn spring-boot:run

# API Gateway
cd infrastructure/gateway
mvn spring-boot:run
```

2. **Start Business Services:**

```bash
# Auth Service
cd services/auth
mvn spring-boot:run

# Ingestion Service
cd services/ingestion
mvn spring-boot:run

# Analytics Service
cd services/analytics
mvn spring-boot:run

# Alert Service
cd services/alert
mvn spring-boot:run
```

3. **Start Frontend:**

```bash
cd frontend/angular-app
npm install
ng serve
```

## 🔗 Service URLs

| Service | URL | Description |
|---------|-----|-------------|
| API Gateway | http://localhost:8080 | Main entry point |
| Eureka Dashboard | http://localhost:8761 | Service registry |
| Auth Service | http://localhost:8081 | Authentication |
| Ingestion Service | http://localhost:8082 | IoT data ingestion |
| Analytics Service | http://localhost:8083 | Analytics & KPIs |
| Alert Service | http://localhost:8084 | Alerts & notifications |
| Frontend | http://localhost:4200 | Angular UI |

## 📊 API Documentation

Once services are running, access Swagger UI:

- **Auth Service**: http://localhost:8081/swagger-ui.html
- **Ingestion Service**: http://localhost:8082/swagger-ui.html
- **Analytics Service**: http://localhost:8083/swagger-ui.html
- **Alert Service**: http://localhost:8084/swagger-ui.html

## 🗄️ Databases

### PostgreSQL (Auth Service, Alert Service)
- **Host**: localhost:5432
- **Database**: sems
- **User**: sems
- **Password**: sems123

### TimescaleDB (Ingestion Service - Time-series data)
- **Host**: localhost:5432
- **Database**: sems
- **User**: sems
- **Password**: sems123

### MongoDB (Analytics Service)
- **Host**: localhost:27017
- **Database**: sems
- **User**: sems
- **Password**: sems123

### Redis (Caching)
- **Host**: localhost:6379

## 📨 Message Broker

### Apache Kafka
- **Bootstrap Servers**: localhost:9092
- **Topics**:
  - `sensor-data-raw` - Raw sensor readings
  - `anomalies` - Detected anomalies
  - `alerts` - Generated alerts

## 🧪 Testing

```bash
# Run all tests
mvn test

# Run tests for specific service
cd services/auth
mvn test

# Run integration tests
mvn verify

# Run with coverage
mvn test jacoco:report
```

## 🐳 Docker

```bash
# Build all Docker images
mvn spring-boot:build-image

# Build specific service image
cd services/auth
mvn spring-boot:build-image

# Run with Docker Compose
docker-compose up -d
```

## ☸️ Kubernetes Deployment

```bash
# Create namespace
kubectl create namespace sems-prod

# Apply all manifests
kubectl apply -f deployment/kubernetes/

# Check deployment status
kubectl get pods -n sems-prod

# View logs
kubectl logs -f <pod-name> -n sems-prod
```

## 📈 Monitoring

- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3000
- **Metrics endpoints**: http://localhost:{port}/actuator/prometheus

## 📝 Environment Variables

Each service can be configured via environment variables:

```bash
# Database
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/sems
SPRING_DATASOURCE_USERNAME=sems
SPRING_DATASOURCE_PASSWORD=sems123

# Kafka
SPRING_KAFKA_BOOTSTRAP_SERVERS=localhost:9092

# Eureka
EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://localhost:8761/eureka/

# Redis
SPRING_REDIS_HOST=localhost
SPRING_REDIS_PORT=6379
```

## 🔐 Security

- **JWT Authentication**: RSA-256 signed tokens
- **Roles**: ADMIN, MANAGER, ANALYST, VIEWER
- **Multi-tenant Isolation**: Strict tenant data separation
- **TLS**: Enable in production with proper certificates

## 📚 Documentation

- [Design Document](.kiro/design.md) - Complete architecture design
- [Requirements](.kiro/requirements.md) - Functional requirements
- [Tasks](.kiro/tasks.md) - Implementation plan

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Smart Energy Team

## 🆘 Support

For support and questions, please contact the development team.

---

**Version**: 0.0.1-SNAPSHOT  
**Last Updated**: November 2025
