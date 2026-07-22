# Neon PostgreSQL Deployment Guide

## Prerequisites

- Node.js >= 18
- npm installed
- A Neon account (free tier available)

---

## Step 1: Create a Neon Account

1. Go to https://console.neon.tech
2. Sign up with GitHub, Google, or email
3. Verify your email address
4. You start on the **Free Tier** — enough for development and low-traffic production

---

## Step 2: Create a Project and Database

1. In the Neon Console, click **"Create a project"**
2. Choose a name (e.g., `realestate-crm`)
3. Select the region closest to your users (e.g., `US East (N. Virginia)`)
4. Click **"Create Project"**
5. A default database `neondb` is created automatically
6. Optionally create a dedicated database:
   - Go to **Databases** tab
   - Click **"Add Database"**
   - Name it `realestate_crm`

---

## Step 3: Obtain the Connection String

1. In your project dashboard, click **"Connect"** (top right)
2. Under **"Connection string"**, select:
   - **Prisma** tab (or **General** tab for **Direct** connection)
3. Choose the **Direct** connection string (not pooled)
   - Pooled connections use `?pgbonger=true&connection_limit=1` — only needed for serverless/edge
   - This Express.js backend uses a persistent connection → **Direct** is correct
4. Copy the connection string, which looks like:
   ```
   postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/realestate_crm?sslmode=require
   ```

---

## Step 4: Configure Environment Variables

### 4.1 Update `backend/.env`

Open `backend/.env` and replace the local connection string with your Neon one:

```env
DATABASE_URL="postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/realestate_crm?sslmode=require"
JWT_SECRET="<generate-a-strong-random-secret>"
PORT=3001
FRONTEND_URL="<your-deployed-frontend-url>"
```

> **Generate a JWT secret:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### 4.2 Or use the provided `.env.example` as a template

```bash
cp backend/.env.example backend/.env
# then edit with your real values
```

---

## Step 5: Install Dependencies (if not already done)

```bash
cd backend
npm install
```

`dotenv` has been added to `package.json` — it is imported at the entry points (`src/index.ts`, `src/seed.ts`) so `.env` is loaded at runtime.

---

## Step 6: Push the Schema to Neon

```bash
cd backend
npx prisma db push
```

This command:
- Connects to Neon using `DATABASE_URL` from `.env`
- Creates all tables, enums, indexes, and relations defined in `prisma/schema.prisma`
- Does **not** create migration files (use `prisma migrate dev` if you want tracked migrations)

> **Expected output:**
> ```
> Environment variables loaded from .env
> Prisma schema loaded from prisma\schema.prisma
> Your database is now in sync with your Prisma schema.
> ✔ Generated Prisma Client (v6.x.x) to .\node_modules\@prisma\client
> ```

### (Optional) Create initial migration files

If you prefer version-controlled migrations instead of `db push`:

```bash
npx prisma migrate dev --name init
```

This creates a `prisma/migrations/` directory with SQL files that can be run via:

```bash
npx prisma migrate deploy
```

---

## Step 7: Seed the Database

```bash
cd backend
npm run db:seed
```

This runs `tsx src/seed.ts` and populates the database with:
- 1 demo organization
- 5 users (admin, 3 agents, staff) — password: `password123`
- 20 leads
- 20 properties
- 10 customers
- 15 deals
- 8 site visits
- 12 tasks
- 30 activities
- 10 notifications
- 150 AI recommendations

> **Expected output:**
> ```
> Seeding database...
> Created organization Demo Real Estate Co. with 5 users
> Created 20 leads
> Created 20 properties
> Created 10 customers
> Created 15 deals
> Created 8 site visits
> ...
> ✅ Seeding complete!
> 📧 Admin login: admin@demo.com / password123
> ```

---

## Step 8: Verify the Database

### Via Prisma Studio (visual)

```bash
cd backend
npx prisma studio
```

Opens a browser at `http://localhost:5555` where you can browse all tables and data.

### Via SQL in Neon Console

1. Go to https://console.neon.tech → your project
2. Click **"SQL Editor"**
3. Run:
   ```sql
   SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
   ```
4. Verify tables exist:
   - `Organization`, `User`, `Lead`, `Customer`, `Property`, `Deal`
   - `SiteVisit`, `Task`, `Activity`, `Notification`, `Message`, `AIRecommendation`

### Verify seed data

```sql
SELECT COUNT(*) FROM "User";
SELECT COUNT(*) FROM "Lead";
SELECT COUNT(*) FROM "Property";
```

---

## Step 9: Verify Production Connection from Backend

Start the server:

```bash
cd backend
npm run dev
```

Check the health endpoint:

```bash
curl http://localhost:3001/health
# → { "status": "ok" }
```

---

## Connection Pool Sizing

For the Express.js backend with a direct connection to Neon:

| Concurrent Users | Pooled Connections | Notes |
|---|---|---|
| < 10 | 5–10 | Free tier sufficient |
| 10–100 | 10–25 | Upgrade to Launch tier |
| 100+ | 25–50 | Scale or add read replicas |

If you need connection pooling, use `pgBouncer` (built into Neon) with:

```
DATABASE_URL="postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/realestate_crm?pgbouncer=true&connection_limit=1&sslmode=require"
```

> Note: With pooled connections, Prisma operates in **transaction mode only** — some interactive transaction features may be limited.

---

## Common Issues & Fixes

| Issue | Solution |
|---|---|
| `connect ETIMEDOUT` | Check Neon's **IP Allow** settings — add your server's IP or allow all (`0.0.0.0/0`) |
| `password authentication failed` | Reset the password in Neon Console → **Roles** tab |
| `database "realestate_crm" does not exist` | Create the database in Neon Console → **Databases** tab, or use the default `neondb` |
| `SSL required` | Ensure `?sslmode=require` is appended to the connection string |
| `prisma: error: Environment variable not found: DATABASE_URL` | Verify `.env` exists and `dotenv` is imported at the entry point |

---

## Summary: The Database is Ready ✅

- 12 tables created with proper indexes and relations
- Multi-tenant via `organizationId`
- Seed data loaded for development/demo
- Connection string configured for Neon PostgreSQL
- SSL enforced for production security
- No localhost-only assumptions remaining
