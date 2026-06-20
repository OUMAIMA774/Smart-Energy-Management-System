# Multi-stage Dockerfile for API Gateway

# Stage 1: Build
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build

WORKDIR /app

# Copy parent POM and shared modules first for better caching
COPY pom.xml ./
COPY shared/common-lib/pom.xml ./shared/common-lib/
COPY services/ ./services/
COPY infrastructure/ ./infrastructure/

# Download dependencies (cached layer)
RUN mvn dependency:go-offline -B -f infrastructure/api-gateway/pom.xml || true

# Install parent POM, then common-lib, then build api-gateway
RUN mvn install -N -DskipTests -f pom.xml
RUN mvn clean install -DskipTests -f shared/common-lib/pom.xml
RUN mvn clean package -DskipTests -f infrastructure/api-gateway/pom.xml

# Stage 2: Runtime
FROM eclipse-temurin:21-jre-alpine

# Install curl for health checks
RUN apk --no-cache add curl

# Create non-root user for security
RUN addgroup -S spring && adduser -S spring -G spring

WORKDIR /app

# Copy JAR from build stage
COPY --from=build /app/infrastructure/api-gateway/target/*.jar app.jar

# Create logs directory
RUN mkdir -p /app/logs && chown -R spring:spring /app

# Switch to non-root user
USER spring:spring

# Expose API Gateway port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

# JVM options for containerized environment
ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -XX:+UseG1GC"

# Run the application
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
