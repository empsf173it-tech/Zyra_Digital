# ZYRA — Digital Marketing & Ad Template Marketplace

Inspired by the [Zyra ThemeWagon template](https://preview.themewagon.com/zyra/), **ZYRA** is a premium digital marketing website project featuring:
- A complete **Frontend UI Demo** with dummy ad templates, transparent price list, shopping cart, promo codes (`SAVE20`, `WELCOME10`), demo checkout, pricing plans, services, testimonials, and contact modal.
- An **Interactive Live Ad Creator Studio** where users pick templates, switch ratios (`1:1`, `4:5`, `9:16`, `16:9`), customize copy/colors/layouts, upload their own product photo, save drafts, and **download crisp high-res PNG advertisements** directly in the browser.
- A **Backend REST API scaffold** (`backend/`) ready to connect to **MySQL** or **PostgreSQL** once you provide database credentials.
- A **13-table Database Schema** (`database/`) with exact column specs and ready-to-run SQL scripts.

## Folder Structure

```text
├── frontend/
│   ├── index.html
│   └── assets/
│       ├── css/style.css
│       ├── images/              # Studio visuals for hero & ad templates
│       └── js/
│           ├── config.js        # Toggle DEMO_MODE = false when connecting backend
│           ├── data.js          # Demo products, prices, plans, services & reviews
│           ├── api.js           # Unified API client (Demo localStorage ↔ Live REST API)
│           ├── studio.js        # Live Ad Creator + HTML5 Canvas PNG exporter
│           └── app.js           # UI controller (filters, cart, checkout, modals)
├── backend/
│   ├── .env.example             # Copy to .env and add DB credentials
│   ├── package.json
│   └── src/
│       ├── config/db.js         # Supports mock | mysql | postgres
│       ├── data/mockStore.js    # In-memory fallback when DB_CLIENT=mock
│       ├── routes/api.js        # REST endpoints mapped 1:1 to all 13 tables
│       └── server.js
└── database/
    ├── DATABASE_SCHEMA.md       # Complete 13-table & column documentation
    ├── schema_mysql.sql         # Ready-to-run MySQL 8+ DDL
    ├── schema_postgresql.sql    # Ready-to-run PostgreSQL 15+ DDL
    └── seed_demo.sql            # Optional seed data matching the demo price list
```

## Run the Frontend Demo Right Now
No build tool or installation needed! Just open [`frontend/index.html`](frontend/index.html) directly in your browser (or use VS Code Live Server / `python -m http.server 5500 --directory frontend`).

## Connect Your Database & Backend Later
1. Create the 13 tables using [`database/schema_mysql.sql`](database/schema_mysql.sql) (or [`schema_postgresql.sql`](database/schema_postgresql.sql)).
2. Optionally run [`database/seed_demo.sql`](database/seed_demo.sql) to insert the demo templates and price list.
3. Copy `backend/.env.example` to `backend/.env`, set `DB_CLIENT=mysql` (or `postgres`), and fill in `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET`.
4. Install Node.js, then run `cd backend && npm install && npm run dev`.
5. In `frontend/assets/js/config.js`, change `DEMO_MODE: false` and verify `API_BASE_URL` points to your backend URL.
