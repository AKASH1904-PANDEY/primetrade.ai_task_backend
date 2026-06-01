# TaskFlow — Scalable REST API with Auth & RBAC

A production-ready full-stack application featuring JWT authentication, role-based access control, and a React dashboard.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh tokens) |
| Frontend | React 18 + Vite |
| API Docs | Swagger / OpenAPI 3.0 |
| Security | Helmet, bcryptjs, rate-limiting, input sanitization |

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (or Atlas URI)

### 1. Backend

```bash
cd backend
cp .env.example .env       # Fill in your secrets
npm install
npm run dev                # Starts on :5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                # Starts on :3000
```

### 3. Open in browser
- App: http://localhost:3000
- Swagger UI: http://localhost:5000/api-docs
- Health check: http://localhost:5000/health

---

## Environment Variables (backend/.env)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for access tokens (min 32 chars) |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (min 32 chars) |
| `JWT_EXPIRES_IN` | Access token TTL (e.g. `15m`) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL (e.g. `7d`) |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins |

---

## API Reference — v1

All endpoints are prefixed with `/api/v1`.

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ✗ | Register new user |
| POST | `/auth/login` | ✗ | Login → access + refresh tokens |
| POST | `/auth/refresh` | ✗ | Rotate refresh token |
| POST | `/auth/logout` | ✓ | Revoke refresh token |
| GET | `/auth/me` | ✓ | Get current user profile |

### Tasks (CRUD)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tasks` | ✓ | List tasks (paginated, filterable) |
| GET | `/tasks/:id` | ✓ | Get single task |
| POST | `/tasks` | ✓ | Create task |
| PUT | `/tasks/:id` | ✓ | Update task |
| DELETE | `/tasks/:id` | ✓ | Delete task |

Query params for `GET /tasks`: `page`, `limit`, `status`, `priority`, `search`, `sortBy`, `order`

### Admin (role: admin only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/stats` | Platform statistics |
| GET | `/admin/users` | All users |
| PATCH | `/admin/users/:id/role` | Change user role |
| PATCH | `/admin/users/:id/status` | Toggle active status |

---

## Database Schema

### User
```
name        String  (2–50 chars)
email       String  (unique, indexed)
password    String  (bcrypt hashed, salt=12, never returned)
role        Enum    ['user', 'admin']  default: 'user'
isActive    Boolean default: true
refreshTokens [String]  (up to 5 — multi-device)
lastLogin   Date
```

### Task
```
title       String  (3–100 chars)
description String  (max 1000 chars)
status      Enum    ['todo', 'in_progress', 'done']
priority    Enum    ['low', 'medium', 'high']
dueDate     Date
tags        [String]
owner       ObjectId → User
assignedTo  ObjectId → User (optional)
```

Compound indexes: `(owner, status)`, `(owner, priority)`, `(owner, createdAt)`

---

## Security Practices

| Practice | Implementation |
|----------|---------------|
| Password hashing | bcrypt with salt rounds=12 |
| Token storage | Refresh tokens stored hashed in DB, rotated on each use |
| Input sanitization | express-validator with `.escape()` + `.trim()` |
| Rate limiting | 100 req/15min globally, 20 req/15min on auth routes |
| CORS | Allowlist-based origin validation |
| HTTP security headers | Helmet.js |
| Payload size limit | 10kb max body |
| Token expiry | Short-lived access tokens (15m) + refresh rotation |

---

## Project Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express entry point
│   │   ├── config/
│   │   │   ├── database.js     # MongoDB connection
│   │   │   └── swagger.js      # OpenAPI spec config
│   │   ├── controllers/        # Route handlers
│   │   ├── middleware/         # Auth, error, validate
│   │   ├── models/             # Mongoose schemas
│   │   ├── routes/             # Express routers + Swagger JSDoc
│   │   ├── validators/         # express-validator rules
│   │   └── utils/              # logger, response helpers
│   └── .env.example
└── frontend/
    └── src/
        ├── App.jsx             # Router + guards
        ├── context/            # AuthContext
        ├── pages/              # Login, Register, Dashboard, Tasks, Admin
        ├── services/           # Axios client + API calls
        └── components/         # Layout, UI components
```

---

## Scalability Notes

### Horizontal Scaling
- Stateless JWT auth — any instance can validate tokens
- MongoDB Atlas supports auto-scaling clusters
- Session-free design allows load balancing with no sticky sessions

### Caching (recommended next step)
- **Redis** for rate-limit counters (replace in-memory store)
- **Redis** for caching `GET /tasks` results with TTL invalidation on write
- Cache user profile on `GET /auth/me`

### Microservices Path
When traffic grows, split into:
1. **Auth Service** — registration, login, token management
2. **Task Service** — CRUD for tasks
3. **Notification Service** — due-date reminders
4. **API Gateway** — rate limiting, auth forwarding, routing

### Load Balancing
- Nginx upstream with multiple Node.js instances
- Health check endpoint `/health` ready for load balancer probes

### Logging & Observability
- Winston structured JSON logging (ready for Datadog/ELK ingestion)
- Morgan HTTP request logging
- All errors include stack traces in development

### Docker (quick start)
```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
EXPOSE 5000
CMD ["node", "src/app.js"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  mongo:
    image: mongo:7
    volumes: [mongo_data:/data/db]
  backend:
    build: ./backend
    env_file: ./backend/.env
    ports: ["5000:5000"]
    depends_on: [mongo]
  frontend:
    build: ./frontend
    ports: ["3000:80"]
volumes:
  mongo_data:
```

---

## Running API Docs

After starting the backend, visit:
```
http://localhost:5000/api-docs
```

To import into Postman, download the OpenAPI JSON from:
```
http://localhost:5000/api-docs.json
```

---

Built for the Primetrade.ai Backend Developer Intern assignment.
