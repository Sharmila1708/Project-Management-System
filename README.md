# ProManage — Full-Stack Project Management System

A production-ready, full-stack project management application built with React, Node.js/Express, PostgreSQL, and Prisma ORM. Manage projects, track tasks, monitor progress, and collaborate — all in a clean, responsive interface.

---

## 📸 Screenshots

> _Add screenshots here after running the application._
> Suggested sections: Dashboard · Projects List · Project Detail · Tasks · Login

---

## ✨ Features

### Authentication
- User registration with email + secure password (bcrypt)
- JWT-based login with automatic token management
- Protected routes — unauthenticated users redirected to login
- Session persists until logout or token expiry

### Project Management
- Create, view, edit, and delete projects
- Project fields: name, description, status, start date, end date
- Status tracking: Not Started → In Progress → Completed
- Per-project task count and progress bar

### Task Management
- Create, edit, delete, and complete tasks within any project
- Task fields: name, description, priority (Low/Medium/High), status, due date
- One-click complete/reopen toggle
- Overdue task highlighting

### Dashboard
- Live stats: total projects, in-progress projects, total tasks, completed and pending tasks
- Overall task completion progress bar
- Recent projects and recent tasks panels

### Search & Filtering
- Search projects and tasks by name (debounced)
- Filter projects by status
- Filter tasks by status and priority
- Pagination on all list views

### Security
- Passwords hashed with bcrypt (salt rounds: 12)
- JWT authentication on all protected endpoints
- Rate limiting on auth endpoints (10 attempts / 15 min per IP)
- General API rate limiting (100 req / 15 min)
- Helmet.js security headers
- SQL injection protection via Prisma ORM
- CORS configured to specific origin
- Input validation on all API endpoints (express-validator)
- Authorization — users can only access their own data

---

## 🛠 Tech Stack

| Layer       | Technology                                        |
|-------------|---------------------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, React Router v6     |
| Forms       | React Hook Form + Yup validation                  |
| HTTP Client | Axios (with interceptors)                         |
| Backend     | Node.js 20, Express 4                             |
| Database    | PostgreSQL 16                                     |
| ORM         | Prisma 5                                          |
| Auth        | JSON Web Tokens (JWT) + bcryptjs                  |
| Validation  | express-validator                                 |
| Logging     | Winston + Morgan                                  |
| Rate Limit  | express-rate-limit                                |
| Security    | Helmet.js, CORS                                   |
| Container   | Docker + Docker Compose                           |

---

## 📁 Project Structure

```
project-management-system/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js        # Prisma client + connection
│   │   │   └── logger.js          # Winston logger
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── projectController.js
│   │   │   ├── taskController.js
│   │   │   └── dashboardController.js
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verify middleware
│   │   │   ├── errorHandler.js    # Global error handler
│   │   │   ├── rateLimiter.js     # Rate limiting
│   │   │   └── validate.js        # Validation result handler
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── projects.js
│   │   │   ├── tasks.js
│   │   │   └── dashboard.js
│   │   ├── validators/
│   │   │   ├── authValidators.js
│   │   │   ├── projectValidators.js
│   │   │   └── taskValidators.js
│   │   └── app.js                 # Express app setup
│   ├── server.js                  # Entry point
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/                   # Axios API modules
│   │   ├── components/
│   │   │   ├── common/            # Reusable UI (Modal, Spinner, Badge…)
│   │   │   ├── layout/            # Navbar, Sidebar, Layout
│   │   │   ├── projects/          # ProjectCard, ProjectForm
│   │   │   └── tasks/             # TaskCard, TaskForm
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Auth state + JWT management
│   │   ├── hooks/
│   │   │   └── useDebounce.js
│   │   ├── pages/
│   │   │   ├── Auth/              # Login, Register
│   │   │   ├── Projects/          # ProjectsList, ProjectDetail
│   │   │   ├── Tasks/             # TasksList
│   │   │   └── Dashboard.jsx
│   │   ├── utils/
│   │   │   └── helpers.js         # Date formatting, status helpers
│   │   ├── App.jsx                # Router + route guards
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development

# PostgreSQL connection string
DATABASE_URL="postgresql://username:password@localhost:5432/project_management_db?schema=public"

# JWT — use a strong, random string (min 32 chars) in production
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# CORS — frontend URL
CLIENT_URL=http://localhost:5173

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_WINDOW_MS=900000
AUTH_RATE_LIMIT_MAX_REQUESTS=10
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (or Docker)
- npm or yarn

---

### Option A — Manual Setup (Recommended for development)

#### 1. Clone the repository
```bash
git clone https://github.com/yourusername/project-management-system.git
cd project-management-system
```

#### 2. Set up the backend
```bash
cd backend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your database credentials and JWT secret
```

#### 3. Set up the database
```bash
# Create the PostgreSQL database
psql -U postgres -c "CREATE DATABASE project_management_db;"

# Run Prisma migrations (creates all tables)
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate
```

#### 4. Start the backend
```bash
npm run dev      # Development (with nodemon)
# or
npm start        # Production
```
Backend runs at `http://localhost:5000`

#### 5. Set up the frontend
```bash
cd ../frontend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env if your backend is not on localhost:5000
```

#### 6. Start the frontend
```bash
npm run dev
```
Frontend runs at `http://localhost:5173`

---

### Option B — Docker Compose

```bash
# Build and start all services (PostgreSQL + Backend + Frontend)
docker-compose up --build

# Run in background
docker-compose up -d --build

# Stop all services
docker-compose down

# Stop and remove volumes (resets database)
docker-compose down -v
```

Services:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- PostgreSQL: `localhost:5432`

---

## 🗄 Database Schema

### Entity Relationship Diagram

```
users
  ├── id          (PK, cuid)
  ├── fullName
  ├── email       (UNIQUE)
  ├── password    (bcrypt hash)
  ├── createdAt
  └── updatedAt

projects
  ├── id          (PK, cuid)
  ├── name
  ├── description
  ├── status      (NOT_STARTED | IN_PROGRESS | COMPLETED)
  ├── startDate
  ├── endDate
  ├── createdAt
  ├── updatedAt
  └── userId      (FK → users.id, CASCADE DELETE)

tasks
  ├── id          (PK, cuid)
  ├── name
  ├── description
  ├── priority    (LOW | MEDIUM | HIGH)
  ├── status      (PENDING | IN_PROGRESS | COMPLETED)
  ├── dueDate
  ├── createdAt
  ├── updatedAt
  ├── projectId   (FK → projects.id, CASCADE DELETE)
  └── userId      (FK → users.id)
```

**Relationships:**
- One user → many projects (cascade delete)
- One project → many tasks (cascade delete)
- Tasks are scoped to both a project and a user for double authorization

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected endpoints require:
```
Authorization: Bearer <token>
```

---

### Auth Endpoints

| Method | Endpoint             | Auth | Description         |
|--------|----------------------|------|---------------------|
| POST   | `/auth/register`     | No   | Register new user   |
| POST   | `/auth/login`        | No   | Login, returns JWT  |
| POST   | `/auth/logout`       | Yes  | Logout              |
| GET    | `/auth/me`           | Yes  | Get current user    |

**POST `/auth/register`**
```json
// Request body
{
  "fullName": "Jane Smith",
  "email": "jane@example.com",
  "password": "Secret123"
}

// Response 201
{
  "success": true,
  "data": {
    "user": { "id": "...", "fullName": "Jane Smith", "email": "jane@example.com" },
    "token": "eyJhbGci..."
  }
}
```

**POST `/auth/login`**
```json
// Request body
{ "email": "jane@example.com", "password": "Secret123" }

// Response 200
{
  "success": true,
  "data": {
    "user": { "id": "...", "fullName": "Jane Smith", "email": "jane@example.com" },
    "token": "eyJhbGci..."
  }
}
```

---

### Project Endpoints

| Method | Endpoint           | Description                    |
|--------|--------------------|--------------------------------|
| GET    | `/projects`        | List all projects (paginated)  |
| GET    | `/projects/:id`    | Get project details            |
| POST   | `/projects`        | Create project                 |
| PUT    | `/projects/:id`    | Update project                 |
| DELETE | `/projects/:id`    | Delete project                 |

**GET `/projects` — Query params:**
| Param    | Type   | Description                                     |
|----------|--------|-------------------------------------------------|
| `search` | string | Filter by project name (case-insensitive)        |
| `status` | string | `NOT_STARTED` \| `IN_PROGRESS` \| `COMPLETED`   |
| `page`   | number | Page number (default: 1)                        |
| `limit`  | number | Results per page (default: 20, max: 100)        |

**POST `/projects`**
```json
{
  "name": "Website Redesign",
  "description": "Full redesign of the company website",
  "status": "IN_PROGRESS",
  "startDate": "2024-01-15",
  "endDate": "2024-03-31"
}
```

---

### Task Endpoints

| Method | Endpoint       | Description                   |
|--------|----------------|-------------------------------|
| GET    | `/tasks`       | List all tasks (paginated)    |
| GET    | `/tasks/:id`   | Get task details              |
| POST   | `/tasks`       | Create task                   |
| PUT    | `/tasks/:id`   | Update task                   |
| DELETE | `/tasks/:id`   | Delete task                   |

**GET `/tasks` — Query params:**
| Param       | Type   | Description                                 |
|-------------|--------|---------------------------------------------|
| `search`    | string | Filter by task name (case-insensitive)       |
| `status`    | string | `PENDING` \| `IN_PROGRESS` \| `COMPLETED`   |
| `priority`  | string | `LOW` \| `MEDIUM` \| `HIGH`                 |
| `projectId` | string | Filter tasks by project                     |
| `page`      | number | Page number (default: 1)                    |
| `limit`     | number | Results per page (default: 20, max: 100)    |

**POST `/tasks`**
```json
{
  "name": "Design homepage mockup",
  "description": "Create wireframes in Figma",
  "priority": "HIGH",
  "status": "PENDING",
  "dueDate": "2024-02-01",
  "projectId": "clxxxxxxx"
}
```

---

### Dashboard Endpoint

| Method | Endpoint     | Description            |
|--------|--------------|------------------------|
| GET    | `/dashboard` | Get user statistics    |

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalProjects": 5,
      "projectsInProgress": 2,
      "completedProjects": 1,
      "notStartedProjects": 2,
      "totalTasks": 24,
      "completedTasks": 10,
      "pendingTasks": 8,
      "inProgressTasks": 6
    },
    "recentProjects": [...],
    "recentTasks": [...]
  }
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address." }
  ]
}
```

---

## 🚢 Deployment

### Backend (e.g., Railway, Render, Fly.io)
1. Set all environment variables from `.env.example`
2. Set `NODE_ENV=production`
3. Build command: `npm install && npx prisma generate && npx prisma migrate deploy`
4. Start command: `node server.js`

### Frontend (e.g., Vercel, Netlify)
1. Set `VITE_API_BASE_URL` to your deployed backend URL
2. Build command: `npm run build`
3. Output directory: `dist`
4. Configure SPA redirect: all routes → `index.html`

### Database (e.g., Supabase, Neon, Railway)
1. Create a PostgreSQL 14+ instance
2. Set `DATABASE_URL` in backend environment
3. Run `npx prisma migrate deploy`

---

## 🔮 Future Enhancements

- [ ] Role-based access control (Admin / Member / Viewer)
- [ ] Team collaboration — invite members to projects
- [ ] File attachments on tasks
- [ ] Task comments and activity feed
- [ ] Email notifications for due dates and assignments
- [ ] Kanban board view for tasks
- [ ] Calendar view for deadlines
- [ ] Analytics and reporting charts
- [ ] Export projects to PDF/CSV
- [ ] Dark mode
- [ ] Unit and integration tests (Jest + Supertest)
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Audit logs

---

## 📄 License

MIT License. See `LICENSE` for details.
