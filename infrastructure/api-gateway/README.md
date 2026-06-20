# API Gateway - Smart Energy Management System

## Overview

The API Gateway is the single entry point for all client requests in the Smart Energy Management System (SEMS). It provides:

- **Routing**: Intelligent routing to microservices based on URL patterns
- **Authentication**: JWT token validation for all protected endpoints
- **Rate Limiting**: Redis-based rate limiting to prevent abuse
- **Circuit Breaker**: Resilience4j circuit breakers for fault tolerance
- **CORS**: Cross-Origin Resource Sharing configuration
- **Load Balancing**: Client-side load balancing via Eureka
- **Fallback Responses**: Graceful degradation when services are unavailable

## Architecture

```
┌──────────────┐
│   Clients    │
└──────┬───────┘
       │
       ▼
┌─────────────────────────┐
│     API Gateway         │
│       Port: 8080        │
├─────────────────────────┤
│ • JWT Authentication    │
│ • Rate Limiting (Redis) │
│ • Circuit Breaker       │
│ • CORS                  │
└────────┬────────────────┘
         │
         ├──────── Auth Service (8081)
         ├──────── Ingestion Service (8082)
         ├──────── Analytics Service (8083)
         └──────── Alert Service (8084)
```

## Features

### 1. Routing Configuration

Routes requests to backend services based on URL patterns:

| Path Pattern | Target Service | Port |
|-------------|----------------|------|
| `/api/v1/auth/**` | Auth Service | 8081 |
| `/api/v1/ingestion/**` | Ingestion Service | 8082 |
| `/api/v1/analytics/**` | Analytics Service | 8083 |
| `/api/v1/alerts/**` | Alert Service | 8084 |

### 2. JWT Authentication

All endpoints except public ones require JWT tokens:

**Public Endpoints** (No Authentication):
- `/api/v1/auth/login`
- `/api/v1/auth/register`
- `/api/v1/auth/forgot-password`
- `/api/v1/auth/reset-password`
- `/actuator/health`
- `/actuator/info`

**Protected Endpoints**: All other endpoints require `Authorization: Bearer <token>`

### 3. Rate Limiting

Redis-based rate limiting:
- **Replenish Rate**: 100 requests per second
- **Burst Capacity**: 200 requests
- Rate limits applied per user ID or IP address

### 4. Circuit Breaker

Resilience4j circuit breakers for each service:
- **Sliding Window**: 10 requests
- **Failure Rate Threshold**: 50%
- **Wait Duration in Open State**: 60 seconds
- **Automatic transition** from OPEN to HALF_OPEN

### 5. CORS Configuration

Cross-Origin Resource Sharing enabled for:
- All origins (configurable for production)
- Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
- Headers: Authorization, Content-Type, X-Tenant-Id, X-User-Id
- Credentials: Allowed

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `GATEWAY_PORT` | Server port | 8080 | No |
| `REDIS_HOST` | Redis host | localhost | No |
| `REDIS_PORT` | Redis port | 6379 | No |
| `REDIS_PASSWORD` | Redis password | - | No |
| `EUREKA_SERVER_URL` | Eureka server URL | http://eureka-server:8761/eureka/ | No |
| `JWT_SECRET` | JWT secret key | - | Yes (prod) |
| `JWT_EXPIRATION` | JWT expiration (ms) | 86400000 | No |
| `CONFIG_SERVER_URI` | Config server URI | http://localhost:8888 | No |

### Application Configuration

```yaml
server:
  port: 8080

spring:
  application:
    name: api-gateway
  
  data:
    redis:
      host: localhost
      port: 6379
  
  cloud:
    gateway:
      routes:
        - id: auth-service
          uri: lb://AUTH-SERVICE
          predicates:
            - Path=/api/v1/auth/**
```

## Running the Gateway

### Prerequisites

1. **Eureka Server** running on port 8761
2. **Config Service** running on port 8888
3. **Redis** running on port 6379

### Local Development

```powershell
# From project root
mvn clean install
cd infrastructure\api-gateway
mvn spring-boot:run
```

Access the gateway at: http://localhost:8080

### Docker

```powershell
# Build image
docker build -t sems/api-gateway:latest .

# Run container
docker run -d `
  --name api-gateway `
  -p 8080:8080 `
  -e SPRING_PROFILES_ACTIVE=dev `
  -e REDIS_HOST=redis `
  -e EUREKA_SERVER_URL=http://eureka-server:8761/eureka/ `
  sems/api-gateway:latest
```

### Docker Compose

```powershell
# From project root
docker-compose up -d api-gateway
```

## API Usage

### Making Authenticated Requests

1. **Obtain JWT Token**:
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"username":"admin","password":"password"}'

$token = $response.token
```

2. **Make Authenticated Request**:
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/consumption" `
  -Method GET `
  -Headers @{
    "Authorization"="Bearer $token"
    "X-Tenant-Id"="tenant-123"
  }
```

### Request Headers

The gateway adds these headers to downstream requests:

| Header | Description | Source |
|--------|-------------|--------|
| `X-User-Id` | User ID | Extracted from JWT |
| `X-Tenant-Id` | Tenant ID | Extracted from JWT |
| `X-User-Roles` | User roles | Extracted from JWT |

## Monitoring and Health

### Health Check

```powershell
# Check gateway health
Invoke-RestMethod -Uri "http://localhost:8080/actuator/health"

# Expected response
{
  "status": "UP",
  "components": {
    "gateway": {"status": "UP"},
    "redis": {"status": "UP"},
    "diskSpace": {"status": "UP"}
  }
}
```

### Gateway Routes

```powershell
# List all configured routes
Invoke-RestMethod -Uri "http://localhost:8080/actuator/gateway/routes"
```

### Metrics

```powershell
# Prometheus metrics
Invoke-RestMethod -Uri "http://localhost:8080/actuator/prometheus"
```

## Circuit Breaker States

### Monitoring Circuit Breakers

Circuit breakers can be in three states:

1. **CLOSED**: Normal operation, all requests pass through
2. **OPEN**: Too many failures, requests fail fast with fallback
3. **HALF_OPEN**: Testing if service has recovered

### Fallback Responses

When a circuit breaker is OPEN, fallback responses are returned:

```json
{
  "error": "Service Unavailable",
  "service": "Auth Service",
  "message": "Authentication service is temporarily unavailable...",
  "timestamp": "2025-11-02T14:30:00Z",
  "status": 503
}
```

## Rate Limiting

### Rate Limit Headers

Responses include rate limit information:

```
X-RateLimit-Remaining: 95
X-RateLimit-Burst-Capacity: 200
X-RateLimit-Replenish-Rate: 100
```

### Rate Limit Exceeded

When rate limit is exceeded (HTTP 429):

```json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Please try again later."
}
```

## Troubleshooting

### Gateway Not Starting

1. Check Eureka Server is running
2. Verify Redis is accessible
3. Check Config Service is available
4. Review application logs

### JWT Validation Failures

**Causes**:
- Invalid or expired token
- Incorrect JWT secret
- Token not in `Bearer` format

**Solution**:
```powershell
# Verify JWT secret matches Auth Service
echo $env:JWT_SECRET

# Check token format
# Should be: Authorization: Bearer <token>
```

### Route Not Found (404)

**Causes**:
- Service not registered with Eureka
- Incorrect path pattern
- Service is down

**Solution**:
```powershell
# Check Eureka dashboard
Start-Process "http://localhost:8761"

# Verify service registration
Invoke-RestMethod -Uri "http://localhost:8761/eureka/apps"

# Check gateway routes
Invoke-RestMethod -Uri "http://localhost:8080/actuator/gateway/routes"
```

### Circuit Breaker Always Open

**Causes**:
- Target service is down
- Network issues
- High failure rate

**Solution**:
```powershell
# Check target service health
Invoke-RestMethod -Uri "http://localhost:8081/actuator/health"

# Review circuit breaker metrics
Invoke-RestMethod -Uri "http://localhost:8080/actuator/metrics/resilience4j.circuitbreaker.state"

# Increase failure threshold or wait duration
```

### Redis Connection Issues

**Causes**:
- Redis not running
- Incorrect host/port
- Network issues

**Solution**:
```powershell
# Test Redis connection
redis-cli -h localhost -p 6379 ping

# Check Redis logs
docker logs redis
```

## Security Best Practices

1. **Use HTTPS in Production**: Configure TLS/SSL certificates
2. **Strong JWT Secret**: Use at least 256-bit key
3. **Rate Limiting**: Adjust limits based on traffic patterns
4. **CORS Configuration**: Restrict origins in production
5. **Monitor Metrics**: Track authentication failures and rate limit hits

## Performance Tuning

### JVM Options

```dockerfile
ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -XX:+UseG1GC"
```

### Redis Connection Pool

```yaml
spring:
  data:
    redis:
      lettuce:
        pool:
          max-active: 8
          max-idle: 8
          min-idle: 0
```

### Circuit Breaker Tuning

Adjust based on service characteristics:

```yaml
resilience4j:
  circuitbreaker:
    configs:
      default:
        sliding-window-size: 10
        failure-rate-threshold: 50
        wait-duration-in-open-state: 60s
```

## References

- [Spring Cloud Gateway Documentation](https://spring.io/projects/spring-cloud-gateway)
- [Resilience4j Documentation](https://resilience4j.readme.io/)
- [Redis Rate Limiting](https://redis.io/docs/reference/patterns/distributed-locks/)
- [JWT Token Validation](https://jwt.io/)
