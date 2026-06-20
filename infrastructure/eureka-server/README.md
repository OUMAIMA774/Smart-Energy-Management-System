# Eureka Server - Service Discovery

## Overview

Eureka Server is the service registry for the Smart Energy Management System (SEMS). It provides:

- **Service Registration**: All microservices register themselves with Eureka on startup
- **Service Discovery**: Services can discover and communicate with each other
- **Health Monitoring**: Tracks the health status of registered services
- **Load Balancing**: Provides information for client-side load balancing

## Architecture

```
┌─────────────────┐
│  Eureka Server  │
│   Port: 8761    │
└────────┬────────┘
         │
         ├──────── Auth Service (8081)
         ├──────── Ingestion Service (8082)
         ├──────── Analytics Service (8083)
         ├──────── Alert Service (8084)
         ├──────── Config Service (8888)
         └──────── API Gateway (8080)
```

## Configuration

### Default Configuration (application.yml)

- **Port**: 8761
- **Self-preservation**: Disabled in dev, enabled in prod
- **Eviction interval**: 4s (dev), 60s (prod)

### Environment-specific Configuration

#### Development (application-dev.yml)
```yaml
server:
  port: 8761
eureka:
  server:
    enable-self-preservation: false
```

#### Production (application-prod.yml)
```yaml
server:
  port: ${EUREKA_SERVER_PORT:8761}
eureka:
  server:
    enable-self-preservation: true
```

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `EUREKA_SERVER_PORT` | Server port | 8761 | No |
| `EUREKA_HOSTNAME` | Server hostname | eureka-server | No |
| `EUREKA_USERNAME` | Dashboard username | admin | No |
| `EUREKA_PASSWORD` | Dashboard password | - | Yes (prod) |

## Running the Server

### Local Development

```bash
# From project root
mvn clean install
cd infrastructure/eureka-server
mvn spring-boot:run
```

Access the dashboard at: http://localhost:8761

**Credentials**: admin / admin123

### Docker

```bash
# Build image
docker build -t sems/eureka-server:latest .

# Run container
docker run -d \
  --name eureka-server \
  -p 8761:8761 \
  -e SPRING_PROFILES_ACTIVE=dev \
  sems/eureka-server:latest
```

### Docker Compose

```bash
# From project root
docker-compose up -d eureka-server
```

## Client Configuration

For microservices to register with Eureka, add these dependencies and configuration:

### Maven Dependency

```xml
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
</dependency>
```

### Application Configuration

```yaml
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
    register-with-eureka: true
    fetch-registry: true
  instance:
    prefer-ip-address: true
    lease-renewal-interval-in-seconds: 30
    lease-expiration-duration-in-seconds: 90
```

## Health Check

Eureka Server exposes health endpoints:

```bash
# Health check
curl http://localhost:8761/actuator/health

# Server info
curl http://localhost:8761/actuator/info

# Prometheus metrics
curl http://localhost:8761/actuator/metrics
```

## Dashboard

The Eureka dashboard is available at: http://localhost:8761

Features:
- View all registered services
- Check service instances and their status
- View service metadata
- Monitor lease expirations

## Security

Eureka Server is protected with Spring Security:

- **Authentication**: Basic Auth
- **Default Credentials**: admin / admin123 (dev)
- **Production**: Use environment variables for credentials
- **Endpoints**: Health and info endpoints are public

## Self-Preservation Mode

### Development
- **Disabled**: Services are quickly evicted if they stop sending heartbeats
- **Fast feedback**: Helps identify issues during development

### Production
- **Enabled**: Protects against network partition issues
- **Threshold**: If renewal falls below 85%, server enters self-preservation
- **Benefit**: Prevents mass eviction during temporary network issues

## Troubleshooting

### Service Not Registering

1. Check Eureka Server is running: http://localhost:8761
2. Verify client configuration in service's application.yml
3. Check network connectivity between service and Eureka
4. Review service logs for connection errors

### Services Showing as DOWN

1. Check service health endpoints
2. Verify heartbeat configuration (lease-renewal-interval)
3. Review network latency between services
4. Check if self-preservation mode is active

### Dashboard Not Accessible

1. Verify port 8761 is not blocked by firewall
2. Check credentials (admin / admin123)
3. Review security configuration
4. Check application logs

## Monitoring

### Key Metrics

- **Registered instances**: Number of active service instances
- **Renewal rate**: Heartbeats per minute
- **Eviction rate**: Services removed per minute

### Logs

```bash
# View logs
docker logs eureka-server

# Follow logs
docker logs -f eureka-server
```

## High Availability

For production, deploy multiple Eureka Server instances:

```yaml
eureka:
  client:
    service-url:
      defaultZone: http://eureka1:8761/eureka/,http://eureka2:8761/eureka/
```

## References

- [Spring Cloud Netflix Eureka](https://cloud.spring.io/spring-cloud-netflix/reference/html/)
- [Eureka Server Configuration](https://github.com/Netflix/eureka/wiki/Configuring-Eureka)
- [Service Discovery Pattern](https://microservices.io/patterns/service-registry.html)
