# Dockerfiles Directory

This directory contains Dockerfiles for all SEMS microservices.

## Structure

```
docker/
├── Dockerfile.auth-service
├── Dockerfile.ingestion-service
├── Dockerfile.analytics-service
├── Dockerfile.alert-service
├── Dockerfile.gateway
├── Dockerfile.config-service
├── Dockerfile.eureka-server
└── Dockerfile.frontend
```

## Building Docker Images

### Build all images

```bash
# From project root
docker-compose build
```

### Build individual service

```bash
# Example: Build auth service
cd services/auth
docker build -t sems/auth-service:latest -f ../../deployment/docker/Dockerfile.auth-service .
```

## Multi-stage Dockerfile Template

All microservices use multi-stage builds for optimization:

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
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

## Notes

- Use Alpine-based images for smaller size
- Run as non-root user for security
- Enable JVM container support
- Health checks configured in docker-compose.yml
