import {
  Check,
  Clock,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ProfileData } from '../types/portfolio';
import { ConfirmModal } from './ConfirmModal';

interface CvRequestPublic {
  id: string;
  name: string;
  email: string;
  organization: string;
  reason: string;
  status: 'pending' | 'approved' | 'declined';
  createdAt: string;
  decidedAt?: string;
  emailDispatched?: boolean;
  downloadCount?: number;
  lastDownloadedAt?: string;
}

interface CvAccessModalProps {
  isOpen: boolean;
  initialTab?: 'request' | 'owner';
  profile: ProfileData;
  ownerToken: string | null;
  onSetOwnerToken: (token: string | null) => void;
  onOpenFormattedCv: () => void;
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  onClose: () => void;
}

export function CvAccessModal({
  isOpen,
  initialTab = 'request',
  profile,
  ownerToken,
  onSetOwnerToken,
  onOpenFormattedCv,
  onToast,
  onClose,
}: CvAccessModalProps) {
  const [tab, setTab] = useState<'request' | 'owner'>(initialTab);

  // Visitor request state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Active visitor request tracking (kept in memory)
  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [requestStatus, setRequestStatus] = useState<'pending' | 'approved' | 'declined' | null>(
    null
  );
  const [requestId, setRequestId] = useState<string | null>(null);
  const [emailDispatched, setEmailDispatched] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);

  // Owner portal state
  const [ownerConfigured, setOwnerConfigured] = useState<boolean | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [ownerRequests, setOwnerRequests] = useState<CvRequestPublic[]>([]);
  const [ownerLoading, setOwnerLoading] = useState(false);

  // Confirmation modal for destructive / important owner actions
  const [pendingConfirm, setPendingConfirm] = useState<
    | { type: 'decline'; id: string; requesterName: string }
    | { type: 'lock' }
    | null
  >(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setShowPasscode(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen || pendingConfirm) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, pendingConfirm, onClose]);

  const checkVisitorStatus = useCallback(async (token: string) => {
    setCheckingStatus(true);
    try {
      const res = await fetch(`/api/cv-requests/status?token=${encodeURIComponent(token)}`);
      if (res.ok) {
        const data = (await res.json()) as { status: 'pending' | 'approved' | 'declined' };
        setRequestStatus(data.status);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  // Poll status every 4s while visitor request is pending
  useEffect(() => {
    if (!isOpen || tab !== 'request' || !visitorToken || requestStatus !== 'pending') return;
    const interval = window.setInterval(() => {
      checkVisitorStatus(visitorToken);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [isOpen, tab, visitorToken, requestStatus, checkVisitorStatus]);

  const loadOwnerStatusAndRequests = useCallback(async () => {
    setOwnerLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (ownerToken) {
        headers.Authorization = `Bearer ${ownerToken}`;
      }
      const statusRes = await fetch('/api/owner/status', { headers });
      if (statusRes.ok) {
        const statusData = (await statusRes.json()) as {
          configured: boolean;
          authenticated: boolean;
        };
        setOwnerConfigured(statusData.configured);
        if (ownerToken && !statusData.authenticated) {
          onSetOwnerToken(null);
        }
        if (statusData.authenticated && ownerToken) {
          const reqRes = await fetch('/api/owner/cv-requests', {
            headers: { Authorization: `Bearer ${ownerToken}` },
          });
          if (reqRes.ok) {
            const listData = (await reqRes.json()) as { requests: CvRequestPublic[] };
            setOwnerRequests(listData.requests);
          }
        }
      }
    } catch {
      // ignore network error
    } finally {
      setOwnerLoading(false);
    }
  }, [ownerToken, onSetOwnerToken]);

  useEffect(() => {
    if (isOpen && tab === 'owner') {
      loadOwnerStatusAndRequests();
    }
  }, [isOpen, tab, loadOwnerStatusAndRequests]);

  if (!isOpen) return null;

  const handleSubmitRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !reason.trim()) {
      setFormError('Please provide your name, email address, and reason for downloading.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/cv-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, organization, reason }),
      });
      const data = (await res.json()) as {
        id?: string;
        status?: 'pending' | 'approved' | 'declined';
        visitorToken?: string;
        emailDispatched?: boolean;
        error?: string;
      };
      if (!res.ok || !data.visitorToken) {
        setFormError(data.error || 'Could not submit your request. Please try again.');
        return;
      }
      setRequestId(data.id ?? null);
      setVisitorToken(data.visitorToken);
      setRequestStatus(data.status ?? 'pending');
      setEmailDispatched(Boolean(data.emailDispatched));
      onToast('CV download request submitted.', 'success');
    } catch {
      setFormError('Network error while contacting server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOwnerAuthSubmit = async (e: FormEvent, isSetup: boolean) => {
    e.preventDefault();
    if (!passcodeInput.trim()) {
      setAuthError('Please enter a passcode.');
      return;
    }
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = isSetup ? '/api/owner/setup' : '/api/owner/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setShowPasscode(false);
      onSetOwnerToken(data.token);
      setOwnerConfigured(true);
      onToast('Owner approval portal unlocked.', 'success');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDecideRequest = async (id: string, action: 'approve' | 'decline') => {
    if (!ownerToken) return;
    try {
      const res = await fetch(`/api/owner/cv-requests/${encodeURIComponent(id)}/decide`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        const data = (await res.json()) as { request: CvRequestPublic };
        setOwnerRequests((prev) => prev.map((r) => (r.id === id ? data.request : r)));
        if (requestId === id) {
          setRequestStatus(data.request.status);
        }
        onToast(
          action === 'approve'
            ? `Approved CV download for ${data.request.name}.`
            : `Declined CV request from ${data.request.name}.`,
          action === 'approve' ? 'success' : 'info'
        );
      }
    } catch {
      onToast('Could not update request status. Try again.', 'error');
    }
  };

  const mailtoNotifyHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    `CV Download Permission Request (${requestId ?? 'New'}) — ${name}`
  )}&body=${encodeURIComponent(
    `Hello ${profile.name},\n\nI just requested permission on your portfolio to download your CV.\n\nName: ${name}\nEmail: ${email}\nOrganization: ${
      organization || 'N/A'
    }\nReason: ${reason}\nRequest ID: ${requestId ?? ''}\n\nPlease approve my request in your Owner Portal when convenient.`
  )}`;

  const inputClass =
    'mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-access-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6"
        onClick={onClose}
      >
        <div
          className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-card shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card/95 px-6 py-4 backdrop-blur-md">
            <div>
              <h2 id="cv-access-title" className="font-display text-lg font-semibold text-ink">
                Curriculum Vitae Access
              </h2>
              <p className="text-xs text-ink-muted">
                CV downloads notify {profile.name} by email for permission.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV access modal"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Switch */}
          <div className="border-b border-line px-6 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-secondary p-1">
                <button
                  type="button"
                  onClick={() => setTab('request')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === 'request'
                      ? 'bg-card text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Request CV Download
                </button>
                <button
                  type="button"
                  onClick={() => setTab('owner')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === 'owner'
                      ? 'bg-card text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Owner Approval Portal</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFormattedCv();
                }}
                className="text-xs font-medium text-accent underline-offset-4 hover:underline cursor-pointer"
              >
                View Online CV Summary
              </button>
            </div>
          </div>

          <div className="p-6">
            {tab === 'request' ? (
              visitorToken && requestStatus ? (
                <div className="space-y-6">
                  <div className="rounded-xl border border-line bg-surface-secondary/60 p-6">
                    <div className="flex items-start gap-3">
                      {requestStatus === 'approved' ? (
                        <div className="mt-0.5 rounded-full bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-400">
                          <Check className="h-5 w-5" />
                        </div>
                      ) : requestStatus === 'declined' ? (
                        <div className="mt-0.5 rounded-full bg-rose-500/15 p-2 text-rose-600 dark:text-rose-400">
                          <XCircle className="h-5 w-5" />
                        </div>
                      ) : (
                        <div className="mt-0.5 rounded-full bg-amber-500/15 p-2 text-amber-600 dark:text-amber-400">
                          <Clock className="h-5 w-5" />
                        </div>
                      )}

                      <div>
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {requestStatus === 'approved'
                            ? 'Permission Granted — Ready to Download'
                            : requestStatus === 'declined'
                            ? 'Download Request Declined'
                            : 'Waiting for Owner Permission'}
                        </h3>
                        <p className="mt-1 text-sm text-ink-secondary">
                          {requestStatus === 'approved'
                            ? `${profile.name} approved your request. You can download the official PDF below.`
                            : requestStatus === 'declined'
                            ? 'The owner declined this download request. You may contact them directly via email.'
                            : emailDispatched
                            ? `An email alert with an approval link has been sent to ${profile.email}. This window checks automatically for approval.`
                            : `Your request (${requestId}) is queued for ${profile.name}. Click "Send Email Alert" below to notify them directly in your mail app, or wait for approval in the Owner Portal.`}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      {requestStatus === 'approved' ? (
                        <a
                          href={`/api/cv/download?token=${encodeURIComponent(visitorToken)}`}
                          download="Okiror_Erasmus_CV.pdf"
                          onClick={() => onToast('Downloading official CV PDF...', 'success')}
                          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download Official CV (PDF)</span>
                        </a>
                      ) : (
                        <>
                          {!emailDispatched && requestStatus === 'pending' && (
                            <a
                              href={mailtoNotifyHref}
                              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              <span>Send Email Alert to {profile.email}</span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => checkVisitorStatus(visitorToken)}
                            disabled={checkingStatus}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${checkingStatus ? 'animate-spin' : ''}`}
                            />
                            <span>Check Approval Status</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setVisitorToken(null);
                          setRequestStatus(null);
                          setRequestId(null);
                        }}
                        className="rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
                      >
                        New Request
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitRequest} className="space-y-4" noValidate>
                  <div className="rounded-xl border border-line bg-surface-secondary/60 px-4 py-3 text-xs text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <Lock className="h-3.5 w-3.5 text-accent" />
                      <span>Permission Required:</span>
                    </span>{' '}
                    Submit your details below. {profile.name} will be notified at{' '}
                    <span className="font-mono text-ink">{profile.email}</span> to grant PDF
                    download access.
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cv-req-name"
                        className="block text-xs font-medium text-ink-secondary"
                      >
                        Full Name
                      </label>
                      <input
                        id="cv-req-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Doe"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cv-req-email"
                        className="block text-xs font-medium text-ink-secondary"
                      >
                        Email Address
                      </label>
                      <input
                        id="cv-req-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jane@company.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cv-req-org"
                      className="block text-xs font-medium text-ink-secondary"
                    >
                      Organization / Company (Optional)
                    </label>
                    <input
                      id="cv-req-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Acme Systems Ltd."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cv-req-reason"
                      className="block text-xs font-medium text-ink-secondary"
                    >
                      Purpose / Role Consideration
                    </label>
                    <textarea
                      id="cv-req-reason"
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g., Reviewing candidates for an IT Support & Networking internship..."
                      className={inputClass}
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )}
                    <span>{submitting ? 'Submitting Request...' : 'Request CV Download'}</span>
                  </button>
                </form>
              )
            ) : ownerLoading && ownerConfigured === null ? (
              <div className="space-y-3 py-8">
                <div className="skeleton-shimmer mx-auto h-4 w-48 rounded" />
                <div className="skeleton-shimmer mx-auto h-10 w-full max-w-md rounded-lg" />
              </div>
            ) : !ownerToken ? (
              <form
                onSubmit={(e) => handleOwnerAuthSubmit(e, ownerConfigured === false)}
                className="space-y-4 rounded-xl border border-line bg-surface-secondary/60 p-6"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-ink">
                    {ownerConfigured === false
                      ? 'Set Up Your Owner Approval Passcode'
                      : 'Sign In to Approve CV Requests'}
                  </h3>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {ownerConfigured === false
                      ? 'Create a private passcode (min. 6 characters) to protect your CV approval queue. You can also set OWNER_PASSCODE in environment variables.'
                      : 'Enter your owner passcode to review pending CV download requests and grant permission.'}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="owner-passcode"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    {ownerConfigured === false ? 'New Owner Passcode' : 'Owner Passcode'}
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="owner-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full rounded-lg border border-line bg-card py-2 pr-10 pl-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((prev) => !prev)}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      title={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-secondary hover:text-ink cursor-pointer"
                    >
                      {showPasscode ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                >
                  {authLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  <span>
                    {authLoading
                      ? 'Verifying...'
                      : ownerConfigured === false
                      ? 'Save Passcode & Open Inbox'
                      : 'Unlock Approval Queue'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-ink">
                    Download Requests ({ownerRequests.length})
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={loadOwnerStatusAndRequests}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingConfirm({ type: 'lock' })}
                      className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-rose-500/40 hover:text-rose-500 cursor-pointer"
                    >
                      Lock Portal
                    </button>
                  </div>
                </div>

                {ownerRequests.length === 0 ? (
                  <p className="rounded-xl border border-line py-10 text-center text-sm text-ink-muted">
                    No CV download requests yet.
                  </p>
                ) : (
                  <div className="divide-y divide-line rounded-xl border border-line">
                    {ownerRequests.map((reqItem) => (
                      <div key={reqItem.id} className="space-y-3 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {reqItem.name}
                              {reqItem.organization ? ` · ${reqItem.organization}` : ''}
                            </p>
                            <p className="font-mono text-xs text-ink-muted">
                              {reqItem.email} · {new Date(reqItem.createdAt).toLocaleString()}
                            </p>
                          </div>

                          <span
                            className={`text-xs font-semibold ${
                              reqItem.status === 'approved'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : reqItem.status === 'declined'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {reqItem.status === 'approved'
                              ? 'Approved'
                              : reqItem.status === 'declined'
                              ? 'Declined'
                              : 'Pending'}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-ink-secondary">
                          {reqItem.reason}
                        </p>

                        {typeof reqItem.downloadCount === 'number' && reqItem.downloadCount > 0 && (
                          <p className="font-mono text-[11px] text-ink-muted tabular-nums">
                            Downloads: {reqItem.downloadCount}
                            {reqItem.lastDownloadedAt
                              ? ` · Last downloaded ${new Date(
                                  reqItem.lastDownloadedAt
                                ).toLocaleString()}`
                              : ''}
                          </p>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDecideRequest(reqItem.id, 'approve')}
                            disabled={reqItem.status === 'approved'}
                            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-40 cursor-pointer"
                          >
                            Approve Download
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingConfirm({
                                type: 'decline',
                                id: reqItem.id,
                                requesterName: reqItem.name,
                              })
                            }
                            disabled={reqItem.status === 'declined'}
                            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-rose-500/40 hover:text-rose-500 disabled:opacity-40 cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Declining Requests or Locking Owner Session */}
      <ConfirmModal
        isOpen={Boolean(pendingConfirm)}
        title={
          pendingConfirm?.type === 'lock'
            ? 'Lock Owner Approval Portal?'
            : `Decline CV request from ${pendingConfirm?.requesterName ?? ''}?`
        }
        description={
          pendingConfirm?.type === 'lock'
            ? 'This clears your current owner session token from memory. You will need to re-enter your passcode to approve future requests.'
            : 'The requester will no longer be able to download your PDF CV with this token unless you approve the request later.'
        }
        confirmLabel={pendingConfirm?.type === 'lock' ? 'Lock Portal' : 'Decline Request'}
        destructive
        onCancel={() => setPendingConfirm(null)}
        onConfirm={() => {
          if (!pendingConfirm) return;
          if (pendingConfirm.type === 'lock') {
            onSetOwnerToken(null);
            onToast('Owner approval portal locked.', 'info');
          } else {
            void handleDecideRequest(pendingConfirm.id, 'decline');
          }
          setPendingConfirm(null);
        }}
      />
    </>
  );
}
