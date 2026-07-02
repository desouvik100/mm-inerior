# MM Interior

Full-stack Interior Design and Home Decor Management System.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Node.js 20, Express 5, MongoDB Atlas (Mongoose) |
| Auth | JSON Web Tokens (JWT, 24 h expiry), bcryptjs |
| Media | Cloudinary (multer-storage-cloudinary) |
| Customer Website | React 18, Vite, Tailwind CSS |
| Admin Dashboard | React 18, Vite, Tailwind CSS, Recharts |
| Deployment | Docker / Render (backend), Vercel (frontend), MongoDB Atlas, Cloudinary |

---

## Project Structure

```
mm-interior/
├── backend/                  # Express API (MVC)
│   ├── src/
│   │   ├── config/           # DB and Cloudinary setup
│   │   ├── controllers/      # Route handler logic
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express routers
│   │   ├── utils/            # Helpers (CSV, slug, seed)
│   │   └── whatsapp/         # Webhook handler + message templates
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── customer/             # Public-facing website (Vite + React)
│   └── admin/                # Admin dashboard (Vite + React)
├── docs/
│   └── api.md                # Full API reference
├── docker-compose.yml
└── README.md
```

---

## Local Development Setup

### Prerequisites

- Node.js 20+
- npm 9+
- Docker (optional, for containerised backend)
- A MongoDB Atlas cluster (or local MongoDB 6+)
- A Cloudinary account

### 1. Clone the repository

```bash
git clone <repository-url>
cd mm-interior
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
# Edit .env with your values (see Environment Variables section below)
npm install
npm run dev
```

The API will start on `http://localhost:5000`.

On first run the seed script creates a default admin account using the credentials in `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

### 3. Configure the customer website

```bash
cd frontend/customer
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:5000/api/v1
npm install
npm run dev
```

Runs on `http://localhost:5173` by default.

### 4. Configure the admin dashboard

```bash
cd frontend/admin
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:5000/api/v1
npm install
npm run dev
```

Runs on `http://localhost:5174` by default.

---

## Environment Variables

### `backend/.env.example`

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on (default `5000`) |
| `MONGODB_URI` | Full MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs — use a long random string |
| `JWT_EXPIRES_IN` | JWT lifetime (e.g. `24h`) |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `WEBHOOK_API_KEY` | Static API key for n8n / WhatsApp webhook calls |
| `CLIENT_ORIGIN` | Allowed CORS origin for the customer website |
| `ADMIN_ORIGIN` | Allowed CORS origin for the admin dashboard |
| `SEED_ADMIN_EMAIL` | Email address for the initial admin account |
| `SEED_ADMIN_PASSWORD` | Password for the initial admin account |

Copy `backend/.env.example` to `backend/.env` and fill in real values before starting the server.

### `frontend/customer/.env.example` and `frontend/admin/.env.example`

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend API (e.g. `http://localhost:5000/api/v1`) |

---

## Running Tests

```bash
# Backend (Vitest)
cd backend
npm test
```

---

## Docker (Backend Only)

Build and start the backend container:

```bash
# From the mm-interior root
docker-compose up --build
```

The API is available at `http://localhost:5000`.

The compose file reads `backend/.env` for runtime configuration — make sure this file is populated before starting.

---

## Deployment

### Backend — Render

1. Push the repository to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) pointing at the `backend/` directory.
3. Set the **Dockerfile path** to `backend/Dockerfile` (or use the root `docker-compose.yml` for a Docker deploy).
4. Add all variables from `backend/.env.example` as environment variables in the Render dashboard.
5. Set `PORT=5000` (Render injects its own `PORT`; the server falls back to `5000`).
6. Deploy. Render will build the Docker image and run the container.

### Frontend — Vercel

Both the customer website and admin dashboard are deployed separately on Vercel.

1. Import the repository into [Vercel](https://vercel.com).
2. Set the **Root Directory** to `frontend/customer` (repeat for `frontend/admin` as a second project).
3. Framework preset: **Vite**.
4. Add the `VITE_API_BASE_URL` environment variable pointing to your deployed Render backend URL.
5. The `vercel.json` in each frontend directory handles SPA routing rewrites automatically.
6. Deploy.

### Database — MongoDB Atlas

1. Create a free **M0** cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and whitelist `0.0.0.0/0` (or restrict to Render's static IP).
3. Copy the connection string into `MONGODB_URI`.

### Media — Cloudinary

1. Sign up at [Cloudinary](https://cloudinary.com) (free tier is sufficient for development).
2. Copy **Cloud Name**, **API Key**, and **API Secret** from the Cloudinary dashboard into the corresponding backend environment variables.
3. Media is organised under the `mm-interior/` root folder in your Cloudinary account.

---

## API Reference

See [`docs/api.md`](docs/api.md) for the full endpoint reference.
