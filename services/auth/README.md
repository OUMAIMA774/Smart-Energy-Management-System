# Auth Service - Smart Energy Management System

## Overview

The Auth Service is the authentication and authorization hub for the Smart Energy Management System. It manages:

- **User Authentication**: JWT-based authentication with RSA-256 tokens
- **User Management**: CRUD operations for users with role-based access control
- **Tenant Management**: Multi-tenant support with tenant isolation
- **Sensor Metadata**: Sensor registration and management linked to tenants
- **Session Management**: Redis-based session caching
- **Password Management**: Secure password reset with BCrypt hashing

## Architecture

```
┌──────────────────────────┐
│     API Gateway          │
│       Port: 8080         │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│     Auth Service         │
│       Port: 8081         │
├──────────────────────────┤
│ • JWT Authentication     │
│ • User Management        │
│ • Tenant Management      │
│ • Sensor Metadata        │
│ • Redis Caching          │
└────┬────────────┬────────┘
     │            │
     ▼            ▼
┌─────────┐  ┌────────┐
│PostgreSQL│  │ Redis  │
│ Port:5432│  │Port:6379│
└─────────┘  └────────┘
```

## Features

### 1. User Roles

- **ADMIN**: Full system access, user/tenant management
- **MANAGER**: Tenant-level management, sensor configuration
- **ANALYST**: Data analysis, read-only access to analytics
- **VIEWER**: Read-only access to dashboards

### 2. Security

- **JWT Tokens**: RSA-256 signed tokens with 24-hour expiration
- **Refresh Tokens**: 7-day refresh tokens for session extension
- **Password Hashing**: BCrypt with configurable strength
- **Password Reset**: Time-limited reset tokens (1 hour)

### 3. Multi-Tenancy

- **Tenant Isolation**: All data isolated by tenant ID
- **Sensor Ownership**: Sensors linked to tenants
- **Role Scoping**: User roles scoped to tenants

### 4. Caching

- **User Sessions**: Redis cache with token expiration
- **Sensor Metadata**: 1-hour cache for frequently accessed sensors
- **Cache Invalidation**: Automatic on updates

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    role VARCHAR(20) NOT NULL,
    tenant_id UUID NOT NULL,
    is_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    created_by VARCHAR(50),
    updated_by VARCHAR(50)
);
```

### Tenants Table
```sql
CREATE TABLE tenants (
    id UUID PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    created_by VARCHAR(50),
    updated_by VARCHAR(50)
);
```

### Sensors Table
```sql
CREATE TABLE sensors (
    id UUID PRIMARY KEY,
    sensor_id VARCHAR(50) UNIQUE NOT NULL,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    type VARCHAR(50) NOT NULL,
    location VARCHAR(255),
    status VARCHAR(20) NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);
```

### Refresh Tokens Table
```sql
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    token VARCHAR(255) UNIQUE NOT NULL,
    expiry_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL
);
```

### Password Reset Tokens Table
```sql
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    token VARCHAR(255) UNIQUE NOT NULL,
    expiry_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL
);
```

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `SERVER_PORT` | Service port | 8081 | No |
| `POSTGRES_HOST` | PostgreSQL host | localhost | No |
| `POSTGRES_PORT` | PostgreSQL port | 5432 | No |
| `POSTGRES_DB` | Database name | sems_auth | No |
| `POSTGRES_USER` | Database user | semsuser | No |
| `POSTGRES_PASSWORD` | Database password | semspass | Yes (prod) |
| `REDIS_HOST` | Redis host | localhost | No |
| `REDIS_PORT` | Redis port | 6379 | No |
| `REDIS_PASSWORD` | Redis password | - | No |
| `EUREKA_SERVER_URL` | Eureka server URL | http://localhost:8761/eureka/ | No |
| `JWT_SECRET` | JWT secret key | - | Yes (prod) |
| `JWT_EXPIRATION` | JWT expiration (ms) | 86400000 (24h) | No |
| `JWT_REFRESH_EXPIRATION` | Refresh token expiration (ms) | 604800000 (7d) | No |
| `CONFIG_SERVER_URI` | Config server URI | http://localhost:8888 | No |

## Running the Service

### Prerequisites

1. **PostgreSQL** running on port 5432
2. **Redis** running on port 6379
3. **Eureka Server** running on port 8761
4. **Config Service** running on port 8888

### Local Development

```powershell
# From project root
mvn clean install
cd services\auth
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Access the service at: http://localhost:8081

### Docker

```powershell
# Build image
docker build -t sems/auth-service:latest -f services/auth/Dockerfile .

# Run container
docker run -d `
  --name auth-service `
  -p 8081:8081 `
  -e SPRING_PROFILES_ACTIVE=dev `
  -e POSTGRES_HOST=postgres `
  -e POSTGRES_PASSWORD=semspass `
  -e REDIS_HOST=redis `
  -e EUREKA_SERVER_URL=http://eureka-server:8761/eureka/ `
  -e JWT_SECRET=your-256-bit-secret-key `
  sems/auth-service:latest
```

### Docker Compose

```powershell
# From project root
docker-compose up -d auth-service
```

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/auth/register` | Register new user | No |
| POST | `/api/v1/auth/login` | Login user | No |
| POST | `/api/v1/auth/refresh` | Refresh JWT token | Yes |
| POST | `/api/v1/auth/logout` | Logout user | Yes |
| GET | `/api/v1/auth/me` | Get current user | Yes |
| PUT | `/api/v1/auth/change-password` | Change password | Yes |
| POST | `/api/v1/auth/forgot-password` | Request password reset | No |
| POST | `/api/v1/auth/reset-password` | Reset password | No |

### User Management Endpoints (ADMIN Only)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/v1/auth/users` | List users (paginated) | Yes (ADMIN) |
| GET | `/api/v1/auth/users/{id}` | Get user by ID | Yes (ADMIN) |
| PUT | `/api/v1/auth/users/{id}` | Update user | Yes (ADMIN) |
| DELETE | `/api/v1/auth/users/{id}` | Delete user | Yes (ADMIN) |
| PUT | `/api/v1/auth/users/{id}/roles` | Update user roles | Yes (ADMIN) |

### Tenant Management Endpoints (ADMIN Only)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/auth/tenants` | Create tenant | Yes (ADMIN) |
| GET | `/api/v1/auth/tenants` | List tenants (paginated) | Yes (ADMIN) |
| GET | `/api/v1/auth/tenants/{id}` | Get tenant by ID | Yes (ADMIN) |
| PUT | `/api/v1/auth/tenants/{id}` | Update tenant | Yes (ADMIN) |
| DELETE | `/api/v1/auth/tenants/{id}` | Delete tenant | Yes (ADMIN) |

### Sensor Metadata Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/auth/sensors` | Create sensor | Yes (MANAGER) |
| GET | `/api/v1/auth/sensors` | List sensors by tenant | Yes |
| GET | `/api/v1/auth/sensors/{id}` | Get sensor by ID | Yes |
| PUT | `/api/v1/auth/sensors/{id}` | Update sensor | Yes (MANAGER) |
| DELETE | `/api/v1/auth/sensors/{id}` | Delete sensor | Yes (MANAGER) |
| GET | `/api/v1/auth/tenants/{tenantId}/sensors` | Get tenant sensors | Yes |

## Monitoring and Health

### Health Check

```powershell
# Check service health
Invoke-RestMethod -Uri "http://localhost:8081/actuator/health"
```

### Metrics

```powershell
# Prometheus metrics
Invoke-RestMethod -Uri "http://localhost:8081/actuator/metrics"

# Specific metric
Invoke-RestMethod -Uri "http://localhost:8081/actuator/metrics/jvm.memory.used"
```

## Troubleshooting

### Service Not Starting

**Issue**: Service fails to start

**Solutions**:
1. Verify PostgreSQL is running and accessible
2. Check Redis connection
3. Verify Eureka Server is available
4. Check application logs

```powershell
# Check PostgreSQL connection
psql -h localhost -p 5432 -U semsuser -d sems_auth

# Check Redis connection
redis-cli -h localhost -p 6379 ping
```

### JWT Token Issues

**Issue**: JWT validation failures

**Solutions**:
1. Verify JWT_SECRET is set correctly
2. Check token expiration
3. Ensure token format is `Bearer <token>`

```powershell
# Verify JWT secret is set
echo $env:JWT_SECRET
```

### Database Connection Pool Exhausted

**Issue**: Too many database connections

**Solutions**:
1. Increase HikariCP pool size
2. Check for connection leaks
3. Monitor active connections

```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 10
```

## Security Best Practices

1. **Use Strong JWT Secrets**: Generate 256-bit random keys
2. **Enable HTTPS**: Use TLS certificates in production
3. **Secure Database Credentials**: Use environment variables or secret managers
4. **Regular Password Rotation**: Implement password expiration policies
5. **Rate Limiting**: Protect authentication endpoints from brute force
6. **Audit Logging**: Log all authentication attempts and user actions

## Development

### Adding New Endpoints

1. Create controller in `controller` package
2. Implement service in `service` package
3. Add repository in `repository` package
4. Configure security in `SecurityConfig`
5. Write unit tests

### Database Migrations

Use Flyway for database versioning:

```sql
-- V1__initial_schema.sql
CREATE TABLE users (...);
CREATE TABLE tenants (...);
```

## References

- [Spring Security Documentation](https://spring.io/projects/spring-security)
- [JWT.io](https://jwt.io/)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)
- [Redis Caching](https://redis.io/docs/manual/client-side-caching/)
