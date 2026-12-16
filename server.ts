import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import nodemailer from 'nodemailer';

dotenv.config();

type RequestStatus = 'pending' | 'approved' | 'declined';

interface CvRequestRecord {
  id: string;
  name: string;
  email: string;
  organization: string;
  reason: string;
  status: RequestStatus;
  createdAt: string;
  decidedAt?: string;
  downloadCount?: number;
  lastDownloadedAt?: string;
  visitorToken: string;
  ownerToken: string;
  emailDispatched: boolean;
}

interface OwnerAuthFile {
  passcodeHash: string;
  createdAt: string;
}

interface GitHubCachePayload {
  fetchedAt: number;
  source: 'github' | 'fallback';
  profile: {
    login: string;
    name: string | null;
    bio: string | null;
    publicRepos: number;
    followers: number;
    following: number;
    htmlUrl: string;
  } | null;
  repos: {
    id: number;
    name: string;
    description: string | null;
    htmlUrl: string;
    homepage: string | null;
    language: string | null;
    stars: number;
    forks: number;
    updatedAt: string;
    topics: string[];
  }[];
}

const PORT = Number(process.env.PORT) || 3000;
const OWNER_EMAILS = Array.from(
  new Set(
    [
      process.env.OWNER_EMAIL?.trim(),
      'erasmuscruise@gmail.com',
      'erasmus11okiror@gmail.com',
    ].filter((addr): addr is string => Boolean(addr))
  )
);
const GITHUB_USERNAME = 'eram-ok';
const PRIVATE_DIR = path.resolve(process.cwd(), 'private');
const DATA_DIR = path.resolve(process.cwd(), 'data');
const REQUESTS_FILE = path.resolve(DATA_DIR, 'cv-requests.json');
const OWNER_AUTH_FILE = path.resolve(DATA_DIR, 'owner-auth.json');
const CV_FILENAME = 'Erasmus_Okiror_Curriculum_Vitae.pdf';

const PROJECT_SLUGS = [
  'homelab-dns-vpn-gateway',
  'campus-vlan-cisco-topology',
  'gated-cv-portfolio-platform',
  'linux-server-audit-toolkit',
  'ucu-student-task-tracker',
  'lan-subnet-calculator-cli',
  'reverse-proxy-homelab-stack',
];

const ARTICLE_SLUGS = [
  'article-adguard-tailscale',
  'article-vlan-segmentation',
  'article-express-private-files',
  'article-linux-first-five-minutes',
];

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(PRIVATE_DIR, { recursive: true });

function safeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function readRequests(): CvRequestRecord[] {
  try {
    if (!fs.existsSync(REQUESTS_FILE)) return [];
    const raw = fs.readFileSync(REQUESTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRequests(records: CvRequestRecord[]): void {
  fs.writeFileSync(REQUESTS_FILE, JSON.stringify(records, null, 2), 'utf8');
}

function readOwnerAuth(): OwnerAuthFile | null {
  try {
    if (!fs.existsSync(OWNER_AUTH_FILE)) return null;
    const raw = fs.readFileSync(OWNER_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<OwnerAuthFile>;
    if (typeof parsed.passcodeHash === 'string' && parsed.passcodeHash.includes(':')) {
      return { passcodeHash: parsed.passcodeHash, createdAt: parsed.createdAt ?? '' };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(passcode, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyScryptPasscode(passcode: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    const [salt, keyHex] = stored.split(':');
    if (!salt || !keyHex) {
      resolve(false);
      return;
    }
    const storedBuf = Buffer.from(keyHex, 'hex');
    crypto.scrypt(passcode, salt, 64, (err, derivedKey) => {
      if (err || derivedKey.length !== storedBuf.length) {
        resolve(false);
        return;
      }
      resolve(crypto.timingSafeEqual(derivedKey, storedBuf));
    });
  });
}

async function verifyOwnerPasscode(candidate: string): Promise<{ configured: boolean; valid: boolean }> {
  const envPasscode = process.env.OWNER_PASSCODE?.trim();
  if (envPasscode) {
    return { configured: true, valid: safeCompareStrings(candidate, envPasscode) };
  }
  const stored = readOwnerAuth();
  if (!stored) {
    return { configured: false, valid: false };
  }
  const valid = await verifyScryptPasscode(candidate, stored.passcodeHash);
  return { configured: true, valid };
}

function isOwnerConfigured(): boolean {
  if (process.env.OWNER_PASSCODE?.trim()) return true;
  return Boolean(readOwnerAuth());
}

function signSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'owner',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!safeCompareStrings(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'owner' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store');
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  next();
}

function resolveAppOrigin(req: Request): string {
  if (process.env.APP_URL && /^https?:\/\//i.test(process.env.APP_URL)) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto =
    (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim() || req.protocol;
  const host =
    (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim() || req.get('host');
  return `${proto}://${host}`;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const recent = (buckets.get(ip) ?? []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      buckets.set(ip, recent);
      return true;
    }
    recent.push(now);
    buckets.set(ip, recent);
    return false;
  };
}

const isContactRateLimited = createRateLimiter(5, 10 * 60 * 1000);
const isCvRequestRateLimited = createRateLimiter(8, 15 * 60 * 1000);
const isOwnerAuthRateLimited = createRateLimiter(10, 15 * 60 * 1000);

async function sendOwnerEmailMessage(params: {
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}): Promise<boolean> {
  const cleanSubject = sanitizeHeaderValue(params.subject).slice(0, 200);
  const cleanReplyTo = params.replyTo ? sanitizeHeaderValue(params.replyTo).slice(0, 160) : undefined;

  // Option 1: Gmail SMTP (using GMAIL_USER + GMAIL_APP_PASSWORD)
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '').trim();
  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });
      await transporter.sendMail({
        from: `Portfolio Alerts <${gmailUser}>`,
        to: OWNER_EMAILS.join(', '),
        replyTo: cleanReplyTo,
        subject: cleanSubject,
        text: params.text,
        html: params.html,
      });
      return true;
    } catch (err) {
      console.error('Gmail SMTP email failed:', err instanceof Error ? err.message : err);
    }
  }

  // Option 2: Generic SMTP (using SMTP_HOST + SMTP_USER + SMTP_PASS)
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const smtpPort = Number(process.env.SMTP_PORT) || 587;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || `Portfolio Alerts <${smtpUser}>`,
        to: OWNER_EMAILS.join(', '),
        replyTo: cleanReplyTo,
        subject: cleanSubject,
        text: params.text,
        html: params.html,
      });
      return true;
    } catch (err) {
      console.error('Generic SMTP email failed:', err instanceof Error ? err.message : err);
    }
  }

  // Option 3: Resend API (using RESEND_API_KEY)
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const fromEmail =
    process.env.NOTIFICATION_FROM_EMAIL?.trim() || 'Portfolio Alerts <onboarding@resend.dev>';

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: OWNER_EMAILS,
        reply_to: cleanReplyTo,
        subject: cleanSubject,
        text: params.text,
        html: params.html,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function sendOwnerNotificationEmail(
  record: CvRequestRecord,
  origin: string
): Promise<boolean> {
  const approveUrl = `${origin}/api/cv-requests/decide?ownerToken=${encodeURIComponent(
    record.ownerToken
  )}&action=approve`;
  const declineUrl = `${origin}/api/cv-requests/decide?ownerToken=${encodeURIComponent(
    record.ownerToken
  )}&action=decline`;
  const subject = `CV Download Permission Request from ${sanitizeHeaderValue(record.name)}`;

  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
      <h2 style="margin-bottom: 8px;">New CV Download Permission Request</h2>
      <p style="color: #475569; font-size: 14px;">Someone requested permission to download your CV from your developer portfolio.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #64748b;">Name</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(record.name)}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Email</td><td style="padding: 8px 0;">${escapeHtml(record.email)}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Organization</td><td style="padding: 8px 0;">${escapeHtml(record.organization || 'Not specified')}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Reason</td><td style="padding: 8px 0;">${escapeHtml(record.reason)}</td></tr>
      </table>
      <div style="margin-top: 24px;">
        <a href="${approveUrl}" style="display: inline-block; background: #2563EB; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 14px; margin-right: 10px;">Approve Download</a>
        <a href="${declineUrl}" style="display: inline-block; background: #f1f5f9; color: #0f172a; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 14px;">Decline Request</a>
      </div>
    </div>
  `;

  return sendOwnerEmailMessage({
    subject,
    html,
    replyTo: record.email,
  });
}

let githubCache: GitHubCachePayload | null = null;
const GITHUB_CACHE_TTL_MS = 15 * 60 * 1000;

async function fetchGitHubSummary(): Promise<GitHubCachePayload> {
  if (githubCache && Date.now() - githubCache.fetchedAt < GITHUB_CACHE_TTL_MS) {
    return githubCache;
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'erasmus-okiror-portfolio',
  };
  const ghToken = process.env.GITHUB_TOKEN?.trim();
  if (ghToken) {
    headers.Authorization = `Bearer ${ghToken}`;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers,
        signal: controller.signal,
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6&type=owner`,
        {
          headers,
          signal: controller.signal,
        }
      ),
    ]);

    clearTimeout(timeout);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API returned ${userRes.status}/${reposRes.status}`);
    }

    const userRaw = (await userRes.json()) as Record<string, unknown>;
    const reposRaw = (await reposRes.json()) as Array<Record<string, unknown>>;

    const payload: GitHubCachePayload = {
      fetchedAt: Date.now(),
      source: 'github',
      profile: {
        login: String(userRaw.login ?? GITHUB_USERNAME),
        name: typeof userRaw.name === 'string' ? userRaw.name : null,
        bio: typeof userRaw.bio === 'string' ? userRaw.bio : null,
        publicRepos: typeof userRaw.public_repos === 'number' ? userRaw.public_repos : 0,
        followers: typeof userRaw.followers === 'number' ? userRaw.followers : 0,
        following: typeof userRaw.following === 'number' ? userRaw.following : 0,
        htmlUrl:
          typeof userRaw.html_url === 'string'
            ? userRaw.html_url
            : `https://github.com/${GITHUB_USERNAME}`,
      },
      repos: Array.isArray(reposRaw)
        ? reposRaw
            .filter((repo) => !repo.fork)
            .slice(0, 6)
            .map((repo) => ({
              id: Number(repo.id ?? 0),
              name: String(repo.name ?? ''),
              description: typeof repo.description === 'string' ? repo.description : null,
              htmlUrl:
                typeof repo.html_url === 'string'
                  ? repo.html_url
                  : `https://github.com/${GITHUB_USERNAME}`,
              homepage:
                typeof repo.homepage === 'string' && /^https?:\/\//i.test(repo.homepage)
                  ? repo.homepage
                  : null,
              language: typeof repo.language === 'string' ? repo.language : null,
              stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
              forks: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
              updatedAt:
                typeof repo.updated_at === 'string'
                  ? repo.updated_at
                  : new Date().toISOString(),
              topics: Array.isArray(repo.topics)
                ? repo.topics.filter((t): t is string => typeof t === 'string').slice(0, 4)
                : [],
            }))
        : [],
    };

    githubCache = payload;
    return payload;
  } catch {
    return {
      fetchedAt: Date.now(),
      source: 'fallback',
      profile: null,
      repos: [],
    };
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  // Baseline HTTP Security Headers (iframe-compatible for AI Studio preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Explicitly block unauthenticated static access to any PDF under /assets/aistudio
  app.use('/assets/aistudio', (req, res, next) => {
    if (req.path.toLowerCase().endsWith('.pdf')) {
      res.status(403).json({
        error:
          'CV download requires owner permission. Please submit a request through the portfolio.',
      });
      return;
    }
    next();
  });

  // Dynamic SEO Sitemap
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = resolveAppOrigin(req);
    const lastMod = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: `${origin}/`, priority: '1.0', changefreq: 'weekly' },
      ...PROJECT_SLUGS.map((slug) => ({
        loc: `${origin}/projects/${slug}`,
        priority: '0.8',
        changefreq: 'monthly',
      })),
      ...ARTICLE_SLUGS.map((slug) => ({
        loc: `${origin}/articles/${slug}`,
        priority: '0.7',
        changefreq: 'monthly',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  });

  // Dynamic robots.txt with full sitemap URL
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveAppOrigin(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /private/\n\nSitemap: ${origin}/sitemap.xml\n`);
  });

  // Public: Server-side cached GitHub repositories proxy (keeps optional GITHUB_TOKEN strictly server-side)
  app.get('/api/github/repos', async (_req: Request, res: Response) => {
    const data = await fetchGitHubSummary();
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({
      source: data.source,
      profile: data.profile,
      repos: data.repos,
    });
  });

  // Public: Send a portfolio contact message directly via email
  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isContactRateLimited(clientIp)) {
      res
        .status(429)
        .json({ error: 'Too many messages sent recently. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const honeypot = typeof body.honeypot === 'string' ? body.honeypot.trim() : '';
    if (honeypot.length > 0) {
      res.status(400).json({ error: 'Submission blocked by spam protection.' });
      return;
    }

    const humanCheck = typeof body.humanCheck === 'string' ? body.humanCheck.trim() : '';
    if (humanCheck !== '7') {
      res.status(400).json({ error: 'Please answer the spam check correctly (3 + 4 = 7).' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : 'General Inquiry';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || name.length > 120) {
      res.status(400).json({ error: 'Please enter your name (under 120 characters).' });
      return;
    }
    if (!email || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!subject || subject.length > 160) {
      res.status(400).json({ error: 'Please enter a subject (under 160 characters).' });
      return;
    }
    if (!message || message.length > 4000) {
      res.status(400).json({ error: 'Please enter a message (under 4000 characters).' });
      return;
    }

    // Optional consent-gated UTM attribution
    const utmRaw =
      body.utm && typeof body.utm === 'object' ? (body.utm as Record<string, unknown>) : null;
    const utmSummary = utmRaw
      ? ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'landing_path']
          .map((key) => {
            const val = typeof utmRaw[key] === 'string' ? utmRaw[key].trim().slice(0, 80) : '';
            return val ? `${key}=${val}` : '';
          })
          .filter(Boolean)
          .join(' · ')
      : '';

    const safeTopic = sanitizeHeaderValue(topic).slice(0, 100) || 'General Inquiry';
    const safeSubject = sanitizeHeaderValue(subject);
    const emailSubject = `[Portfolio · ${safeTopic}] ${safeSubject}`;
    const text = [
      `New portfolio contact message from ${name} (${email})`,
      `Category: ${safeTopic}`,
      `Subject: ${safeSubject}`,
      utmSummary ? `Attribution: ${utmSummary}` : '',
      '',
      message,
    ]
      .filter(Boolean)
      .join('\n');

    const html = `
      <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">New Portfolio Contact Message</h2>
        <p style="color: #475569; font-size: 14px;">You received a direct inquiry from your portfolio contact form.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #64748b;">Name</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Email</td><td style="padding: 8px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Category</td><td style="padding: 8px 0;">${escapeHtml(safeTopic)}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Subject</td><td style="padding: 8px 0;">${escapeHtml(safeSubject)}</td></tr>
          ${
            utmSummary
              ? `<tr><td style="padding: 8px 0; color: #64748b;">Attribution</td><td style="padding: 8px 0; font-family: monospace; font-size: 12px;">${escapeHtml(utmSummary)}</td></tr>`
              : ''
          }
        </table>
        <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; background: #f8fafc; white-space: pre-wrap; font-size: 14px; line-height: 1.6;">${escapeHtml(message)}</div>
      </div>
    `;

    const sent = await sendOwnerEmailMessage({
      subject: emailSubject,
      html,
      text,
      replyTo: email,
    });

    if (!sent) {
      res.status(503).json({
        sent: false,
        error:
          'Automated email delivery is not configured on this server yet. Please use your email app below to send directly.',
      });
      return;
    }

    res.status(200).json({ sent: true, recipient: OWNER_EMAILS[0] });
  });

  // Public: Submit a CV download permission request
  app.post('/api/cv-requests', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isCvRequestRateLimited(clientIp)) {
      res
        .status(429)
        .json({ error: 'Too many CV requests submitted recently. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const organization = typeof body.organization === 'string' ? body.organization.trim() : '';
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';

    if (!name || name.length > 120) {
      res.status(400).json({ error: 'Please provide your full name (under 120 characters).' });
      return;
    }
    if (!email || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (organization.length > 140) {
      res.status(400).json({ error: 'Organization name must be under 140 characters.' });
      return;
    }
    if (!reason || reason.length > 600) {
      res.status(400).json({ error: 'Please state your reason for downloading the CV.' });
      return;
    }

    const record: CvRequestRecord = {
      id: `req_${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      organization,
      reason,
      status: 'pending',
      createdAt: new Date().toISOString(),
      downloadCount: 0,
      visitorToken: crypto.randomBytes(24).toString('hex'),
      ownerToken: crypto.randomBytes(24).toString('hex'),
      emailDispatched: false,
    };

    const origin = resolveAppOrigin(req);
    record.emailDispatched = await sendOwnerNotificationEmail(record, origin);

    const existing = readRequests();
    existing.unshift(record);
    writeRequests(existing);

    res.status(201).json({
      id: record.id,
      status: record.status,
      visitorToken: record.visitorToken,
      emailDispatched: record.emailDispatched,
      ownerEmail: OWNER_EMAILS[0],
    });
  });

  // Public: Visitor checks whether their request has been approved
  app.get('/api/cv-requests/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!token) {
      res.status(400).json({ error: 'Missing request token.' });
      return;
    }
    const requests = readRequests();
    const match = requests.find((item) => safeCompareStrings(item.visitorToken, token));
    if (!match) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    res.json({
      id: match.id,
      name: match.name,
      status: match.status,
      createdAt: match.createdAt,
      decidedAt: match.decidedAt ?? null,
    });
  });

  // Public: Gated CV PDF download (only succeeds if owner approved the request)
  app.get('/api/cv/download', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!token) {
      res.status(403).json({ error: 'Approval token is required to download this CV.' });
      return;
    }
    const requests = readRequests();
    const idx = requests.findIndex((item) => safeCompareStrings(item.visitorToken, token));
    if (idx === -1 || requests[idx].status !== 'approved') {
      res.status(403).json({
        error: 'Download is locked until Erasmus Okiror approves your request.',
      });
      return;
    }

    const pdfPath = path.resolve(PRIVATE_DIR, CV_FILENAME);
    if (!pdfPath.startsWith(PRIVATE_DIR + path.sep) || !fs.existsSync(pdfPath)) {
      res.status(404).json({ error: 'CV file could not be located on the server.' });
      return;
    }

    // Track verified resume download count & timestamp
    requests[idx].downloadCount = (requests[idx].downloadCount ?? 0) + 1;
    requests[idx].lastDownloadedAt = new Date().toISOString();
    writeRequests(requests);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Erasmus_Okiror_CV.pdf"');
    res.sendFile(pdfPath);
  });

  // Email one-click Approve / Decline link (authenticated by cryptographic ownerToken)
  app.get('/api/cv-requests/decide', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ownerToken = typeof req.query.ownerToken === 'string' ? req.query.ownerToken.trim() : '';
    const action = typeof req.query.action === 'string' ? req.query.action.trim() : '';

    if (!ownerToken || (action !== 'approve' && action !== 'decline')) {
      res.status(400).send('Invalid approval link.');
      return;
    }

    const requests = readRequests();
    const idx = requests.findIndex((item) => safeCompareStrings(item.ownerToken, ownerToken));
    if (idx === -1) {
      res.status(404).send('Request not found or already expired.');
      return;
    }

    requests[idx].status = action === 'approve' ? 'approved' : 'declined';
    requests[idx].decidedAt = new Date().toISOString();
    writeRequests(requests);

    const statusLabel = action === 'approve' ? 'Approved' : 'Declined';
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CV Request ${statusLabel}</title></head>
<body style="font-family:system-ui,sans-serif;max-width:480px;margin:64px auto;padding:24px;color:#0f172a;background:#f8fafc;">
  <h1 style="font-size:22px;margin-bottom:8px;">Request ${statusLabel}</h1>
  <p style="color:#475569;line-height:1.6;">Download permission for <strong>${escapeHtml(
    requests[idx].name
  )}</strong> (${escapeHtml(requests[idx].email)}) is now marked as <strong>${statusLabel}</strong>.</p>
  <a href="/" style="display:inline-block;margin-top:16px;color:#2563EB;text-decoration:none;font-weight:600;">Return to Portfolio</a>
</body>
</html>`);
  });

  // Owner Auth: Check configuration & session status
  app.get('/api/owner/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifySessionToken(token));
    res.json({
      configured: isOwnerConfigured(),
      authenticated,
    });
  });

  // Owner Auth: One-time first-run passcode setup (only if OWNER_PASSCODE env unset and no hash saved)
  app.post('/api/owner/setup', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || 'unknown';
    if (isOwnerAuthRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many authentication attempts. Please try again later.' });
      return;
    }
    if (isOwnerConfigured()) {
      res.status(409).json({ error: 'Owner passcode is already configured.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Choose a passcode between 6 and 128 characters.' });
      return;
    }

    const passcodeHash = await hashPasscode(passcode);
    const authPayload: OwnerAuthFile = {
      passcodeHash,
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(OWNER_AUTH_FILE, JSON.stringify(authPayload, null, 2), 'utf8');

    const token = signSessionToken();
    res.status(201).json({ token });
  });

  // Owner Auth: Sign in
  app.post('/api/owner/login', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || 'unknown';
    if (isOwnerAuthRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const result = await verifyOwnerPasscode(passcode);
    if (!result.configured) {
      res.status(409).json({ error: 'Owner passcode has not been set up yet.' });
      return;
    }
    if (!result.valid) {
      res.status(401).json({ error: 'Incorrect passcode.' });
      return;
    }

    const token = signSessionToken();
    res.json({ token });
  });

  // Protected Owner Routes: List all CV requests
  app.get('/api/owner/cv-requests', requireOwnerAuth, (_req: Request, res: Response) => {
    const requests = readRequests().map(({ ownerToken: _ot, visitorToken: _vt, ...safeItem }) => safeItem);
    res.json({ requests });
  });

  // Protected Owner Route: Approve or decline a CV request
  app.post(
    '/api/owner/cv-requests/:id/decide',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const id = req.params.id;
      const body = req.body as Record<string, unknown>;
      const action = typeof body.action === 'string' ? body.action : '';
      if (action !== 'approve' && action !== 'decline') {
        res.status(400).json({ error: 'Action must be approve or decline.' });
        return;
      }

      const requests = readRequests();
      const idx = requests.findIndex((item) => item.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Request not found.' });
        return;
      }

      requests[idx].status = action === 'approve' ? 'approved' : 'declined';
      requests[idx].decidedAt = new Date().toISOString();
      writeRequests(requests);

      const { ownerToken: _ot, visitorToken: _vt, ...safeItem } = requests[idx];
      res.json({ request: safeItem });
    }
  );

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '7d', index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
