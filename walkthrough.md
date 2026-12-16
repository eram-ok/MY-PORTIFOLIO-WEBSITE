# Security Summary & Verification Walkthrough

## Reviewed Files
- `server.ts` — Express API routes (`/api/contact`, `/api/cv-requests`, `/api/cv-requests/status`, `/api/cv/download`, `/api/owner/*`, `/api/github/repos`), HTTP security headers, rate limiting, and dynamic SEO routes (`/sitemap.xml`, `/robots.txt`).
- `src/components/CvAccessModal.tsx` — Visitor CV request form, Owner Approval Portal authentication with passcode visibility toggle, and confirmation modals for declining requests or locking the owner session.
- `src/components/TestimonialsAndContact.tsx` — Contact form with client-side inline validation, spam protection (honeypot, human check, timing guard), and opt-in UTM attribution.
- `src/components/OpenSourceSection.tsx` — Server-proxied live GitHub repository viewer (zero client-side tokens).
- `src/utils/consent.ts` & `src/components/CookieConsentBanner.tsx` — Cookie consent gating for optional analytics/UTM attribution.
- `index.html`, `src/utils/seo.ts`, `vite.config.ts`, `.env.example`.

## Issues Resolved
1. **HTTP Security Headers & Server Fingerprinting (`server.ts`)**: Disabled `x-powered-by` and added `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()` across all responses while staying iframe-compatible.
2. **Brute-Force & Spam Rate Limiting (`server.ts`)**: Added per-IP sliding-window rate limits to `/api/contact`, `/api/cv-requests`, `/api/owner/login`, and `/api/owner/setup` to prevent spam floods and passcode guessing.
3. **Email Header Injection Guard (`server.ts`)**: Added `sanitizeEmailHeader()` stripping CR/LF (`\r`, `\n`) characters and enforcing length caps on all user-supplied email header fields (`name`, `topic`, `subject`, `replyTo`) before passing them to Nodemailer.
4. **Sensitive Cache Prevention (`server.ts`)**: Added `Cache-Control: no-store` on `/api/cv/download` and `/api/owner/*` routes so approval queues and private CV PDFs are never cached by shared proxies or browsers.
5. **Server-Side GitHub Proxy (`server.ts`, `src/components/OpenSourceSection.tsx`)**: Routed all GitHub API requests through `GET /api/github/repos` with an in-memory 10-minute cache and optional server-only `GITHUB_TOKEN` header so no API credentials ever reach frontend bundles.
6. **Consent-Gated Attribution (`src/utils/consent.ts`, `src/components/TestimonialsAndContact.tsx`)**: Gated optional UTM parameter capture behind explicit visitor consent via the Cookie Preferences banner and modal.

## Safeguards Verified
- **Protected Owner Endpoints**: `GET /api/owner/cv-requests` and `POST /api/owner/cv-requests/:id/decide` enforce HMAC-signed Bearer token authentication on the server; tokens are kept strictly in React memory (never written to `localStorage`).
- **Protected Private CV PDF**: The CV PDF lives outside `public/` under `private/Erasmus_Okiror_Curriculum_Vitae.pdf` and is served only after server-side approval verification of a cryptographically random `visitorToken`.
- **Safe React Rendering**: All user-visible content, project case studies, technical articles, and GitHub repository metadata render via standard React JSX escaping with zero raw HTML injection.
- **Zero Known Dependency Vulnerabilities**: `bun audit` reported `0 vulnerabilities` across all 263 installed packages.

## PoC Verification
All checks below were executed directly against the running Express + Vite server (`http://localhost:3000`) after production build (`npm run build`) and type-check (`tsc --noEmit`) succeeded:

1. **HTTP Security Headers (`curl -sI http://localhost:3000/`)**
   - Observed: `HTTP/1.1 200 OK`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. No `X-Powered-By` header exposed.
2. **Contact Form Anti-Spam & Validation (`POST /api/contact`)**
   - Bad human verification (`humanCheck: "99"`): Returned `HTTP 400` with `{"error":"Please answer the spam check correctly (3 + 4 = 7)."}`.
   - Filled honeypot field (`honeypot: "http://spam.example"`): Returned `HTTP 400` with `{"error":"Submission blocked by spam protection."}`.
3. **Unauthenticated Private CV Download Attempt (`GET /api/cv/download?token=invalid_token_test`)**
   - Observed: Returned `HTTP 403` (`{"error":"Download is locked until Erasmus Okiror approves your request."}`) with `Cache-Control: no-store`.
4. **Unauthenticated Owner Queue Access Attempt (`GET /api/owner/cv-requests`)**
   - Observed: Returned `HTTP 401` (`{"error":"Owner authentication required."}`) with `Cache-Control: no-store`.
5. **Live Server-Proxied GitHub Endpoint (`GET /api/github/repos`)**
   - Observed: Returned `HTTP 200` with live public profile (`@eram-ok`, 14 public repositories) and sanitized repository fields, without exposing any server environment variables.
6. **SEO & SPA Deep Routes**
   - `/sitemap.xml` -> `HTTP 200` valid XML sitemap.
   - `/robots.txt` -> `HTTP 200` disallowing `/api/` and `/private/`.
   - `/site.webmanifest` -> `HTTP 200` valid JSON manifest.
   - `/projects/homelab-dns-vpn-gateway`, `/articles/linux-systemd-networking-troubleshooting`, `/nonexistent-404-route` -> `HTTP 200` SPA entry HTML.
