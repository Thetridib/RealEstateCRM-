# Cloudflare Pages Deployment Guide — Frontend

## Prerequisites

- GitHub account (Cloudflare Pages deploys from Git)
- Cloudflare account (free tier works)
- Backend deployed and reachable (Railway or other)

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

## Step 2: Create a Cloudflare Pages Project

### Option A: Direct Upload (recommended for CI)

1. Go to https://dash.cloudflare.com → **Pages**
2. Click **"Create a project"** → **"Direct Upload"**
3. Drag and drop the `frontend/dist` folder into the upload area
4. Set **Project name**: `real-estate-crm`
5. Click **"Deploy"**

### Option B: Connect Git Repository

1. Go to https://dash.cloudflare.com → **Pages**
2. Click **"Create a project"** → **"Connect to Git"**
3. Authorize Cloudflare to access your GitHub account
4. Select your repository
5. Configure build settings:

| Setting | Value |
|---|---|
| **Root directory** | `frontend` |
| **Build command** | `npm run build` |
| **Build output** | `dist` |

6. Add environment variables (see Step 3)
7. Click **"Save and Deploy"**

---

## Step 3: Set Environment Variables

In Cloudflare Pages dashboard → your project → **Settings** → **Environment variables** → **Production**:

| Variable | Value | Type |
|---|---|---|
| `VITE_API_URL` | *(leave empty)* | Build variable |
| `NODE_VERSION` | `22` | Build variable |

> `VITE_API_URL` should be left empty to use the relative `/api` path.
> The `/api` path is proxied to your backend via Cloudflare API Routes or a Worker.

If your backend is on a separate domain (e.g., Railway):

| Variable | Value | Type |
|---|---|---|
| `VITE_API_URL` | `https://your-backend.railway.app` | Build variable |

> **Important:** `VITE_*` variables are embedded at **build time**. You must rebuild to change them.

---

## Step 4: API Proxying (Cloudflare API Routes)

Since the frontend uses relative `/api` paths, you must proxy API requests to your backend.

### Option A: Cloudflare Pages API Routes (recommended)

Create `frontend/functions/api/[[path]].ts` (or `.js`):

```ts
export async function onRequest(context: EventContext) {
  const url = new URL(context.request.url)
  const target = `https://your-backend.railway.app${url.pathname}${url.search}`

  const headers = new Headers(context.request.headers)
  headers.delete('host')
  headers.set('x-forwarded-host', url.host)

  const response = await fetch(target, {
    method: context.request.method,
    headers,
    body: context.request.body,
  })

  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  })
}
```

Then update `frontend/package.json` to include `@cloudflare/pages-plugin-proxy` or use the built-in proxy.

> **Note:** Cloudflare Pages Functions require a paid plan (Workers Paid) for full production use. On the free plan, you can use a Cloudflare Worker instead.

### Option B: Cloudflare Worker (free)

1. Go to **Workers & Pages** → **Create Worker**
2. Deploy a simple proxy worker:

```js
export default {
  async fetch(request) {
    const url = new URL(request.url)
    const backend = 'https://your-backend.railway.app'
    const target = `${backend}${url.pathname}${url.search}`
    return fetch(target, { method: request.method, headers: request.headers, body: request.body })
  }
}
```

3. Route `/api/*` from your Pages domain to this Worker

---

## Step 5: Custom Domain (Optional)

1. In Cloudflare Pages → your project → **Custom domains**
2. Click **"Set up a custom domain"**
3. Enter your domain (e.g., `crm.yourcompany.com`)
4. Cloudflare automatically adds DNS records
5. Wait for SSL certificate provisioning (~1 minute)

---

## Step 6: Verify the Deployment

### Health Check

Visit `https://your-project.pages.dev/health` — this will proxy to your backend's health endpoint via `/api/health`.

If the backend is accessible:
```json
{ "status": "ok", "database": "connected", "timestamp": "..." }
```

### SPA Routing

Navigate to `https://your-project.pages.dev/leads` — should render the Leads page (not a 404). This works because of `public/_redirects`:
```
/*    /index.html   200
```

### Caching Verification

Check Chrome DevTools → Network tab:

| Asset | Expected Cache |
|---|---|
| `index.html` | `max-age=0, must-revalidate` |
| `assets/*.js` | `max-age=31536000, immutable` |
| `assets/*.css` | `max-age=31536000, immutable` |
| `favicon.svg` | `max-age=86400` |

---

## Step 7: Production Build Verification

If deploying locally via Direct Upload:

```bash
cd frontend
npm run build
# Verify dist/ contains:
#   - index.html
#   - assets/*.js, *.css
#   - _redirects
#   - _headers
#   - favicon.svg
```

The build output should be **~1.1 MB** total (compressed ~350 KB).

---

## Production Checklist

- [ ] `VITE_API_URL` is set (or empty for relative `/api` path)
- [ ] API proxying is configured (Worker, API Routes, or CORS)
- [ ] Build command: `npm run build`
- [ ] Build output directory: `dist`
- [ ] Root directory: `frontend` (if monorepo)
- [ ] `_redirects` file is in `dist/` for SPA routing
- [ ] `_headers` file is in `dist/` for cache control
- [ ] `NODE_VERSION` environment variable set to `22`
- [ ] Frontend can reach backend health endpoint (`/api/health`)
- [ ] All routes work on refresh (SPA fallback via `_redirects`)
- [ ] SSL is active (Cloudflare provides it automatically)
- [ ] Bundle size is optimized (lazy loading all pages, vendor chunks split)

---

## Bundle Size Analysis

| Chunk | Raw | Gzip | Description |
|---|---|---|---|
| `vendor-*.js` | 228 KB | 74 KB | React, React DOM, React Router |
| `charts-*.js` | 414 KB | 119 KB | Recharts (largest dep — loads only on Analytics page) |
| `animation-*.js` | 136 KB | 46 KB | Framer Motion |
| `ui-*.js` | 133 KB | 43 KB | Radix UI primitives (shared) |
| `query-*.js` | 30 KB | 9 KB | TanStack Query |
| `icons-*.js` | 21 KB | 7 KB | Lucide icons |
| Page chunks | 8–21 KB | 2–5 KB each | Per-page lazy-loaded bundles |

**Total initial load**: ~40 KB (index.js) + 91 KB CSS = **~131 KB gzip**

---

## Common Issues & Fixes

| Issue | Solution |
|---|---|
| Blank page on route `/leads` | Missing `_redirects` — create `public/_redirects` with `/* /index.html 200` |
| `VITE_API_URL` not working | VITE vars are build-time only — rebuild after changing |
| `Failed to fetch` API calls | Backend not reachable — check Worker/proxy or CORS on backend |
| `ERR_CERT_AUTHORITY_INVALID` | Cloudflare SSL takes ~1 min — wait and retry |
| `413 Request Entity Too Large` | Cloudflare has a 100 MB upload limit — well above our ~1 MB bundle |
| `Mixed content` error | Ensure backend URL uses `https://` when frontend is on `https://` |
| `Module not found: esbuild` | Run `npm install esbuild` — Vite 8 requires it explicitly |

---

## Architecture Summary

```
Cloudflare Pages (CDN)
  │
  ├─ /             → index.html (SPA entry, cache: no-cache)
  ├─ /assets/*     → hashed JS/CSS (cache: 1 year, immutable)
  ├─ /favicon.svg  → favicon (cache: 1 day)
  │
  ├─ /*            → _redirects → index.html (SPA fallback)
  │
  └─ /api/*        → Cloudflare Worker → Backend (Railway)
                        or
                     Cloudflare API Routes → Backend (Railway)
                        or
                     Direct CORS (backends with public URLs)
```

---

## The Frontend is Ready for Cloudflare Pages ✅

- [x] Vite production-optimized build configuration
- [x] Manual chunk splitting (vendor, ui, charts, animation, etc.)
- [x] All 15 pages lazy-loaded via `React.lazy()`
- [x] SPA routing via `_redirects` (`/* /index.html 200`)
- [x] Cache headers via `_headers` (immutable assets, no-cache HTML)
- [x] `VITE_API_URL` env var configurable (falls back to `/api`)
- [x] No hardcoded localhost references in source code
- [x] Build verified — 35 chunks, ~1.1 MB raw, ~350 KB gzip
- [x] CSS minified + code-split
- [x] Sourcemaps disabled in production
- [x] `.env.example` created with `VITE_API_URL`
