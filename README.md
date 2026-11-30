# 🍓 FreshTrack

**Know what you have. Use it before it expires.**

FreshTrack is a smart food inventory app designed to reduce food waste. It helps people keep track of the groceries they have at home, stay ahead of expiration dates, turn food that is about to expire into meals, and donate what they cannot use.

> ✅ **Status:** final delivery of the *Full Stack Web Development* semester project at Universidad Icesi (NestJS + Next.js + PostgreSQL).

**Live demo**

| Part | URL |
|---|---|
| Frontend (Vercel) | https://web-fresh-track.vercel.app/ |
| API (Render) | https://web-freshtrack.onrender.com |

> The API runs on Render's free plan: after a period of inactivity the first request can take up to ~50 seconds while it wakes up.

---

## Table of contents

- [The problem](#the-problem)
- [Core features](#core-features)
- [Roles](#roles)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Data model](#data-model)
- [API overview](#api-overview)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Testing](#testing)
- [Documentation](#documentation)
- [Team workflow](#team-workflow)
- [Team](#team)
- [Roadmap](#roadmap)

---

## The problem

We buy food with the best intentions, but we lose track of what is at home. Expiration dates are easy to overlook, duplicate purchases become more likely, and food ends up in the trash along with the money spent on it.

We ran a short survey to validate the problem:

| Finding | Result |
|---|---|
| Have had food expire or go bad before consuming it | **66%** |
| Don't systematically track what they have at home | **70%** |
| Would find expiration reminders useful | **80%** |

FreshTrack gives people visibility over their food inventory so they can act before it expires.

## Core features

### 1. Smart Inventory
Users register the products they have, with quantity and expiration date, by choosing them from a shared **master catalog**. The expiration date is suggested from the product's average shelf life, and the app highlights what is about to expire. Products are added **manually** (there is no photo scanning).

### 2. Recipes and community moderation
Users create recipes using products from the catalog. Every new recipe starts as `pending` and goes through **admin moderation**: the admin approves it or rejects it and can leave **suggestions** for the author. Users follow the status (and read the suggestions) in *My recipes*. Approved recipes are shown to everyone, sorted by how many of their ingredients the user already has in the inventory.

### 3. Donations
Instead of throwing food away, users can offer inventory items as a donation. An **admin reviews each offer** and accepts or rejects it (`pending → accepted / rejected`). Accepting a donation discounts the donated quantity from the inventory.

### 4. Master catalog management
Admins can add new products to the master catalog (name, category and average shelf life). The new product is immediately available in the inventory form and in the recipe ingredient picker.

> **Not implemented / out of scope:** automatic shopping list (the screen exists but is not connected yet), profile statistics (points and rescued kilograms are shown as 0), and photo scanning with AI.

## Roles

| Role | What they can do |
|---|---|
| **User** | Manage their own inventory, explore approved recipes, create recipes and follow their review status, create donation offers and follow their status |
| **Admin** | Review recipes (approve or reject with suggestions), review donations, manage the master catalog |

Each role has its own portal (`/login/user` and `/login/admin`). Admin accounts cannot be created from the app: a normal account is registered and then promoted in the database (see [AUTH.md](AUTH.md)).

## Tech stack

| Layer | Technology |
|---|---|
| Backend | [NestJS](https://nestjs.com/) (TypeScript) |
| Database | PostgreSQL + [TypeORM](https://typeorm.io/) |
| Frontend | [Next.js](https://nextjs.org/) (App Router) + React + Tailwind CSS |
| Authentication | JWT (`@nestjs/jwt`), a global guard and role decorators; session in an httpOnly cookie |
| Infrastructure | Docker Compose (local database) |
| Testing | Jest (unit tests with mocks) and Postman |
| Deployment | Render (API), Neon (PostgreSQL) and Vercel (frontend) |

## How it works

Every request to the API follows the same path, and each piece has a single responsibility:

```mermaid
flowchart LR
  A["HTTP request"] --> B["Guard (JWT + role)"]
  B --> C["Controller"]
  C --> D["Service"]
  D --> E["Repository (TypeORM)"]
  E --> F[("PostgreSQL")]
```

- **Guard:** a global guard requires a valid Bearer token on every route (except register, login and the health route) and checks the role when a route is marked with `@Roles('admin')`.
- **Controller:** receives the request, reads params, query and body, and delegates.
- **DTOs and pipes:** validate the incoming data before it reaches the controller method.
- **Service:** coordinates the operation and applies business rules (for example, a donation can only be accepted if it is still pending, and a recipe can only be moderated once).
- **Repository:** reads and writes the data through TypeORM.

On the frontend, the browser never talks to the API directly. Pages, layouts and **Server Actions** run on the Next.js server, read the token from the httpOnly cookie and call the API with the `apiFetch` helper:

```mermaid
flowchart LR
  A["Browser"] --> B["Next.js server<br/>(pages, layouts, Server Actions)"]
  B -->|"Authorization: Bearer token"| C["NestJS API"]
  C --> D[("PostgreSQL")]
```

Because every call to the API is made from the Next.js server, the API does not need CORS configuration.

## Data model

```mermaid
erDiagram
  USERS ||--o{ INVENTORY : owns
  MASTER_CATALOG ||--o{ INVENTORY : "tracked as"
  USERS ||--o{ RECIPES : authors
  RECIPES ||--o{ RECIPE_INGREDIENTS : contains
  MASTER_CATALOG ||--o{ RECIPE_INGREDIENTS : "used in"
  USERS ||--o{ DONATION_OFFERS : donates
  DONATION_OFFERS ||--o{ DONATION_ITEMS : includes
  INVENTORY ||--o{ DONATION_ITEMS : "offered in"
```

| Table | Purpose |
|---|---|
| `users` | Accounts, password hash, role and rescued kilograms |
| `master_catalog` | Base food products with category and average shelf life |
| `inventory` | A user's products with quantity and expiration date |
| `recipes` | Recipes with preparation time, steps, moderation status and admin feedback |
| `recipe_ingredients` | Links recipes with the catalog products they require |
| `donation_offers` | A user's donation and its review status |
| `donation_items` | Links a donation with the inventory items it includes |

## API overview

All routes start with `/api` and require `Authorization: Bearer <token>`, except the ones marked as public.

| Method and route | Who | Description |
|---|---|---|
| `GET /` | Public | Health check |
| `POST /auth/register` | Public | Create a user account and return a session |
| `POST /auth/login` | Public | Log in and return a session |
| `GET /auth/me` | Any session | Authenticated user profile |
| `GET /catalog` | Any session | List the master catalog |
| `POST /catalog` | Admin | Add a product to the master catalog |
| `POST /inventory` | User | Add a product to the user's inventory |
| `GET /inventory` | User | List the user's inventory |
| `GET /inventory/expiring` | User | Products about to expire |
| `GET /inventory/:id` | User | Inventory item detail |
| `PATCH /inventory/:id` | User | Update an inventory item |
| `DELETE /inventory/:id` | User | Remove an inventory item |
| `GET /recipes` | Any session | Approved recipes |
| `GET /recipes/mine` | Any session | The user's own recipes with status and admin feedback |
| `GET /recipes/pending` | Admin | Recipes waiting for review |
| `POST /recipes` | Any session | Create a recipe (starts as `pending`) |
| `PATCH /recipes/:id/moderation` | Admin | Approve or reject a recipe, with optional feedback |
| `POST /donations` | User | Create a donation offer |
| `GET /donations` | Any session | The user sees their offers; the admin sees all |
| `GET /donations/:id` | Any session | Donation detail |
| `PATCH /donations/:id/status` | Admin | Accept or reject a donation |

Typical error responses: `400` invalid data, `401` missing or expired token, `403` not enough permissions, `404` not found, `409` the operation is not allowed in the current state (for example, reviewing something that was already reviewed or adding a duplicated catalog product).

## Project structure

```
Web---FreshTrack/
├── README.md
├── AUTH.md                       # Authentication and authorization
├── AI_USAGE.md                   # Record of AI tools used by the team
├── backend/
│   ├── compose.yaml              # PostgreSQL with Docker Compose
│   ├── .env.example              # Environment variables template
│   ├── scripts/seed.sql          # Test users and catalog products
│   ├── postman/                  # Inventory Postman collection
│   └── src/
│       ├── auth/                 # Register, login, guard, roles
│       ├── catalog/              # Master catalog
│       ├── entities/             # TypeORM entities shared by all modules
│       ├── inventory/            # Smart Inventory module
│       ├── recipes/              # Recipes and moderation module
│       ├── donations/            # Donations module
│       ├── common/               # Validation pipe and Postman collections
│       ├── app.module.ts
│       └── main.ts
└── frontend/
    └── src/
        ├── app/
        │   ├── login/            # User and admin portals
        │   ├── user/             # Inventory, recipes, donations, profile
        │   └── admin/            # Donations, recipes moderation, catalog
        ├── components/           # Reusable UI components
        ├── providers/            # Context providers fed by the server layouts
        ├── lib/                  # apiFetch, mappers and Server Actions
        └── types.ts
```

## Getting started

### Prerequisites

- Node.js 20 or higher and npm
- Docker Desktop
- Git
- *Optional:* DBeaver (to inspect the database) and Postman (to test the API)

### 1. Backend

```bash
git clone https://github.com/Laurapalacioh127/Web---FreshTrack.git
cd Web---FreshTrack/backend

npm install --legacy-peer-deps
cp .env.example .env
```

Open `.env` and set `DB_PASSWORD=postgres` (to match the local Docker database) and a `JWT_SECRET`. Generate the secret with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

#### Environment variables (backend)

| Variable | Description | Local value |
|---|---|---|
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_DATABASE` | Database name | `freshtrack` |
| `JWT_SECRET` | Secret that signs the tokens (at least 32 bytes) | generated value |
| `NODE_ENV` | Set to `production` in the deployed API to enable SSL for the database | *(empty locally)* |
| `PORT` | Port of the API | `3000` |

> The `.env` file is never committed. Only `.env.example` is shared. The API refuses to start if `JWT_SECRET` is missing or shorter than 32 bytes.

#### Run the backend

```bash
docker compose up -d      # start PostgreSQL
npm run start:dev         # start the API in watch mode
```

The API is available at `http://localhost:3000/api`.

> `synchronize` is **disabled**, so TypeORM does not create or change tables by itself. For a brand new local database, create the tables once with the schema generated from the entities (for example, temporarily setting `synchronize: true` in `app.module.ts`, running the API once and setting it back to `false`).

If you already have a database created with an older version, the recipes table needs two extra columns:

```sql
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS steps text;
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS admin_feedback text;
```

#### Load test data

The tables start empty. Load a couple of users and some catalog products with the seed script, either from the DBeaver SQL editor or from the terminal:

```bash
docker compose exec -T postgres psql -U postgres -d freshtrack < scripts/seed.sql
```

### 2. Frontend

```bash
cd ../frontend
npm install
```

Create `frontend/.env.local`:

```dotenv
API_URL=http://localhost:3000/api
```

| Variable | Description |
|---|---|
| `API_URL` | Base URL of the API, ending in `/api` and without a trailing slash |

```bash
npm run dev -- -p 3001
```

Open `http://localhost:3001`. Register a user account from the user portal. To use the admin portal, promote an account to admin as explained in [AUTH.md](AUTH.md).

### Useful commands

```bash
docker compose ps           # check that the database is running
docker compose logs         # view database logs
docker compose down         # stop and remove the containers
npm run build               # compile the project (backend or frontend)
npm test                    # run the backend unit tests
```

## Deployment

| Piece | Service | Notes |
|---|---|---|
| Database | [Neon](https://neon.tech) | PostgreSQL in the cloud |
| API | [Render](https://render.com) (Web Service) | Root directory `backend`. Environment variables: `DB_*`, `JWT_SECRET`, `NODE_ENV=production` |
| Frontend | [Vercel](https://vercel.com) | Root directory `frontend`. Environment variable: `API_URL=https://TU-BACKEND.onrender.com/api` |

Both Render and Vercel redeploy automatically when `main` changes. Because `synchronize` is disabled, any change to the tables must be applied manually on Neon (SQL Editor) before deploying the new backend.

## Testing

```bash
cd backend
npm test            # 110 unit tests in 14 suites
npm run build
```

The tests use Jest with mocks for repositories and services, and the authentication tests send HTTP requests to a Nest server with the real guard, validation, hashing and JWT. Postman collections are in `backend/postman` (inventory) and `backend/src/common/postman` (auth, donations and recipes).

## Documentation

- [AUTH.md](AUTH.md): how authentication and authorization work, and how to create the first admin account.
- [AI_USAGE.md](AI_USAGE.md): record of the AI tools used by each team member.

## Team workflow

- `main` always holds stable code. Nobody pushes directly to it.
- One branch per feature: `feature/inventory`, `feature/recipes`, `feature/donations`, `feature/auth`.
- Each feature lives in its own module folder to avoid conflicts.
- Changes reach `main` through Pull Requests, merged with a merge commit (no squash) so each contribution stays visible.
- Commits are small and descriptive.

## Team

| Member | Responsibility |
|---|---|
| Laura | Project base, database model, **Inventory**, frontend integration, recipe moderation with suggestions, catalog management and deployment |
| Francisco | **Donations** and authentication |
| Nayo | **Recipes** (original backend module) |

## Roadmap

- [x] **D1:** problem definition, requirements, data model, prototype and planning
- [x] **D2:** functional backend
  - [x] Project setup, Docker and database connection
  - [x] Entities and relations
  - [x] Inventory, Recipes and Donations modules
  - [x] Input validation with DTOs and pipes
  - [x] Unit tests and Postman collection
  - [x] Authentication and role-based authorization
  - [x] Deployment
- [x] **D3:** frontend connected to the backend
- [x] **DF:** final delivery
  - [x] Recipes connected end to end (creation, admin review with suggestions, status for the author)
  - [x] Master catalog management for admins
  - [x] Frontend deployed on Vercel
- [ ] **Future work:** smart shopping list, profile statistics, notifications for expiring products

---

*Built for the Full Stack Web Development course at Universidad Icesi, 2026.