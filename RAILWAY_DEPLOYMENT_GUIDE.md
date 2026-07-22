# Railway Deployment Guide — Backend

## Prerequisites

- GitHub account (Railway deploys from Git)
- Neon PostgreSQL database ready (see `NEON_DEPLOYMENT_GUIDE.md`)
- Node.js 18+ locally for testing

---

## Step 1: Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git branch -M main
git push -u origin main
```

---

## Step 2: Create a Railway Project

1. Go to https://railway.app
2. Sign in with GitHub
3. Click **"New Project"** → **"Deploy from GitHub repo"**
4. Select your repository
5. Railway auto-detects Node.js and sets build/start commands

---

## Step 3: Configure Build & Start Commands

Railway auto-detects these from `package.json`, but verify:

| Field | Value |
|---|---|
| **Root Directory** | `backend` (if monorepo, otherwise leave blank) |
| **Build Command** | `npm run build` |
| **Start Command** | `npm run railway:setup && npm start` |

> `railway:setup` runs `prisma db push --skip-generate` to sync the schema.
> `npm start` runs `node dist/index.js`.

---

## Step 4: Set Environment Variables

Go to your Railway project → **Variables** tab. Add these:

| Variable | Value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Toggles production optimizations (Prisma singleton, error stack traces hidden) |
| `DATABASE_URL` | `postgresql://...` | Your Neon direct connection string with `?sslmode=require` |
| `JWT_SECRET` | *(random 64-char hex)* | Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `PORT` | *(leave empty)* | Railway injects `PORT` automatically — don't set it |
| `FRONTEND_URL` | `https://your-frontend.railway.app` | Comma-separate multiple origins if needed |

> **Important**: Do NOT set `DATABASE_URL` from your local `.env` — it points to `localhost:5432`.

---

## Step 5: Deploy

1. Railway auto-deploys on every push to the connected branch
2. Or click **"Deploy"** manually in the dashboard
3. Watch the **Deployments** tab for real-time logs

---

## Step 6: Verify the Deployment

### Health Check

```
curl https://your-app.railway.app/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-07-21T17:00:00.000Z"
}
```

### Prisma Studio (optional, for inspection)

Railway doesn't support `prisma studio` directly. Use the **SQL Editor** in Neon Console instead:
- Go to https://console.neon.tech → your project → **SQL Editor**
- Run: `SELECT COUNT(*) FROM "User";`

---

## Step 7: Seed the Database (if needed)

If the database is empty and you want demo data, run the seed via Railway's **Exec** interface:

```
npm run railway:seed
```

Or from Neon's SQL Editor, verify tables:
```sql
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```

---

## Step 8: Set Up a Custom Domain (Optional)

1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Configure CNAME/DNS at your DNS provider
4. Update `FRONTEND_URL` env var to include the custom domain

---

## Production Checklist

- [ ] `NODE_ENV=production` is set in Railway Variables
- [ ] `DATABASE_URL` uses Neon **direct** connection string with `?sslmode=require`
- [ ] `JWT_SECRET` is a strong random value (not the default)
- [ ] `FRONTEND_URL` is set to the actual deployed frontend URL
- [ ] Build command: `npm run build`
- [ ] Start command: `npm run railway:setup && npm start`
- [ ] Health endpoint returns `{"status":"ok","database":"connected"}`
- [ ] CORS allows only your frontend domain
- [ ] Helmet security headers are active (checked via browser DevTools)
- [ ] Compression is enabled for API responses
- [ ] Prisma client is generated during build (`postinstall` hook)
- [ ] Database schema is synced on each deploy (`railway:setup`)

---

## Common Issues & Fixes

| Issue | Solution |
|---|---|
| `Build failed: command not found` | Set Root Directory to `backend` in Railway settings |
| `PrismaClientInitializationError` | Verify `DATABASE_URL` is set in Railway Variables (not just `.env`) |
| `ECONNREFUSED` on database | Check Neon **IP Allow** — add `0.0.0.0/0` or Railway's egress IPs |
| `CORS error` in browser | Set `FRONTEND_URL` to the exact origin of your deployed frontend |
| `Health check shows database: disconnected` | Run `npm run railway:setup` in Railway Exec to push schema |
| `Cannot find module` | Ensure `build` runs `prisma generate && tsc` |
| `401 Unauthorized` on login | Verify `JWT_SECRET` is set and matches between deploys (don't regenerate it after users exist) |

---

## Architecture Summary

```
Railway (Node.js)
  │
  ├─ helmet          ← Security headers (XSS, CSP, etc.)
  ├─ compression     ← Gzip responses
  ├─ cors            ← Allow only FRONTEND_URL origin
  ├─ trust proxy     ← Respect Railway's proxy headers
  ├─ express.json()  ← Parse JSON bodies (1mb limit)
  │
  ├─ /api/*          ← All application routes (auth, leads, deals, etc.)
  ├─ /health         ← Health check with DB ping
  │
  └─ errorHandler    ← Centralized error middleware (hides stack in prod)
```

---

## The Backend is Ready for Railway ✅

- [x] Express production configuration
- [x] Helmet security headers
- [x] Compression (gzip)
- [x] Centralized error handling
- [x] Enhanced health endpoint with DB check
- [x] Graceful shutdown (SIGTERM/SIGINT)
- [x] Trust proxy for Railway's reverse proxy
- [x] CORS with comma-separated multi-origin support
- [x] Production build verified (`tsc` compiles cleanly)
- [x] Prisma db push integrated into start flow
- [x] .env.example with `NODE_ENV`
- [x] Railway-optimized npm scripts
