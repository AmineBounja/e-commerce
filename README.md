# Plateforme E-Commerce Full-Stack 2026 (Atelier Commerce)

Application e-commerce full-stack moderne construite avec **Spring Boot 3**, **Spring Security (JWT)**, **Spring Data JPA**, **MySQL** et **React (Vite)**.

---

## Fonctionnalités principales

### Espace Client
- **Catalogue interactif** : consultation des produits, filtrage par catégorie, recherche instantanée, tri par prix/nom/nouveautés et fiche produit détaillée.
- **Authentification sécurisée JWT** : inscription (`CUSTOMER`), connexion, gestion de session stateless avec rôles `ADMIN` et `CUSTOMER`.
- **Panier persistant** : ajout/suppression de produits, ajustement des quantités avec contrôle des stocks en base de données.
- **Passage & suivi de commandes** : validation avec adresse de livraison, décrémentation atomique du stock, timeline de suivi (`PENDING` → `CONFIRMED` → `SHIPPED` → `DELIVERED`) et annulation des commandes en attente.

### Tableau de bord Administrateur (`ADMIN`)
- **Vue d'ensemble KPI** : chiffre d'affaires actif, nombre total de commandes, commandes en attente, répartition par statut.
- **Gestion des produits (CRUD)** : création, modification, gestion du stock, mise en avant et activation/désactivation.
- **Gestion des catégories (CRUD)** : création, édition et suppression sécurisée.
- **Gestion des commandes** : consultation globale et mise à jour du statut d'expédition.

---

## Stack technique

- **Backend** : Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, JJWT, Maven
- **Base de données** : MySQL 8.4 (et profil `dev` H2 en mémoire pour test rapide sans serveur MySQL)
- **Frontend** : React 19, JavaScript (ES Modules), React Router, Axios, Lucide React, Vite

---

## Structure du projet

```text
ecommerce-platform-2026/
├── backend/                  # API REST Spring Boot (Maven)
│   ├── src/main/java/com/ecommerce/platform/
│   │   ├── config/           # SecurityConfig & DataSeeder
│   │   ├── controller/       # Auth, Product, Category, Cart, Order, Admin
│   │   ├── dto/              # Records Java + Jakarta Validation
│   │   ├── entity/           # Entités JPA (User, Category, Product, Cart, Order)
│   │   ├── exception/        # Gestion globale des erreurs REST
│   │   ├── repository/       # Spring Data JPA Repositories
│   │   ├── security/         # JwtService & JwtAuthenticationFilter
│   │   └── service/          # Logique métier & transactions
│   └── src/test/             # Tests d'intégration MockMvc
├── frontend/                 # Interface React + Vite
│   └── src/
│       ├── api/              # Client Axios + intercepteur JWT
│       ├── components/       # Navbar, CartDrawer, ProtectedRoute
│       ├── context/          # AuthContext & CartContext
│       └── pages/            # Catalog, ProductDetail, Login, Register, Orders, AdminDashboard
├── docker-compose.yml        # Conteneur MySQL 8.4 prêt à l'emploi
└── README.md
```

---

## Démarrage rapide

### 1. Base de données MySQL (recommandé)
Lancez MySQL via Docker :
```bash
docker compose up -d
```
Ou créez une base MySQL `ecommerce_db` et configurez les variables d'environnement (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`).

### 2. Lancer le Backend Spring Boot
Avec MySQL :
```bash
cd backend
mvn spring-boot:run
```
Ou sans MySQL (base H2 en mémoire avec jeu de données initialisé automatiquement) :
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```
L'API démarre sur `http://localhost:8080`.

### 3. Lancer le Frontend React
```bash
cd frontend
npm install
npm run dev
```
L'interface est accessible sur `http://localhost:5173`.

---

## Comptes de démonstration (DataSeeder)

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **ADMIN** | `admin@shop.com` | `Admin@2026` |
| **CUSTOMER** | `client@shop.com` | `Client@2026` |

---

## Tests

Exécuter les tests d'intégration backend :
```bash
cd backend
mvn test
```

Build de production frontend :
```bash
cd frontend
npm run build
```

---

## Endpoints API principaux

- `POST /api/auth/register` — Inscription client
- `POST /api/auth/login` — Connexion et génération du token JWT
- `GET /api/products` — Catalogue public (filtres : `categoryId`, `search`, `sortBy`, `sortDir`)
- `GET /api/categories` — Liste des catégories
- `GET /api/cart` • `POST /api/cart/items` • `PUT /api/cart/items/{itemId}` — Gestion du panier
- `POST /api/orders` • `GET /api/orders/my` • `POST /api/orders/{id}/cancel` — Commandes client
- `GET /api/admin/summary` • `GET /api/admin/orders` • `PATCH /api/admin/orders/{id}/status` — Administration (`ROLE_ADMIN`)
