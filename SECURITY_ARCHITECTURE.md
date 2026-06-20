# 🔐 Architecture de Sécurité - Résumé Complet

## 📊 Configuration par Service

### ✅ **1. Auth Service (Port 8081)**
**Type:** Spring Security (Complet)  
**Rôle:** Génération et validation JWT  

```java
@EnableWebSecurity
public class SecurityConfig {
    // Endpoints publics (pas de JWT requis):
    ✅ POST /api/v1/auth/register
    ✅ POST /api/v1/auth/login
    ✅ POST /api/v1/auth/refresh
    ✅ POST /api/v1/auth/forgot-password
    ✅ POST /api/v1/auth/reset-password
    
    // Endpoints protégés (JWT requis):
    🔒 /api/v1/auth/users/** (ADMIN only)
    🔒 /api/v1/auth/tenants/** (ADMIN only)
    🔒 /api/v1/auth/sensors/** (authenticated)
}
```

**Conflit avec Gateway?** ❌ NON
- Les endpoints publics passent par le Gateway SANS validation JWT
- Les endpoints protégés nécessitent un JWT (généré par Auth lui-même)

---

### ✅ **2. Ingestion Service (Port 8082)**
**Type:** Interceptor (Léger)  
**Rôle:** Validation tenant via headers Gateway  
**Configuration:** ✅ **CRÉÉE**

```java
@Configuration
public class SecurityConfig implements WebMvcConfigurer {
    // TenantValidationInterceptor
    // - Vérifie X-Tenant-Id header (du Gateway)
    // - Compare avec tenantId de la requête
    // - Rejette si mismatch
}
```

**Protection:**
- ✅ Toutes requêtes `/api/v1/ingestion/**` nécessitent JWT au Gateway
- ✅ Interceptor valide isolation tenant
- ✅ Pas de Spring Security (évite conflit)

---

### ✅ **3. Analytics Service (Port 8083)**
**Type:** Interceptor (Léger)  
**Rôle:** Validation tenant via headers Gateway  
**Configuration:** ✅ **CRÉÉE**

```java
@Configuration
public class SecurityConfig implements WebMvcConfigurer {
    // TenantValidationInterceptor
    // - Vérifie X-Tenant-Id header
    // - Valide UUID format
    // - Compare avec tenantId dans path/query
}
```

**Protection:**
- ✅ Toutes requêtes `/api/v1/analytics/**` nécessitent JWT au Gateway
- ✅ Validation stricte tenantId
- ✅ Pas de Spring Security

---

### ✅ **4. Alert Service (Port 8084)**
**Type:** Interceptor (Léger)  
**Rôle:** Validation tenant via headers Gateway  
**Configuration:** ✅ **CRÉÉE**

```java
@Configuration
public class SecurityConfig implements WebMvcConfigurer {
    // TenantValidationInterceptor
    // - Vérifie X-Tenant-Id header
    // - Valide format UUID
    // - Protection cross-tenant
}
```

**Protection:**
- ✅ Toutes requêtes `/api/v1/alerts/**` nécessitent JWT au Gateway
- ✅ Isolation multi-tenant stricte
- ✅ Pas de Spring Security

---

## 🚀 API Gateway (Port 8080)

### **Configuration Sécurité**

```java
@Component
public class JwtAuthenticationFilter {
    // Pour CHAQUE requête (sauf publiques):
    // 1. ✅ Extrait token du header Authorization
    // 2. ✅ Valide signature JWT
    // 3. ✅ Vérifie expiration (24h)
    // 4. ✅ Extrait claims (userId, tenantId, roles)
    // 5. ✅ Ajoute headers pour services:
    //    - X-User-Id
    //    - X-Tenant-Id
    //    - X-User-Roles
}
```

### **Routes Configurées**

| Route | Protection JWT | Service Cible |
|-------|---------------|---------------|
| `/api/v1/auth/**` | ⚠️ **Partiel** | Auth Service |
| `/api/v1/ingestion/**` | ✅ **Oui** | Ingestion |
| `/api/v1/analytics/**` | ✅ **Oui** | Analytics |
| `/api/v1/alerts/**` | ✅ **Oui** | Alert |

**Endpoints publics (pas de JWT):**
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /actuator/health`

---

## 🎯 Flux Complet d'une Requête Sécurisée

### **Exemple: GET /api/v1/analytics/consumption**

```
1. Client (Postman)
   ↓
   GET http://localhost:8080/api/v1/analytics/consumption?tenantId=abc-123
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   
2. API Gateway (Port 8080)
   ↓
   JwtAuthenticationFilter:
   ✅ Valide JWT signature
   ✅ Vérifie expiration
   ✅ Extrait: userId=user-1, tenantId=abc-123, roles=USER
   ✅ Ajoute headers:
      X-User-Id: user-1
      X-Tenant-Id: abc-123
      X-User-Roles: USER
   
3. Analytics Service (Port 8083)
   ↓
   TenantValidationInterceptor:
   ✅ Lit X-Tenant-Id header = abc-123
   ✅ Lit tenantId query param = abc-123
   ✅ Compare: abc-123 == abc-123 ✅
   ✅ AUTORISER la requête
   
4. Controller
   ↓
   @GetMapping("/consumption")
   public ResponseEntity<?> getConsumption(@RequestParam UUID tenantId) {
       // tenantId est déjà validé par l'interceptor!
       // Pas besoin de vérification supplémentaire
   }
```

---

## 🛡️ Protection Cross-Tenant

### **Tentative d'Attaque**

```
User A (tenantId = tenant-A) essaye d'accéder aux données de tenant-B:

GET http://localhost:8080/api/v1/analytics/consumption?tenantId=tenant-B
Authorization: Bearer <token-tenant-A>

Gateway:
  ✅ JWT valide
  ✅ Extrait tenantId = tenant-A
  ✅ Ajoute X-Tenant-Id: tenant-A

Analytics Service:
  ❌ X-Tenant-Id (tenant-A) ≠ query param (tenant-B)
  ❌ REJETTE avec 403 Forbidden
  
🔒 ATTAQUE BLOQUÉE!
```

---

## ⚠️ Pourquoi Pas de Conflit?

### **Spring Security (Auth) vs Interceptor (Autres)**

| Aspect | Auth (Spring Security) | Autres (Interceptor) |
|--------|----------------------|---------------------|
| **Framework** | Spring Security | Spring MVC |
| **Niveau** | Filter (bas niveau) | Interceptor (haut niveau) |
| **Ordre** | Avant MVC | Après MVC routing |
| **Rôle** | Authentification complète | Validation headers |
| **Conflit?** | ❌ Non (différent stack) | ❌ Non (léger) |

### **Pourquoi ça Marche**

1. **Auth Service:**
   - Utilise Spring Security pour gérer login/register
   - Génère JWT
   - Pas de conflit car c'est le SEUL service avec Spring Security

2. **Autres Services:**
   - N'ont PAS Spring Security
   - Utilisent simple Interceptor
   - Font CONFIANCE au Gateway
   - Pas de conflit avec Auth car isolation complète

---

## 🔧 Configuration JWT

**Clé secrète partagée** (Gateway + Auth):
```yaml
jwt:
  secret: mySecretKeyForJWTTokenGeneration1234567890
  expiration: 86400000  # 24 heures
```

⚠️ **Production:** Utilisez variable d'environnement!

---

## ✅ Checklist Sécurité

- [x] **Auth Service:** Spring Security configuré
- [x] **Ingestion Service:** Interceptor créé
- [x] **Analytics Service:** Interceptor créé
- [x] **Alert Service:** Interceptor créé
- [x] **API Gateway:** JWT Filter actif
- [x] **Routes Gateway:** Protection JWT activée
- [x] **Validation Tenant:** Implémentée partout
- [x] **Cross-tenant protection:** Activée
- [x] **Pas de conflit:** Vérifié ✅

---

## 🚀 Pour Tester

1. **Login:**
```bash
POST http://localhost:8080/api/v1/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

2. **Utiliser le token:**
```bash
GET http://localhost:8080/api/v1/analytics/consumption?tenantId={UUID}
Authorization: Bearer {token}
```

3. **Tester protection cross-tenant:**
```bash
# Devrait échouer avec 403 Forbidden
GET http://localhost:8080/api/v1/analytics/consumption?tenantId={autre-UUID}
Authorization: Bearer {token}
```

---

**✅ Architecture 100% Compatible - Aucun Conflit!**
