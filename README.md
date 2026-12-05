<div align="center">

# Zillow Clone — Full-Stack Real Estate Platform

**An enterprise-grade real estate marketplace built with Laravel 12 and React 19.**  
Featuring interactive geospatial search, agent CRM & offer negotiation tracking, Stripe subscriptions & featured listings, real-time WebSocket notifications, dynamic WCAG AA white-label theming, and role-based access control.

[![Laravel](https://img.shields.io/badge/Laravel-12.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Stripe](https://img.shields.io/badge/Stripe-Cashier_16-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](backend/composer.json)

[Overview](#overview) •
[Features](#key-features) •
[Architecture](#system-architecture) •
[Tech Stack](#tech-stack) •
[Quick Start](#getting-started) •
[API Reference](#rest-api-overview) •
[Testing](#testing--quality-assurance)

</div>

---

## Overview

This platform is a production-structured, full-stack real estate marketplace modeled after Zillow, designed around three distinct user experiences sharing a unified REST API and real-time event backbone:

- **Home Buyers & Renters** discover properties through full-text search, multi-facet filters, and interactive Leaflet/Geoapify maps; explore 3D virtual & video tours, historical price charts, and nearby schools; compare listings side-by-side; estimate payments with a built-in mortgage calculator; save searches for automated daily/weekly alerts; and schedule tours or message agents directly.
- **Real Estate Agents** operate a dedicated workspace (`/agent/*`) to publish and manage listings under tiered subscription quotas, track per-listing view analytics, manage inbound buyer inquiries as a scored CRM lead pipeline with follow-up reminders and exports, negotiate structured offers, and promote properties via Stripe-powered featured packages.
- **Platform Administrators** govern the entire marketplace (`/admin/*`) with moderation queues for listings and reviews, user & granular Spatie RBAC management, location catalogs, analytics & exportable advanced reports, Stripe plan/package configuration, runtime SMTP email configuration, and live white-label branding & theme controls.

---

## Key Features

### Public & Buyer Experience
- **Advanced Property Search & Discovery**: Multi-criteria filtering across keyword (title, description, address, city, state), price range, bedrooms, bathrooms, square footage, year built, property type, listing status (`for_sale`, `for_rent`, `sold`, `off_market`), amenities, and featured flag—backed by 5-minute query caching and autocomplete suggestions.
- **Interactive Geospatial Mapping**: Built with **Leaflet** and **Geoapify** tiles (OpenStreetMap fallback), supporting viewport bounds search (`GET /search/bounds`), Haversine radius search (miles), and click-to-highlight city boundary filtering.
- **Rich Property Detail Pages**: UUID-capable shareable URLs, multi-image gallery with SVG fallback placeholder, **3D Virtual Tour** and **Video Tour** embeds, interactive **Price History Chart** (Recharts) with automatic percentage deltas, **Nearby Properties**, and **Neighborhood School Insights** (Geoapify Places API within 3 km, cached 12 hours).
- **Decision & Comparison Tools**:
  - **Side-by-Side Property Comparison** (`/compare?ids=...`) accepting numeric IDs or UUIDs.
  - **Mortgage Calculator** (`/mortgage-calculator`) for monthly payment and affordability estimation.
  - **Social Share Buttons** and **Favorites** management (`/favorites`).
- **Saved Searches & Automated Alerts**: Save filter criteria with customizable email notifications—receiving daily new-match alerts, price-drop alerts on favorited homes, and a weekly email digest.
- **Agent Directory & Profiles**: Browse verified real estate agents (`/agents`) and inspect individual agent profiles, credentials, reviews, and active listings (`/agents/:id`).
- **Threaded Messaging & Tour Requests**: Send general inquiries or structured property tour requests (`tour_request_data`) with full conversation threading (`thread_root_id`, `parent_message_id`) and read receipts.
- **Property Reviews & Ratings**: Submit, edit, and delete star-rated property reviews with moderation approval workflow and automatic rating aggregation.

### Agent Workspace & CRM
- **Agent Dashboard (`/agent/dashboard`)**: Real-time overview of active listings, view performance, recent leads, recent offers, and subscription quota utilization.
- **Listing Management & Media Studio**: Create/edit properties with drag-and-drop multi-image upload (`react-dropzone`), server-side image processing (**Intervention Image v3**), drag-and-drop image reordering, primary photo selection, virtual/video tour links, and one-click availability status updates (`PATCH /properties/{id}/availability`).
- **Per-Property View Analytics (`/properties/:id/stats`)**: Tracks granular view events (`property_views`) alongside aggregate counters for trend visualization.
- **Lead Pipeline CRM (`/agent/leads`)**: Filterable inbox of inquiries and tour requests featuring lead status tracking, **lead scoring**, scheduled **next follow-up timestamps**, single & bulk mark-as-read, direct threaded replies, and **data export** (`/agent/leads/export`).
- **Offer & Negotiation Tracking (`/agent/offers`)**: Create and manage structured offers linked to properties and buyer threads across a complete lifecycle (`submitted` → `counter` → `accepted` / `rejected`) with amounts, timestamps, and negotiation notes.
- **Monetization & Plan Limits**: Subscribe to agent tiers (`Basic`, `Premium`, `Enterprise`) via **Stripe Checkout / Laravel Cashier** and purchase one-time **Featured Listing Packages** to boost visibility. Plan quotas (`max_listings`, `max_featured_listings`, `analytics_advanced`, `api_access`) are enforced automatically.

### Admin Control Panel & Governance
- **Executive Dashboard & Analytics (`/admin/dashboard`, `/admin/analytics`)**: Platform KPIs covering users by role, listing statuses, pending moderation queues, active Cashier subscriptions, inquiries, and revenue trends.
- **Advanced Reporting & Export (`/admin/reports`)**: Filterable platform reports with one-click export (`/admin/reports/advanced/export`).
- **Content Moderation**: Approve, reject, or feature listings (`/admin/properties`) and moderate pending property reviews (`/admin/reviews`).
- **User & RBAC Governance (`/admin/users`, `/admin/roles`, `/admin/permissions`)**: Full CRUD for users, **Spatie Laravel Permission** roles, granular permissions, and role-permission synchronization.
- **Location Catalog (`/admin/locations`)**: Manage standardized cities/regions with one-click synchronization from existing property records (`/admin/locations/sync`).
- **White-Label Branding & Accessible Theme Engine (`/admin/web-settings`)**:
  - Configure site name, description, logo, and favicon dynamically across the SPA.
  - Customize **Primary Brand Color** (presets + hex picker), **Theme Mode** (`light`, `dark`, `system`), **Corner Radius** (`sharp`, `medium`, `round`), and **Typography** (`Inter`, `System`, `Serif`, `Humanist`).
  - Automatic **WCAG AA contrast enforcement** powered by `colord` + `a11yPlugin`, dynamically adjusting primary text/fill tokens for both light and dark themes and caching CSS tokens in `localStorage` to prevent flicker.
- **Runtime Email / SMTP Settings (`/admin/email-settings`)**: Configure SMTP transport, credentials, and sender identity from the admin UI without redeploying; dynamically applied by `NotificationService` with fallback to `.env` `MAIL_*` settings.
- **Payment Configuration (`/admin/payment-settings`)**: Full CRUD for Stripe-backed subscription plans (including quota flags) and featured listing packages.

### Authentication, Security & Real-Time
- **Multi-Method Auth**: Email/password registration & login via **Laravel Sanctum** Bearer tokens, **Google OAuth 2.0** via **Laravel Socialite**, signed email verification links, and password reset flows.
- **Real-Time Notifications**: Private WebSocket channels (`private-users.{id}`) broadcasting `.notification.created` events via **Pusher / Laravel Reverb**, consumed in real time by **Laravel Echo** and surfaced in the navbar notification bell and `/notifications` inbox.
- **Idempotent Billing Notifications**: Atomic claim checks (`confirmation_email_sent_at`) guarantee payment confirmation emails are sent exactly once whether triggered by the API confirmation endpoint or the Stripe webhook.

---

## System Architecture

### High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend SPA (React 19 + Tailwind CSS 3)"]
        UI["Pages & Components\n(Public, Agent CRM, Admin Panel)"]
        State["State & Context Layer\n(TanStack Query • Zustand • ThemeContext • WebSettingsContext)"]
        Maps["Geospatial UI\n(Leaflet + Geoapify Tiles)"]
        StripeUI["Stripe Elements"]
        Echo["Laravel Echo + pusher-js"]
        Axios["Axios API Client"]

        UI --> State
        UI --> Maps
        UI --> StripeUI
        State --> Axios
        State --> Echo
    end

    subgraph API["Backend REST API (Laravel 12 • PHP 8.2+)"]
        MW["Middleware Pipeline\n(Sanctum Auth • CheckRole • Spatie RBAC)"]
        Controllers["API Controllers (22)\n(Auth, Property, Search, Lead, Offer, Payment, Admin...)"]
        Services["Domain Services (10)\n(Search, Geo, Neighborhood, Payment, Limits, Notifications...)"]
        Models["Eloquent Models (17)"]
        Jobs["Queue Workers & Scheduler\n(PriceDrops • SavedSearches • WeeklyDigest)"]
        Broadcast["Event Broadcasting\n(NotificationCreated)"]

        MW --> Controllers
        Controllers --> Services
        Controllers --> Models
        Services --> Models
        Services --> Broadcast
        Jobs --> Services
    end

    subgraph Data["Persistence & Infrastructure"]
        DB[("Database\nSQLite / MySQL / PostgreSQL")]
        CacheQueue[("Cache & Queue Store\nDatabase / Redis")]
        Storage[("Public File Storage\nProperty Images • Avatars • Logos")]
    end

    subgraph External["Third-Party Services"]
        Stripe["Stripe API & Webhooks\n(Cashier + PaymentIntents)"]
        GoogleAuth["Google OAuth 2.0\n(Socialite)"]
        GeoAPI["Geoapify Places/Tiles &\nGoogle Maps Geocoding"]
        WS["Pusher / Laravel Reverb\n(WebSockets)"]
        SMTP["SMTP Mail Server\n(Dynamic Admin Config)"]
    end

    Axios -- "REST JSON / Multipart\n(Bearer Token)" --> MW
    StripeUI -. "Card Tokenization /\nCheckout" .-> Stripe
    Stripe -- "Signed Webhooks\nPOST /api/webhooks/stripe" --> Controllers
    Echo <-- "WSS private-users.{id}" --> WS
    Broadcast --> WS
    Models --> DB
    Services --> CacheQueue
    Controllers --> Storage
    Services --> Stripe
    Controllers --> GoogleAuth
    Services --> GeoAPI
    Services --> SMTP
```

### Backend Layered Architecture

The Laravel backend cleanly separates HTTP concerns, business logic, persistence, and asynchronous processing:

| Layer | Directory | Responsibility |
|-------|-----------|----------------|
| **Routing & Auth** | `backend/routes/api.php`, `channels.php`, `console.php` | Public, `auth:sanctum`, `role:agent,admin`, and `role:admin` route groups; private broadcast channel authorization; cron job scheduling. |
| **Controllers** | `backend/app/Http/Controllers/Api/` | 22 REST controllers handling request validation, authorization checks, service delegation, and JSON responses. |
| **Domain Services** | `backend/app/Services/` | 10 focused services encapsulating search, geospatial lookups, billing, quota enforcement, ratings, and notifications. |
| **Models** | `backend/app/Models/` | 17 Eloquent models (plus Cashier's `Subscription`) with soft deletes, UUID auto-generation, conversation threading hooks, query scopes, and relations. |
| **Async & Events** | `backend/app/Jobs/`, `Events/`, `Notifications/`, `Mail/` | Scheduled background jobs, real-time broadcast events (`NotificationCreated`), and dynamic-SMTP notification mailers. |

#### Core Backend Services

| Service | Purpose |
|---------|---------|
| `PropertySearchService` | Dynamic query builder supporting text search, price/bed/bath/sqft/year ranges, multi-amenity matching, map bounds, Haversine radius queries, sorting, and 5-minute result caching. |
| `SearchSuggestionService` | Autocomplete suggestions for locations and property titles. |
| `GeocodingService` | Converts street addresses into latitude/longitude via Google Maps Geocoding API with 30-day caching. |
| `NeighborhoodDataService` | Fetches nearby schools and colleges (within 3 km) via Geoapify Places API with 12-hour caching. |
| `NearbyPropertiesService` | Calculates geographically proximate listings for property detail discovery. |
| `RatingCalculationService` | Recalculates and aggregates approved property review ratings and distributions. |
| `PaymentService` | Wraps `StripeClient` for PaymentIntents, confirmations, refunds, customer management, and subscription lookups. |
| `SubscriptionLimitService` | Enforces active Cashier subscription quotas (`max_listings`, `max_featured_listings`, `analytics_advanced`, `api_access`) with 5-minute per-user caching. |
| `NotificationService` | Creates in-app notifications, broadcasts `NotificationCreated` events, applies runtime `EmailSetting` SMTP config, and dispatches idempotent payment confirmations. |
| `SearchNotificationService` | Evaluates saved searches against newly listed properties to trigger targeted buyer alerts. |

### Frontend Architecture

The React 19 SPA follows a clean separation of concerns:
- **Server State (`@tanstack/react-query`)**: Caching, pagination, background refetching, and mutations across listings, dashboards, leads, and admin tables.
- **Client State (`zustand`)**: Lightweight stores for authentication (`authStore.js`) and property filters/comparison state (`propertyStore.js`).
- **Global Branding & Theme Engine (`WebSettingsContext` + `ThemeContext`)**: Hydrates public site identity and theme preferences from `/api/web-settings`, computes WCAG AA-compliant color palettes via `colord`, injects CSS custom properties (`--primary`, `--bg`, `--surface`, `--radius-*`, `--font-family`) onto `document.documentElement`, and listens to OS `prefers-color-scheme` changes.
- **Service Abstraction (`frontend/src/services/`)**: 16 dedicated modules (15 Axios API clients built on `api.js` with automatic Bearer token injection + `realtimeService.js` managing Laravel Echo private channel subscriptions).

### Core Domain Data Model

```mermaid
erDiagram
    USER ||--o{ PROPERTY : "lists"
    USER ||--o{ FAVORITE : "saves"
    USER ||--o{ SAVED_SEARCH : "creates"
    USER ||--o{ REVIEW : "writes"
    USER ||--o{ MESSAGE : "sends / receives"
    USER ||--o{ PAYMENT : "makes"
    USER ||--o{ SUBSCRIPTION : "subscribes (Cashier)"
    USER ||--o{ NOTIFICATION : "receives"

    PROPERTY ||--o{ PROPERTY_IMAGE : "has"
    PROPERTY ||--o{ PROPERTY_VIEW : "records"
    PROPERTY }o--o{ AMENITY : "features"
    PROPERTY ||--o{ FAVORITE : "favorited by"
    PROPERTY ||--o{ REVIEW : "reviewed by"
    PROPERTY ||--o{ MESSAGE : "inquired via"
    PROPERTY ||--o{ OFFER : "receives"
    PROPERTY ||--o{ PAYMENT : "featured via"

    MESSAGE ||--o{ MESSAGE : "threaded replies"
    MESSAGE ||--o{ OFFER : "linked lead"
    SUBSCRIPTION_PLAN ||--o{ SUBSCRIPTION : "defines quotas"
```

### Scheduled Automation & Real-Time Flow

Laravel's scheduler (`backend/routes/console.php`) automates buyer engagement without manual intervention:

| Job | Schedule | Behavior |
|-----|----------|----------|
| `App\Jobs\CheckPriceDrops` | Daily at `07:00` | Detects property price reductions and alerts users who favorited those listings (in-app + email). |
| `App\Jobs\CheckSavedSearches` | Daily at `07:15` | Evaluates active saved searches against new approved listings and notifies matching users. |
| `App\Jobs\SendDigest` | Weekly (Mondays at `08:00`) | Compiles and delivers a curated email digest for users opted into weekly saved-search digests. |

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | PHP 8.2+, Laravel 12, Laravel Sanctum 4, Laravel Socialite 5, Spatie Laravel Permission 7, Intervention Image 3 |
| **Payments & Billing** | Laravel Cashier 16, Stripe PHP SDK 17, Stripe Elements (`@stripe/react-stripe-js`, `@stripe/stripe-js`) |
| **Frontend** | React 19, React Router 7, TanStack Query 5, Zustand 5, React Hook Form 7, Axios |
| **Styling & UI** | Tailwind CSS 3.4, Headless UI 2, Heroicons 2, Colord (WCAG AA contrast), Recharts 3, React Dropzone 15 |
| **Mapping & Geospatial** | Leaflet 1.9, Geoapify (Tiles, City Boundaries & Places API), Google Maps Geocoding API, Mapbox GL / React Map GL |
| **Real-Time** | Laravel Broadcasting, Pusher PHP Server 7, Laravel Echo 2, `pusher-js` 8 (compatible with Pusher or Laravel Reverb) |
| **Database & Queue** | SQLite (default local) / MySQL / PostgreSQL; Database Queue & Cache drivers (Redis-ready) |
| **Testing & Tooling** | PHPUnit 11, Laravel Pint, Laravel Pail, Jest & React Testing Library, Postman Collection |

---

## Project Structure

```text
Zillow/
├── backend/                          # Laravel 12 REST API
│   ├── app/
│   │   ├── Events/                   # NotificationCreated broadcast event
│   │   ├── Http/
│   │   │   ├── Controllers/Api/      # 22 modular REST API controllers
│   │   │   ├── Middleware/           # CheckRole middleware
│   │   │   └── Requests/             # Form request validation classes
│   │   ├── Jobs/                     # CheckPriceDrops, CheckSavedSearches, SendDigest
│   │   ├── Mail/                     # PlatformNotificationMail
│   │   ├── Models/                   # 17 Eloquent models (Property, Offer, Message, WebSetting...)
│   │   ├── Notifications/            # 6 domain notification classes
│   │   └── Services/                 # 10 domain service classes
│   ├── database/
│   │   ├── migrations/               # 41 schema migrations
│   │   └── seeders/                  # 18 comprehensive seeders
│   ├── routes/
│   │   ├── api.php                   # Full REST API route definitions
│   │   ├── channels.php              # Private broadcast channel auth
│   │   └── console.php               # Automated job schedules
│   └── tests/                        # PHPUnit Feature & Unit tests
│
├── frontend/                         # React 19 Single-Page Application
│   ├── public/
│   │   └── default_images/           # Fallback property placeholder SVG
│   └── src/
│       ├── components/               # Modular UI grouped by domain (admin, agent, auth, map, message, payment, property, review, search)
│       ├── context/                  # WebSettingsContext & ThemeContext (WCAG AA engine)
│       ├── pages/                    # 36 route-level views (Public, Agent CRM, Admin Suite)
│       ├── services/                 # 15 Axios API modules + realtimeService (Echo)
│       ├── store/                    # Zustand stores (authStore, propertyStore)
│       └── utils/                    # Theme builder, property UUID routing, default images
│
├── documents/                        # Postman collection, setup guides, architecture docs
└── README.md
```

---

## Getting Started

### Prerequisites

- **PHP** 8.2+ (with `pdo_sqlite` / `pdo_mysql`, `gd` or `imagick`, `mbstring`, `openssl`, `curl`)
- **Composer** 2.x
- **Node.js** 18+ and **npm**
- **SQLite** (zero-config default) or MySQL / PostgreSQL

### 1. Backend Setup (Laravel API)

```bash
cd backend

# Install PHP and asset dependencies
composer install
npm install

# Configure environment and application key
cp .env.example .env
php artisan key:generate

# Create database (SQLite default), run migrations, and seed sample data
touch database/database.sqlite
php artisan migrate --seed

# Link public storage for property images, avatars, and site branding assets
php artisan storage:link
```

Start the API server:

```bash
# Option A: API server only (http://localhost:8000)
php artisan serve

# Option B: Full local dev stack (API server + queue worker + Pail logs + Vite)
composer run dev
```

To run scheduled alerts locally (price drops, saved searches, weekly digests):

```bash
php artisan schedule:work
```

> **Resetting the database with fresh seed data:**
> ```bash
> cd backend
> php artisan migrate:fresh --seed --force
> ```
> Seeders populate roles/permissions, users (admin, 10 agents, 3 buyers, guest), amenities, properties & images, locations, reviews, favorites, saved searches, threaded messages, subscription plans, featured listing packages, payments, web/email settings, and notifications.

### 2. Frontend Setup (React SPA)

```bash
cd frontend
npm install
```

Create `frontend/.env` (see [Environment Configuration](#environment-configuration)):

```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_GEOAPIFY_API_KEY=your_geoapify_api_key
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

Start the development server:

```bash
npm start
```

The application will be available at **http://localhost:3000** (API at **http://localhost:8000/api**).

### 3. Seeded Demo Accounts

After running `php artisan db:seed`, you can sign in immediately with any of the seeded roles (all passwords are `password123`):

| Role | Email | Access Scope |
|------|-------|--------------|
| **Admin** | `admin@test.com` | Full Admin Control Panel (`/admin/*`), Moderation, RBAC, Settings |
| **Agent** | `agent1@test.com` … `agent10@test.com` | Agent Workspace (`/agent/*`), Listings, Leads CRM, Offers, Analytics |
| **Buyer** | `buyer1@test.com` … `buyer3@test.com` | Favorites, Saved Searches, Reviews, Messaging, Tour Requests |
| **Guest** | `guest@test.com` | Standard authenticated user |

---

## Environment Configuration

### Backend (`backend/.env`)

| Category | Variable(s) | Description |
|----------|-------------|-------------|
| **Core** | `APP_URL`, `FRONTEND_URL` | Backend URL (`http://localhost:8000`) and SPA URL (`http://localhost:3000`) used for OAuth redirects and email action links. |
| **Database** | `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Defaults to `sqlite` (`database/database.sqlite`). Configurable for MySQL/PostgreSQL. |
| **Sanctum / Session** | `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, `SESSION_DRIVER` | SPA authentication domains and session persistence. |
| **Google OAuth** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Enables "Sign in with Google" via Laravel Socialite. See [`documents/docs/GOOGLE_OAUTH_SETUP.md`](documents/docs/GOOGLE_OAUTH_SETUP.md). |
| **Stripe & Cashier** | `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_BASIC`, `STRIPE_PRICE_PREMIUM`, `STRIPE_PRICE_ENTERPRISE` | Stripe API credentials, webhook signature verification, and Cashier subscription price IDs. See [`documents/docs/CASHIER_SUBSCRIPTION_SETUP.md`](documents/docs/CASHIER_SUBSCRIPTION_SETUP.md). |
| **Real-Time Broadcasting** | `BROADCAST_CONNECTION`, `PUSHER_APP_ID`, `PUSHER_APP_KEY`, `PUSHER_APP_SECRET`, `PUSHER_APP_CLUSTER`, `PUSHER_HOST`, `PUSHER_PORT`, `PUSHER_SCHEME` | Configures Pusher or self-hosted Laravel Reverb for live notifications. |
| **Maps & Geo** | `GEOAPIFY_API_KEY`, `GOOGLE_MAPS_API_KEY` | Geoapify Places API (nearby schools) and Google Maps Geocoding API. |
| **Mail / SMTP** | `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | Default mail transport; can be overridden live at runtime via **Admin → Email Settings**. |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_API_URL` | Yes | Backend API base URL (e.g., `http://localhost:8000/api`). |
| `REACT_APP_GEOAPIFY_API_KEY` | Recommended | Geoapify API key for map tiles and click-to-filter city boundary highlighting (falls back to OpenStreetMap tiles). |
| `REACT_APP_STRIPE_PUBLISHABLE_KEY` | For Billing | Stripe publishable key for Stripe Elements card payments and checkout. |
| `REACT_APP_MAPBOX_TOKEN` | Optional | Mapbox access token if enabling Mapbox GL layers. |
| `REACT_APP_PUSHER_KEY`, `REACT_APP_PUSHER_CLUSTER`, `REACT_APP_PUSHER_HOST`, `REACT_APP_PUSHER_PORT`, `REACT_APP_PUSHER_SCHEME` | Optional | WebSocket client settings for Laravel Echo real-time notifications. |

---

## Frontend Routes

### Public & Buyer Routes

| Route | View | Auth Required |
|-------|------|---------------|
| `/` | Home (hero search, featured listings) | Public |
| `/properties` | Property Directory (filters + interactive map) | Public |
| `/properties/:id` | Property Detail (gallery, tours, price chart, schools, reviews, contact) | Public |
| `/compare` | Side-by-Side Property Comparison (`?ids=...`) | Public |
| `/mortgage-calculator` | Mortgage & Affordability Calculator | Public |
| `/agents`, `/agents/:id` | Public Agent Directory & Agent Profile | Public |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback` | Auth & Google OAuth Callback | Public |
| `/profile` | Account Profile, Avatar & Password | Authenticated |
| `/favorites` | Saved Favorite Properties | Authenticated |
| `/saved-searches` | Saved Search Criteria & Alert Settings | Authenticated |
| `/messages` | Threaded Inbox & Conversations | Authenticated |
| `/notifications` | Real-Time & Historical Notification Center | Authenticated |
| `/subscription`, `/feature-listing`, `/payments/history` | Subscriptions, Listing Boosts & Billing History | Authenticated |

### Agent Workspace & Admin Control Panel

| Agent Workspace (`/agent/*`) | Admin Control Panel (`/admin/*`) |
|------------------------------|----------------------------------|
| `/agent/dashboard` — KPIs & activity summary | `/admin/dashboard` — Platform overview & queues |
| `/agent/properties` — Listing catalog & quick toggles | `/admin/users` — User management |
| `/properties/new`, `/properties/:id/edit` — Listing & media studio | `/admin/properties` — Approve, reject & feature listings |
| `/properties/:id/stats` — Per-listing view analytics | `/admin/reviews` — Pending review moderation |
| `/agent/leads`, `/agent/leads/:id` — Lead CRM & detail view | `/admin/analytics`, `/admin/reports` — Analytics & exportable reports |
| `/agent/offers` — Offer & negotiation tracker | `/admin/locations` — Locations CRUD & property sync |
| `/agent/analytics` — Agent performance charts | `/admin/web-settings`, `/admin/email-settings`, `/admin/payment-settings` — Platform configuration |
| `/agent/profile` — Agent profile settings | `/admin/roles`, `/admin/permissions`, `/admin/profile` — RBAC & admin profile |

---

## REST API Overview

All API routes are prefixed with `/api` (see [`backend/routes/api.php`](backend/routes/api.php) for the complete specification).

| Domain | Key Endpoints | Access |
|--------|---------------|--------|
| **Auth & OAuth** | `POST /register`, `POST /login`, `POST /logout`, `GET /user`, `POST /forgot-password`, `POST /reset-password`, `GET /auth/google`, `GET /auth/google/callback`, `GET /email/verify/{id}/{hash}` | Public / Sanctum |
| **Public Config** | `GET /web-settings`, `GET /subscription-plans`, `GET /featured-packages` | Public |
| **Properties & Media** | `GET /properties`, `GET /properties/{id}`, `POST/PUT/DELETE /properties`, `POST /properties/{id}/images`, `POST /properties/{id}/images/reorder`, `DELETE /properties/{id}/images/{imageId}` | Public Read / Auth Write |
| **Search & Discovery** | `GET /search`, `GET /search/bounds`, `GET /search/suggestions`, `GET /search/filter-options`, `GET /agents`, `GET /agents/{id}` | Public |
| **Buyer Engagement** | `GET/POST/DELETE /favorites`, `POST /properties/{id}/favorite/toggle`, `apiResource /saved-searches`, `GET/POST/PUT/DELETE /reviews` | Sanctum |
| **Messaging & Tours** | `GET/POST /messages`, `GET /messages/{id}`, `POST /messages/{id}/reply`, `POST /messages/{id}/read`, `POST /messages/tour-request` | Sanctum |
| **Notifications** | `GET /notifications`, `GET /notifications/unread-count`, `POST /notifications/{id}/read`, `POST /notifications/read-all`, `DELETE /notifications/{id}` | Sanctum |
| **Payments & Subscriptions** | `POST /payments`, `POST /payments/{id}/confirm`, `GET /payments/history`, `POST /payments/{id}/refund`, `POST /properties/{id}/feature`, `POST /subscriptions`, `POST /subscriptions/confirm-checkout`, `GET /subscriptions/current`, `POST /subscriptions/{id}/cancel`, `POST /webhooks/stripe` | Sanctum / Public Webhook |
| **Agent CRM** | `GET /agent/dashboard`, `GET /agent/properties`, `GET /properties/{id}/stats`, `PATCH /properties/{id}/availability`, `GET /agent/leads`, `GET /agent/leads/export`, `PATCH /agent/leads/{id}`, `POST /agent/leads/{id}/reply`, `CRUD /agent/offers` | `role:agent,admin` |
| **Admin Suite** | `GET /admin/dashboard`, `GET /admin/analytics`, `GET /admin/reports/advanced`, `GET /admin/reports/advanced/export`, `CRUD /admin/users`, `POST /admin/properties/{id}/{approve\|reject\|feature}`, `POST /admin/reviews/{id}/{approve\|reject}`, `CRUD /admin/locations`, `POST /admin/locations/sync`, `GET/PUT /admin/settings/{site\|email}`, `CRUD /admin/payment-config/{plans\|featured-packages}`, `CRUD /admin/roles`, `CRUD /admin/permissions` | `role:admin` |

> **Postman Collection:** Import [`documents/postman_collection.json`](documents/postman_collection.json) and [`documents/postman_environment.json`](documents/postman_environment.json) for ready-to-run API requests. Full instructions are in [`documents/POSTMAN_SETUP.md`](documents/POSTMAN_SETUP.md).

---

## Testing & Quality Assurance

### Backend Tests (PHPUnit)

Includes feature test coverage for email notification pipelines (`EmailNotificationTest`), property view event analytics (`PropertyViewAnalyticsTest`), and dynamic web theme settings (`WebThemeSettingsTest`).

```bash
cd backend
composer run test
# or directly:
php artisan test

# Code style formatting (Laravel Pint)
./vendor/bin/pint
```

### Frontend Tests & Production Build

Includes Jest + React Testing Library specs (`adminService.test.js`, `theme.test.js`, `Pagination.test.jsx`, `App.test.js`).

```bash
cd frontend
npm test
npm run build
```

---

## Customization & Additional Documentation

### Default Property Placeholder Image
When a listing has no uploaded photos or an image fails to load, the frontend falls back to `frontend/public/default_images/property-placeholder.svg`. To customize it, replace the asset and update [`frontend/src/utils/defaultImages.js`](frontend/src/utils/defaultImages.js).

### Project Documentation Index
- [`documents/POSTMAN_SETUP.md`](documents/POSTMAN_SETUP.md) — Postman collection & environment guide
- [`documents/docs/GOOGLE_OAUTH_SETUP.md`](documents/docs/GOOGLE_OAUTH_SETUP.md) — Google OAuth 2.0 configuration
- [`documents/docs/CASHIER_SUBSCRIPTION_SETUP.md`](documents/docs/CASHIER_SUBSCRIPTION_SETUP.md) — Stripe & Laravel Cashier setup
- [`documents/DATABASE_MIGRATIONS_GUIDE.md`](documents/DATABASE_MIGRATIONS_GUIDE.md) — Database schema & migration notes
- [`documents/SEEDERS_GUIDE.md`](documents/SEEDERS_GUIDE.md) — Database seeding details
- [`documents/IMPLEMENTATION_GUIDE.md`](documents/IMPLEMENTATION_GUIDE.md) — Architecture & module implementation references
- [`backend/README.md`](backend/README.md) & [`frontend/README.md`](frontend/README.md) — Service-specific notes

---

## License

This project is open-sourced software licensed under the [MIT license](backend/composer.json).
