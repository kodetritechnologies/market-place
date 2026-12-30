# AAYOJAN Event Ecosystem Platform

A full-stack, TypeScript-first Event Marketplace & Vendor SaaS platform built with **Next.js App Router**, **Fastify**, **npm workspaces**, and **MongoDB**, launched initially for **Indore** (`Vijay Nagar`, `AB Road`, `Palasia`, `Super Corridor`, `Rau`) and architected for Pan-India scale.

---

## Project Architecture (100% TypeScript)

```
AAYOJAN/
├── Backend/                 # Fastify API Server (:4000) — MongoDB Native Driver, Zod, Jose JWT
│   ├── src/
│   │   ├── config/          # env, MongoDB client + transactions, CORS
│   │   ├── constants/       # roles, permissions, state transitions, AppError
│   │   ├── controllers/     # admin/, frontend/, common/ (HTTP layer only)
│   │   ├── helpers/         # response, token/HMAC, scrypt password, money (paise), pagination
│   │   ├── middlewares/     # auth, admin RBAC, policy pipeline, upload, validation, errors
│   │   ├── models/          # 40+ TypeScript schemas, collections, indexes, Indore seeder
│   │   ├── routes/          # admin/, frontend/, root router with middleware pipelines
│   │   ├── services/        # admin/, frontend/, common/ transactional domain logic
│   │   ├── utils/           # structured JSON logger, asyncHandler
│   │   ├── validators/      # admin/ & frontend/ Zod schemas
│   │   ├── app.ts           # Fastify plugin & route assembly
│   │   └── server.ts        # Process startup & index/seed orchestration
│   ├── uploads/             # Public portfolio & private signed-URL KYC documents
│   └── tests/               # MongoMemoryReplSet transactional integration suite
│
├── Frontend/                # Customer & Vendor Studio Next.js 15 App (:3000)
│   └── src/
│       ├── app/             # (auth)/, (main)/, dashboard/, vendor/, loading, error
│       ├── components/      # common/, layout/, forms/, ui/, vendor/
│       ├── context/         # AuthContext
│       ├── hooks/           # useAuth, useDebounce
│       ├── providers/       # AuthProvider
│       ├── services/        # api, auth.service, user.service, marketplace.service
│       └── store/           # session.store
│
└── Admin/                   # Standalone Operations & Governance Next.js 15 App (:3001)
    └── src/
        ├── app/             # (auth)/login, (dashboard)/{dashboard,verification,vendors,users,categories,services,locations,bookings,finance,moderation,cms,reports,audit,settings}
        ├── components/      # layout/, tables/, ui/
        ├── context/         # AdminAuthContext
        ├── hooks/           # useAdminAuth
        ├── providers/       # AdminAuthProvider
        ├── services/        # api, auth.service, dashboard.service, user.service, admin.service
        └── store/           # adminSession.store
```

---

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment files**:
   - `Backend/.env` — MongoDB connection (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `DB_AUTH_SOURCE`), `CORS_ORIGIN=http://localhost:3000,http://localhost:3001`, `PAYMENT_GATEWAY_MODE=sandbox`, `OTP_DEBUG_ECHO=true`.
   - `Frontend/.env.local` — `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`
   - `Admin/.env.local` — `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`

3. **Seed database & run development servers**:
   ```bash
   npm run seed
   npm run dev
   ```
   - Backend API: `http://localhost:4000`
   - Public Marketplace & Vendor Studio: `http://localhost:3000`
   - Admin Control Plane: `http://localhost:3001`

4. **Verification Commands**:
   ```bash
   npm test --workspace=Backend
   npm run build
   npm run typecheck --workspace=Frontend
   npm run typecheck --workspace=Admin
   ```

---

## Docker & CI/CD Workflow (`main` -> `production`)

- **Local Docker Compose**:
  ```bash
  docker compose up --build
  ```
  *(Pass `--profile local-db` if running offline without MongoDB Atlas.)*

- **GitHub Branch Strategy**:
  - `main`: Active integration branch; triggers [ci.yml](.github/workflows/ci.yml) (`typecheck`, `npm run build`, and `npm test --workspace=Backend`).
  - `production`: Release branch; merging `main` into `production` triggers [cd.yml](.github/workflows/cd.yml), which validates builds/tests, builds all 3 multi-stage Docker images (`AAYOJAN-backend`, `AAYOJAN-frontend`, `AAYOJAN-admin`), and pushes them to GitHub Container Registry (`ghcr.io`).

- **Production Domain Rollout (`https://app.getvoroa.com` + `https://admin.getvoroa.com`)**:
  - [Caddyfile](Caddyfile) automatically provisions Let's Encrypt HTTPS certificates and routes `app.getvoroa.com` (`/api/*`, `/uploads/*`, `/health` → Backend `:4000`, everything else → Frontend `:3000`) and `admin.getvoroa.com` → Admin `:3001`.
  - **DNS Records** (point both A records to your Linux VPS IPv4 address):
    - `A` record: `app` → `<VPS_IP>` (`app.getvoroa.com`)
    - `A` record: `admin` → `<VPS_IP>` (`admin.getvoroa.com`)
  - **VPS Setup** (one-time in `/opt/AAYOJAN`):
    1. Copy `.env.production.example` to `/opt/AAYOJAN/.env.production` and fill real MongoDB Atlas credentials, random 64-hex secrets, and `CORS_ORIGIN=https://app.getvoroa.com,https://admin.getvoroa.com`.
    2. Open ports `80` and `443` in VPS firewall and add your VPS IP to MongoDB Atlas **Network Access**.
- **Optional Automated VPS Deployment Setup** (in GitHub → *Settings → Secrets and variables → Actions*):
  - **Repository Variables**:
    - Defaults already match `https://app.getvoroa.com` and `https://admin.getvoroa.com`; set `VPS_DEPLOY_ENABLED=true` and `VPS_APP_DIR=/opt/AAYOJAN` to enable automated SSH rollout.
  - **Repository Secrets** (for VPS deploy): `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, optional `VPS_PORT`, and `GHCR_READ_TOKEN` (if GHCR package is private).

---

## Seeded Demo Credentials (Password: `Aayojan@2026`)

| Role / Business | Email | Portal |
|---|---|---|
| Super Admin | `admin@aayojan.kodetri.com` | Admin Console (`:3001`) |
| Customer Host | `customer@aayojan.kodetri.com` | Frontend (`:3000/dashboard`) |
| Corporate Organizer | `corporate@aayojan.kodetri.com` | Frontend (`:3000/dashboard`) |
| Approved Vendor (Photo) | `malwalens@aayojan.kodetri.com` | Vendor Studio (`:3000/vendor`) |
| Approved Vendor (Decor) | `narmadadecor@aayojan.kodetri.com` | Vendor Studio (`:3000/vendor`) |
| Pending KYC Vendor | `kalyanitents@aayojan.kodetri.com` | Admin Verification Queue (`:3001/verification`) |
| Vendor Crew Staff | `staff@aayojan.kodetri.com` | Vendor Studio (Crew RBAC) |
