# Task Management App (Smart Taskflow)

A MERN task-management application for assigning work, tracking progress, submitting deliverables, and reviewing completed work. It provides separate Admin and User experiences with JWT-based authentication.

Repository: [shenbagavinotha761/Task-Management-App](https://github.com/shenbagavinotha761/Task-Management-App)

## Problem Statement

Teams need a consistent way to assign tasks, communicate requirements and due dates, follow progress, and review submitted work. This application brings those steps into one workflow, with role-based access for administrators and assigned users.

## Features

### Admin

- View task dashboards and analytics.
- Create, assign, update, and delete tasks.
- Assign tasks to active User accounts.
- Review User submissions and approve or reject them with feedback.
- Manage User account status.
- View notifications and task activity.

### User

- Register and sign in as a User.
- View assigned tasks and task details.
- Start tasks and update progress from 0 to 100 percent.
- Submit work and attachments for review.
- View submission history, receive review feedback, and resubmit rejected work.
- View notifications and manage a profile.

## Task Workflow

1. An Admin creates a task and assigns it to an active User.
2. The User starts the task, updates progress, and submits a work summary and optional attachment.
3. The task moves to **Awaiting Review**.
4. The Admin approves the submission, completing the task, or rejects it with a reason.
5. After rejection, the User can revise the work and submit it again. Submission history is retained.

Task statuses in the application include `ASSIGNED`, `IN_PROGRESS`, `AWAITING_REVIEW`, `COMPLETED`, `REJECTED`, and `OVERDUE`. Reaching 100% progress does not itself approve or complete a task.

## Technologies

- **MongoDB** and **Mongoose**
- **Express.js**
- **React.js** with **Vite**
- **Node.js**
- JWT authentication and `bcryptjs` password hashing
- Multer for attachment uploads

## Architecture

```text
React/Vite browser client
    │  Axios requests with JWT authorization
    ▼
Express API routes
    │  Authentication and Admin authorization middleware
    ▼
Controllers ── Mongoose models ── MongoDB
    │
    └── Multer uploads ── private, authenticated attachment endpoint
```

The React app uses role-protected routes. The Express API enforces authentication and Admin-only access on the backend. MongoDB stores users, tasks, submissions, notifications, and activity records.

## Project Structure

```text
Task-Management-App/
├── client/
│   ├── public/                 # App icons
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/            # Authentication and notifications
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   └── user/
│   │   ├── routes/             # Protected frontend routes
│   │   └── services/           # Axios API client
│   └── package.json
├── server/
│   ├── config/                 # MongoDB connection and seed script
│   ├── controllers/
│   ├── middleware/             # JWT authentication and role checks
│   ├── models/                 # Mongoose schemas
│   ├── routes/
│   ├── utils/                  # Upload, task validation, overdue handling
│   ├── server.js
│   └── package.json
└── README.md
```

The upload directory is created by the server when upload middleware is loaded; uploaded files are not tracked as source files.

## Windows Setup

### Prerequisites

- Node.js 18 or later and npm.
- A running MongoDB instance, or a MongoDB connection URI.

### Install dependencies

From the repository root, open two PowerShell terminals or run:

```powershell
npm install --prefix server
npm install --prefix client
```

### Configure the backend

Create `server\.env` (the file is ignored by Git) and set the variables below. Use your own MongoDB URI and a strong, private JWT secret; do not commit this file.

```dotenv
PORT=5000
MONGODB_URI=<your MongoDB connection URI>
JWT_SECRET=<your strong random secret>
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
```

`JWT_SECRET` is required. `PORT` defaults to `5000`; `MONGODB_URI` defaults to a local `smart_taskflow` database if omitted. The frontend currently uses the fixed API base URL `http://localhost:5000/api`.

### Run the application

Start the backend in one terminal:

```powershell
cd .\server
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd .\client
npm run dev
```

Vite prints the local frontend URL when it starts. Open that URL in a browser. The backend allows the default development origins `http://localhost:5173` and `http://localhost:5174`; add any other exact frontend origins to `CORS_ALLOWED_ORIGINS`.

## Environment Variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection URI; falls back to the local `smart_taskflow` database. |
| `JWT_SECRET` | Required signing and verification secret for JWTs. |
| `PORT` | Backend port; defaults to `5000`. |
| `CORS_ALLOWED_ORIGINS` | Optional comma-separated list of additional exact frontend origins. |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Admin seed credentials. |
| `SEED_USER_1_EMAIL`, `SEED_USER_1_PASSWORD` through `SEED_USER_4_EMAIL`, `SEED_USER_4_PASSWORD` | Seed credentials for the four sample Users. |

Seed variables are only for the seed flow; they are not default login credentials. On backend startup, the server checks whether the User collection is empty and may start the seed script. The seed script requires all listed seed variables and aborts if it finds existing records in any application collection. Use seeding only with a deliberately selected, empty development database.

## Security

- Public registration always creates a normal User; it cannot grant the Admin role.
- Admin login validates the returned role before storing the authentication token.
- The backend requires `JWT_SECRET` and does not use a hardcoded fallback.
- CORS uses an explicit origin allowlist.
- Backend authorization restricts Admin APIs and User task actions; Users can update only their assigned tasks.
- Task status, progress, assignment, and submission review transitions are validated server-side.
- Passwords are hashed with `bcryptjs`.
- Uploads use an extension/MIME allowlist, content-signature checks, and a 10 MB file-size limit. Downloads require authentication and task authorization.
- Seed credentials come from environment variables, and seeding aborts if application records already exist.

## Testing and Limitations

### Verification performed

- Backend JavaScript syntax checks (`node --check`) passed for the modified backend files.
- `npm run build --prefix client` completed successfully. Vite reported that the generated JavaScript bundle exceeds its 500 kB advisory threshold.
- Source and Git diffs were reviewed during the security work.

### Known limitations

- Neither package defines an automated test-suite script. Backend API, database-backed workflow, browser login, CORS preflight, and upload-permission integration tests have not been run.
- The client package defines a lint script, but ESLint is not listed as a direct client dependency.
- The client API base URL is hard-coded to `http://localhost:5000/api`, so deployment to another host requires configuration changes.
- Authentication tokens are stored in browser `localStorage`; the application does not currently use an HttpOnly-cookie session.
- There is no password-reset endpoint or separate Admin-provisioning UI; seed-based Admin creation is intended for an empty development database only.
- The backend has an automatic seed check on startup when no User records exist. Carefully select the database before starting the server.

## Screenshots

## Screenshots

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Task Assignment
![Task Assignment](screenshots/assign-task.png)

### Task Assignment for User
![Task Assignment for User](screenshots/assign-task-for-user.png)

### Task Creation
![Task Creation](screenshots/create-task-for-user.png)

### Task Monitoring
![Task Monitoring](screenshots/task-monitoring.png)

## Code0 AI Development Experience

Code0 AI assisted with targeted implementation and review. The changes were checked against the source and available command output rather than treating AI suggestions as test results. The following activities and verification evidence are from this development work:

| Code0-assisted activity | Verification evidence |
|---|---|
| Admin login role validation and removal of demo credentials from login screens | Reviewed the role check in `AuthContext` before token storage and the login components; the client production build passed. A live login flow was not run. |
| Public registration, JWT configuration, and CORS hardening | Reviewed the registration role assignment, required `JWT_SECRET` startup check, and explicit CORS list; backend syntax checks passed. Browser preflight was not tested. |
| Task input validation and role/ownership authorization | Reviewed task controllers and validation helpers; relevant backend syntax checks and the frontend build passed. Database-backed API workflows were not run. |
| Seed credential and existing-data protections | Reviewed the environment-variable requirements and non-empty collection guard; `node --check server/config/seed.js` passed. The seed script was not run. |
| Submission review guards and protected file uploads | Reviewed pending-state checks, upload validation, and authenticated attachment access; backend syntax checks and the client build passed. Runtime upload and authorization scenarios were not tested. |

These checks verify source syntax and frontend compilation; they do not replace manual end-to-end testing against a development database.
