# NexusCRM — Full-Stack Lead Management System

A production-quality CRM application built for sales teams to manage leads, track pipeline progress, collaborate with notes, and analyse performance through a real-time dashboard.

---

## 🚀 Live Demo

| Resource | URL |
|---|---|
| **Frontend** | https://nexus-crm.vercel.app *(coming soon)* |
| **Backend API** | https://nexuscrm-api.onrender.com/api/health |
| **Demo Login** | admin@example.com / password123 |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite |
| **Styling** | Tailwind CSS v3 |
| **Charts** | Recharts |
| **State** | Zustand (auth) + TanStack Query (server state) |
| **Backend** | Node.js + Express |
| **Database** | PostgreSQL (Render) |
| **Auth** | JWT + bcrypt |
| **Deployment** | Vercel (frontend) + Render (backend + DB) |

---

## ✨ Features

### Core Requirements
- ✅ **JWT Authentication** — login, protected routes, persistent sessions
- ✅ **Lead CRUD** — create, read, update, delete leads
- ✅ **Lead Notes** — add notes per lead with author and timestamp
- ✅ **Dashboard** — KPI cards, bar/pie/area charts, team performance
- ✅ **Search** — debounced full-text search across name, company, email
- ✅ **Filters** — by status, lead source, assigned salesperson
- ✅ **Data Persistence** — PostgreSQL database on Render

### Bonus Features
- 🎯 **Lead Score** — auto-calculated 0–100 score based on completeness + source
- 🗂️ **Kanban Pipeline** — drag-and-drop cards between pipeline stages (optimistic UI)
- 📊 **Analytics** — pipeline value, win rate, avg deal size, team leaderboard
- 📤 **CSV Export** — download filtered lead list
- 📋 **Activity Timeline** — auto-logged status changes and notes per lead
- 🔢 **Notes Count** — visible on lead cards and table rows
- 💅 **Apple-inspired UI** — clean F5F5F7 background, white cards, Inter font

---

## 🏃 How to Run Locally

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ **OR** use the Render cloud database URL

### 1. Clone the repository
```bash
git clone https://github.com/hasenalbanna/-NexusCRM.git
cd -NexusCRM
```

### 2. Setup the Backend
```bash
cd server
cp .env.example .env
# Edit .env and set your DATABASE_URL (see Database Setup below)
npm install
npm run dev
```

### 3. Setup the Frontend
```bash
cd client
cp .env.example .env
# Leave VITE_API_URL blank for local development
npm install
npm run dev
```

### 4. Open the app
Visit **http://localhost:5173**

---

## 🗄️ Database Setup

### Option A — Use a local PostgreSQL database

1. Install PostgreSQL from https://www.postgresql.org/download/
2. Create a database:
   ```sql
   CREATE DATABASE nexuscrm;
   ```
3. Set `DATABASE_URL` in `server/.env`:
   ```
   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/nexuscrm
   ```
4. The app **automatically creates all tables and seeds demo data** on first run — no migrations needed.

### Option B — Use Render's free PostgreSQL (no local install)

1. Create a free account at https://render.com
2. Create a new **PostgreSQL** database (free tier)
3. Copy the **External Database URL** from Render's dashboard
4. Paste it as `DATABASE_URL` in `server/.env`

### Schema Overview

```sql
users        — id, name, email, password_hash, role, avatar_color
leads        — id, lead_name, company_name, email, phone, lead_source,
               assigned_to, status, deal_value, notes_count, lead_score,
               created_at, updated_at
notes        — id, lead_id, content, created_by, created_at
activity_log — id, lead_id, user_id, action, details, created_at
```

---

## 🔐 Environment Variables

### server/.env
| Variable | Description | Example |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `JWT_SECRET` | Secret for signing JWT tokens | `your_secret_32chars` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |

### client/.env (production only)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Full URL to backend API | `https://yourapp.onrender.com/api` |

---

## 🧪 Test Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@example.com | password123 |
| Sales | sarah@example.com | sales123 |
| Sales | mike@example.com | sales123 |
| Manager | emma@example.com | sales123 |

The database is pre-seeded with **18 realistic demo leads** across all pipeline stages.

---

## 🚢 Deployment

### Backend → Render

1. Push code to GitHub
2. New Web Service on Render → connect repo
3. **Root Directory:** `server`
4. **Build Command:** `npm install`
5. **Start Command:** `node src/index.js`
6. Add environment variables in Render dashboard
7. Copy the PostgreSQL **Internal Database URL** as `DATABASE_URL`

### Frontend → Vercel

1. New Project on Vercel → import from GitHub
2. **Root Directory:** `client`
3. **Build Command:** `npm run build`
4. **Output Directory:** `dist`
5. Add environment variable: `VITE_API_URL` = `https://your-render-service.onrender.com/api`

---

## 📁 Project Structure

```
NexusCRM/
├── server/
│   ├── src/
│   │   ├── db/database.js        # PostgreSQL pool + schema + seed
│   │   ├── middleware/auth.js    # JWT verification
│   │   └── routes/
│   │       ├── auth.js           # Login + /me
│   │       ├── leads.js          # Full CRUD + notes
│   │       ├── notes.js          # Note delete
│   │       ├── users.js          # User list
│   │       └── dashboard.js      # Analytics
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/client.js         # Axios + interceptors
│   │   ├── store/authStore.js    # Zustand auth state
│   │   ├── utils/helpers.js      # Formatters + constants
│   │   ├── pages/                # Dashboard, Leads, Detail, Kanban, Login
│   │   └── components/           # Layout, UI, Lead form
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🤔 Known Limitations

- No real-time WebSocket updates (dashboard refreshes on navigation)
- No file/image attachments on leads
- No email integration
- Single-tenant (no organisation/team isolation)
- Free Render instance sleeps after 15 min of inactivity (cold start ~30s)

---

## 💭 Reflection

Building this CRM taught me several things:

**What went well:** The Express + PostgreSQL combination proved very reliable. Using TanStack Query for server state made the UI feel snappy with automatic background refetching. The Kanban board with HTML5 drag-and-drop and optimistic UI updates was the most satisfying feature to build.

**Challenges:** Migrating from SQLite to PostgreSQL required rewriting all database interactions from synchronous to async/await — the parameterized query syntax (`$1, $2` vs `?`) and the async nature of `pg` were the main differences. Configuring CORS correctly for the Vercel → Render cross-origin flow also took some debugging.

**What I'd add with more time:** Real-time updates via WebSockets so multiple salespeople can see lead changes instantly, email integration to log emails as notes automatically, and a proper role-based access control system so managers can't be assigned as leads.

---

*Built for the Intern Developer Assessment — NexusCRM by Hassan Al-Banna*
