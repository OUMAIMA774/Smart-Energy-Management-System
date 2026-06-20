# Common Library (common-lib)

Bibliothèque partagée contenant les DTOs, enums, exceptions et utilitaires communs pour tous les microservices du système SEMS.

## Structure

```
common-lib/
├── src/main/java/org/example/common/
│   ├── dto/                    # Data Transfer Objects
│   │   ├── SensorDataDTO.java
│   │   ├── ErrorResponse.java
│   │   ├── PageMetadata.java
│   │   └── PagedResponse.java
│   ├── enums/                  # Enumerations partagées
│   │   ├── UserRole.java
│   │   ├── SensorType.java
│   │   ├── SensorStatus.java
│   │   ├── AlertSeverity.java
│   │   ├── AlertStatus.java
│   │   └── UserStatus.java
│   ├── exception/              # Exceptions personnalisées
│   │   ├── SemsException.java
│   │   ├── ResourceNotFoundException.java
│   │   ├── ValidationException.java
│   │   ├── TenantIsolationException.java
│   │   ├── AuthenticationException.java
│   │   └── ServiceUnavailableException.java
│   └── util/                   # Classes utilitaires
│       ├── DateUtils.java
│       ├── ValidationUtils.java
│       └── IdUtils.java
└── pom.xml
```

## Usage dans les services

### 1. Ajouter la dépendance

Dans le `pom.xml` de votre service :

```xml
<dependency>
    <groupId>org.example</groupId>
    <artifactId>common-lib</artifactId>
    <version>0.0.1-SNAPSHOT</version>
</dependency>
```

### 2. Utiliser les DTOs

```java
import org.example.common.dto.SensorDataDTO;
import org.example.common.dto.ErrorResponse;

// Créer un DTO
SensorDataDTO data = SensorDataDTO.builder()
    .sensorId("sensor-123")
    .timestamp(Instant.now())
    .value(100.5)
    .unit("kWh")
    .build();

// Créer une réponse d'erreur
ErrorResponse error = ErrorResponse.of(404, "NOT_FOUND", "Resource not found");
```

### 3. Utiliser les Enums

```java
import org.example.common.enums.UserRole;
import org.example.common.enums.SensorType;
import org.example.common.enums.AlertSeverity;

UserRole role = UserRole.ADMIN;
SensorType type = SensorType.ELECTRICITY;
AlertSeverity severity = AlertSeverity.CRITICAL;
```

### 4. Gérer les exceptions

```java
import org.example.common.exception.ResourceNotFoundException;
import org.example.common.exception.ValidationException;

// Lancer une exception
throw new ResourceNotFoundException("Sensor", "sensor-123");

// ValidationException avec plusieurs erreurs
List<ValidationException.ValidationError> errors = new ArrayList<>();
errors.add(new ValidationException.ValidationError("email", "Invalid email format"));
throw new ValidationException(errors);
```

### 5. Utiliser les utilitaires

```java
import org.example.common.util.DateUtils;
import org.example.common.util.ValidationUtils;
import org.example.common.util.IdUtils;

// Date utilities
Instant now = DateUtils.now();
boolean isFuture = DateUtils.isFuture(timestamp);
boolean isOlderThan24Hours = DateUtils.isOlderThan(timestamp, 24);

// Validation utilities
boolean isValidEmail = ValidationUtils.isValidEmail("user@example.com");
boolean isInRange = ValidationUtils.isInRange(value, 0.0, 100.0);

// Builder pattern pour validation
ValidationUtils.builder()
    .notNull(userId, "userId")
    .notEmpty(email, "email")
    .validEmail(email, "email")
    .inRange(temperature, -50.0, 50.0, "temperature")
    .validate();

// ID utilities
String id = IdUtils.generateId();
boolean isValid = IdUtils.isValidUuid(id);
```

## Conventions

### DTOs
- Utiliser `@Data`, `@Builder`, `@NoArgsConstructor`, `@AllArgsConstructor` de Lombok
- Valider avec annotations Jakarta Validation (`@NotNull`, `@NotBlank`, etc.)
- Serialization/deserialization JSON avec Jackson

### Exceptions
- Toutes les exceptions héritent de `SemsException`
- Inclure un `errorCode` et `httpStatus`
- Fournir des messages d'erreur clairs

### Enums
- Noms en UPPER_CASE
- Documenter la signification de chaque valeur

### Utilitaires
- Classes `final` avec constructeur privé
- Méthodes `static`
- Bien documentées avec Javadoc

## Build

```bash
# Build
mvn clean install

# Skip tests
mvn clean install -DskipTests
```

## Tests

```bash
# Run tests
mvn test

# Test coverage
mvn test jacoco:report
```
