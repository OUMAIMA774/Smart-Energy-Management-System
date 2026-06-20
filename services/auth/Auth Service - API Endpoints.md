# 🔐 Auth Service - API Endpoints

**Port:** 8081

**Base URL:** `http://localhost:8081`

Le service d'authentification gère l'authentification, l'autorisation, la gestion des utilisateurs, des tenants et des capteurs.

---

### 🔑 Authentication Endpoints

#### 1. **Register User**
- **Method:** `POST`
- **Path:** `/api/v1/auth/register`
- **Auth:** ❌ Non requis
- **Description:** Enregistrer un nouvel utilisateur dans le système
- **Roles:** `ADMIN`, `MANAGER`, `ANALYST`, `VIEWER`

#### 2. **Login**
- **Method:** `POST`
- **Path:** `/api/v1/auth/login`
- **Auth:** ❌ Non requis
- **Description:** Authentifier l'utilisateur et recevoir les tokens JWT (access token 24h, refresh token 7 jours)

#### 3. **Refresh Token**
- **Method:** `POST`
- **Path:** `/api/v1/auth/refresh`
- **Auth:** ❌ Non requis (utilise refresh token)
- **Description:** Obtenir un nouveau access token en utilisant le refresh token

#### 4. **Logout**
- **Method:** `POST`
- **Path:** `/api/v1/auth/logout`
- **Auth:** ❌ Non requis (utilise refresh token)
- **Description:** Déconnecter l'utilisateur en invalidant le refresh token dans Redis

#### 5. **Get Current User**
- **Method:** `GET`
- **Path:** `/api/v1/auth/me`
- **Auth:** ✅ Bearer Token requis
- **Description:** Récupérer les informations de l'utilisateur actuellement connecté

---

### 🔐 Password Management Endpoints

#### 6. **Change Password**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/change-password`
- **Auth:** ✅ Bearer Token requis
- **Description:** Changer le mot de passe de l'utilisateur connecté

#### 7. **Forgot Password**
- **Method:** `POST`
- **Path:** `/api/v1/auth/forgot-password`
- **Auth:** ❌ Non requis
- **Description:** Initier le processus de réinitialisation (envoie email avec token valide 1h)

#### 8. **Reset Password**
- **Method:** `POST`
- **Path:** `/api/v1/auth/reset-password`
- **Auth:** ❌ Non requis (utilise reset token)
- **Description:** Réinitialiser le mot de passe avec le token reçu par email

#### 9. **Validate Reset Token**
- **Method:** `GET`
- **Path:** `/api/v1/auth/reset-password/validate?token={token}`
- **Auth:** ❌ Non requis
- **Description:** Vérifier si un token de réinitialisation est valide

#### 10. **Health Check**
- **Method:** `GET`
- **Path:** `/api/v1/auth/health`
- **Auth:** ❌ Non requis
- **Description:** Vérifier l'état de santé du service d'authentification

---

### 👥 User Management Endpoints
> **Note:** Tous nécessitent le rôle **ADMIN**

#### 11. **Get All Users**
- **Method:** `GET`
- **Path:** `/api/v1/auth/users`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Récupérer tous les utilisateurs avec pagination et filtres
- **Query Params:** `tenantId`, `role`, `search`, `page`, `size`, `sortBy`, `sortDir`

#### 12. **Get User By ID**
- **Method:** `GET`
- **Path:** `/api/v1/auth/users/{id}`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Récupérer un utilisateur spécifique par son UUID

#### 13. **Update User**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/users/{id}`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Mettre à jour les informations d'un utilisateur (prénom, nom, email, statut)

#### 14. **Update User Role**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/users/{id}/roles`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Changer le rôle d'un utilisateur

#### 15. **Delete User**
- **Method:** `DELETE`
- **Path:** `/api/v1/auth/users/{id}`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Supprimer un utilisateur (soft delete - désactive l'utilisateur)

#### 16. **Enable User**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/users/{id}/enable`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Réactiver un compte utilisateur désactivé

#### 17. **Get User Statistics**
- **Method:** `GET`
- **Path:** `/api/v1/auth/users/stats`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Obtenir les statistiques des utilisateurs (total, actifs)

---

### 🏢 Tenant Management Endpoints
> **Note:** Tous nécessitent le rôle **ADMIN**

#### 18. **Create Tenant**
- **Method:** `POST`
- **Path:** `/api/v1/auth/tenants`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Créer un nouveau tenant (organisation) dans le système multi-tenant

#### 19. **Get All Tenants**
- **Method:** `GET`
- **Path:** `/api/v1/auth/tenants`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Récupérer tous les tenants avec pagination et filtres
- **Query Params:** `isActive`, `search`, `page`, `size`, `sortBy`, `sortDir`

#### 20. **Get Tenant By ID**
- **Method:** `GET`
- **Path:** `/api/v1/auth/tenants/{id}`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Récupérer un tenant spécifique par son UUID

#### 21. **Update Tenant**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/tenants/{id}`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Mettre à jour les informations d'un tenant (nom, description, statut)

#### 22. **Delete Tenant**
- **Method:** `DELETE`
- **Path:** `/api/v1/auth/tenants/{id}`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Supprimer un tenant (soft delete - désactive le tenant)

#### 23. **Activate Tenant**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/tenants/{id}/activate`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Réactiver un tenant précédemment désactivé

#### 24. **Deactivate Tenant**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/tenants/{id}/deactivate`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Désactiver un tenant (empêche les connexions de ses utilisateurs)

#### 25. **Get Tenant Statistics**
- **Method:** `GET`
- **Path:** `/api/v1/auth/tenants/stats`
- **Auth:** ✅ Bearer Token (ADMIN)
- **Description:** Obtenir les statistiques des tenants (total, actifs)

#### 26. **Get Tenant Sensors**
- **Method:** `GET`
- **Path:** `/api/v1/auth/tenants/{id}/sensors`
- **Auth:** ✅ Bearer Token
- **Description:** Redirection vers `/api/v1/auth/sensors/tenant/{id}`

---

### 📡 Sensor Metadata Management Endpoints
> **Note:** Accessibles à tous les utilisateurs authentifiés, avec isolation multi-tenant

#### 27. **Create Sensor**
- **Method:** `POST`
- **Path:** `/api/v1/auth/sensors`
- **Auth:** ✅ Bearer Token requis
- **Description:** Enregistrer un nouveau capteur avec ses métadonnées
- **Types:** `SMART_METER`, `POWER_MONITOR`, `TEMPERATURE_SENSOR`, `HUMIDITY_SENSOR`
- **Status:** `ACTIVE`, `INACTIVE`, `MAINTENANCE`, `ERROR`

#### 28. **Get All Sensors**
- **Method:** `GET`
- **Path:** `/api/v1/auth/sensors`
- **Auth:** ✅ Bearer Token requis
- **Description:** Liste paginée des capteurs avec filtrage (isolation par tenant sauf ADMIN)
- **Query Params:** `tenantId`, `type`, `status`, `search`, `page`, `size`, `sortBy`, `sortDir`

#### 29. **Get Sensor By ID**
- **Method:** `GET`
- **Path:** `/api/v1/auth/sensors/{id}`
- **Auth:** ✅ Bearer Token requis
- **Description:** Récupérer un capteur spécifique par son UUID

#### 30. **Update Sensor**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/sensors/{id}`
- **Auth:** ✅ Bearer Token requis
- **Description:** Mettre à jour le type, statut, localisation et métadonnées d'un capteur

#### 31. **Delete Sensor**
- **Method:** `DELETE`
- **Path:** `/api/v1/auth/sensors/{id}`
- **Auth:** ✅ Bearer Token requis
- **Description:** Supprimer un capteur (soft delete - marque comme INACTIVE)

#### 32. **Activate Sensor**
- **Method:** `PUT`
- **Path:** `/api/v1/auth/sensors/{id}/activate`
- **Auth:** ✅ Bearer Token requis
- **Description:** Réactiver un capteur (change statut à ACTIVE)

#### 33. **Get Sensors By Tenant**
- **Method:** `GET`
- **Path:** `/api/v1/auth/sensors/tenant/{tenantId}`
- **Auth:** ✅ Bearer Token requis
- **Description:** Liste paginée des capteurs pour un tenant donné
- **Query Params:** `page`, `size`, `sortBy`, `sortDir`

#### 34. **Get Sensor Statistics By Tenant**
- **Method:** `GET`
- **Path:** `/api/v1/auth/sensors/tenant/{tenantId}/stats`
- **Auth:** ✅ Bearer Token requis
- **Description:** Statistiques des capteurs d'un tenant (total, actifs)

#### 35. **Get All Sensors By Tenant (No Pagination)**
- **Method:** `GET`
- **Path:** `/api/v1/auth/sensors/by-tenant/{tenantId}`
- **Auth:** ✅ Bearer Token requis
- **Description:** Liste complète de tous les capteurs d'un tenant sans pagination

---

## 📝 Notes Importantes

### 🔐 Authentification
- La plupart des endpoints nécessitent un token JWT dans le header `Authorization: Bearer {token}`
- Access tokens: durée de vie de 24 heures
- Refresh tokens: valables 7 jours
- Les tokens sont stockés dans Redis pour validation rapide

### 🏢 Multi-Tenancy
- Chaque utilisateur appartient à un tenant
- Les données sont isolées par tenant (sauf pour les ADMIN)
- Les ADMIN peuvent voir et gérer tous les tenants

### 👤 Rôles et Permissions
- **ADMIN**: Accès complet à tout le système
- **MANAGER**: Gestion au niveau du tenant
- **ANALYST**: Analyse de données, accès lecture
- **VIEWER**: Accès lecture seule aux tableaux de bord

### 📊 Pagination
- Tous les endpoints de liste supportent la pagination
- Paramètres par défaut: `page=0`, `size=20`, `sortDir=desc`
- La réponse inclut des métadonnées de pagination (totalItems, totalPages, hasNext, hasPrevious)

### 🔍 Recherche et Filtrage
- Les endpoints de liste supportent des filtres multiples
- La recherche est insensible à la casse
- Possibilité de combiner plusieurs filtres

### ⚠️ Gestion des Erreurs
- Codes HTTP standards (200, 201, 400, 401, 403, 404, 500)
- Messages d'erreur descriptifs en JSON
- Validation des données avec messages détaillés

---

**Version:** 1.0.0  
**Dernière mise à jour:** 20 Novembre 2025  
**Total Endpoints:** 35
