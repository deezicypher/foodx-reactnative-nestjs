# FoodX

FoodX is a full-stack food-ordering app built with **React Native, Expo, TypeScript, NestJS, and PostgreSQL**. It pairs a mobile-first customer experience with a modular REST API, authentication and account-verification flows, a searchable food catalog, and a customizable cart.

This repository is also a practical showcase of end-to-end product work: typed forms and API contracts, protected routes, rotating refresh tokens, queued email delivery, database migrations, and focused automated tests.

## What’s implemented

### Mobile app

- **Authentication and account recovery** — sign-up, sign-in, email verification, forgot-password, and password reset screens.
- **Session-aware navigation** — Expo Router separates authenticated tabs from auth flows and gates access based on the auth store.
- **Secure token storage** — access and refresh tokens are stored with Expo SecureStore.
- **Automatic session renewal** — an Axios request/response layer adds bearer tokens, refreshes expired access tokens, coordinates concurrent refresh requests, retries eligible requests, and clears local auth state when a session expires.
- **Food discovery** — searchable menu catalog with category filtering, menu details, ratings, calories, protein, and available customizations.
- **Cart state and calculations** — Zustand manages item quantities and customizations, distinguishes differently customized versions of a menu item, and calculates item counts and totals.
- **Profile management** — edit name, phone, and address fields; email changes require a verification code before the account email is updated.
- **Mobile-first UI** — Expo, React Native, NativeWind, reusable components, local image assets, and tab navigation.

### API and backend

- **Modular NestJS REST API** — separate auth, users, menu, categories, and customizations modules.
- **Authentication and session security**
  - Passport local strategy for credential validation and JWT-protected routes.
  - Short-lived access tokens and opaque refresh tokens stored as SHA-256 hashes.
  - Refresh-token rotation, reuse detection, session-family revocation, and logout.
  - Password hashing with bcrypt.
- **Verification workflows** — registration email verification, password reset, and verified email changes use expiring, single-use challenges with attempt limits.
- **Asynchronous email delivery** — BullMQ and Redis queue verification and password-reset emails, with retries and exponential backoff.
- **Catalog APIs** — menu search by query and category, menu details, and category/customization resources.
- **Profile APIs** — protected profile retrieval and updates, with the authenticated user ID taken from the JWT rather than the request body.
- **Validation and persistence** — DTO validation, PostgreSQL, TypeORM entities, and versioned migrations.
- **Seed data** — an idempotent seed script loads categories, menu items, and customizations.

## Tech stack

| Area | Technologies |
| --- | --- |
| Mobile | React Native, Expo, Expo Router, TypeScript |
| Styling and UI | NativeWind, React Native components |
| Client state and data | Zustand, TanStack Query, Axios |
| Forms and validation | React Hook Form, Zod |
| API | NestJS, TypeScript, Passport, JWT |
| Database | PostgreSQL, TypeORM |
| Background jobs and email | BullMQ, Redis, NestJS Mailer, Handlebars |
| API testing and linting | Jest, Supertest, Oxlint |

## Repository layout

```text
.
├── app/                  # Expo / React Native client
│   └── src/
│       ├── app/          # Expo Router screens and layouts
│       ├── components/   # Shared UI
│       ├── schema/       # Zod form schemas
│       ├── services/     # API client and interceptors
│       └── store/        # Zustand auth and cart state
├── api/                  # NestJS REST API
│   └── src/
│       ├── auth/         # Auth, JWT, refresh tokens, verification
│       ├── categories/   # Menu categories
│       ├── customizations/ # Menu options
│       ├── db/           # TypeORM config, migrations, seed data
│       ├── mail/         # Queue producer, worker, templates
│       ├── menu/         # Menu catalog and search
│       └── users/        # User and profile management
└── pnpm-workspace.yaml   # pnpm workspace configuration
```

## Getting started

### Prerequisites

- Node.js compatible with the installed Expo and NestJS versions
- pnpm **12.10.1** (declared by the root package)
- PostgreSQL
- Redis
- Expo Go or an Android/iOS development environment

Install dependencies from the repository root:

```bash
pnpm install
```

### Configure the API

The API reads its development configuration from `api/.env.development`. Create that file with values for your local services:

```dotenv
NODE_ENV=development
PORT=3000

JWT_SECRET=replace-with-a-long-random-secret
EMAIL_SECRET=replace-with-a-separate-random-secret

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your-local-database-password
DB_NAME=foodx

REDIS_HOST=localhost
REDIS_PORT=6379
# REDIS_PASSWORD=optional
# REDIS_TLS=false

MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_USER=your-mail-user
MAIL_PASS=your-mail-password
MAIL_FROM=FoodX <no-reply@example.com>
SENDER_EMAIL_ADDRESS=no-reply@example.com
ADMIN_EMAIL=admin@example.com
```

Use your own local credentials and keep `.env.development` out of version control. The API validates its environment on startup. PostgreSQL migrations are configured with TypeORM and schema synchronization is disabled.

Run migrations and optionally seed the catalog:

```bash
pnpm --dir api run migration:run
pnpm --dir api run seed
```

### Configure the mobile app

Create `app/.env.local` and set the API URL reachable from the device or emulator:

```dotenv
EXPO_PUBLIC_API_URL=http://localhost:3000
```

For a physical device, use your development machine’s LAN IP instead of `localhost`.

### Run the app and API

From the repository root, start the services in separate terminals:

```bash
pnpm dev:api
```

```bash
pnpm dev:app
```

The API expects PostgreSQL and Redis to be available. The app can also be started directly with `pnpm --dir app android`, `pnpm --dir app ios`, or `pnpm --dir app web`, depending on the target environment.

## API overview

The API is served from the configured `PORT` (3000 by default). Representative routes include:

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register and start email verification |
| `POST` | `/auth/login` | Public* | Authenticate and issue access/refresh tokens |
| `POST` | `/auth/refresh` | Public | Rotate a refresh token |
| `POST` | `/auth/resend-verification` | Public | Resend an email verification code |
| `POST` | `/auth/verify-email` | Public | Verify a registration email |
| `POST` | `/auth/forgot-password` | Public | Start password recovery |
| `POST` | `/auth/reset-password` | Public | Complete password recovery |
| `POST` | `/auth/logout` | JWT | Revoke the authenticated session’s refresh-token family |
| `GET` | `/auth/profile` | JWT | Get the authenticated user’s public profile |
| `PATCH` | `/auth/profile` | JWT | Update profile fields |
| `POST` | `/auth/profile/email-change` | JWT | Request verification for a new email |
| `POST` | `/auth/profile/email-change/verify` | JWT | Verify and apply the pending email |
| `GET` | `/menu/search` | JWT | Search/filter menu items by query and category |
| `GET` | `/menu` | JWT | List menu items |
| `GET` | `/menu/:id` | JWT | Get a menu item and its relations |
| `GET` | `/categories` | JWT | List categories |
| `GET` | `/customizations` | JWT | List available customizations |

JWT authentication is applied globally by default. Routes intended for unauthenticated access are explicitly marked with the `@Public()` decorator; other routes require a valid access JWT. The login endpoint is public to the JWT guard, but still uses the local authentication guard to validate credentials. Refresh is public to JWT auth because clients prove possession of a refresh token in the request body. Request DTOs are checked by the global NestJS validation pipe.

## Quality checks

Run the API checks from the repository root:

```bash
pnpm --dir api run build
pnpm --dir api test -- --runInBand
pnpm --dir api run lint
```

Type-check the Expo client:

```bash
pnpm --dir app exec tsc --noEmit
```

## Current scope

The repository includes catalog discovery, menu customization, cart state, and a cart summary UI. A production order-placement, payment, and delivery-tracking workflow is **not currently connected**. The home screen also contains promotional content; live menu discovery is available through the search/catalog flow.

## Engineering highlights

- **End-to-end ownership:** mobile screens, API routes, persistence, and email workflows are implemented across one TypeScript workspace.
- **Security-minded auth:** password hashing, protected routes, hashed refresh-token persistence, rotation, reuse detection, and family-level revocation.
- **Reliable async processing:** email work is queued instead of blocking HTTP requests, with retry/backoff behavior.
- **Explicit data boundaries:** validated request DTOs and profile responses limited to public user fields.
- **Maintainable backend structure:** NestJS modules, TypeORM entities, migrations, seed data, and focused service tests.
- **Thoughtful client behavior:** secure token storage, coordinated refresh requests, typed form schemas, and centralized auth/cart state.
 