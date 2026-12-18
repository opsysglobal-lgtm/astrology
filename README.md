# Astrology Website Project

Full-stack web application boilerplate built with React (Vite + Tailwind CSS), Node.js / Express, and MySQL (`mysql2`).

## Project Architecture

```
astrology-website/
├── frontend/                 # React + Vite + Tailwind CSS client
│   └── src/
│       ├── admin/            # Admin placeholder pages (/admin/login, /admin/dashboard)
│       ├── assets/           # Static assets
│       ├── components/       # Reusable UI components
│       ├── pages/            # Public placeholder pages (/, /about, /services, /contact)
│       ├── services/         # Axios HTTP client configuration
│       ├── App.jsx           # React Router route configuration
│       ├── index.css         # Tailwind CSS entry point
│       └── main.jsx          # React entry point
├── backend/                  # Express.js REST API server
│   ├── config/
│   │   ├── db.js             # MySQL2 connection pool & connection test helper
│   │   └── initDb.js         # Idempotent database & table initialization script
│   ├── controllers/
│   │   └── healthController.js
│   ├── middleware/           # Express middleware
│   ├── models/               # Data models
│   ├── routes/
│   │   └── healthRoutes.js
│   ├── .env                  # Local environment secrets (git-ignored)
│   ├── .env.example          # Environment variable template
│   ├── package.json
│   └── server.js             # Express server entry point
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v20+) and **npm**
- **MySQL Server** (v8.0+ running locally)

## Installation Instructions

1. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

## MySQL Database Configuration

1. Copy the environment template in `backend/`:
   ```bash
   cd backend
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*

2. Update `backend/.env` with your local MySQL credentials and a strong `JWT_SECRET`:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=astrology_db
   JWT_SECRET=replace_with_a_long_random_secret
   CLIENT_URL=http://localhost:5173
   ```

## Database Initialization Instructions

Once `backend/.env` is configured with valid MySQL credentials, run the idempotent initialization script from `backend/`:

```bash
cd backend
npm run db:init
```

This safely creates:
- Database: `astrology_db` (if it does not exist)
- Table: `admins` (`id`, `name`, `email`, `password`, `created_at`)
- Table: `enquiries` (`id`, `name`, `email`, `mobile`, `dob`, `birth_time`, `birth_place`, `consultation_type`, `message`, `status`, `admin_notes`, `created_at`, `updated_at`, with indexes on `email`, `mobile`, `status`, and `created_at`)

You can re-run `npm run db:init` safely multiple times without overwriting existing tables or data.

## Startup Commands

### Start Backend & Frontend Together (Recommended)
From the project root (`astrology-website/`):
```bash
npm run dev
```

### Start Individually
**Backend (Development with Nodemon):**
```bash
cd backend
npm run dev
```
*(For production: `npm start`)*

**Frontend (Vite Dev Server):**
```bash
cd frontend
npm run dev
```
The frontend runs at `http://localhost:5173` and the backend runs at `http://localhost:5000`.

## API Health-Check URL

- **Health Check Endpoint:** `GET http://localhost:5000/api/health`

Verifies both the Express server status and live MySQL database connectivity (`SELECT 1`).

## Enquiry API Endpoints

- `POST /api/enquiries` — Public: submit a new consultation enquiry (`name`, `email`, `mobile` required; `dob`, `birth_time`, `birth_place`, `consultation_type`, `message` optional)
- `GET /api/enquiries` — Admin (JWT required): list enquiries (supports `?status=...&search=...&page=1&limit=20`)
- `GET /api/enquiries/:id` — Admin (JWT required): get a single enquiry by ID
- `PATCH /api/enquiries/:id` — Admin (JWT required): update enquiry `status` and/or `admin_notes`
- `DELETE /api/enquiries/:id` — Admin (JWT required): delete an enquiry by ID

## Admin Authentication

Create your first admin user securely via the interactive CLI (uses `bcrypt` hashing):
```bash
npm run admin:create
```

- `POST /api/admin/login` — Authenticate with `email` and `password` to receive a JWT `token`
- `GET /api/admin/me` — Verify the active `Authorization: Bearer <token>` session and return the admin profile
