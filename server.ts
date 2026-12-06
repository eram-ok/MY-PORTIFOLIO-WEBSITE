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
  visitorToken: string;
  ownerToken: string;
  emailDispatched: boolean;
}

interface OwnerAuthFile {
  passcodeHash: string;
  createdAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const OWNER_EMAILS = ['erasmuscruise@gmail.com', 'erasmus11okiror@gmail.com'];
const PRIVATE_DIR = path.resolve(process.cwd(), 'private');
const DATA_DIR = path.resolve(process.cwd(), 'data');
const REQUESTS_FILE = path.resolve(DATA_DIR, 'cv-requests.json');
const OWNER_AUTH_FILE = path.resolve(DATA_DIR, 'owner-auth.json');
const CV_FILENAME = 'Erasmus_Okiror_Curriculum_Vitae.pdf';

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
  const proto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0] || req.protocol;
  const host = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0] || req.get('host');
  return `${proto}://${host}`;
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
  const subject = `CV Download Permission Request from ${record.name}`;

  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; color: #18181b;">
      <h2 style="margin-bottom: 8px;">New CV Download Permission Request</h2>
      <p style="color: #52525b; font-size: 14px;">Someone requested permission to download your CV from your developer portfolio.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #71717a;">Name</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(record.name)}</td></tr>
        <tr><td style="padding: 8px 0; color: #71717a;">Email</td><td style="padding: 8px 0;">${escapeHtml(record.email)}</td></tr>
        <tr><td style="padding: 8px 0; color: #71717a;">Organization</td><td style="padding: 8px 0;">${escapeHtml(record.organization || 'Not specified')}</td></tr>
        <tr><td style="padding: 8px 0; color: #71717a;">Reason</td><td style="padding: 8px 0;">${escapeHtml(record.reason)}</td></tr>
      </table>
      <div style="margin-top: 24px;">
        <a href="${approveUrl}" style="display: inline-block; background: #2563EB; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 14px; margin-right: 10px;">Approve Download</a>
        <a href="${declineUrl}" style="display: inline-block; background: #f4f4f5; color: #18181b; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 14px;">Decline Request</a>
      </div>
    </div>
  `;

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
        replyTo: record.email,
        subject,
        html,
      });
      return true;
    } catch (err) {
      console.error('Gmail SMTP notification failed:', err instanceof Error ? err.message : err);
    }
  }

  // Option 2: Resend API (using RESEND_API_KEY)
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
        subject,
        html,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Explicitly block unauthenticated static access to any PDF under /assets/aistudio
  app.use('/assets/aistudio', (req, res, next) => {
    if (req.path.toLowerCase().endsWith('.pdf')) {
      res.status(403).json({
        error: 'CV download requires owner permission. Please submit a request through the portfolio.',
      });
      return;
    }
    next();
  });

  // Public: Submit a CV download permission request
  app.post('/api/cv-requests', async (req: Request, res: Response) => {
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
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!token) {
      res.status(403).json({ error: 'Approval token is required to download this CV.' });
      return;
    }
    const requests = readRequests();
    const match = requests.find((item) => safeCompareStrings(item.visitorToken, token));
    if (!match || match.status !== 'approved') {
      res.status(403).json({
        error: 'Download is locked until Okiror Erasmus approves your request.',
      });
      return;
    }

    const pdfPath = path.resolve(PRIVATE_DIR, CV_FILENAME);
    if (!pdfPath.startsWith(PRIVATE_DIR + path.sep) || !fs.existsSync(pdfPath)) {
      res.status(404).json({ error: 'CV file could not be located on the server.' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Okiror_Erasmus_CV.pdf"');
    res.sendFile(pdfPath);
  });

  // Email one-click Approve / Decline link (authenticated by cryptographic ownerToken)
  app.get('/api/cv-requests/decide', (req: Request, res: Response) => {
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
<body style="font-family:system-ui,sans-serif;max-width:480px;margin:64px auto;padding:24px;color:#18181b;">
  <h1 style="font-size:22px;margin-bottom:8px;">Request ${statusLabel}</h1>
  <p style="color:#52525b;line-height:1.6;">Download permission for <strong>${escapeHtml(
    requests[idx].name
  )}</strong> (${escapeHtml(requests[idx].email)}) is now marked as <strong>${statusLabel}</strong>.</p>
  <a href="/" style="display:inline-block;margin-top:16px;color:#2563EB;text-decoration:none;font-weight:600;">Return to Portfolio</a>
</body>
</html>`);
  });

  // Owner Auth: Check configuration & session status
  app.get('/api/owner/status', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifySessionToken(token));
    res.json({
      configured: isOwnerConfigured(),
      authenticated,
    });
  });

  // Owner Auth: One-time first-run passcode setup (only if OWNER_PASSCODE env unset and no hash saved)
  app.post('/api/owner/setup', async (req: Request, res: Response) => {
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
    const requests = readRequests().map(({ ownerToken: _ot, ...safeItem }) => safeItem);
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

      const { ownerToken: _ot, ...safeItem } = requests[idx];
      res.json({ request: safeItem });
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
