# Design Document - Smart Energy Management System (Architecture Simplifiée)

## Overview

Le Smart Energy Management System (SEMS) est une plateforme enterprise distribuée construite sur une architecture microservices **simplifiée**. Le système est conçu pour gérer des millions de points de données provenant de capteurs IoT simulés, fournir des analyses en temps réel, et générer des alertes intelligentes pour optimiser la consommation énergétique.

**Architecture simplifiée** : Pas de hiérarchie complexe (Building/Zone/Device), juste **Tenant → Sensors** directement.

### Architecture Principles

- **Microservices**: 4 services métier autonomes et déployables indépendamment
- **Event-Driven**: Communication asynchrone via Kafka pour le découplage
- **API-First**: Contrats d'API clairs avec documentation OpenAPI
- **Cloud-Native**: Conçu pour le déploiement containerisé et Kubernetes
- **Multi-Tenant**: Isolation stricte des données entre tenants
- **Scalabilité Horizontale**: Tous les services sont stateless et scalables
- **Observabilité**: Logging, métriques et tracing distribué intégrés
- **Simplicité**: Focus sur l'essentiel (auth, ingestion, analytics, alertes)

### Technology Stack

**Backend:**
- Spring Boot 3.5.x (Java 21)
- Spring Cloud 2023.0.x (Gateway, Config, Netflix Eureka)
- Spring Data JPA / Spring Data MongoDB
- Apache Kafka (Message Broker)
- PostgreSQL (données relationnelles)
- TimescaleDB (time-series data)
- Redis (caching)
- Maven (build tool)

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
- Jaeger (distributed tracing)


## Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "External Clients"
        WEB[Angular Frontend]

    end
    
    subgraph "API Layer"
        GW[API Gateway<br/>Spring Cloud Gateway<br/>Port: 8080]
    end
    
    subgraph "Infrastructure Services"
        EUREKA[Service Discovery<br/>Eureka Server<br/>Port: 8761]
        CONFIG[Config Service<br/>Spring Cloud Config<br/>Port: 8888]
    end
    
    subgraph "Business Microservices - 4 Services"
        AUTH[Auth Service<br/>Users + Tenants + Sensors Metadata<br/>Port: 8081]
        INGEST[Ingestion Service<br/>IoT Data Collection<br/>Port: 8082]
        ANALYTICS[Analytics Service<br/>Aggregations + Anomalies<br/>Port: 8083]
        ALERT[Alert Service<br/>Alerts + Recommendations<br/>Port: 8084]
    end
    
    subgraph "Message Broker"
        KAFKA[Apache Kafka<br/>Topics: sensor-data, anomalies, alerts]
    end
    
    subgraph "Data Layer"
        TSDB[(TimescaleDB<br/>Time-Series Data)]
        PGDB[(PostgreSQL<br/>Auth + Alerts)]
        MONGO[(MongoDB<br/>Analytics Results)]
        REDIS[(Redis<br/>Cache)]
    end
    
    WEB -->|HTTPS| GW

    
    GW --> AUTH
    GW --> INGEST
    GW --> ANALYTICS
    GW --> ALERT
    
    AUTH --> EUREKA
    INGEST --> EUREKA
    ANALYTICS --> EUREKA
    ALERT --> EUREKA
    GW --> EUREKA
    
    AUTH --> CONFIG
    INGEST --> CONFIG
    ANALYTICS --> CONFIG
    ALERT --> CONFIG
    
    INGEST -->|Publish| KAFKA
    ANALYTICS -->|Subscribe| KAFKA
    ALERT -->|Subscribe| KAFKA
    
    AUTH --> PGDB
    AUTH --> REDIS
    INGEST --> TSDB
    INGEST --> AUTH
    ANALYTICS --> MONGO
    ANALYTICS --> TSDB
    ANALYTICS --> REDIS
    ALERT --> PGDB
```

### Monorepo Structure

```
smart-energy-management-system/
├── pom.xml (parent POM)
├── docker-compose.yml
├── README.md
├── .gitignore
│
├── infrastructure/
│   ├── api-gateway/
│   │   ├── src/
│   │   └── pom.xml
│   ├── config-service/
│   │   ├── src/
│   │   └── pom.xml
│   ├── eureka-server/
│   │   ├── src/
│   │   └── pom.xml
│   └── config-repo/ (Git repo for configurations)
│
├── services/
│   ├── auth-service/
│   │   ├── src/
│   │   └── pom.xml
│   ├── ingestion-service/
│   │   ├── src/
│   │   └── pom.xml
│   ├── analytics-service/
│   │   ├── src/
│   │   └── pom.xml
│   └── alert-service/
│       ├── src/
│       └── pom.xml
│
├── frontend/
│   ├── angular-app/
│   │   ├── src/
│   │   ├── package.json
│   │   └── angular.json
│
├── shared/
│   ├── common-lib/ (shared DTOs, utilities)
│   │   ├── src/
│   │   └── pom.xml
│
└── deployment/
    ├── kubernetes/
    │   ├── namespaces/
    │   ├── services/
    │   └── deployments/
    └── docker/
        └── Dockerfiles
```


## Components and Interfaces

### 1. API Gateway (Spring Cloud Gateway)

**Responsibilities:**
- Point d'entrée unique pour toutes les requêtes externes
- Routage vers les microservices
- Authentication & Authorization (JWT validation)
- Rate limiting, Circuit breaker, CORS

**Routes:**
```yaml
/api/v1/auth/** → auth-service
/api/v1/ingestion/** → ingestion-service
/api/v1/analytics/** → analytics-service
/api/v1/alerts/** → alert-service
```

**Security:**
- JWT avec RSA-256 signature
- Roles: ADMIN, MANAGER, ANALYST, VIEWER
- Tenant context extraction from JWT claims

---

### 2. Config Service (Spring Cloud Config)

**Responsibilities:**
- Gestion centralisée des configurations
- Support multi-environnement (dev, staging, prod)
- Encryption des secrets
- Refresh dynamique des configurations

**Configuration Structure:**
```
config-repo/
├── application.yml (default)
├── application-dev.yml
├── application-prod.yml
├── auth-service.yml
├── ingestion-service.yml
├── analytics-service.yml
└── alert-service.yml
```

---

### 3. Service Discovery (Eureka Server)

**Responsibilities:**
- Registry des microservices
- Health checking
- Load balancing côté client
- Service discovery dynamique

---


### 4. Auth Service (Users + Tenants + Sensors Metadata)

**Responsibilities:**
- ✅ Authentification et autorisation (JWT)
- ✅ Gestion des utilisateurs et rôles
- ✅ Gestion des tenants (multi-tenant)
- ✅ Gestion des sensors metadata (liste simplifiée)
- ✅ Refresh token mechanism
- ✅ Password management (reset, change)

**REST API Endpoints:**

```
# Authentication
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
GET  /api/v1/auth/me
PUT  /api/v1/auth/change-password

# User Management (Admin only)
GET    /api/v1/auth/users
GET    /api/v1/auth/users/{id}
PUT    /api/v1/auth/users/{id}
DELETE /api/v1/auth/users/{id}
PUT    /api/v1/auth/users/{id}/roles

# Tenant Management (Admin only)
POST   /api/v1/auth/tenants
GET    /api/v1/auth/tenants/{id}
PUT    /api/v1/auth/tenants/{id}
DELETE /api/v1/auth/tenants/{id}
GET    /api/v1/auth/tenants

# Sensor Metadata Management
POST   /api/v1/auth/sensors
GET    /api/v1/auth/sensors/{id}
PUT    /api/v1/auth/sensors/{id}
DELETE /api/v1/auth/sensors/{id}
GET    /api/v1/auth/sensors?tenantId=xxx
GET    /api/v1/auth/tenants/{tenantId}/sensors
```

**Data Model:**

```java
@Entity
@Table(name = "users")
public class User {
    @Id
    private String id;
    @Column(nullable = false, unique = true)
    private String email;
    @Column(nullable = false)
    private String passwordHash;
    @Column(nullable = false)
    private String tenantId;
    private String firstName;
    private String lastName;
    @ElementCollection(fetch = FetchType.EAGER)
    private Set<UserRole> roles;
    private UserStatus status;
    private Instant lastLoginAt;
    private Instant createdAt;
    private Instant updatedAt;
}

@Entity
@Table(name = "tenants")
public class Tenant {
    @Id
    private String id;
    private String name;
    private String contactEmail;
    private Map<String, String> settings;
    private Instant createdAt;
    private Instant updatedAt;
}

@Entity
@Table(name = "sensors")
public class Sensor {
    @Id
    private String id;
    @Column(nullable = false)
    private String tenantId;
    private String name;
    private String description;
    private SensorType type; // ELECTRICITY, TEMPERATURE, HUMIDITY, etc.
    private String unit; // kWh, °C, %, etc.
    private Double minValue;
    private Double maxValue;
    private SensorStatus status; // ACTIVE, INACTIVE, MAINTENANCE
    private String location; // Optional: simple text description
    private Integer samplingIntervalSeconds;
    private Instant createdAt;
    private Instant updatedAt;
}

@Entity
@Table(name = "refresh_tokens")
public class RefreshToken {
    @Id
    private String id;
    private String userId;
    private String token;
    private Instant expiresAt;
    private Instant createdAt;
    private Instant revokedAt;
}

public enum UserRole {
    ADMIN, MANAGER, ANALYST, VIEWER
}

public enum SensorStatus {
    ACTIVE, INACTIVE, MAINTENANCE
}

public enum SensorType {
    ELECTRICITY, TEMPERATURE, HUMIDITY, PRESSURE, CO2
}
```

**JWT Token Provider:**

```java
@Service
public class JwtTokenProvider {
    private final RSAPrivateKey privateKey;
    private final RSAPublicKey publicKey;
    private final long accessTokenValidityMs = 3600000; // 1 hour
    
    public String generateAccessToken(User user) {
        return JWT.create()
            .withSubject(user.getId())
            .withClaim("email", user.getEmail())
            .withClaim("tenantId", user.getTenantId())
            .withClaim("roles", user.getRoles().stream()
                .map(Enum::name)
                .collect(Collectors.toList()))
            .withIssuedAt(Date.from(Instant.now()))
            .withExpiresAt(Date.from(Instant.now().plusMillis(accessTokenValidityMs)))
            .sign(Algorithm.RSA256(publicKey, privateKey));
    }
    
    public boolean validateToken(String token) {
        try {
            JWTVerifier verifier = JWT.require(Algorithm.RSA256(publicKey, privateKey)).build();
            verifier.verify(token);
            return true;
        } catch (JWTVerificationException e) {
            return false;
        }
    }
}
```

**Caching Strategy:**
- Redis cache for user sessions (TTL: token expiry)
- Redis cache for sensor metadata (TTL: 1 hour)
- Cache key patterns: `auth:user:{userId}`, `auth:sensor:{sensorId}`

**Dependencies:**
- Spring Boot Web, Spring Security
- Spring Data JPA, PostgreSQL
- Spring Cache + Redis
- java-jwt (JWT library)
- Spring Cloud Eureka Client

---


### 5. Ingestion Service

**Responsibilities:**
- Réception des données de capteurs IoT
- Validation des payloads
- Persistence dans TimescaleDB
- Publication vers Kafka pour traitement asynchrone
- Gestion du buffering en cas de surcharge

**REST API Endpoints:**

```
POST /api/v1/ingestion/sensor-data
- Body: SensorDataDTO
- Response: 202 Accepted

POST /api/v1/ingestion/sensor-data/batch
- Body: List<SensorDataDTO>
- Response: 202 Accepted

GET /api/v1/ingestion/health
- Response: HealthStatus
```

**Data Model:**

```java
@Entity
@Table(name = "sensor_readings")
@Hypertable(timeColumnName = "timestamp")
public class SensorReading {
    @Id
    private UUID id;
    @Column(nullable = false)
    private String tenantId;
    @Column(nullable = false)
    private String sensorId;
    @Column(nullable = false)
    private Instant timestamp;
    @Column(nullable = false)
    private Double value;
    @Column(nullable = false)
    private String unit;
    @Column
    private Map<String, String> metadata;
    @Column(nullable = false)
    private Instant ingestedAt;
}
```

**Kafka Producer:**
- Topic: `sensor-data-raw`
- Key: sensorId (for partitioning)
- Value: SensorDataEvent (Avro schema)
- Acks: all (durability)
- Compression: snappy

**Validation Rules:**
- Timestamp not in future
- Timestamp not older than 24 hours
- Value within configured min/max range
- Sensor exists (call Auth Service)
- Tenant context matches

**Performance Optimizations:**
- Batch inserts to TimescaleDB
- Connection pooling (HikariCP)
- Async Kafka publishing
- In-memory buffer with overflow to disk

**Dependencies:**
- Spring Boot Web
- Spring Data JPA
- TimescaleDB JDBC driver
- Spring Kafka
- Spring Cloud Eureka Client
- Spring Cloud OpenFeign (call Auth Service)

---


### 6. Analytics Service

**Responsibilities:**
- Consommation des données de capteurs depuis Kafka
- Calcul des agrégations en temps réel
- Détection d'anomalies
- Calcul des KPIs énergétiques
- Stockage des résultats d'analyse
- APIs de requête pour les données agrégées

**Kafka Consumer:**
- Topic: `sensor-data-raw`
- Consumer Group: `analytics-service-group`
- Processing: Stream processing avec Kafka Streams

**REST API Endpoints:**

```
GET /api/v1/analytics/consumption
  ?tenantId=xxx
  &sensorId=xxx (optional)
  &from=2024-01-01T00:00:00Z
  &to=2024-01-31T23:59:59Z
  &granularity=hourly|daily|weekly|monthly

GET /api/v1/analytics/kpis/{tenantId}
  ?sensorId=xxx (optional)

GET /api/v1/analytics/trends/{tenantId}
  ?period=7d|30d|90d

GET /api/v1/analytics/comparison
  ?tenantId=xxx
  &sensorId1=xxx
  &sensorId2=xxx
  &from=xxx
  &to=xxx
```

**Data Model (MongoDB):**

```java
@Document(collection = "aggregations")
public class EnergyAggregation {
    @Id
    private String id;
    private String tenantId;
    private String sensorId;
    private Instant windowStart;
    private Instant windowEnd;
    private String granularity; // hourly, daily, weekly, monthly
    private Double totalConsumption;
    private Double avgConsumption;
    private Double minConsumption;
    private Double maxConsumption;
    private Long readingCount;
    private Instant computedAt;
}

@Document(collection = "kpis")
public class EnergyKPI {
    @Id
    private String id;
    private String tenantId;
    private String sensorId;
    private Instant periodStart;
    private Instant periodEnd;
    private Double totalConsumption;
    private Double avgDailyConsumption;
    private Double peakConsumption;
    private Instant peakTime;
    private Double trendPercentage; // vs previous period
    private Instant computedAt;
}

@Document(collection = "anomalies")
public class Anomaly {
    @Id
    private String id;
    private String tenantId;
    private String sensorId;
    private Instant timestamp;
    private Double actualValue;
    private Double expectedValue;
    private Double zScore;
    private String severity; // LOW, MEDIUM, HIGH, CRITICAL
    private Instant detectedAt;
}
```

**Anomaly Detection:**

```java
@Service
public class AnomalyDetectionService {
    public Optional<Anomaly> detectAnomaly(SensorReading reading) {
        // Get historical baseline
        Statistics baseline = getBaseline(
            reading.getSensorId(),
            reading.getTimestamp().getDayOfWeek(),
            reading.getTimestamp().getHour()
        );
        
        // Z-score calculation
        double zScore = (reading.getValue() - baseline.getMean()) / baseline.getStdDev();
        
        // Threshold check (configurable, e.g., 3.0)
        if (Math.abs(zScore) > anomalyThreshold) {
            return Optional.of(createAnomaly(reading, zScore));
        }
        
        return Optional.empty();
    }
}
```

**Kafka Producer:**
- Topic: `anomalies`
- Events: AnomalyDetected
- Consumed by Alert Service

**Dependencies:**
- Spring Boot Web
- Spring Kafka / Kafka Streams
- Spring Data MongoDB
- TimescaleDB (read queries)
- Redis (caching)
- Spring Cloud Eureka Client

---


### 7. Alert Service

**Responsibilities:**
- Consommation des anomalies depuis Kafka
- Évaluation des règles d'alerte
- Création et gestion des alertes
- Notifications multi-canal
- Génération de recommandations d'optimisation
- Gestion du cycle de vie des alertes

**Kafka Consumer:**
- Topic: `anomalies`
- Consumer Group: `alert-service-group`

**REST API Endpoints:**

```
# Alert Rules
POST   /api/v1/alerts/rules
GET    /api/v1/alerts/rules/{id}
PUT    /api/v1/alerts/rules/{id}
DELETE /api/v1/alerts/rules/{id}
GET    /api/v1/alerts/rules?tenantId=xxx

# Alerts
GET    /api/v1/alerts
  ?tenantId=xxx
  &status=new|acknowledged|resolved|dismissed
  &severity=critical|high|medium|low
  &from=xxx
  &to=xxx

GET    /api/v1/alerts/{id}
PUT    /api/v1/alerts/{id}/acknowledge
PUT    /api/v1/alerts/{id}/resolve
PUT    /api/v1/alerts/{id}/dismiss

# Recommendations
GET    /api/v1/alerts/recommendations/{tenantId}
GET    /api/v1/alerts/recommendations/{id}
```

**Data Model:**

```java
@Entity
@Table(name = "alert_rules")
public class AlertRule {
    @Id
    private String id;
    private String tenantId;
    private String name;
    private String description;
    private boolean enabled;
    private String sensorId; // null = all sensors
    private AlertConditionType conditionType; // THRESHOLD, ANOMALY
    private Double thresholdValue;
    private String thresholdOperator; // GT, LT, EQ
    private AlertSeverity severity;
    private List<NotificationChannel> channels; // EMAIL, SMS, WEBHOOK, IN_APP
    private Integer cooldownMinutes;
    private Instant createdAt;
}

@Entity
@Table(name = "alerts")
public class Alert {
    @Id
    private String id;
    private String tenantId;
    private String ruleId;
    private AlertSeverity severity;
    private AlertStatus status; // NEW, ACKNOWLEDGED, RESOLVED, DISMISSED
    private String sensorId;
    private String sensorName;
    private String title;
    private String description;
    private Map<String, Object> context;
    private Instant triggeredAt;
    private Instant acknowledgedAt;
    private String acknowledgedBy;
    private Instant resolvedAt;
    private String resolvedBy;
}

@Entity
@Table(name = "optimization_recommendations")
public class OptimizationRecommendation {
    @Id
    private String id;
    private String tenantId;
    private String alertId;
    private String sensorId;
    private RecommendationType type;
    private String title;
    private String description;
    private List<String> actionSteps;
    private Double estimatedSavingsKwh;
    private Double estimatedSavingsPercent;
    private RecommendationPriority priority;
    private RecommendationStatus status;
    private Instant createdAt;
}
```

**Notification Service:**

```java
@Service
public class NotificationService {
    public void sendNotifications(Alert alert, List<NotificationChannel> channels) {
        for (NotificationChannel channel : channels) {
            switch (channel) {
                case EMAIL -> sendEmailNotification(alert);
                case SMS -> sendSmsNotification(alert);
                case WEBHOOK -> sendWebhookNotification(alert);
                case IN_APP -> sendInAppNotification(alert);
            }
        }
    }
}
```

**Dependencies:**
- Spring Boot Web
- Spring Data JPA, PostgreSQL
- Spring Kafka
- Spring Mail (email notifications)
- Spring Cloud Eureka Client

---


### 8. Angular Frontend

**Architecture:**
- Feature-based module structure avec lazy loading
- NgRx pour state management
- Reactive programming avec RxJS
- Angular Material / PrimeNG pour UI

**Module Structure:**

```
src/app/
├── core/ (auth, services, interceptors)
├── shared/ (components, pipes, models)
├── features/
│   ├── auth/ (login, register, forgot-password)
│   ├── dashboard/ (overview, consumption-chart, kpi-cards, recent-alerts)
│   ├── sensors/ (sensor-list, sensor-form, sensor-detail)
│   ├── analytics/ (consumption-analysis, trend-analysis, comparison)
│   ├── alerts/ (alert-list, alert-detail, alert-rules, recommendations)
│   └── admin/ (user-management, tenant-management, system-settings)
└── layout/ (header, sidebar, footer)
```

**Key Services:**

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/v1/auth/login', credentials)
      .pipe(tap(response => {
        localStorage.setItem('jwt_token', response.token);
        localStorage.setItem('refresh_token', response.refreshToken);
      }));
  }
  
  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
    return this.http.post<AuthResponse>('/api/v1/auth/refresh', { refreshToken });
  }
}

@Injectable({ providedIn: 'root' })
export class SensorService {
  getSensors(tenantId: string): Observable<Sensor[]> {
    return this.http.get<Sensor[]>(`/api/v1/auth/tenants/${tenantId}/sensors`);
  }
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  getConsumption(params: ConsumptionQueryParams): Observable<ConsumptionData[]> {
    return this.http.get<ConsumptionData[]>('/api/v1/analytics/consumption', { params });
  }
}
```

**Dependencies:**
- Angular 17+, Angular Material / PrimeNG
- NgRx (Store, Effects, Entity)
- RxJS, Chart.js
- ngx-translate (i18n)

---


## Data Models

### Domain Model Diagram (Simplified)

```mermaid
erDiagram
    USER ||--o{ REFRESH_TOKEN : has
    USER }o--|| TENANT : belongs_to
    USER ||--o{ USER_ROLE : has
    
    TENANT ||--o{ SENSOR : owns
    SENSOR ||--o{ SENSOR_READING : generates
    SENSOR_READING ||--o{ ANOMALY : triggers
    ANOMALY ||--o{ ALERT : creates
    ALERT ||--o{ RECOMMENDATION : generates
    TENANT ||--o{ ALERT_RULE : defines
    
    USER {
        string id PK
        string email
        string passwordHash
        string tenantId FK
        string firstName
        string lastName
        enum status
        timestamp lastLoginAt
    }
    
    TENANT {
        string id PK
        string name
        string contactEmail
        jsonb settings
        timestamp createdAt
    }
    
    SENSOR {
        string id PK
        string tenantId FK
        string name
        enum type
        string unit
        double minValue
        double maxValue
        enum status
        string location
        int samplingIntervalSeconds
    }
    
    SENSOR_READING {
        uuid id PK
        string tenantId
        string sensorId FK
        timestamp timestamp
        double value
        string unit
        jsonb metadata
        timestamp ingestedAt
    }
    
    ANOMALY {
        string id PK
        string tenantId
        string sensorId FK
        timestamp timestamp
        double actualValue
        double expectedValue
        double zScore
        string severity
        timestamp detectedAt
    }
    
    ALERT {
        string id PK
        string tenantId
        string ruleId FK
        enum severity
        enum status
        string sensorId
        string title
        string description
        jsonb context
        timestamp triggeredAt
    }
    
    ALERT_RULE {
        string id PK
        string tenantId FK
        string name
        boolean enabled
        string sensorId
        enum conditionType
        double thresholdValue
        enum severity
        jsonb channels
        int cooldownMinutes
    }
```

### Database Schema Details

**PostgreSQL (Auth Service):**

```sql
-- Users
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    tenant_id VARCHAR(50) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    last_login_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_tenant ON users(tenant_id);

-- User Roles
CREATE TABLE user_roles (
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,
    PRIMARY KEY (user_id, role)
);

-- Tenants
CREATE TABLE tenants (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    settings JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Sensors
CREATE TABLE sensors (
    id VARCHAR(50) PRIMARY KEY,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    min_value DECIMAL(15,4),
    max_value DECIMAL(15,4),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    location VARCHAR(255),
    sampling_interval_seconds INT NOT NULL DEFAULT 60,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sensors_tenant ON sensors(tenant_id);
CREATE INDEX idx_sensors_status ON sensors(status);

-- Refresh Tokens
CREATE TABLE refresh_tokens (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
```

**TimescaleDB (Ingestion Service):**

```sql
-- Sensor Readings (Hypertable)
CREATE TABLE sensor_readings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    sensor_id VARCHAR(50) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    value DOUBLE PRECISION NOT NULL,
    unit VARCHAR(20) NOT NULL,
    metadata JSONB,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Convert to hypertable
SELECT create_hypertable('sensor_readings', 'timestamp');

-- Indexes
CREATE INDEX idx_sensor_readings_tenant ON sensor_readings(tenant_id, timestamp DESC);
CREATE INDEX idx_sensor_readings_sensor ON sensor_readings(sensor_id, timestamp DESC);

-- Compression policy (compress data older than 7 days)
ALTER TABLE sensor_readings SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'tenant_id, sensor_id'
);

SELECT add_compression_policy('sensor_readings', INTERVAL '7 days');

-- Retention policy (drop data older than 2 years)
SELECT add_retention_policy('sensor_readings', INTERVAL '2 years');

-- Continuous aggregates for performance
CREATE MATERIALIZED VIEW sensor_readings_hourly
WITH (timescaledb.continuous) AS
SELECT
    tenant_id,
    sensor_id,
    time_bucket('1 hour', timestamp) AS bucket,
    AVG(value) AS avg_value,
    MIN(value) AS min_value,
    MAX(value) AS max_value,
    SUM(value) AS sum_value,
    COUNT(*) AS reading_count
FROM sensor_readings
GROUP BY tenant_id, sensor_id, bucket;
```

**PostgreSQL (Alert Service):**

```sql
-- Alert Rules
CREATE TABLE alert_rules (
    id VARCHAR(50) PRIMARY KEY,
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    enabled BOOLEAN NOT NULL DEFAULT true,
    sensor_id VARCHAR(50),
    condition_type VARCHAR(50) NOT NULL,
    threshold_value DECIMAL(15,4),
    threshold_operator VARCHAR(10),
    severity VARCHAR(20) NOT NULL,
    channels JSONB NOT NULL,
    cooldown_minutes INT NOT NULL DEFAULT 60,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_alert_rules_tenant ON alert_rules(tenant_id);

-- Alerts
CREATE TABLE alerts (
    id VARCHAR(50) PRIMARY KEY,
    tenant_id VARCHAR(50) NOT NULL,
    rule_id VARCHAR(50) REFERENCES alert_rules(id),
    severity VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW',
    sensor_id VARCHAR(50) NOT NULL,
    sensor_name VARCHAR(255),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    context JSONB,
    triggered_at TIMESTAMP NOT NULL,
    acknowledged_at TIMESTAMP,
    acknowledged_by VARCHAR(100),
    resolved_at TIMESTAMP,
    resolved_by VARCHAR(100)
);

CREATE INDEX idx_alerts_tenant ON alerts(tenant_id);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_triggered ON alerts(triggered_at DESC);
```

**MongoDB (Analytics Service):**

```javascript
// Aggregations Collection
db.createCollection("aggregations");
db.aggregations.createIndex({ "tenantId": 1, "sensorId": 1, "windowStart": -1 });
db.aggregations.createIndex({ "windowStart": 1 }, { expireAfterSeconds: 63072000 }); // 2 years TTL

// KPIs Collection
db.createCollection("kpis");
db.kpis.createIndex({ "tenantId": 1, "sensorId": 1, "periodStart": -1 });

// Anomalies Collection
db.createCollection("anomalies");
db.anomalies.createIndex({ "tenantId": 1, "sensorId": 1, "detectedAt": -1 });
```

---


## Error Handling

### Exception Hierarchy

```java
public abstract class SemsException extends RuntimeException {
    private final String errorCode;
    private final HttpStatus httpStatus;
}

public class ResourceNotFoundException extends SemsException {
    public ResourceNotFoundException(String resourceType, String resourceId) {
        super("RESOURCE_NOT_FOUND", 
              String.format("%s with id %s not found", resourceType, resourceId),
              HttpStatus.NOT_FOUND);
    }
}

public class ValidationException extends SemsException {
    private final List<ValidationError> errors;
}

public class TenantIsolationException extends SemsException {
    // Thrown when tenant context mismatch
}
```

### Global Exception Handler

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(SemsException.class)
    public ResponseEntity<ErrorResponse> handleSemsException(SemsException ex, HttpServletRequest request) {
        String correlationId = request.getHeader("X-Correlation-ID");
        log.error("SEMS Exception: code={}, correlationId={}", ex.getErrorCode(), correlationId, ex);
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(Instant.now())
            .status(ex.getHttpStatus().value())
            .errorCode(ex.getErrorCode())
            .message(ex.getMessage())
            .path(request.getRequestURI())
            .correlationId(correlationId)
            .build();
        
        return ResponseEntity.status(ex.getHttpStatus()).body(response);
    }
}
```

### Circuit Breaker & Retry

```java
@Configuration
public class ResilienceConfig {
    @Bean
    public Customizer<Resilience4JCircuitBreakerFactory> defaultCustomizer() {
        return factory -> factory.configureDefault(id -> new Resilience4JConfigBuilder(id)
            .circuitBreakerConfig(CircuitBreakerConfig.custom()
                .slidingWindowSize(10)
                .failureRateThreshold(50)
                .waitDurationInOpenState(Duration.ofSeconds(30))
                .build())
            .timeLimiterConfig(TimeLimiterConfig.custom()
                .timeoutDuration(Duration.ofSeconds(5))
                .build())
            .build());
    }
}
```

---

## Testing Strategy

### Unit Testing

```java
@ExtendWith(MockitoExtension.class)
class SensorDataValidatorTest {
    @Mock
    private AuthServiceClient authServiceClient;
    
    @InjectMocks
    private SensorDataValidator validator;
    
    @Test
    void shouldValidateValidSensorData() {
        SensorDataDTO data = SensorDataDTO.builder()
            .sensorId("sensor-123")
            .timestamp(Instant.now())
            .value(100.5)
            .unit("kWh")
            .build();
        
        when(authServiceClient.sensorExists("sensor-123")).thenReturn(true);
        
        ValidationResult result = validator.validate(data);
        
        assertTrue(result.isValid());
    }
}
```

### Integration Testing

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class IngestionServiceIntegrationTest {
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("timescale/timescaledb:latest-pg15");
    
    @Container
    static KafkaContainer kafka = new KafkaContainer(DockerImageName.parse("confluentinc/cp-kafka:7.5.0"));
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Test
    void shouldIngestSensorData() {
        SensorDataDTO data = SensorDataDTO.builder()
            .sensorId("sensor-123")
            .timestamp(Instant.now())
            .value(100.5)
            .unit("kWh")
            .build();
        
        ResponseEntity<Void> response = restTemplate.postForEntity(
            "/api/v1/ingestion/sensor-data",
            data,
            Void.class
        );
        
        assertEquals(HttpStatus.ACCEPTED, response.getStatusCode());
    }
}
```

### E2E Testing (Cypress)

```typescript
describe('Energy Dashboard', () => {
  beforeEach(() => {
    cy.login('admin@example.com', 'password');
    cy.visit('/dashboard');
  });

  it('should display energy consumption chart', () => {
    cy.get('[data-cy=consumption-chart]').should('be.visible');
    cy.get('[data-cy=consumption-chart] canvas').should('exist');
  });

  it('should show active alerts', () => {
    cy.get('[data-cy=alerts-widget]').should('be.visible');
    cy.get('[data-cy=alert-item]').should('have.length.greaterThan', 0);
  });
});
```

---


## Security

### Authentication & Authorization

**JWT Token Structure:**

```json
{
  "sub": "user-123",
  "email": "user@example.com",
  "tenantId": "tenant-456",
  "roles": ["ADMIN", "MANAGER"],
  "iat": 1704067200,
  "exp": 1704153600
}
```

**Spring Security Configuration:**

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers("/api/v1/auth/login", "/api/v1/auth/register").permitAll()
                .requestMatchers("/api/v1/auth/users/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/auth/sensors/**").hasAnyRole("ADMIN", "MANAGER")
                .requestMatchers("/api/v1/analytics/**").hasAnyRole("ADMIN", "MANAGER", "ANALYST")
                .requestMatchers("/api/v1/alerts/**").hasAnyRole("ADMIN", "MANAGER")
                .requestMatchers("/api/v1/ingestion/**").authenticated()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
```

### Multi-Tenant Isolation

**Tenant Context:**

```java
public class TenantContext {
    private static final ThreadLocal<String> currentTenant = new ThreadLocal<>();
    
    public static void setCurrentTenant(String tenantId) {
        currentTenant.set(tenantId);
    }
    
    public static String getCurrentTenant() {
        return currentTenant.get();
    }
    
    public static void clear() {
        currentTenant.remove();
    }
}

@Aspect
@Component
public class TenantIsolationAspect {
    @Before("@annotation(org.springframework.web.bind.annotation.RequestMapping)")
    public void validateTenantAccess(JoinPoint joinPoint) {
        String currentTenant = TenantContext.getCurrentTenant();
        if (currentTenant == null) {
            throw new TenantIsolationException("Tenant context not set");
        }
        
        // Validate tenant access for the requested resource
        Object[] args = joinPoint.getArgs();
        for (Object arg : args) {
            if (arg instanceof TenantAware) {
                TenantAware entity = (TenantAware) arg;
                if (!currentTenant.equals(entity.getTenantId())) {
                    throw new TenantIsolationException("Access denied: tenant mismatch");
                }
            }
        }
    }
}
```

### Data Encryption

- **At Rest**: Database encryption (PostgreSQL, MongoDB, TimescaleDB)
- **In Transit**: TLS 1.3 for all external communications
- **Sensitive Fields**: Password hashing with BCrypt, encrypted tokens

---


## Deployment

### Docker Configuration

**Dockerfile (Microservice):**

```dockerfile
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar

RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

EXPOSE 8080

ENTRYPOINT ["java", \
    "-XX:+UseContainerSupport", \
    "-XX:MaxRAMPercentage=75.0", \
    "-jar", \
    "app.jar"]
```

**Docker Compose (Development):**

```yaml
version: '3.8'

services:
  # Infrastructure
  postgres:
    image: timescale/timescaledb:latest-pg15
    environment:
      POSTGRES_DB: sems
      POSTGRES_USER: sems
      POSTGRES_PASSWORD: sems123
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data

  mongodb:
    image: mongo:7
    environment:
      MONGO_INITDB_ROOT_USERNAME: sems
      MONGO_INITDB_ROOT_PASSWORD: sems123
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
    ports:
      - "9092:9092"
    depends_on:
      - zookeeper

  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181

  # Infrastructure Services
  eureka-server:
    build: ./infrastructure/eureka-server
    ports:
      - "8761:8761"

  config-service:
    build: ./infrastructure/config-service
    ports:
      - "8888:8888"
    environment:
      EUREKA_CLIENT_SERVICEURL_DEFAULTZONE: http://eureka-server:8761/eureka/

  api-gateway:
    build: ./infrastructure/api-gateway
    ports:
      - "8080:8080"
    environment:
      EUREKA_CLIENT_SERVICEURL_DEFAULTZONE: http://eureka-server:8761/eureka/
    depends_on:
      - eureka-server
      - config-service

  # Business Services
  auth-service:
    build: ./services/auth-service
    ports:
      - "8081:8081"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/sems
      SPRING_REDIS_HOST: redis
      EUREKA_CLIENT_SERVICEURL_DEFAULTZONE: http://eureka-server:8761/eureka/
    depends_on:
      - postgres
      - redis
      - eureka-server

  ingestion-service:
    build: ./services/ingestion-service
    ports:
      - "8082:8082"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/sems
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
      EUREKA_CLIENT_SERVICEURL_DEFAULTZONE: http://eureka-server:8761/eureka/
    depends_on:
      - postgres
      - kafka
      - eureka-server

  analytics-service:
    build: ./services/analytics-service
    ports:
      - "8083:8083"
    environment:
      SPRING_DATA_MONGODB_URI: mongodb://sems:sems123@mongodb:27017/sems
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
      EUREKA_CLIENT_SERVICEURL_DEFAULTZONE: http://eureka-server:8761/eureka/
    depends_on:
      - mongodb
      - kafka
      - eureka-server

  alert-service:
    build: ./services/alert-service
    ports:
      - "8084:8084"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/sems
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
      EUREKA_CLIENT_SERVICEURL_DEFAULTZONE: http://eureka-server:8761/eureka/
    depends_on:
      - postgres
      - kafka
      - eureka-server

  # Frontend
  angular-frontend:
    build: ./frontend/angular-app
    ports:
      - "4200:80"
    depends_on:
      - api-gateway

volumes:
  postgres-data:
  mongo-data:
```

### Kubernetes Deployment

**Deployment (Auth Service):**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
  namespace: sems-prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      containers:
      - name: auth-service
        image: sems/auth-service:1.0.0
        ports:
        - containerPort: 8081
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "prod"
        - name: EUREKA_CLIENT_SERVICEURL_DEFAULTZONE
          valueFrom:
            configMapKeyRef:
              name: sems-config
              key: EUREKA_SERVER_URL
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /actuator/health/liveness
            port: 8081
          initialDelaySeconds: 60
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /actuator/health/readiness
            port: 8081
          initialDelaySeconds: 30
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: auth-service
  namespace: sems-prod
spec:
  selector:
    app: auth-service
  ports:
  - port: 8081
    targetPort: 8081
  type: ClusterIP
```

**HorizontalPodAutoscaler:**

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: auth-service-hpa
  namespace: sems-prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: auth-service
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

**Ingress:**

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: sems-ingress
  namespace: sems-prod
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/rate-limit: "100"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - sems.example.com
    secretName: sems-tls
  rules:
  - host: sems.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: api-gateway
            port:
              number: 8080
      - path: /
        pathType: Prefix
        backend:
          service:
            name: angular-frontend
            port:
              number: 80
```

---

## External IoT Data Simulation

**Note:** Le simulateur IoT n'est PAS un service du système. Les données de capteurs seront générées et envoyées via:

**Options de simulation:**

1. **Scripts locaux** (Python, Node.js, etc.)
2. **Cloud Functions** (AWS Lambda, Azure Functions, Google Cloud Functions)
3. **Services externes de simulation IoT**

**Exemple de script Python simple:**

```python
import requests
import random
import time
from datetime import datetime

INGESTION_URL = "http://localhost:8080/api/v1/ingestion/sensor-data"
SENSORS = ["sensor-001", "sensor-002", "sensor-003"]

def generate_reading(sensor_id):
    return {
        "sensorId": sensor_id,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "value": random.uniform(50, 200),
        "unit": "kWh"
    }

while True:
    for sensor_id in SENSORS:
        reading = generate_reading(sensor_id)
        response = requests.post(INGESTION_URL, json=reading)
        print(f"Sent {sensor_id}: {response.status_code}")
    
    time.sleep(60)  # Send every minute
```

---

## Summary

Cette architecture simplifiée se concentre sur l'essentiel :

**4 Services Métier:**
1. **Auth Service** : Users + Tenants + Sensors metadata
2. **Ingestion Service** : Collecte des données IoT
3. **Analytics Service** : Agrégations + Détection d'anomalies
4. **Alert Service** : Alertes + Recommandations

**Avantages:**
- ✅ Architecture simple et maintenable
- ✅ Pas de complexité inutile (Building/Zone/Device supprimés)
- ✅ Focus sur les fonctionnalités core (ingestion, analytics, alertes)
- ✅ Scalable horizontalement
- ✅ Multi-tenant avec isolation stricte
- ✅ Event-driven avec Kafka
- ✅ Production-ready avec monitoring, logging, tracing

**Technologies:**
- Backend: Spring Boot 3.x, Kafka, PostgreSQL, TimescaleDB, MongoDB, Redis
- Frontend: Angular 17+, NgRx, Angular Material
- Infrastructure: Docker, Kubernetes, Eureka, Spring Cloud Gateway
