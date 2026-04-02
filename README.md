# TaskFlow — Task Management System

A full-stack task management application built for a software engineering assessment.

**Stack:** Node.js · TypeScript · Prisma · SQLite · Express · Next.js 14 · Tailwind CSS

---

## Project Structure

```
task-management/
├── backend/          # Node.js + TypeScript REST API
└── frontend/         # Next.js 14 App Router + TypeScript
```

---

## Backend Setup

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Generate Prisma client & run migrations
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 3. Start dev server
```bash
npm run dev
```

Backend runs at **http://localhost:5000**

---

## Frontend Setup

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Start dev server
```bash
npm run dev
```

Frontend runs at **http://localhost:3000**

---

## API Endpoints

### Auth
| Method | Endpoint         | Description                        |
|--------|------------------|------------------------------------|
| POST   | /auth/register   | Register new user                  |
| POST   | /auth/login      | Login, returns access + refresh token |
| POST   | /auth/refresh    | Refresh access token via cookie    |
| POST   | /auth/logout     | Clear refresh token                |

### Tasks (all protected — Bearer token required)
| Method | Endpoint           | Description                              |
|--------|--------------------|------------------------------------------|
| GET    | /tasks             | Get tasks (pagination, filter, search)   |
| POST   | /tasks             | Create a task                            |
| GET    | /tasks/:id         | Get single task                          |
| PATCH  | /tasks/:id         | Update task                              |
| DELETE | /tasks/:id         | Delete task                              |
| PATCH  | /tasks/:id/toggle  | Toggle completed / pending               |

### Query params for GET /tasks
- `page` — page number (default 1)
- `limit` — items per page (default 9, max 50)
- `status` — filter by `pending` | `in_progress` | `completed`
- `priority` — filter by `low` | `medium` | `high`
- `search` — search by title (partial match)

---

## Features

### Backend
- ✅ JWT authentication (access token 15m + refresh token 7d via HttpOnly cookie)
- ✅ Refresh token rotation on each refresh
- ✅ bcrypt password hashing (12 salt rounds)
- ✅ Zod input validation with descriptive error messages
- ✅ Prisma ORM with SQLite
- ✅ Task CRUD with full ownership enforcement
- ✅ Pagination, status filtering, priority filtering, title search
- ✅ Toggle endpoint (completed ↔ pending)
- ✅ Standard HTTP status codes (400, 401, 404, 500)

### Frontend
- ✅ Next.js 14 App Router with TypeScript
- ✅ Login & Register pages with form validation
- ✅ Token stored in memory (not localStorage), refresh cookie is HttpOnly
- ✅ Axios interceptors — silent token refresh on 401
- ✅ Task dashboard with live stats and progress bar
- ✅ Search (debounced 400ms), status filter, priority filter
- ✅ Pagination with page controls
- ✅ Create / Edit task modal
- ✅ Delete confirmation modal
- ✅ One-click toggle (complete / incomplete)
- ✅ Toast notifications for all operations
- ✅ Skeleton loading states
- ✅ Fully responsive (mobile + desktop)

---

## Design

Dark-mode interface with a refined, modern aesthetic:
- **Fonts:** Syne (display) + DM Sans (body) + JetBrains Mono
- **Palette:** Deep ink backgrounds, violet accent, jade green for success, rose for danger
- **Effects:** Glassmorphism cards, smooth staggered animations, shimmer skeletons
