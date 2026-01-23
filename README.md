# 📚 Application de Gestion de Bibliothèque

Application complète de gestion de bibliothèque avec backend Laravel 11 et frontend Angular 17+.

## 🏗️ Architecture

```
library/
├── library-backend/    # Backend Laravel (API REST)
└── frontend/          # Frontend Angular 17+
```

## 🚀 Installation

### Prérequis

- PHP 8.1+
- Composer
- Node.js 18+
- npm ou yarn
- MySQL/PostgreSQL

### Backend Laravel

```bash
cd library-backend

# Installer les dépendances
composer install

# Copier le fichier .env
cp .env.example .env

# Générer la clé d'application
php artisan key:generate

# Configurer la base de données dans .env
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=library
# DB_USERNAME=root
# DB_PASSWORD=

# Exécuter les migrations
php artisan migrate

# Démarrer le serveur
php artisan serve
```

Le backend sera accessible sur `http://localhost:8000`

### Frontend Angular

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
ng serve
```

Le frontend sera accessible sur `http://localhost:4200`

## 📋 Fonctionnalités

### Backend (Laravel)

#### ✅ Gestion des livres
- CRUD complet des livres
- Gestion du stock (total et disponible)
- Statuts : Disponible, Emprunté
- Recherche multicritères (titre, auteur, genre, ISBN, disponibilité)
- Mise à jour automatique du stock lors des emprunts/retours
- Gestion des genres

#### ✅ Gestion des auteurs
- CRUD complet des auteurs
- Fiche auteur avec liste des livres associés
- Gestion de la biographie et date de naissance

#### ✅ Gestion des utilisateurs
- CRUD utilisateurs (Admin)
- Création de bibliothécaires (Admin)
- Profil utilisateur avec historique et pénalités
- Statut actif/suspendu (avec raison)

#### ✅ Emprunts (Check-in / Check-out)
- Emprunt de livre avec vérification de disponibilité et stock
- Calcul automatique de la date de retour
- Retour de livre avec mise à jour automatique du stock
- Retour via ID de BorrowRecord (pour les bibliothécaires)
- Calcul automatique des retards et pénalités
- Historique personnel pour les membres

#### ✅ Statistiques
- **Pour Admin/Librarian** : Statistiques globales (total livres, disponibles, emprunts actifs, en retard, membres, auteurs)
- **Pour Member** : Statistiques personnelles (emprunts actifs, en retard, total emprunts, retournés)
- Livres les plus empruntés
- Emprunts en retard (globaux ou personnels selon le rôle)
- Statistiques par genre
- Top emprunteurs

#### ✅ API REST
- API versionnée (`/api/v1`)
- Authentification avec Laravel Sanctum
- Rôles : ADMIN, LIBRARIAN, MEMBER
- Validation via Form Requests
- Gestion des permissions par rôle

### Frontend (Angular)

#### ✅ Architecture moderne
- Angular 17+ avec Standalone Components
- TypeScript strict
- Signals pour la gestion d'état
- SCSS pour le styling
- Angular Material pour l'UI
- DateAdapter personnalisé pour le format français (JJ/MM/AAAA)

#### ✅ Fonctionnalités
- **Authentification** : Login/Register avec gestion des rôles
- **Dashboard** : 
  - Stats globales pour Admin/Librarian
  - Stats personnelles pour Member
  - Livres les plus empruntés
  - Emprunts en retard
- **Livres** : 
  - Liste avec pagination
  - Recherche avancée multicritères
  - Détails avec emprunt/réservation (Member)
  - CRUD complet (Librarian+)
  - Gestion du stock
- **Auteurs** : 
  - Liste avec pagination
  - Fiche détaillée avec livres associés
  - CRUD complet (Librarian+)
- **Emprunts** : 
  - Liste active/retournés/en retard (Librarian+)
  - Retour de livre via interface
  - Historique personnel (Member)
- **Profil** : 
  - Informations utilisateur
  - Historique des emprunts
  - Pénalités
- **Interface responsive** : Adaptée mobile et desktop

#### ✅ Sécurité
- Guards de routes (auth, librarian)
- Intercepteur HTTP pour l'authentification
- Gestion des tokens Sanctum
- Protection des routes sensibles

## 🔐 Rôles et Permissions

### ADMIN
- Accès complet à toutes les fonctionnalités
- Gestion des utilisateurs (création de bibliothécaires)
- Suppression de livres/utilisateurs/auteurs
- Consultation des statistiques globales

### LIBRARIAN
- Gestion des livres (CRUD)
- Gestion des auteurs (CRUD)
- Gestion des emprunts (retour via interface)
- Consultation des statistiques globales
- Gestion des membres

### MEMBER
- Consultation du catalogue
- Emprunt de livres (si disponible)
- Réservation de livres (si indisponible)
- Consultation de son profil et historique
- Consultation de ses statistiques personnelles

## 📡 API Endpoints

### Authentification
- `POST /api/v1/login` - Connexion
- `POST /api/v1/register` - Inscription
- `POST /api/v1/create-librarian` - Créer un bibliothécaire (Admin)

### Livres
- `GET /api/v1/books` - Liste des livres (paginée)
- `GET /api/v1/books/search` - Recherche multicritères
- `GET /api/v1/books/{id}` - Détails d'un livre
- `POST /api/v1/books` - Créer un livre (Librarian+)
- `PUT /api/v1/books/{id}` - Modifier un livre (Librarian+)
- `DELETE /api/v1/books/{id}` - Supprimer un livre (Admin)
- `POST /api/v1/books/{id}/borrow` - Emprunter (Member)
- `POST /api/v1/books/{id}/return` - Retourner (Member ou Librarian+)

### Auteurs
- `GET /api/v1/authors` - Liste des auteurs (paginée)
- `GET /api/v1/authors/{id}` - Détails d'un auteur (avec livres)
- `POST /api/v1/authors` - Créer un auteur (Librarian+)
- `PUT /api/v1/authors/{id}` - Modifier un auteur (Librarian+)
- `DELETE /api/v1/authors/{id}` - Supprimer un auteur (Admin)

### Utilisateurs
- `GET /api/v1/users` - Liste des utilisateurs (Admin)
- `GET /api/v1/users/{id}` - Détails d'un utilisateur (Admin)
- `GET /api/v1/users/profile` - Profil de l'utilisateur connecté
- `POST /api/v1/users` - Créer un utilisateur (inscription)
- `PUT /api/v1/users/{id}` - Modifier un utilisateur (Admin ou soi-même)
- `DELETE /api/v1/users/{id}` - Supprimer un utilisateur (Admin)

### Emprunts
- `GET /api/v1/borrow-records` - Liste des emprunts avec filtres (Librarian+)
  - Paramètres : `status` (active, returned, overdue), `page`, `limit`
- `GET /api/v1/borrow-records/my-history` - Historique personnel (Member)
- `GET /api/v1/borrow-records/{id}` - Détails d'un emprunt (Librarian+)
- `POST /api/v1/borrow-records/{id}/return` - Retourner un livre via BorrowRecord ID (Librarian+)

### Statistiques
- `GET /api/v1/statistics/general` - Statistiques générales (globales pour Admin/Librarian, personnelles pour Member)
- `GET /api/v1/statistics/most-borrowed` - Livres les plus empruntés
  - Paramètre : `limit` (défaut: 10)
- `GET /api/v1/statistics/overdue-loans` - Emprunts en retard (globaux ou personnels selon le rôle)
- `GET /api/v1/statistics/by-genre` - Statistiques par genre (Librarian+)
- `GET /api/v1/statistics/top-borrowers` - Top emprunteurs (Librarian+)
  - Paramètre : `limit` (défaut: 10)

## 🛠️ Technologies utilisées

### Backend
- Laravel 11
- Laravel Sanctum (Authentification par tokens)
- MySQL/PostgreSQL
- Eloquent ORM
- Carbon (gestion des dates)

### Frontend
- Angular 17+
- Angular Material (UI components)
- RxJS (programmation réactive)
- TypeScript strict
- SCSS
- Signals (gestion d'état moderne)

## 📝 Structure du code

### Backend
```
library-backend/
├── app/
│   ├── Enums/              # Enums (BookStatus, UserRole)
│   ├── Helpers/            # Helpers (Response)
│   ├── Http/
│   │   ├── Controllers/    # Controllers API
│   │   │   ├── AuthorController.php
│   │   │   ├── BookController.php
│   │   │   ├── BorrowRecordController.php
│   │   │   ├── StatisticsController.php
│   │   │   └── UserController.php
│   │   └── Requests/        # Form Requests (Validation)
│   └── Models/             # Modèles Eloquent
│       ├── Author.php
│       ├── Book.php
│       ├── BorrowRecord.php
│       └── User.php
├── database/
│   └── migrations/          # Migrations de base de données
└── routes/
    └── api.php              # Routes API
```

### Frontend
```
frontend/src/app/
├── core/
│   ├── guards/              # Guards de routes (auth, librarian)
│   ├── interceptors/       # Intercepteurs HTTP (auth)
│   └── services/           # Services API
│       ├── api.service.ts
│       ├── auth.service.ts
│       ├── author.service.ts
│       ├── book.service.ts
│       ├── loan.service.ts
│       ├── member.service.ts
│       └── statistics.service.ts
├── features/
│   ├── auth/               # Authentification
│   │   ├── login/
│   │   └── create-librarian/
│   ├── authors/            # Gestion des auteurs
│   │   ├── author-list/
│   │   ├── author-detail/
│   │   └── author-form/
│   ├── books/              # Gestion des livres
│   │   ├── book-list/
│   │   ├── book-detail/
│   │   └── book-form/
│   ├── dashboard/          # Dashboard
│   ├── loans/              # Emprunts
│   │   └── loan-list/
│   └── members/            # Adhérents
│       ├── member-list/
│       └── member-detail/
└── shared/
    └── layout/             # Layout principal
```

## 🔧 Fonctionnalités techniques

### Gestion du stock
- Mise à jour automatique du stock disponible lors des emprunts/retours
- Vérification du stock avant autorisation d'emprunt
- Affichage du stock disponible dans l'interface

### Format de date
- DateAdapter personnalisé pour le format français (JJ/MM/AAAA)
- Support de la saisie manuelle au format français
- Compatibilité avec les datepickers Angular Material

### Gestion des emprunts
- Retour de livre via ID de BorrowRecord (pour les bibliothécaires)
- Retour de livre via ID de livre (pour les membres)
- Calcul automatique des jours de retard
- Pénalités calculées automatiquement

### Dashboard adaptatif
- Statistiques globales pour Admin/Librarian
- Statistiques personnelles pour Member
- Affichage conditionnel selon le rôle

## 🧪 Tests

### Backend
```bash
cd library-backend
php artisan test
```

### Frontend
```bash
cd frontend
ng test
```

## 📦 Déploiement

### Backend
1. Configurer `.env` pour la production
2. Exécuter `php artisan config:cache`
3. Exécuter `php artisan route:cache`
4. Exécuter `php artisan migrate --force`
5. Configurer le serveur web (Apache/Nginx)

### Frontend
```bash
cd frontend
ng build --configuration production
```

Les fichiers seront générés dans `dist/frontend/`

## 🔑 Configuration

### Variables d'environnement Backend (.env)
```env
APP_NAME="Library Management"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=library
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:4200
SESSION_DOMAIN=localhost
```

### Variables d'environnement Frontend (environment.ts)
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api/v1'
};
```

## 📄 Licence

Ce projet est un projet éducatif/démonstration.

## 👥 Auteur

Développé dans le cadre d'un projet de gestion de bibliothèque.

---

**Note importante** : Assurez-vous que le backend Laravel est démarré (`php artisan serve`) avant de lancer le frontend Angular pour que les appels API fonctionnent correctement.
