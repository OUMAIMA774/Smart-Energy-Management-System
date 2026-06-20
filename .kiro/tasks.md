# Implementation Plan - Smart Energy Management System

Ce plan d'implémentation suit une approche incrémentale pour construire le système de gestion énergétique. Chaque tâche est conçue pour être exécutée par un agent de génération de code, en s'appuyant sur les tâches précédentes.

## Phase 1: Infrastructure et Configuration de Base

- [x] 1. Initialiser le monorepo et la structure du projet
  - Créer le parent POM avec les dépendances Spring Boot 3.x, Spring Cloud
  - Configurer les modules Maven pour chaque service
  - Créer la structure de répertoires selon le design (infrastructure/, services/, frontend/, shared/)
  - Configurer .gitignore et README.md principal
  - _Requirements: 15.1, 15.2_

- [x] 2. Créer le module shared/common-lib
  - Définir les DTOs communs (SensorDataDTO, ErrorResponse, etc.)
  - Créer les classes utilitaires (DateUtils, ValidationUtils)
  - Définir les enums partagés (UserRole, SensorType, SensorStatus, AlertSeverity)
  - Créer les exceptions personnalisées (SemsException, ResourceNotFoundException, ValidationException)
  - _Requirements: 15.1_

- [x] 3. Configurer Eureka Server (Service Discovery)
  - Créer le module infrastructure/eureka-server
  - Configurer @EnableEurekaServer
  - Définir application.yml avec port 8761
  - Créer Dockerfile
  - _Requirements: 8.1, 8.2, 8.3_

- [x] 4. Configurer Config Service
  - Créer le module infrastructure/config-service
  - Configurer @EnableConfigServer avec Git backend
  - Créer config-repo/ avec fichiers de configuration par environnement
  - Configurer encryption pour les secrets
  - Créer Dockerfile
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 5. Configurer API Gateway
  - Créer le module infrastructure/api-gateway
  - Configurer Spring Cloud Gateway avec routes vers les 4 services
  - Implémenter JwtAuthenticationFilter pour validation des tokens
  - Configurer rate limiting avec Redis
  - Configurer circuit breaker avec Resilience4j
  - Configurer CORS
  - Créer Dockerfile
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_


## Phase 2: Auth Service (Users + Tenants + Sensors Metadata)

- [x] 6. Créer la structure du Auth Service
  - Créer le module services/auth-service
  - Configurer Spring Boot avec Spring Security, Spring Data JPA, Redis
  - Configurer la connexion PostgreSQL
  - Enregistrer le service avec Eureka
  - Créer Dockerfile
  - _Requirements: 3.1, 3.2, 3.10_

- [x] 7. Implémenter les entités JPA du Auth Service
  - Créer l'entité User avec relations UserRole
  - Créer l'entité Tenant
  - Créer l'entité Sensor avec relation vers Tenant
  - Créer l'entité RefreshToken
  - Créer l'entité PasswordResetToken
  - Créer les repositories JPA pour chaque entité
  - _Requirements: 3.2, 3.3, 3.4_

- [x] 8. Implémenter le système d'authentification JWT
  - Créer JwtTokenProvider avec génération et validation de tokens RSA-256
  - Implémenter AuthenticationService avec login, logout, refresh token
  - Créer PasswordService avec forgot-password et reset-password
  - Configurer BCrypt pour le hashing des mots de passe
  - Implémenter le mécanisme de refresh token
  - _Requirements: 6.2, 6.3_

- [x] 9. Créer les REST APIs d'authentification
  - POST /api/v1/auth/register
  - POST /api/v1/auth/login
  - POST /api/v1/auth/refresh
  - POST /api/v1/auth/logout
  - POST /api/v1/auth/forgot-password
  - POST /api/v1/auth/reset-password
  - GET /api/v1/auth/me
  - PUT /api/v1/auth/change-password
  - _Requirements: 3.1, 3.2_

- [x] 10. Créer les REST APIs de gestion des utilisateurs (Admin)
  - GET /api/v1/auth/users (avec pagination)
  - GET /api/v1/auth/users/{id}
  - PUT /api/v1/auth/users/{id}
  - DELETE /api/v1/auth/users/{id}
  - PUT /api/v1/auth/users/{id}/roles
  - Implémenter les validations et contrôles d'accès (ADMIN only)
  - _Requirements: 3.1, 3.2, 3.10_

- [x] 11. Créer les REST APIs de gestion des tenants (Admin)
  - POST /api/v1/auth/tenants
  - GET /api/v1/auth/tenants/{id}
  - PUT /api/v1/auth/tenants/{id}
  - DELETE /api/v1/auth/tenants/{id}
  - GET /api/v1/auth/tenants (avec pagination)
  - Implémenter les validations et contrôles d'accès (ADMIN only)
  - _Requirements: 3.2, 3.10, 14.1, 14.2_

- [x] 12. Créer les REST APIs de gestion des sensors metadata
  - POST /api/v1/auth/sensors
  - GET /api/v1/auth/sensors/{id}
  - PUT /api/v1/auth/sensors/{id}
  - DELETE /api/v1/auth/sensors/{id}
  - GET /api/v1/auth/sensors?tenantId=xxx
  - GET /api/v1/auth/tenants/{tenantId}/sensors
  - Implémenter les validations et isolation multi-tenant
  - _Requirements: 3.3, 3.6, 3.7, 14.1, 14.2_

- [ ] 13. Implémenter le caching Redis pour Auth Service
  - Configurer Spring Cache avec Redis
  - Implémenter cache pour user sessions (TTL: token expiry)
  - Implémenter cache pour sensor metadata (TTL: 1 hour)
  - Implémenter cache invalidation sur updates
  - _Requirements: 12.4_

- [ ]* 14. Écrire les tests unitaires pour Auth Service
  - Tests pour JwtTokenProvider
  - Tests pour AuthenticationService
  - Tests pour PasswordService
  - Tests pour les repositories
  - Tests pour les validations
  - _Requirements: 3.1, 3.2_


## Phase 3: Ingestion Service (Collecte des Données IoT)

- [x] 15. Créer la structure du Ingestion Service
  - Créer le module services/ingestion-service
  - Configurer Spring Boot avec Spring Data JPA, Kafka, TimescaleDB
  - Configurer la connexion TimescaleDB
  - Enregistrer le service avec Eureka
  - Créer Dockerfile
  - _Requirements: 2.1, 2.8_

- [x] 16. Implémenter l'entité SensorReading avec TimescaleDB
  - Créer l'entité SensorReading avec @Hypertable
  - Configurer les indexes pour tenant_id et sensor_id
  - Créer le repository JPA
  - Configurer les politiques de compression (7 jours)
  - Configurer les politiques de rétention (2 ans)
  - Créer la vue matérialisée sensor_readings_hourly pour agrégations
  - _Requirements: 2.2, 2.3, 12.5_

- [x] 17. Implémenter le validateur de données de capteurs
  - Créer SensorDataValidator
  - Valider timestamp (not in future, not older than 24h)
  - Valider value (within min/max range)
  - Valider sensor existence via appel à Auth Service (Feign Client)
  - Valider tenant context match
  - _Requirements: 2.1, 2.2, 14.2_

- [x] 18. Créer le Kafka Producer pour sensor-data-raw
  - Configurer Kafka Producer avec topic sensor-data-raw
  - Définir le schéma Avro pour SensorDataEvent
  - Configurer partitioning par sensorId
  - Configurer acks=all et compression=snappy
  - Implémenter publication asynchrone
  - _Requirements: 2.4, 5.1_

- [x] 19. Créer les REST APIs d'ingestion
  - POST /api/v1/ingestion/sensor-data (single reading)
  - POST /api/v1/ingestion/sensor-data/batch (batch readings, max 1000)
  - GET /api/v1/ingestion/health
  - Implémenter validation, persistence TimescaleDB, et publication Kafka
  - Implémenter buffering en mémoire avec overflow to disk
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7_

- [x] 20. Implémenter les optimisations de performance
  - Configurer batch inserts vers TimescaleDB (configurable batch size)
  - Configurer HikariCP connection pooling
  - Implémenter async Kafka publishing
  - Implémenter in-memory buffer avec overflow strategy
  - _Requirements: 2.6, 12.1, 12.2, 12.8_

- [ ]* 21. Écrire les tests unitaires et d'intégration pour Ingestion Service
  - Tests unitaires pour SensorDataValidator
  - Tests d'intégration avec Testcontainers (PostgreSQL + Kafka)
  - Tests de performance pour throughput (10,000 readings/sec)
  - _Requirements: 2.6_


## Phase 4: Analytics Service (Agrégations + Détection d'Anomalies)

- [x] 22. Créer la structure du Analytics Service
  - Créer le module services/analytics-service
  - Configurer Spring Boot avec Kafka Streams, MongoDB, TimescaleDB (read), Redis
  - Configurer les connexions MongoDB et TimescaleDB
  - Enregistrer le service avec Eureka
  - Créer Dockerfile
  - _Requirements: 4.1, 4.9_

- [x] 23. Implémenter les entités MongoDB pour analytics
  - Créer @Document EnergyAggregation
  - Créer @Document EnergyKPI
  - Créer @Document Anomaly
  - Créer les repositories MongoDB
  - Configurer les indexes et TTL (2 ans)
  - _Requirements: 4.2, 4.3, 4.9_

- [x] 24. Implémenter le Kafka Consumer pour sensor-data-raw
  - Configurer Kafka Streams consumer pour topic sensor-data-raw
  - Configurer consumer group analytics-service-group
  - Implémenter stream processing pipeline
  - _Requirements: 4.1, 5.1_

- [x] 25. Implémenter le service d'agrégation en temps réel
  - Créer AggregationService
  - Implémenter agrégations hourly, daily, weekly, monthly
  - Calculer sum, avg, min, max, count par tenant et sensor
  - Persister les résultats dans MongoDB
  - Implémenter traitement par fenêtres temporelles
  - _Requirements: 4.1, 4.2, 12.3_

- [x] 26. Implémenter le service de détection d'anomalies
  - Créer AnomalyDetectionService
  - Implémenter calcul de baseline historique (par jour de semaine et heure)
  - Implémenter calcul de Z-score
  - Configurer seuil d'anomalie (configurable, ex: 3.0)
  - Déterminer severity (LOW, MEDIUM, HIGH, CRITICAL) basé sur Z-score
  - _Requirements: 4.4, 4.5_

- [x] 27. Créer le Kafka Producer pour anomalies
  - Configurer Kafka Producer avec topic anomalies
  - Publier AnomalyDetected events
  - Configurer pour consommation par Alert Service
  - _Requirements: 4.5, 5.1_

- [x] 28. Créer les REST APIs d'analytics
  - GET /api/v1/analytics/consumption (avec filtres tenantId, sensorId, from, to, granularity)
  - GET /api/v1/analytics/kpis/{tenantId} (avec filtre sensorId optionnel)
  - GET /api/v1/analytics/trends/{tenantId} (avec period 7d|30d|90d)
  - GET /api/v1/analytics/comparison (comparer 2 sensors)
  - Implémenter pagination et caching Redis
  - _Requirements: 4.6, 4.7, 4.8_

- [ ] 29. Implémenter le caching Redis pour Analytics Service
  - Configurer cache pour agrégations fréquemment accédées
  - Configurer cache pour KPIs (TTL: 5 minutes)
  - Implémenter cache invalidation sur nouvelles agrégations
  - _Requirements: 12.4_

- [ ]* 30. Écrire les tests unitaires pour Analytics Service
  - Tests pour AggregationService
  - Tests pour AnomalyDetectionService
  - Tests pour les calculs statistiques
  - Tests d'intégration avec Kafka Streams
  - _Requirements: 4.1, 4.4_


## Phase 5: Alert Service (Alertes + Recommandations)

- [x] 31. Créer la structure du Alert Service
  - Créer le module services/alert-service
  - Configurer Spring Boot avec Kafka, Spring Data JPA, PostgreSQL
  - Configurer la connexion PostgreSQL
  - Enregistrer le service avec Eureka
  - Créer Dockerfile
  - _Requirements: 5.1, 5.10_

- [x] 32. Implémenter les entités JPA du Alert Service
  - Créer l'entité AlertRule
  - Créer l'entité Alert avec statuses (NEW, ACKNOWLEDGED, RESOLVED, DISMISSED)
  - Créer l'entité OptimizationRecommendation
  - Créer les repositories JPA
  - _Requirements: 5.2, 5.6, 5.8_

- [x] 33. Implémenter le Kafka Consumer pour anomalies
  - Configurer Kafka consumer pour topic anomalies
  - Configurer consumer group alert-service-group
  - Implémenter traitement des événements d'anomalies
  - _Requirements: 5.1_

- [x] 34. Implémenter le moteur d'évaluation des règles d'alerte
  - Créer AlertRuleEvaluator
  - Implémenter matching des règles par tenant et sensor
  - Implémenter évaluation des conditions (THRESHOLD, ANOMALY)
  - Implémenter cooldown period pour éviter alert fatigue
  - Créer des alertes quand les conditions sont remplies
  - _Requirements: 5.2, 5.4_

- [x] 35. Implémenter le service de notifications multi-canal
  - Créer NotificationService
  - Implémenter EMAIL notifications (Spring Mail)
  - Implémenter SMS notifications (Twilio SDK ou équivalent)
  - Implémenter WEBHOOK notifications (RestTemplate)
  - Implémenter IN_APP notifications (persistence en DB)
  - _Requirements: 5.3_

- [x] 36. Implémenter le moteur de recommandations d'optimisation
  - Créer RecommendationEngine
  - Détecter patterns: off-hours consumption, inefficient equipment, peak demand issues
  - Générer recommandations avec action steps
  - Calculer estimated savings (kWh, %, cost)
  - Assigner priority (LOW, MEDIUM, HIGH, CRITICAL)
  - _Requirements: 5.7, 5.8_

- [x] 37. Créer les REST APIs de gestion des règles d'alerte
  - POST /api/v1/alerts/rules
  - GET /api/v1/alerts/rules/{id}
  - PUT /api/v1/alerts/rules/{id}
  - DELETE /api/v1/alerts/rules/{id}
  - GET /api/v1/alerts/rules?tenantId=xxx
  - Implémenter validations et isolation multi-tenant
  - _Requirements: 5.5, 14.1, 14.2_

- [x] 38. Créer les REST APIs de gestion des alertes
  - GET /api/v1/alerts (avec filtres status, severity, from, to)
  - GET /api/v1/alerts/{id}
  - PUT /api/v1/alerts/{id}/acknowledge
  - PUT /api/v1/alerts/{id}/resolve
  - PUT /api/v1/alerts/{id}/dismiss
  - Implémenter tracking des actions (acknowledgedBy, resolvedBy)
  - _Requirements: 5.6, 5.7_

- [x] 39. Créer les REST APIs de recommandations
  - GET /api/v1/alerts/recommendations/{tenantId}
  - GET /api/v1/alerts/recommendations/{id}
  - Implémenter filtrage par status et priority
  - _Requirements: 5.7, 5.8_

- [x] 40. Créer les REST APIs d'analytics des alertes
  - GET /api/v1/alerts/analytics/{tenantId} (alert frequency, response times, resolution rates)
  - Implémenter calculs statistiques sur les alertes
  - _Requirements: 5.10_

- [ ]* 41. Écrire les tests unitaires pour Alert Service
  - Tests pour AlertRuleEvaluator
  - Tests pour RecommendationEngine
  - Tests pour NotificationService
  - Tests d'intégration avec Kafka
  - _Requirements: 5.1, 5.2_


## Phase 6: Frontend Angular

- [x] 42. Initialiser le projet Angular
  - Créer le projet Angular 17+ dans frontend/angular-app
  - Configurer Angular Material ou PrimeNG
  - Configurer NgRx (Store, Effects, Entity)
  - Configurer routing avec lazy loading
  - Configurer environnements (dev, prod)
  - Configurer i18n avec ngx-translate (français, anglais)
  - _Requirements: 9.1, 9.2, 9.8, 9.11_

- [x] 43. Créer le module core (services, interceptors, guards)
  - Créer AuthService (login, logout, refresh, getToken)
  - Créer JwtInterceptor pour ajouter token aux requêtes
  - Créer HttpErrorInterceptor pour gérer les erreurs
  - Créer AuthGuard pour protéger les routes
  - Créer TenantContextInterceptor
  - Créer ApiService (base HTTP service)
  - Créer NotificationService (toasts, snackbars)
  - _Requirements: 9.2, 9.12_

- [x] 44. Créer le module shared (components, pipes, models)
  - Créer LoadingSpinnerComponent
  - Créer ErrorMessageComponent
  - Créer ConfirmationDialogComponent
  - Créer EnergyUnitPipe
  - Créer DateFormatPipe
  - Définir les interfaces TypeScript (User, Tenant, Sensor, Alert, etc.)
  - _Requirements: 9.1_

- [x] 45. Créer le module layout (header, sidebar, footer)
  - Créer HeaderComponent avec user menu et logout
  - Créer SidebarComponent avec navigation
  - Créer FooterComponent
  - Implémenter responsive design
  - _Requirements: 9.1_

- [x] 46. Créer le module auth (login, register, forgot-password)
  - Créer LoginComponent avec formulaire réactif
  - Créer RegisterComponent
  - Créer ForgotPasswordComponent
  - Créer ResetPasswordComponent
  - Implémenter validation côté client
  - Configurer NgRx state pour auth
  - _Requirements: 9.2, 9.12_

- [x] 47. Créer le module dashboard
  - Créer DashboardOverviewComponent
  - Créer ConsumptionChartComponent avec Chart.js
  - Créer KpiCardComponent (total, average, peak consumption)
  - Créer RecentAlertsComponent
  - Implémenter auto-refresh toutes les 30 secondes
  - Configurer NgRx state pour dashboard
  - _Requirements: 9.1, 9.4_

- [x] 48. Créer le module sensors (sensor-list, sensor-form, sensor-detail)
  - Créer SensorListComponent avec table et filtres
  - Créer SensorFormComponent pour create/update
  - Créer SensorDetailComponent
  - Créer SensorService (CRUD operations)
  - Implémenter validation côté client
  - _Requirements: 9.6_

- [x] 49. Créer le module analytics
  - Créer ConsumptionAnalysisComponent avec filtres (date range, granularity)
  - Créer TrendAnalysisComponent avec graphiques de tendances
  - Créer ComparisonViewComponent pour comparer sensors
  - Créer EfficiencyScoreComponent
  - Créer AnalyticsService
  - Implémenter visualisations avec Chart.js
  - Configurer NgRx state pour analytics
  - _Requirements: 9.4, 9.10_

- [x] 50. Créer le module alerts
  - Créer AlertListComponent avec filtres (severity, status)
  - Créer AlertDetailComponent
  - Créer AlertRulesComponent pour gérer les règles
  - Créer RecommendationsComponent
  - Créer AlertService
  - Implémenter actions (acknowledge, resolve, dismiss)
  - Configurer NgRx state pour alerts
  - _Requirements: 9.5, 9.9_

- [x] 51. Créer le module admin (user-management, tenant-management)
  - Créer UserManagementComponent (CRUD users)
  - Créer TenantManagementComponent (CRUD tenants)
  - Créer SystemSettingsComponent
  - Implémenter role-based UI rendering (ADMIN only)
  - _Requirements: 9.7_

- [ ] 52. Implémenter l'export de rapports
  - Implémenter export PDF pour rapports
  - Implémenter export CSV pour données
  - Créer ExportService
  - _Requirements: 9.10_

- [ ]* 53. Écrire les tests unitaires pour le frontend
  - Tests pour les services (AuthService, SensorService, etc.)
  - Tests pour les components principaux
  - Tests pour les pipes
  - Tests pour les guards et interceptors
  - _Requirements: 9.1_

- [ ]* 54. Écrire les tests E2E avec Cypress
  - Tests E2E pour login/logout
  - Tests E2E pour dashboard
  - Tests E2E pour gestion des sensors
  - Tests E2E pour visualisation des alertes
  - _Requirements: 9.1_


## Phase 7: Observabilité et Monitoring

- [ ] 55. Configurer les health checks et actuator endpoints
  - Activer Spring Boot Actuator pour tous les services
  - Exposer /actuator/health, /actuator/info, /actuator/metrics
  - Configurer liveness et readiness probes
  - Implémenter custom health indicators pour dépendances (DB, Kafka, Redis)
  - _Requirements: 11.5_

- [ ] 56. Implémenter le distributed tracing
  - Configurer correlation IDs pour toutes les requêtes
  - Propager correlation IDs via headers HTTP et Kafka
  - Implémenter logging avec correlation IDs
  - Configurer Jaeger ou Zipkin pour tracing distribué
  - _Requirements: 11.1_

- [ ] 57. Configurer les métriques Prometheus
  - Exposer métriques Prometheus pour chaque service
  - Configurer métriques custom (request rates, error rates, latency percentiles)
  - Configurer métriques Kafka (queue depths, consumer lag)
  - Configurer métriques database (connection pool, query performance)
  - _Requirements: 11.2, 11.6, 11.7_

- [ ] 58. Configurer le logging centralisé
  - Implémenter structured logging en JSON
  - Configurer log levels cohérents (ERROR, WARN, INFO, DEBUG)
  - Configurer agrégation des logs (ELK Stack ou équivalent)
  - Implémenter log rotation et retention
  - _Requirements: 11.3, 11.4_

- [ ]* 59. Créer les dashboards Grafana
  - Dashboard pour métriques système (CPU, memory, disk)
  - Dashboard pour métriques applicatives (throughput, latency, errors)
  - Dashboard pour métriques Kafka (lag, throughput)
  - Dashboard pour métriques business (sensors actifs, alertes, consommation)
  - _Requirements: 11.2_


## Phase 8: Sécurité et Résilience

- [ ] 60. Implémenter la sécurité Spring Security pour tous les services
  - Configurer SecurityFilterChain avec JWT validation
  - Implémenter role-based access control (ADMIN, MANAGER, ANALYST, VIEWER)
  - Configurer CORS policies
  - Implémenter CSRF protection où nécessaire
  - _Requirements: 6.2, 6.3_

- [ ] 61. Implémenter l'isolation multi-tenant
  - Créer TenantContext avec ThreadLocal
  - Implémenter TenantIsolationAspect pour validation
  - Configurer JPA filters pour isolation au niveau DB
  - Implémenter validation tenant context dans tous les services
  - _Requirements: 14.1, 14.2, 14.3, 14.6_

- [ ] 62. Implémenter le chiffrement des données
  - Configurer encryption at rest pour PostgreSQL, MongoDB, TimescaleDB
  - Implémenter encryption des champs sensibles (passwords, tokens)
  - Configurer TLS 1.3 pour toutes les communications externes
  - Générer et gérer les clés RSA pour JWT
  - _Requirements: 6.2_

- [ ] 63. Implémenter les circuit breakers
  - Configurer Resilience4j circuit breakers pour tous les appels inter-services
  - Configurer fallback methods pour dégradation gracieuse
  - Configurer timeouts et retry policies
  - _Requirements: 6.8, 13.1, 13.2, 13.3_

- [ ] 64. Implémenter les retry policies
  - Configurer retry avec exponential backoff pour appels externes
  - Implémenter idempotent message processing pour Kafka
  - Configurer retry pour database operations
  - _Requirements: 13.1, 13.6_

- [ ] 65. Implémenter l'audit logging
  - Créer AuditLog entity
  - Implémenter AuditAspect pour logger les actions critiques
  - Logger: user actions, data modifications, access attempts
  - Persister audit logs avec retention policy
  - _Requirements: 6.6_


## Phase 9: Déploiement et Infrastructure

- [x] 66. Créer les Dockerfiles pour tous les services
  - Dockerfile multi-stage pour chaque microservice Spring Boot
  - Dockerfile pour Angular frontend avec Nginx
  - Optimiser les images (Alpine, non-root user)
  - Configurer health checks dans Dockerfiles
  - _Requirements: 15.5_

- [ ] 67. Créer le docker-compose.yml pour développement local
  - Configurer tous les services (Eureka, Config, Gateway, Auth, Ingestion, Analytics, Alert, Frontend)
  - Configurer toutes les dépendances (PostgreSQL, TimescaleDB, MongoDB, Redis, Kafka, Zookeeper)
  - Configurer les volumes pour persistence
  - Configurer les networks
  - Configurer les variables d'environnement
  - _Requirements: 15.4_

- [ ] 68. Créer les scripts de migration de base de données
  - Créer scripts Flyway ou Liquibase pour PostgreSQL (Auth Service)
  - Créer scripts pour TimescaleDB (Ingestion Service)
  - Créer scripts pour PostgreSQL (Alert Service)
  - Créer scripts d'initialisation MongoDB (Analytics Service)
  - Versionner tous les scripts de migration
  - _Requirements: 15.6_

- [ ] 69. Créer les manifests Kubernetes
  - Créer Namespace (sems-prod)
  - Créer ConfigMaps pour configurations
  - Créer Secrets pour credentials
  - Créer Deployments pour chaque service
  - Créer Services (ClusterIP) pour chaque service
  - Créer HorizontalPodAutoscalers pour scaling automatique
  - Créer Ingress pour exposition externe
  - Créer PersistentVolumeClaims pour databases
  - _Requirements: 12.1, 12.7_

- [ ] 70. Configurer les stratégies de déploiement
  - Configurer rolling updates pour zero-downtime
  - Configurer readiness et liveness probes
  - Configurer resource requests et limits
  - Configurer pod disruption budgets
  - _Requirements: 13.7_

- [ ] 71. Créer la documentation de déploiement
  - README principal avec overview du système
  - Guide de setup local avec Docker Compose
  - Guide de déploiement Kubernetes
  - Guide de configuration des environnements
  - Guide de troubleshooting
  - Documentation des APIs (OpenAPI/Swagger)
  - _Requirements: 15.7_


## Phase 10: Tests d'Intégration et Validation

- [ ]* 72. Créer les tests d'intégration inter-services
  - Test du flow complet: Ingestion → Analytics → Alert
  - Test de l'authentification et autorisation end-to-end
  - Test de l'isolation multi-tenant
  - Test des circuit breakers et fallbacks
  - _Requirements: 13.1, 13.2, 13.3, 14.6_

- [ ]* 73. Créer les tests de performance
  - Test de charge pour Ingestion Service (10,000 readings/sec)
  - Test de charge pour Analytics Service (1M sensors)
  - Test de charge pour API Gateway (10,000 req/sec)
  - Test de latency (p99 < 200ms)
  - _Requirements: 12.1, 12.2, 12.3, 12.7_

- [ ]* 74. Créer les tests de résilience
  - Test de failure scenarios (DB down, Kafka down, service down)
  - Test de recovery après failures
  - Test de data consistency après failures
  - Test de circuit breaker activation
  - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [ ]* 75. Créer les tests de sécurité
  - Test d'authentification et autorisation
  - Test d'isolation multi-tenant
  - Test de protection contre injections SQL
  - Test de protection contre XSS et CSRF
  - Test de rate limiting
  - _Requirements: 6.2, 6.3, 6.4, 14.1, 14.2, 14.6_


## Phase 11: Optimisations et Finalisation

- [ ] 76. Optimiser les performances des requêtes database
  - Analyser et optimiser les requêtes lentes
  - Ajouter des indexes manquants
  - Optimiser les requêtes N+1
  - Configurer query caching où approprié
  - _Requirements: 12.4, 12.5, 12.6_

- [ ] 77. Optimiser le caching
  - Analyser les patterns d'accès aux données
  - Optimiser les TTL des caches
  - Implémenter cache warming pour données critiques
  - Optimiser les stratégies de cache invalidation
  - _Requirements: 12.4_

- [ ] 78. Optimiser Kafka et messaging
  - Optimiser les partitions Kafka pour throughput
  - Configurer consumer groups pour parallélisme
  - Optimiser batch sizes et compression
  - Monitorer et optimiser consumer lag
  - _Requirements: 12.2, 12.8_

- [ ] 79. Implémenter les fonctionnalités de backup et restore
  - Configurer backups automatiques pour PostgreSQL
  - Configurer backups automatiques pour MongoDB
  - Configurer backups automatiques pour TimescaleDB
  - Créer scripts de restore
  - Tester les procédures de backup/restore
  - _Requirements: 13.8_

- [ ] 80. Finaliser la documentation
  - Compléter la documentation API (OpenAPI/Swagger)
  - Créer le guide utilisateur pour le frontend
  - Créer le guide administrateur
  - Documenter les procédures opérationnelles
  - Créer le runbook pour incidents
  - _Requirements: 15.7_

---

## Notes d'Implémentation

### Ordre d'Exécution Recommandé

1. **Phase 1** : Infrastructure de base (Eureka, Config, Gateway)
2. **Phase 2** : Auth Service (fondamental pour tous les autres services)
3. **Phase 3** : Ingestion Service (collecte des données)
4. **Phase 4** : Analytics Service (traitement des données)
5. **Phase 5** : Alert Service (notifications)
6. **Phase 6** : Frontend Angular (interface utilisateur)
7. **Phase 7-11** : Observabilité, sécurité, déploiement, tests, optimisations

### Dépendances Critiques

- Auth Service doit être complété avant Ingestion Service (validation des sensors)
- Ingestion Service doit être complété avant Analytics Service (source de données)
- Analytics Service doit être complété avant Alert Service (détection d'anomalies)
- Tous les services backend doivent être fonctionnels avant le frontend

### Tests Optionnels (marqués avec *)

Les tâches marquées avec `*` sont optionnelles et peuvent être skippées pour un MVP rapide. Elles sont recommandées pour une solution production-ready mais pas strictement nécessaires pour la fonctionnalité core.

### Estimation de Complexité

- **Phase 1** : 2-3 jours
- **Phase 2** : 4-5 jours
- **Phase 3** : 3-4 jours
- **Phase 4** : 4-5 jours
- **Phase 5** : 3-4 jours
- **Phase 6** : 5-7 jours
- **Phase 7** : 2-3 jours
- **Phase 8** : 3-4 jours
- **Phase 9** : 2-3 jours
- **Phase 10** : 2-3 jours (optionnel)
- **Phase 11** : 2-3 jours

**Total estimé** : 32-44 jours (sans tests optionnels : 28-38 jours)
