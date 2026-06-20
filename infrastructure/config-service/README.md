# Config Service - Centralized Configuration Management

## Overview

Config Service is the centralized configuration server for the Smart Energy Management System (SEMS). It provides:

- **Centralized Configuration**: Single source of truth for all microservices configurations
- **Environment-Specific**: Different configurations for dev, staging, and production
- **Git-Backed**: Version-controlled configuration files
- **Encryption/Decryption**: Secure handling of sensitive properties
- **Dynamic Refresh**: Update configurations without service restart
- **Service Discovery**: Registered with Eureka for discovery by other services

## Architecture

```
┌─────────────────┐
│  Config Service │
│   Port: 8888    │
└────────┬────────┘
         │
         ├─── Git Repository (config-repo)
         │    ├── application.yml (common)
         │    ├── application-dev.yml
         │    ├── application-prod.yml
         │    ├── auth-service.yml
         │    ├── ingestion-service.yml
         │    ├── analytics-service.yml
         │    └── alert-service.yml
         │
         └─── Microservices
              ├── Auth Service
              ├── Ingestion Service
              ├── Analytics Service
              └── Alert Service
```

## Configuration

### Default Configuration (application.yml)

- **Port**: 8888
- **Git URI**: Local file system (`file://${user.home}/config-repo`)
- **Encryption**: Symmetric key encryption enabled

### Environment-specific Configuration

#### Development (application-dev.yml)
```yaml
spring:
  cloud:
    config:
      server:
        git:
          uri: file:///${user.dir}/../../infrastructure/config-repo
```

#### Production (application-prod.yml)
```yaml
spring:
  cloud:
    config:
      server:
        git:
          uri: ${CONFIG_GIT_URI}
          username: ${CONFIG_GIT_USERNAME}
          password: ${CONFIG_GIT_PASSWORD}
```

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `CONFIG_SERVER_PORT` | Server port | 8888 | No |
| `CONFIG_USERNAME` | Basic auth username | configuser | No |
| `CONFIG_PASSWORD` | Basic auth password | - | Yes (prod) |
| `CONFIG_GIT_URI` | Git repository URI | - | Yes (prod) |
| `CONFIG_GIT_USERNAME` | Git username | - | No |
| `CONFIG_GIT_PASSWORD` | Git password/token | - | No |
| `CONFIG_GIT_BRANCH` | Git branch | main | No |
| `ENCRYPT_KEY` | Encryption key | - | Yes (prod) |
| `EUREKA_SERVER_URL` | Eureka server URL | http://eureka-server:8761/eureka/ | No |

## Running the Server

### Prerequisites

1. **Eureka Server** must be running (port 8761)
2. **Config Repository** must exist at specified location

### Local Development

```bash
# From project root
mvn clean install
cd infrastructure/config-service
mvn spring-boot:run
```

Access the service at: http://localhost:8888

**Credentials**: configuser / configpass

### Docker

```bash
# Build image
docker build -t sems/config-service:latest .

# Run container
docker run -d \
  --name config-service \
  -p 8888:8888 \
  -e SPRING_PROFILES_ACTIVE=dev \
  -e ENCRYPT_KEY=mysecretkey1234567890123456 \
  sems/config-service:latest
```

### Docker Compose

```bash
# From project root
docker-compose up -d config-service
```

## Git Repository Setup

### Local Development

```bash
# Create local config repository
mkdir -p ~/config-repo
cd ~/config-repo
git init
git checkout -b main

# The config-repo already exists in infrastructure/config-repo
# You can use it directly by setting the URI to:
# file:///${user.dir}/../../infrastructure/config-repo
```

### Production Setup

```bash
# Create remote Git repository
git init
git remote add origin https://github.com/your-org/sems-config-repo.git

# Add configuration files
git add .
git commit -m "Initial configuration"
git push -u origin main
```

## Configuration File Structure

### Naming Convention

- `application.yml` - Common configuration for all services
- `application-{profile}.yml` - Environment-specific common configuration
- `{service-name}.yml` - Service-specific configuration
- `{service-name}-{profile}.yml` - Service and environment-specific

### Priority Order (highest to lowest)

1. `{service-name}-{profile}.yml`
2. `{service-name}.yml`
3. `application-{profile}.yml`
4. `application.yml`

## Client Configuration

For microservices to fetch configuration from Config Service:

### Maven Dependency

```xml
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-config</artifactId>
</dependency>
```

### Bootstrap Configuration (bootstrap.yml)

```yaml
spring:
  application:
    name: auth-service  # Must match config file name
  cloud:
    config:
      uri: http://localhost:8888
      username: configuser
      password: configpass
      fail-fast: true
      retry:
        max-attempts: 6
        initial-interval: 1000
        multiplier: 1.1
        max-interval: 2000
  profiles:
    active: dev
```

## Encryption and Decryption

### Symmetric Encryption

Config Service uses symmetric encryption by default:

```bash
# Set encryption key
export ENCRYPT_KEY="mysecretkey1234567890123456"
```

### Encrypt a Value

```bash
curl http://localhost:8888/encrypt \
  -u configuser:configpass \
  -d "mySecretPassword"
```

Response: `682bc583f4b4c583...`

### Use Encrypted Value in Config

```yaml
spring:
  datasource:
    password: '{cipher}682bc583f4b4c583...'
```

### Decrypt a Value

```bash
curl http://localhost:8888/decrypt \
  -u configuser:configpass \
  -d "682bc583f4b4c583..."
```

### Asymmetric Encryption (Production Recommended)

Generate RSA key pair:

```bash
# Generate keystore
keytool -genkeypair -alias config-server-key \
  -keyalg RSA -keysize 4096 \
  -dname "CN=Config Server,OU=SEMS,O=Example,L=City,ST=State,C=US" \
  -keypass myKeyPassword \
  -keystore config-server.jks \
  -storepass myStorePassword

# Extract public key
keytool -list -rfc --keystore config-server.jks | openssl x509 -inform pem -pubkey
```

Configure in application.yml:

```yaml
encrypt:
  key-store:
    location: classpath:config-server.jks
    password: myStorePassword
    alias: config-server-key
    secret: myKeyPassword
```

## Accessing Configuration

### Retrieve Configuration

```bash
# Get configuration for auth-service with dev profile
curl http://localhost:8888/auth-service/dev \
  -u configuser:configpass
```

### API Endpoints

- `/{application}/{profile}` - Get configuration
- `/{application}/{profile}/{label}` - Get configuration from specific branch/tag
- `/encrypt` - Encrypt a value
- `/decrypt` - Decrypt a value
- `/actuator/health` - Health check
- `/actuator/refresh` - Refresh configuration (POST)

## Dynamic Configuration Refresh

### Without Restart (Using Spring Cloud Bus)

1. Update configuration in Git repository
2. Commit and push changes
3. Trigger refresh:

```bash
curl -X POST http://localhost:8888/actuator/refresh \
  -u configuser:configpass
```

### With Spring Cloud Bus (for all instances)

```bash
curl -X POST http://localhost:8888/monitor \
  -H "X-Event-Key: repo:push"
```

## Health Check

```bash
# Health check
curl http://localhost:8888/actuator/health

# Expected response
{
  "status": "UP",
  "components": {
    "configServer": {
      "status": "UP",
      "details": {
        "repository": "file:///path/to/config-repo"
      }
    }
  }
}
```

## Security

### Authentication

- **Basic Authentication**: Username and password required for all endpoints
- **Development**: configuser / configpass
- **Production**: Use environment variables

### Best Practices

1. **Never commit plain secrets**: Always use encrypted values
2. **Use asymmetric encryption** in production
3. **Rotate encryption keys** regularly
4. **Limit access**: Use strong passwords and HTTPS
5. **Use Git authentication**: For remote repositories

## Troubleshooting

### Config Service Not Starting

1. Check Eureka Server is running
2. Verify Git repository exists and is accessible
3. Check encryption key is set
4. Review logs for errors

### Client Cannot Fetch Configuration

1. Verify Config Service is running (http://localhost:8888/actuator/health)
2. Check client's bootstrap.yml configuration
3. Verify service name matches config file name
4. Check authentication credentials
5. Review Config Service logs

### Git Repository Issues

```bash
# Verify Git repository
cd /path/to/config-repo
git status
git log

# Test Git connectivity
git fetch origin
```

### Encryption/Decryption Failures

1. Verify encryption key is set correctly
2. Check key length (min 16 characters for symmetric)
3. Ensure encrypted values have `{cipher}` prefix
4. Verify keystore location and passwords (asymmetric)

## Monitoring

### Key Metrics

- **Configuration fetch count**: Number of configuration requests
- **Git operations**: Clone, fetch, pull operations
- **Encryption operations**: Encrypt/decrypt call count

### Logs

```bash
# View logs
docker logs config-service

# Follow logs
docker logs -f config-service
```

## High Availability

For production, deploy multiple Config Service instances:

```yaml
# Client configuration
spring:
  cloud:
    config:
      uri: http://config1:8888,http://config2:8888,http://config3:8888
```

## References

- [Spring Cloud Config Documentation](https://cloud.spring.io/spring-cloud-config/reference/html/)
- [Config Server Encryption](https://cloud.spring.io/spring-cloud-config/reference/html/#_encryption_and_decryption)
- [Git Repository Configuration](https://cloud.spring.io/spring-cloud-config/reference/html/#_git_backend)
