# 🧪 Guide de Test - Frontend Angular

## 📋 Informations Générales

### Configuration
- **URL Frontend:** http://localhost:4200
- **API Gateway:** http://localhost:8080
- **Version Angular:** 20.3.0
- **État:** ✅ Tous les services actifs

### Technologies Utilisées
- **Framework:** Angular 20 (Standalone Components)
- **State Management:** NgRx
- **UI Library:** Angular Material
- **Charts:** Chart.js + ng2-charts
- **i18n:** ngx-translate (FR/EN)
- **HTTP Client:** HttpClient avec intercepteurs

---

## 🚀 Accès à l'Application

### 1️⃣ Ouvrir l'Application
Ouvrez votre navigateur et accédez à :
```
http://localhost:4200
```

### 2️⃣ Vérifier le Chargement
- ✅ L'application devrait se charger sans erreurs
- ✅ Le logo et le nom "Smart Energy Monitoring System" devraient s'afficher
- ✅ La page de login devrait être visible

---

## 🔐 Tests d'Authentification

### Page de Login (`/auth/login`)
**URL:** http://localhost:4200/auth/login

**Éléments à vérifier :**
- [ ] Formulaire de connexion avec email et mot de passe
- [ ] Icône "bolt" (éclair) du logo
- [ ] Bouton "Se connecter"
- [ ] Lien "Mot de passe oublié ?"
- [ ] Lien "S'inscrire"
- [ ] Case à cocher "Se souvenir de moi"
- [ ] Messages de validation en temps réel

**Test de connexion :**
```
Email: admin@example.com
Mot de passe: admin123
```

**Cas de test :**
1. ❌ **Email invalide** → Message d'erreur
2. ❌ **Champs vides** → Messages de validation
3. ✅ **Credentials valides** → Redirection vers dashboard
4. 🔄 **Token JWT** → Vérifier dans DevTools (Application > Local Storage)

### Page d'Inscription (`/auth/register`)
**URL:** http://localhost:4200/auth/register

**Éléments à vérifier :**
- [ ] Formulaire d'inscription complet
- [ ] Validation des champs (email, password, confirmation)
- [ ] Bouton "S'inscrire"
- [ ] Redirection vers login après succès

### Mot de Passe Oublié (`/auth/forgot-password`)
**URL:** http://localhost:4200/auth/forgot-password

**Éléments à vérifier :**
- [ ] Champ email
- [ ] Bouton "Envoyer le lien de réinitialisation"
- [ ] Message de confirmation

---

## 📊 Tests du Dashboard

### Vue d'ensemble (`/dashboard`)
**URL:** http://localhost:4200/dashboard

**KPI Cards (4 cartes) :**
- [ ] 📊 **Consommation Totale** (en kWh)
- [ ] 📈 **Consommation Moyenne** (en kWh)
- [ ] 📉 **Pic de Consommation** (en kWh)
- [ ] 🎯 **Capteurs Actifs** (nombre)

**Fonctionnalités interactives :**
- [ ] Bouton "Actualiser" pour rafraîchir les données
- [ ] Toggle "Auto-refresh" pour l'actualisation automatique
- [ ] Affichage de la dernière actualisation
- [ ] Graphique de consommation (Chart.js)
- [ ] Section "Alertes récentes"

**Actions à tester :**
1. Cliquer sur **Actualiser** → Vérifier le rechargement
2. Activer **Auto-refresh** → Vérifier l'actualisation toutes les X secondes
3. Observer les **graphiques** → Animations et données
4. Vérifier la **responsive design** (réduire la fenêtre)

---

## 🎛️ Tests des Capteurs

### Liste des Capteurs (`/sensors`)
**URL:** http://localhost:4200/sensors

**Éléments à vérifier :**
- [ ] Tableau des capteurs
- [ ] Filtres et recherche
- [ ] Pagination
- [ ] Bouton "Ajouter un capteur"
- [ ] Actions : Modifier, Supprimer

**Colonnes attendues :**
- ID du capteur
- Nom
- Type
- Localisation
- État (Actif/Inactif)
- Dernière lecture
- Actions

**Tests fonctionnels :**
1. 🔍 **Rechercher** un capteur
2. 🎨 **Filtrer** par type/état
3. ➕ **Ajouter** un nouveau capteur
4. ✏️ **Modifier** un capteur existant
5. 🗑️ **Supprimer** un capteur (avec confirmation)
6. 📄 **Paginer** les résultats

---

## 📈 Tests d'Analytics

### Analyses (`/analytics`)
**URL:** http://localhost:4200/analytics

**Composants à vérifier :**
- [ ] Graphiques avancés
- [ ] Sélecteur de période (jour, semaine, mois, année)
- [ ] Export des données (CSV, PDF)
- [ ] Comparaisons temporelles
- [ ] Statistiques détaillées

**Types de graphiques :**
- Évolution temporelle
- Comparaisons
- Distributions
- Tendances

**Tests :**
1. Changer la **période** d'analyse
2. **Exporter** les données
3. Vérifier les **calculs** statistiques
4. Tester la **responsivité** des graphiques

---

## 🚨 Tests des Alertes

### Gestion des Alertes (`/alerts`)
**URL:** http://localhost:4200/alerts

**Éléments à vérifier :**
- [ ] Liste des alertes (critiques, warnings, info)
- [ ] Filtrage par sévérité
- [ ] Filtrage par état (actif, résolu)
- [ ] Détails d'une alerte
- [ ] Résolution d'alertes

**Niveaux de sévérité :**
- 🔴 **Critical** (rouge)
- 🟠 **Warning** (orange)
- 🟡 **Info** (jaune)

**Actions à tester :**
1. Voir les **détails** d'une alerte
2. **Marquer comme résolu**
3. **Filtrer** par sévérité
4. Vérifier les **notifications** en temps réel

---

## ⚙️ Tests d'Administration

### Gestion des Utilisateurs (`/admin/users`)
**URL:** http://localhost:4200/admin/users

**Fonctionnalités :**
- [ ] Liste des utilisateurs
- [ ] Ajout d'utilisateur
- [ ] Modification d'utilisateur
- [ ] Suppression d'utilisateur
- [ ] Gestion des rôles

### Gestion des Tenants (`/admin/tenants`)
**URL:** http://localhost:4200/admin/tenants

**Fonctionnalités :**
- [ ] Liste des tenants (multi-tenancy)
- [ ] Création de tenant
- [ ] Configuration par tenant

### Paramètres Système (`/admin/settings`)
**URL:** http://localhost:4200/admin/settings

**Paramètres configurables :**
- [ ] Paramètres généraux
- [ ] Configuration email
- [ ] Seuils d'alerte
- [ ] Politiques de sécurité

---

## 🌐 Tests d'Internationalisation

### Changement de Langue

**Langues supportées :**
- 🇫🇷 Français (par défaut)
- 🇬🇧 English

**À tester :**
1. Changer la langue depuis le header
2. Vérifier que tous les textes changent
3. Vérifier les formats de date/heure
4. Vérifier les messages d'erreur

---

## 🔒 Tests de Sécurité

### Intercepteurs HTTP

**JWT Interceptor :**
- [ ] Token ajouté automatiquement aux requêtes
- [ ] Refresh du token avant expiration
- [ ] Redirection vers login si token expiré

**Tenant Context Interceptor :**
- [ ] Header `X-Tenant-ID` ajouté aux requêtes

**Error Interceptor :**
- [ ] Gestion des erreurs 401, 403, 500
- [ ] Messages d'erreur user-friendly
- [ ] Notifications d'erreur

### Guards de Route

**Auth Guard :**
- [ ] Redirection vers `/auth/login` si non authentifié
- [ ] Accès aux routes protégées après login

---

## 🧰 Tests Techniques

### DevTools - Console

Vérifier qu'il n'y a **AUCUNE erreur** dans :
```
F12 → Console
```

**Erreurs à surveiller :**
- ❌ Erreurs JavaScript
- ❌ Erreurs de compilation Angular
- ❌ Erreurs de requêtes HTTP
- ⚠️ Warnings (peuvent être tolérés)

### DevTools - Network

**Requêtes à vérifier :**
```
F12 → Network
```

1. **Appels API :**
   - `GET /api/v1/auth/me`
   - `GET /api/v1/dashboard/kpis`
   - `GET /api/v1/sensors`
   - `GET /api/v1/alerts`

2. **Headers HTTP :**
   - `Authorization: Bearer <token>`
   - `X-Tenant-ID: <tenant-id>`
   - `Content-Type: application/json`

3. **Status Codes :**
   - ✅ 200 OK
   - ✅ 201 Created
   - ⚠️ 401 Unauthorized (si non connecté)
   - ❌ 500 Internal Server Error

### DevTools - Application

**Local Storage :**
```javascript
access_token: "eyJhbGc..."
refresh_token: "eyJhbGc..."
current_user: {"id": 1, "email": "admin@example.com", ...}
```

**Session Storage :**
- Vérifier les données temporaires

---

## 📱 Tests de Responsivité

### Breakpoints à Tester

**Desktop (1920x1080) :**
- [ ] Layout complet
- [ ] Sidebar visible
- [ ] Toutes les colonnes visibles

**Tablet (768x1024) :**
- [ ] Sidebar collapsible
- [ ] Grilles adaptées
- [ ] Navigation hamburger

**Mobile (375x667) :**
- [ ] Navigation mobile
- [ ] Cartes empilées
- [ ] Formulaires adaptés

**Test :**
```
F12 → Toggle Device Toolbar (Ctrl+Shift+M)
```

---

## 🎨 Tests UI/UX

### Thème Angular Material

**Couleurs :**
- 🔵 **Primary:** Bleu
- 🟢 **Accent:** Vert
- 🔴 **Warn:** Rouge

**Composants Material :**
- [ ] Cards
- [ ] Buttons
- [ ] Form Fields
- [ ] Icons
- [ ] Dialogs
- [ ] Snackbars
- [ ] Tables
- [ ] Tooltips

### Animations

- [ ] Transitions de page
- [ ] Loading spinners
- [ ] Graphiques animés
- [ ] Hover effects

---

## 🧪 Tests de Performance

### Temps de Chargement

**Outils :**
```
F12 → Lighthouse → Generate Report
```

**Métriques à vérifier :**
- [ ] **FCP** (First Contentful Paint) < 2s
- [ ] **LCP** (Largest Contentful Paint) < 2.5s
- [ ] **TTI** (Time to Interactive) < 3s
- [ ] **Performance Score** > 80

### Optimisations

- [ ] Lazy loading des modules
- [ ] Code splitting
- [ ] Compression Gzip (Nginx)
- [ ] Cache des assets statiques
- [ ] Service Workers (si activé)

---

## 🐛 Scénarios de Test Complets

### Scénario 1 : Nouveau Utilisateur
1. Accéder à http://localhost:4200
2. Cliquer sur "S'inscrire"
3. Remplir le formulaire
4. Vérifier l'email de confirmation
5. Se connecter avec les nouveaux identifiants
6. Explorer le dashboard

### Scénario 2 : Gestion de Capteur
1. Se connecter
2. Aller dans "Capteurs"
3. Ajouter un nouveau capteur
4. Vérifier qu'il apparaît dans la liste
5. Modifier le capteur
6. Vérifier les changements
7. Supprimer le capteur

### Scénario 3 : Analyse de Données
1. Se connecter
2. Aller dans "Dashboard"
3. Observer les KPIs
4. Aller dans "Analytics"
5. Changer la période
6. Exporter les données
7. Vérifier le fichier exporté

### Scénario 4 : Gestion d'Alertes
1. Se connecter
2. Aller dans "Alertes"
3. Filtrer par sévérité "Critical"
4. Ouvrir une alerte
5. Marquer comme résolu
6. Vérifier la mise à jour

---

## 🔍 Checklist Finale

### Fonctionnalités Essentielles
- [ ] ✅ Login/Logout fonctionne
- [ ] ✅ Dashboard affiche les données
- [ ] ✅ Navigation entre pages
- [ ] ✅ API calls réussis
- [ ] ✅ Gestion d'erreurs
- [ ] ✅ Internationalisation
- [ ] ✅ Responsive design
- [ ] ✅ Performance acceptable

### Intégration Backend
- [ ] ✅ Auth Service (port 8081)
- [ ] ✅ Ingestion Service (port 8082)
- [ ] ✅ Analytics Service (port 8083)
- [ ] ✅ Alert Service (port 8084)
- [ ] ✅ API Gateway (port 8080)

### Sécurité
- [ ] ✅ JWT tokens fonctionnent
- [ ] ✅ Routes protégées
- [ ] ✅ CORS configuré
- [ ] ✅ Headers de sécurité (CSP, X-Frame-Options)

---

## 🛠️ Commandes Utiles

### Vérifier les Logs
```powershell
# Logs du frontend
docker logs sems-frontend --tail 100 -f

# Logs de l'API Gateway
docker logs sems-gateway --tail 100 -f

# Logs du service Auth
docker logs sems-auth --tail 100 -f
```

### Redémarrer le Frontend
```powershell
docker restart sems-frontend
```

### Rebuild le Frontend
```powershell
docker-compose up -d --build frontend
```

### Inspecter le Container
```powershell
docker exec -it sems-frontend sh
```

---

## 📞 Endpoints API à Tester

### Auth Service
```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me
POST   /api/v1/auth/logout
```

### Dashboard
```
GET    /api/v1/dashboard/kpis
GET    /api/v1/dashboard/consumption
```

### Sensors
```
GET    /api/v1/sensors
POST   /api/v1/sensors
GET    /api/v1/sensors/{id}
PUT    /api/v1/sensors/{id}
DELETE /api/v1/sensors/{id}
```

### Analytics
```
GET    /api/v1/analytics/consumption?period=day
GET    /api/v1/analytics/statistics
GET    /api/v1/analytics/trends
```

### Alerts
```
GET    /api/v1/alerts
GET    /api/v1/alerts/{id}
PUT    /api/v1/alerts/{id}/resolve
```

---

## 🎯 Résumé

**Application Frontend:** ✅ OPÉRATIONNELLE
**Services Backend:** ✅ ACTIFS
**Bases de données:** ✅ CONNECTÉES
**Message Broker:** ✅ EN LIGNE

**🌐 Accès:** http://localhost:4200

**Bon test ! 🚀**
