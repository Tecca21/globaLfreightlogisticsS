# GLOBAL FREIGHT LOGISTICS

> **Delivering Beyond Boundaries.**

A full-stack, production-ready international shipping, freight forwarding, shipment tracking, and operations management platform built for **GLOBAL FREIGHT LOGISTICS**.

Supports **Vercel Serverless + PostgreSQL (Supabase)** in production and **Node.js + SQLite (`sql.js`)** automatically during local development.

---

## Key Features

- **Premium Corporate Brand Identity** — Deep navy, white, silver, and vibrant orange design system with glassmorphism, custom geometric SVG emblem, scroll reveal animations, and mobile-first responsiveness across iPhone, Android, iPad, laptop, MacBook, and desktop.
- **Interactive 3D Fleet Showcase** — Real-time WebGL **Three.js** showcase on the homepage with switchable **Cargo Aircraft**, **Container Vessel**, and **Freight Truck** models, drag-to-orbit camera, lighting, and automatic CSS/SVG 3D fallback.
- **Verified Database-Backed Tracking System** — Zero invented or pre-seeded shipments. Invalid tracking numbers display:
  > *“We couldn’t find a shipment associated with this tracking number. Please verify your tracking number and try again.”*
- **Complete 12-Stage Shipment Journey** — Structured visual timeline with timestamps, facility locations, descriptions, and completed / active / pending indicators.
- **Interactive Verified Route Map** — **Leaflet** world map displaying verified origin, recorded facility milestones, and destination with curved route arcs and an explicit transparency disclaimer (never simulates live GPS telemetry).
- **Privacy Protection** — Public tracking automatically masks recipient full name, company, street address, phone number, and email while keeping city/country and shipment status visible.
- **Secure Administrator Dashboard (`/admin`)** — Role-based access control (`super_admin`, `operations`, `support`), bcrypt password hashing, JWT + `HttpOnly` cookie sessions, rate limiting, Helmet security headers, and audit logging.
- **Private Document Storage** — Uploaded documents are stored privately in PostgreSQL `BYTEA` on Vercel (or `data/uploads/` locally) and served exclusively through authenticated `/api/admin/documents/:docId/download`.

---

## Deploy (GitHub + Supabase + Vercel)

Vercel's filesystem is temporary, so the app uses PostgreSQL (Supabase) whenever `DATABASE_URL` is set. All tables are created automatically on the first API request, with Row Level Security enabled so Supabase's public API cannot read them.

1. Push this folder to a **private** GitHub repository.
2. Create a Supabase project, then open **Connect** and copy the **Transaction pooler** connection string (port 6543). Replace `[YOUR-PASSWORD]` with the database password, percent-encoding any special characters.
3. In Vercel, choose **Add New > Project** and import the repository. Before deploying, add these environment variables:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Supabase Transaction pooler connection string |
   | `JWT_SECRET` | 32+ random characters |
   | `ADMIN_NAME` | Your name |
   | `ADMIN_EMAIL` | Your admin sign-in email |
   | `ADMIN_PASSWORD` | 10+ characters |

   Set the admin variables before the first deploy. Without them, whoever opens `/admin` first can claim the admin account.
4. Deploy, then check that `/api/health` shows `"database": "postgresql"` and sign in at `/admin`.

> **Note:** Vercel limits request bodies to 4.5 MB, so document uploads are capped at **4 MB** (`MAX_UPLOAD_MB=4`).

---

## Local Development

```powershell
cd global-freight-logistics
npm install
npm start
```

- Website: `http://localhost:3000`
- Admin Portal: `http://localhost:3000/admin`
- Uses local SQLite (`data/gfl.sqlite`) automatically when `DATABASE_URL` is unset.

---

## API Reference

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health & active database driver |
| `GET` | `/api/track/stages` | Public | 12 canonical tracking stage definitions |
| `GET` | `/api/track/:trackingNumber` | Public | Privacy-masked shipment lookup from DB |
| `POST` | `/api/inquiries` | Public | Submit contact / support / quote / enquiry form |
| `GET` | `/api/auth/status` | Public | Check if initial admin setup is required |
| `POST` | `/api/auth/setup` | Public (1x) | Create initial `super_admin` (disabled once created) |
| `POST` | `/api/auth/login` | Public | Authenticate staff account |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | Authenticated | Current signed-in user |
| `GET/POST/PATCH` | `/api/auth/users` | `super_admin` | Staff account & role management |
| `GET` | `/api/admin/stats` | Authenticated | Live KPI counts & recent audit log |
| `POST` | `/api/admin/generate-tracking-number` | `super_admin`, `operations` | Generate unique tracking number |
| `GET/POST/PATCH/DELETE` | `/api/admin/shipments` | RBAC | Shipment CRUD & archive |
| `POST/DELETE` | `/api/admin/shipments/:id/events` | `super_admin`, `operations` | Add / remove tracking stage milestones |
| `POST/GET/DELETE` | `/api/admin/shipments/:id/documents` | RBAC | Upload / download / delete private shipment docs |
| `GET/POST/PATCH/DELETE` | `/api/admin/customers` | RBAC | Customer directory |
| `GET/PATCH` | `/api/admin/inquiries` | RBAC | Manage customer enquiries |
| `GET` | `/api/admin/audit-logs` | `super_admin`, `operations` | Traceable security & operations audit log |
