# Requirements Document - Smart Energy Management System

## Introduction

Le Smart Energy Management System (SEMS) est une plateforme enterprise de suivi et d'optimisation de la consommation énergétique pour les grands bâtiments et campus. Le système collecte des données de capteurs IoT simulés, analyse les patterns de consommation en temps réel, et fournit des alertes intelligentes et recommandations d'optimisation. La solution est conçue pour être scalable, résiliente et capable de gérer des milliers de bâtiments avec des millions de points de données.

## Glossary

- **SEMS**: Smart Energy Management System - le système complet de gestion énergétique
- **Ingestion Service**: Microservice responsable de la collecte et validation des données IoT
- **Topology Service**: Microservice gérant la hiérarchie organisationnelle (entreprises, bâtiments, zones, devices, sensors)
- **Analytics Service**: Microservice effectuant l'analyse des données énergétiques et calcul des KPIs
- **Alert Service**: Microservice gérant les alertes, notifications et recommandations d'optimisation
- **API Gateway**: Point d'entrée unique pour toutes les requêtes externes
- **Config Service**: Service centralisé de gestion des configurations
- **Service Discovery**: Registre des services pour la découverte dynamique (Eureka)
- **Message Broker**: Système de messagerie asynchrone (Kafka/RabbitMQ)
- **Device**: Équipement physique (simulé) contenant un ou plusieurs capteurs
- **Sensor**: Capteur individuel mesurant une métrique spécifique (consommation électrique, température, etc.)
- **Zone**: Subdivision d'un bâtiment (étage, département, salle)
- **Building**: Bâtiment contenant des zones et devices
- **Tenant**: Organisation cliente utilisant le système (multi-tenant)
- **Time-Series Data**: Données horodatées de consommation énergétique
- **Anomaly**: Écart significatif par rapport aux patterns normaux de consommation
- **Threshold**: Seuil configurable déclenchant une alerte
- **Dashboard**: Interface de visualisation des données énergétiques
- **Angular Frontend**: Application web SPA développée avec Angular
- **Monorepo**: Repository unique contenant tous les microservices et le frontend

## Requirements

### Requirement 1: Architecture et Infrastructure

**User Story:** En tant qu'architecte système, je veux une architecture microservices scalable et résiliente, afin de garantir la disponibilité et les performances pour des milliers de bâtiments.

#### Acceptance Criteria

1. THE SEMS SHALL implement a microservices architecture with four business services: Ingestion Service, Topology Service, Analytics Service, and Alert Service.
2. THE SEMS SHALL provide an API Gateway as the single entry point for all external requests with routing, authentication, and rate limiting capabilities.
3. THE SEMS SHALL include a Config Service for centralized configuration management accessible by all microservices.
4. THE SEMS SHALL implement Service Discovery using Eureka for dynamic service registration and discovery.
5. THE SEMS SHALL integrate a Message Broker for asynchronous communication between microservices.
6. THE SEMS SHALL be organized as a monorepo structure compatible with IntelliJ IDEA.
7. THE SEMS SHALL implement health checks and readiness probes for all microservices.
8. THE SEMS SHALL support horizontal scaling for each microservice independently.

### Requirement 2: Ingestion de Données IoT (Ingestion Service)

**User Story:** En tant que système IoT, je veux envoyer des données de capteurs en temps réel au système, afin que les consommations énergétiques soient enregistrées et disponibles pour analyse.

#### Acceptance Criteria

1. WHEN a sensor data payload is received, THE Ingestion Service SHALL validate the payload structure, sensor identifier, timestamp, and value range within 100 milliseconds.
2. IF a sensor data payload fails validation, THEN THE Ingestion Service SHALL reject the payload and return an HTTP 400 error with detailed validation errors.
3. WHEN valid sensor data is received, THE Ingestion Service SHALL persist the data to a time-series database within 200 milliseconds.
4. THE Ingestion Service SHALL publish validated sensor data to the Message Broker for downstream processing.
5. THE Ingestion Service SHALL support batch ingestion of up to 1000 sensor readings in a single request.
6. THE Ingestion Service SHALL handle a minimum throughput of 10,000 sensor readings per second per instance.
7. WHEN the time-series database is unavailable, THE Ingestion Service SHALL buffer incoming data in memory for up to 5 minutes before rejecting new requests.
8. THE Ingestion Service SHALL expose REST endpoints for sensor data submission with authentication via JWT tokens.
9. THE Ingestion Service SHALL log all ingestion events with correlation IDs for traceability.

### Requirement 3: Gestion de la Topologie (Topology Service)

**User Story:** En tant qu'administrateur système, je veux gérer la hiérarchie organisationnelle des tenants, bâtiments, zones, devices et sensors, afin de structurer les données énergétiques de manière cohérente.

#### Acceptance Criteria

1. THE Topology Service SHALL manage a hierarchical data model: Tenant → Building → Zone → Device → Sensor.
2. WHEN a new tenant is created, THE Topology Service SHALL generate a unique tenant identifier and initialize default configuration settings.
3. THE Topology Service SHALL enforce that each sensor is associated with exactly one device, and each device is associated with exactly one zone.
4. WHEN a building is deleted, THE Topology Service SHALL cascade delete all associated zones, devices, and sensors.
5. THE Topology Service SHALL provide REST APIs for CRUD operations on all topology entities with role-based access control.
6. THE Topology Service SHALL validate that sensor identifiers are unique within a tenant scope.
7. THE Topology Service SHALL support querying the topology hierarchy with filtering by tenant, building, zone, or device.
8. WHEN topology changes occur, THE Topology Service SHALL publish events to the Message Broker for cache invalidation in other services.
9. THE Topology Service SHALL store metadata for each sensor including type, unit of measurement, calibration date, and operational status.
10. THE Topology Service SHALL support multi-tenant isolation ensuring tenants cannot access other tenants' topology data.

### Requirement 4: Analyse des Données (Analytics Service)

**User Story:** En tant qu'analyste énergétique, je veux que le système calcule automatiquement des KPIs et détecte des anomalies, afin d'identifier les opportunités d'optimisation énergétique.

#### Acceptance Criteria

1. WHEN new sensor data is published to the Message Broker, THE Analytics Service SHALL consume the data and update real-time aggregations within 5 seconds.
2. THE Analytics Service SHALL calculate hourly, daily, weekly, and monthly energy consumption aggregations for each zone, building, and tenant.
3. THE Analytics Service SHALL compute KPIs including total consumption, average consumption, peak consumption, and consumption trends.
4. THE Analytics Service SHALL detect anomalies by comparing current consumption against historical baselines using statistical methods with a configurable sensitivity threshold.
5. WHEN an anomaly is detected, THE Analytics Service SHALL publish an anomaly event to the Message Broker with severity level and affected entities.
6. THE Analytics Service SHALL provide REST APIs for querying aggregated data with time range, granularity, and entity filters.
7. THE Analytics Service SHALL support comparative analysis between different time periods with percentage change calculations.
8. THE Analytics Service SHALL calculate energy efficiency scores for buildings based on consumption per square meter and occupancy data.
9. THE Analytics Service SHALL store computed analytics in a dedicated analytics database optimized for read-heavy workloads.
10. THE Analytics Service SHALL process historical data backfills without impacting real-time processing performance.

### Requirement 5: Alertes et Optimisation (Alert Service)

**User Story:** En tant que gestionnaire de bâtiment, je veux recevoir des alertes en temps réel et des recommandations d'optimisation, afin de réagir rapidement aux problèmes et réduire la consommation énergétique.

#### Acceptance Criteria

1. WHEN an anomaly event is received from the Message Broker, THE Alert Service SHALL evaluate configured alert rules within 2 seconds.
2. IF an alert rule condition is met, THEN THE Alert Service SHALL create an alert with severity level, affected entities, and recommended actions.
3. THE Alert Service SHALL support multiple notification channels including email, SMS, webhook, and in-app notifications.
4. THE Alert Service SHALL prevent alert fatigue by implementing configurable cooldown periods between duplicate alerts.
5. THE Alert Service SHALL provide REST APIs for managing alert rules with conditions based on thresholds, time windows, and entity attributes.
6. WHEN an alert is created, THE Alert Service SHALL persist the alert with status tracking (new, acknowledged, resolved, dismissed).
7. THE Alert Service SHALL generate optimization recommendations based on detected patterns such as off-hours consumption or inefficient equipment.
8. THE Alert Service SHALL calculate potential energy savings for each optimization recommendation.
9. THE Alert Service SHALL support alert escalation workflows where unacknowledged critical alerts are escalated after a configurable time period.
10. THE Alert Service SHALL provide alert analytics including alert frequency, response times, and resolution rates per building or tenant.

### Requirement 6: API Gateway et Sécurité

**User Story:** En tant qu'utilisateur externe, je veux accéder aux services via un point d'entrée sécurisé et unifié, afin de garantir la sécurité et la cohérence des APIs.

#### Acceptance Criteria

1. THE API Gateway SHALL route all external requests to the appropriate microservice based on URL path patterns.
2. THE API Gateway SHALL authenticate all requests using JWT tokens with RSA signature verification.
3. THE API Gateway SHALL enforce role-based access control with roles including Admin, Manager, Analyst, and Viewer.
4. THE API Gateway SHALL implement rate limiting with configurable limits per user, tenant, and endpoint.
5. WHEN rate limits are exceeded, THE API Gateway SHALL return HTTP 429 status with retry-after headers.
6. THE API Gateway SHALL log all requests with correlation IDs, user identifiers, and response times for audit trails.
7. THE API Gateway SHALL implement request and response transformation for API versioning support.
8. THE API Gateway SHALL provide circuit breaker functionality to prevent cascading failures when downstream services are unavailable.
9. THE API Gateway SHALL support CORS configuration for the Angular frontend with configurable allowed origins.
10. THE API Gateway SHALL expose aggregated health status of all downstream services.

### Requirement 7: Configuration Centralisée (Config Service)

**User Story:** En tant qu'opérateur système, je veux gérer les configurations de tous les microservices de manière centralisée, afin de faciliter les déploiements et les changements de configuration.

#### Acceptance Criteria

1. THE Config Service SHALL store configuration properties for all microservices in a Git repository backend.
2. THE Config Service SHALL serve configuration properties to microservices via REST endpoints with environment-specific profiles.
3. WHEN configuration changes are committed to the Git repository, THE Config Service SHALL detect changes within 30 seconds.
4. THE Config Service SHALL support dynamic configuration refresh without requiring microservice restarts.
5. THE Config Service SHALL encrypt sensitive configuration values such as database passwords and API keys.
6. THE Config Service SHALL provide configuration versioning with rollback capabilities.
7. THE Config Service SHALL validate configuration schemas before serving to prevent invalid configurations.
8. THE Config Service SHALL support configuration overrides at multiple levels: default, environment, and service-specific.

### Requirement 8: Service Discovery (Eureka)

**User Story:** En tant que microservice, je veux découvrir dynamiquement les autres services disponibles, afin de communiquer sans configuration statique des endpoints.

#### Acceptance Criteria

1. THE Service Discovery SHALL maintain a registry of all running microservice instances with health status.
2. WHEN a microservice starts, THE microservice SHALL register itself with the Service Discovery within 10 seconds.
3. THE Service Discovery SHALL perform health checks on registered instances every 30 seconds.
4. WHEN a microservice instance fails health checks, THE Service Discovery SHALL mark the instance as down and remove it from the registry after 90 seconds.
5. THE Service Discovery SHALL provide a REST API for querying registered services and their instances.
6. THE Service Discovery SHALL support multiple instances of the same service for load balancing.
7. THE Service Discovery SHALL replicate registry data across multiple Service Discovery instances for high availability.

### Requirement 9: Frontend Angular

**User Story:** En tant qu'utilisateur final, je veux une interface web moderne et réactive pour visualiser les données énergétiques et gérer les alertes, afin de prendre des décisions éclairées.

#### Acceptance Criteria

1. THE Angular Frontend SHALL provide a responsive dashboard displaying real-time energy consumption metrics with auto-refresh every 30 seconds.
2. THE Angular Frontend SHALL implement authentication using JWT tokens with automatic token refresh.
3. THE Angular Frontend SHALL display the topology hierarchy with interactive navigation between tenants, buildings, zones, and devices.
4. THE Angular Frontend SHALL visualize time-series energy data using charts with configurable time ranges and granularity.
5. THE Angular Frontend SHALL display active alerts with filtering by severity, status, and affected entities.
6. THE Angular Frontend SHALL provide forms for managing topology entities with client-side validation.
7. THE Angular Frontend SHALL implement role-based UI rendering showing or hiding features based on user permissions.
8. THE Angular Frontend SHALL support multiple languages with internationalization (i18n) for French and English.
9. THE Angular Frontend SHALL display optimization recommendations with estimated savings and implementation steps.
10. THE Angular Frontend SHALL provide export functionality for reports in PDF and CSV formats.
11. THE Angular Frontend SHALL implement lazy loading for feature modules to optimize initial load time.
12. THE Angular Frontend SHALL handle API errors gracefully with user-friendly error messages and retry mechanisms.

### Requirement 10: Simulation de Capteurs IoT

**User Story:** En tant que développeur, je veux simuler des capteurs IoT réalistes, afin de tester le système sans matériel physique.

#### Acceptance Criteria

1. THE SEMS SHALL include a sensor simulator component that generates realistic energy consumption data patterns.
2. THE sensor simulator SHALL support configurable parameters including number of sensors, data frequency, and consumption ranges.
3. THE sensor simulator SHALL generate data patterns reflecting typical building usage including business hours peaks, off-hours baseline, and weekend variations.
4. THE sensor simulator SHALL inject occasional anomalies such as consumption spikes or sensor failures for testing alert functionality.
5. THE sensor simulator SHALL send data to the Ingestion Service using the same REST APIs as real sensors.
6. THE sensor simulator SHALL support multiple simulation profiles for different building types such as office, industrial, and residential.

### Requirement 11: Observabilité et Monitoring

**User Story:** En tant qu'opérateur système, je veux monitorer la santé et les performances de tous les microservices, afin de détecter et résoudre rapidement les problèmes.

#### Acceptance Criteria

1. THE SEMS SHALL implement distributed tracing using correlation IDs propagated across all microservice calls.
2. THE SEMS SHALL expose Prometheus-compatible metrics endpoints for each microservice including request rates, error rates, and latency percentiles.
3. THE SEMS SHALL implement structured logging in JSON format with consistent log levels and fields across all microservices.
4. THE SEMS SHALL aggregate logs from all microservices to a centralized logging system.
5. THE SEMS SHALL provide health check endpoints for each microservice returning detailed health status of dependencies.
6. THE SEMS SHALL monitor Message Broker queue depths and consumer lag with alerting on threshold breaches.
7. THE SEMS SHALL track database connection pool metrics and query performance.

### Requirement 12: Scalabilité et Performance

**User Story:** En tant qu'architecte système, je veux que le système supporte une croissance massive, afin de servir des milliers de bâtiments avec des millions de capteurs.

#### Acceptance Criteria

1. THE SEMS SHALL support horizontal scaling of all microservices with stateless design.
2. THE Ingestion Service SHALL handle a minimum of 100,000 sensor readings per second across multiple instances.
3. THE Analytics Service SHALL process real-time aggregations for up to 1 million active sensors with less than 10 seconds latency.
4. THE SEMS SHALL implement caching strategies for frequently accessed topology and configuration data with cache invalidation on updates.
5. THE SEMS SHALL partition time-series data by tenant and time range for efficient querying and archival.
6. THE SEMS SHALL support database read replicas for read-heavy services like Analytics and Alert Services.
7. THE API Gateway SHALL handle a minimum of 10,000 requests per second with p99 latency under 200 milliseconds.
8. THE SEMS SHALL implement connection pooling for all database and Message Broker connections.

### Requirement 13: Résilience et Fiabilité

**User Story:** En tant qu'opérateur système, je veux que le système soit résilient aux pannes, afin de garantir la continuité de service.

#### Acceptance Criteria

1. THE SEMS SHALL implement retry logic with exponential backoff for all inter-service communications.
2. THE SEMS SHALL implement circuit breakers for all external dependencies with configurable failure thresholds.
3. WHEN a downstream service is unavailable, THE calling service SHALL degrade gracefully and return partial results or cached data when possible.
4. THE SEMS SHALL implement database transaction management with rollback on failures.
5. THE Message Broker SHALL persist messages to disk ensuring no data loss during broker restarts.
6. THE SEMS SHALL implement idempotent message processing to handle duplicate messages safely.
7. THE SEMS SHALL support blue-green deployments with zero downtime for all microservices.
8. THE SEMS SHALL backup critical data including topology, configurations, and aggregated analytics with daily snapshots.

### Requirement 14: Multi-Tenancy et Isolation

**User Story:** En tant qu'administrateur SaaS, je veux une isolation stricte entre les tenants, afin de garantir la sécurité et la confidentialité des données.

#### Acceptance Criteria

1. THE SEMS SHALL enforce tenant isolation at the database level using tenant identifiers in all queries.
2. THE SEMS SHALL validate tenant context in all API requests ensuring users can only access their tenant's data.
3. THE SEMS SHALL implement separate database schemas or logical partitions per tenant for data isolation.
4. THE SEMS SHALL track resource usage per tenant for billing and quota enforcement.
5. THE SEMS SHALL support tenant-specific configuration overrides for alert thresholds and notification preferences.
6. THE SEMS SHALL prevent cross-tenant data leakage through comprehensive integration tests.

### Requirement 15: Développement et Déploiement

**User Story:** En tant que développeur, je veux un environnement de développement cohérent et des processus de déploiement automatisés, afin d'accélérer le développement et réduire les erreurs.

#### Acceptance Criteria

1. THE SEMS SHALL be organized as a monorepo with separate modules for each microservice and the Angular frontend.
2. THE SEMS SHALL include Maven or Gradle build configurations for all Spring Boot microservices.
3. THE SEMS SHALL include npm/yarn build configurations for the Angular frontend.
4. THE SEMS SHALL provide Docker Compose configuration for local development with all services and dependencies.
5. THE SEMS SHALL include Dockerfiles for each microservice and the frontend with multi-stage builds for optimization.
6. THE SEMS SHALL provide database migration scripts using Flyway or Liquibase for schema versioning.
7. THE SEMS SHALL include comprehensive README documentation for setup, development, and deployment.
8. THE SEMS SHALL implement CI/CD pipelines for automated testing, building, and deployment.
9. THE SEMS SHALL support environment-specific configurations for development, staging, and production.
