<<<<<<< HEAD
# 📚 Application de Gestion de Bibliothèque

Application complète de gestion de bibliothèque avec backend Laravel et frontend Angular moderne.

## 🏗️ Architecture

```
bibliotheque/
├── library-management-api/    # Backend Laravel (API REST)
└── frontend/                  # Frontend Angular 17+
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
cd library-management-api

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
# DB_DATABASE=bibliotheque
# DB_USERNAME=root
# DB_PASSWORD=

# Exécuter les migrations
php artisan migrate

# (Optionnel) Remplir la base de données avec des données de test
php artisan db:seed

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
- Statuts : Disponible, Emprunté, Perdu
- Recherche multicritères (titre, auteur, genre, ISBN, disponibilité)
- Gestion automatique du statut selon le stock

#### ✅ Gestion des adhérents
- CRUD adhérents
- Fiche adhérent avec historique complet
- Statut actif/suspendu (avec raison)
- Calcul automatique des pénalités

#### ✅ Emprunts (Check-in / Check-out)
- Emprunt de livre avec vérification de disponibilité
- Calcul automatique de la date de retour (14 jours par défaut)
- Retour de livre avec mise à jour du stock
- Calcul automatique des retards et pénalités

#### ✅ Retards & Pénalités
- Calcul automatique des jours de retard
- Pénalités : 0.50€ par jour de retard
- Pénalité fixe de 50€ pour livre perdu
- Suspension automatique si pénalités impayées

#### ✅ Réservations
- Réservation automatique si livre indisponible
- File d'attente par livre (priorité par date)
- Attribution automatique lors du retour
- Expiration des réservations (7 jours)

#### ✅ Statistiques
- Livres les plus empruntés
- Nombre total d'emprunts
- Retards fréquents
- Statistiques par genre
- Top emprunteurs

#### ✅ API REST
- API versionnée (`/api/v1`)
- Authentification avec Laravel Sanctum
- Rôles : ADMIN, LIBRARIAN, MEMBER
- Validation via Form Requests
- Services métiers séparés

### Frontend (Angular)

#### ✅ Architecture moderne
- Angular 17+ avec Standalone Components
- TypeScript strict
- Signals pour la gestion d'état
- SCSS pour le styling
- Angular Material pour l'UI

#### ✅ Fonctionnalités
- **Authentification** : Login/Register avec gestion des rôles
- **Dashboard** : Statistiques clés et vue d'ensemble
- **Livres** : Liste, recherche, détails, emprunt/réservation
- **Adhérents** : Liste, fiche détaillée, historique, pénalités
- **Emprunts** : Liste active/retournés/en retard
- **Interface responsive** : Adaptée mobile et desktop

#### ✅ Sécurité
- Guards de routes (auth, admin, librarian)
- Intercepteur HTTP pour l'authentification
- Gestion des tokens JWT
- Protection des routes sensibles

## 🔐 Rôles et Permissions

### ADMIN
- Accès complet à toutes les fonctionnalités
- Gestion des utilisateurs (création de bibliothécaires)
- Suppression de livres/utilisateurs

### LIBRARIAN
- Gestion des livres (CRUD)
- Gestion des adhérents
- Gestion des emprunts
- Consultation des statistiques

### MEMBER
- Consultation du catalogue
- Emprunt de livres
- Réservation de livres
- Consultation de son profil et historique

## 📡 API Endpoints

### Authentification
- `POST /api/v1/login` - Connexion
- `POST /api/v1/register` - Inscription

### Livres
- `GET /api/v1/books` - Liste des livres
- `GET /api/v1/books/search` - Recherche multicritères
- `GET /api/v1/books/{id}` - Détails d'un livre
- `POST /api/v1/books` - Créer un livre (Librarian+)
- `PUT /api/v1/books/{id}` - Modifier un livre (Librarian+)
- `DELETE /api/v1/books/{id}` - Supprimer un livre (Admin)
- `POST /api/v1/books/{id}/borrow` - Emprunter (Member)
- `POST /api/v1/books/{id}/return` - Retourner (Member)

### Adhérents
- `GET /api/v1/users` - Liste des utilisateurs (Admin)
- `GET /api/v1/users/{id}` - Détails d'un utilisateur
- `GET /api/v1/users/profile` - Profil de l'utilisateur connecté
- `PUT /api/v1/users/{id}` - Modifier un utilisateur
- `PUT /api/v1/users/{id}/status` - Modifier le statut (Admin)
- `GET /api/v1/users/{id}/penalties` - Pénalités d'un utilisateur

### Emprunts
- `GET /api/v1/borrow-records` - Liste des emprunts (Librarian+)
- `GET /api/v1/borrow-records/my-history` - Historique personnel (Member)
- `GET /api/v1/borrow-records/{id}` - Détails d'un emprunt
- `POST /api/v1/borrow-records/{id}/mark-lost` - Marquer comme perdu
- `POST /api/v1/borrow-records/{id}/pay-penalty` - Payer une pénalité

### Réservations
- `GET /api/v1/reservations` - Liste des réservations (Librarian+)
- `GET /api/v1/reservations/my-reservations` - Mes réservations (Member)
- `POST /api/v1/reservations` - Créer une réservation (Member)
- `DELETE /api/v1/reservations/{id}` - Annuler une réservation

### Statistiques
- `GET /api/v1/statistics/general` - Statistiques générales
- `GET /api/v1/statistics/most-borrowed` - Livres les plus empruntés
- `GET /api/v1/statistics/overdue-loans` - Emprunts en retard
- `GET /api/v1/statistics/frequent-delays` - Retards fréquents
- `GET /api/v1/statistics/by-genre` - Statistiques par genre
- `GET /api/v1/statistics/top-borrowers` - Top emprunteurs

## 🛠️ Technologies utilisées

### Backend
- Laravel 11
- Laravel Sanctum (Authentification)
- MySQL/PostgreSQL
- Eloquent ORM

### Frontend
- Angular 17+
- Angular Material
- RxJS
- TypeScript
- SCSS

## 📝 Structure du code

### Backend
```
app/
├── Enums/           # Enums (BookStatus, UserRole)
├── Helpers/         # Helpers (Response)
├── Http/
│   ├── Controllers/ # Controllers API
│   └── Requests/    # Form Requests (Validation)
├── Models/          # Modèles Eloquent
└── Services/        # Services métiers
```

### Frontend
```
src/app/
├── core/
│   ├── guards/      # Guards de routes
│   ├── interceptors/# Intercepteurs HTTP
│   └── services/    # Services API
├── features/
│   ├── auth/        # Authentification
│   ├── books/       # Gestion des livres
│   ├── dashboard/   # Dashboard
│   ├── loans/       # Emprunts
│   └── members/     # Adhérents
└── shared/
    ├── components/  # Composants réutilisables
    └── layout/      # Layout principal
```

## 🧪 Tests

### Backend
=======
# Library Management API

This is a Library Management API built with Laravel, allowing you to manage books, authors, users, and borrowing records. The API supports user roles such as Admin, Librarian, and Member, with different permissions for each role.

## Features

- **Books:** Create, update, delete, search, borrow, and return books.
- **Authors:** Manage authors.
- **Users:** Manage users, with authentication and role-based access control.
- **Borrow Records:** Manage and track book borrowings.
- **Authentication:** Token-based authentication using Laravel Sanctum.
- **Rate Limiting:** Throttled routes to prevent abuse.
- **Unit Tests:** Unit tests are implemented for each route

## Requirements

- PHP >= 8.0
- Composer
- Laravel >= 9.x
- MySQL or any relational database supported by Laravel

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Emmo00/library-management-api.git
cd library-management-api
```

### 2. Install Dependencies

Install the PHP dependencies:

```bash
composer install
```

### 3. Set Up Environment Variables

Create a `.env` file by copying `.env.example`:

```bash
cp .env.example .env
```

Update the following settings in the `.env` file:

```bash
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database_name
DB_USERNAME=your_database_user
DB_PASSWORD=your_database_password

SANCTUM_STATEFUL_DOMAINS="localhost"
SESSION_DOMAIN="localhost"
```

### 4. Generate Application Key

```bash
php artisan key:generate
```

### 5. Run Migrations and Seed the Database

Run the database migrations:

```bash
php artisan migrate:fresh
```

### 6. Serve the Application Locally

```bash
php artisan serve
```

The application will now be running at `http://127.0.0.1:8000`.

### 7. Running Tests

To run the feature and unit tests for your application:

>>>>>>> 03698b0 (chore: README)
```bash
php artisan test
```

<<<<<<< HEAD
### Frontend
```bash
ng test
```

## 📦 Déploiement

### Backend
1. Configurer `.env` pour la production
2. Exécuter `php artisan config:cache`
3. Exécuter `php artisan route:cache`
4. Configurer le serveur web (Apache/Nginx)

### Frontend
```bash
ng build --configuration production
```

Les fichiers seront générés dans `dist/frontend/`

## 📄 Licence

Ce projet est un projet éducatif/démonstration.

## 👥 Auteur

Développé dans le cadre d'un projet de gestion de bibliothèque.

---

**Note** : Assurez-vous que le backend Laravel est démarré avant de lancer le frontend Angular pour que les appels API fonctionnent correctement.
=======
## API Endpoints

Here is an overview of the available API endpoints.

### Authentication

- **POST** `/login`: Authenticate a user and retrieve a Sanctum token.

### Books

- **GET** `/books`: Retrieve a list of all books.
- **GET** `/books/search`: Search for books by title, author, or ISBN.
- **GET** `/books/{id}`: Retrieve details of a specific book.
- **POST** `/books`: Create a new book (Admin/Librarian only).
- **PUT** `/books/{id}`: Update an existing book (Admin/Librarian only).
- **DELETE** `/books/{id}`: Delete a book (Admin only).
- **POST** `/books/{id}/borrow`: Borrow a book (Member only, if available).
- **POST** `/books/{id}/return`: Return a borrowed book (Member only).

### Authors

- **GET** `/authors`: Retrieve a list of all authors.
- **GET** `/authors/{id}`: Retrieve details of a specific author.
- **POST** `/authors`: Create a new author (Admin/Librarian only).
- **PUT** `/authors/{id}`: Update an author (Admin/Librarian only).
- **DELETE** `/authors/{id}`: Delete an author (Admin only).

### Users

- **GET** `/users`: Retrieve a list of users (Admin only).
- **GET** `/users/{id}`: Retrieve details of a specific user (Admin only).
- **POST** `/users`: Register a new user.
- **PUT** `/users/{id}`: Update user details (Admin only or self).
- **DELETE** `/users/{id}`: Delete a user (Admin only).

- **POST** `/create-librarian`: Register a new (Librarian) user.

### Borrow Records

- **GET** `/borrow-records`: Retrieve all borrow records (Admin/Librarian only).
- **GET** `/borrow-records/{id}`: Retrieve details of a specific borrow record (Admin/Librarian only).

### Roles and Permissions

The application uses role-based access control with the following roles:
- **Admin:** Full access to manage books, authors, users, and borrow records.
- **Librarian:** Can manage books, authors, and borrow records.
- **Member:** Can borrow and return books, view personal details.

## Contribution Guidelines

Feel free to submit a pull request or open an issue for any bug fixes or feature requests.
>>>>>>> 03698b0 (chore: README)
