# 🔐 Sécurité API - Guide d'Authentification

## ✅ Architecture de Sécurité Implémentée

### **API Gateway Centralisé**
```
Client → API Gateway (Port 8080) → Services Backend
         ✅ Valide JWT
         ✅ Extrait tenantId
         ✅ Ajoute headers sécurisés
         ✅ Isole les tenants
```

---

## 🔒 Flux d'Authentification

### **1. Login (Obtenir un JWT)**
```http
POST http://localhost:8080/api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Réponse:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "tenantId": "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
    "roles": ["USER"]
  }
}
```

---

### **2. Utiliser le Token pour les Requêtes Protégées**

⚠️ **IMPORTANT:** Toutes les requêtes doivent maintenant passer par le **Gateway (port 8080)**, pas directement aux services!

#### ❌ **AVANT (Non sécurisé - NE PLUS FAIRE):**
```
GET http://localhost:8084/api/v1/alerts?tenantId=...
```

#### ✅ **MAINTENANT (Sécurisé via Gateway):**
```
GET http://localhost:8080/api/v1/alerts?tenantId=a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📝 Tester avec Postman

### **Étape 1: Créer une Variable pour le Token**

1. Créez une **Collection** "Smart Energy API"
2. Onglet **Variables**
3. Ajoutez:
   - Variable: `authToken`
   - Initial Value: (laissez vide)
   - Current Value: (laissez vide)
   - Variable: `baseUrl`
   - Initial Value: `http://localhost:8080`

### **Étape 2: Requête de Login**

Créez une requête **POST Login**:
```
POST {{baseUrl}}/api/v1/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Onglet Tests** (pour sauvegarder le token automatiquement):
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.collectionVariables.set("authToken", response.data.token);
    pm.collectionVariables.set("tenantId", response.data.tenantId);
    console.log("Token saved:", response.data.token);
}
```

### **Étape 3: Configurer l'Authentification pour Toutes les Requêtes**

1. Dans la **Collection** → Onglet **Authorization**
2. Type: **Bearer Token**
3. Token: `{{authToken}}`

Maintenant toutes les requêtes de cette collection utiliseront automatiquement le token!

---

## 🎯 Exemples de Requêtes Sécurisées

### **Analytics - Get Consumption**
```
GET {{baseUrl}}/api/v1/analytics/consumption
  ?tenantId={{tenantId}}
  &sensorId=SENSOR_001
  &from=2025-11-01T00:00:00Z
  &to=2025-11-30T23:59:59Z
  &granularity=DAILY
```

### **Analytics - Get KPIs**
```
GET {{baseUrl}}/api/v1/analytics/kpis/{{tenantId}}
  ?sensorId=SENSOR_001
```

### **Alert - Get All Alerts**
```
GET {{baseUrl}}/api/v1/alerts
  ?tenantId={{tenantId}}
  &status=ACTIVE
  &page=0
  &size=20
```

### **Alert - Analytics**
```
GET {{baseUrl}}/api/v1/alerts/analytics/{{tenantId}}
  ?from=2025-11-01T00:00:00Z
  &to=2025-11-30T23:59:59Z
```

---

## 🔐 Mécanismes de Sécurité

### **1. Validation JWT (API Gateway)**
- ✅ Vérifie la signature du token
- ✅ Vérifie l'expiration (24h)
- ✅ Extrait `userId`, `tenantId`, `roles`

### **2. Headers Sécurisés (Ajoutés par Gateway)**
```http
X-User-Id: 123e4567-e89b-12d3-a456-426614174000
X-Tenant-Id: a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11
X-User-Roles: USER,ADMIN
```

### **3. Validation Tenant (Services Backend)**
- ✅ Vérifie que `X-Tenant-Id` existe (sinon = pas passé par gateway)
- ✅ Compare `X-Tenant-Id` avec `tenantId` de la requête
- ✅ Rejette si différent (tentative d'accès cross-tenant)

---

## ⚠️ Erreurs Courantes

### **401 Unauthorized - "Missing authorization header"**
```json
{
  "error": "Unauthorized",
  "message": "Missing authorization header"
}
```
**Solution:** Ajoutez `Authorization: Bearer <token>` dans les headers

### **401 Unauthorized - "Invalid or expired token"**
```json
{
  "error": "Unauthorized",
  "message": "Invalid or expired token"
}
```
**Solution:** Token expiré (24h), refaites un login

### **403 Forbidden - "Access denied to this tenant"**
```json
{
  "error": "Forbidden",
  "message": "Access denied to this tenant"
}
```
**Solution:** Vous essayez d'accéder aux données d'un autre tenant!

### **401 Unauthorized - "Missing authentication"**
```json
{
  "error": "Unauthorized",
  "message": "Missing authentication"
}
```
**Solution:** Requête directe au service (bypass gateway) - utilisez le gateway (port 8080)!

---

## 🛡️ Endpoints Publics (Pas de Token Requis)

Ces endpoints sont accessibles **sans authentification**:
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /actuator/health`
- `GET /actuator/info`

---

## 📊 Ports des Services

| Service | Port Direct | Port Gateway | Utiliser |
|---------|-------------|--------------|----------|
| API Gateway | - | **8080** | ✅ **Toujours** |
| Auth Service | 8081 | via 8080 | ✅ Via Gateway |
| Ingestion | 8082 | via 8080 | ✅ Via Gateway |
| Analytics | 8083 | via 8080 | ✅ Via Gateway |
| Alert | 8084 | via 8080 | ✅ Via Gateway |

**⚠️ RÈGLE:** En production, bloquez les ports directs (8081-8084) par firewall!

---

## 🔧 Configuration JWT

**Fichier:** `infrastructure/api-gateway/src/main/resources/application.yml`

```yaml
jwt:
  secret: mySecretKeyForJWTTokenGeneration1234567890
  expiration: 86400000  # 24 heures en millisecondes
```

**⚠️ En Production:** Changez le `jwt.secret` et utilisez des variables d'environnement!

---

## ✅ Checklist de Sécurité

- [x] JWT validation au Gateway
- [x] Headers sécurisés (`X-Tenant-Id`, `X-User-Id`, `X-User-Roles`)
- [x] Validation tenant dans Analytics Service
- [x] Validation tenant dans Alert Service
- [x] Isolation multi-tenant stricte
- [x] Rate limiting (100 req/s par user)
- [x] Circuit breakers pour résilience
- [ ] TODO: HTTPS/TLS en production
- [ ] TODO: Rotation des clés JWT
- [ ] TODO: Audit logs des accès

---

**Version:** 1.0.0  
**Date:** 22 Novembre 2025  
**Sécurité:** ✅ Production-Ready (avec HTTPS)
