import {
  Check,
  Clock,
  Download,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ProfileData } from '../types/portfolio';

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
}

interface CvAccessModalProps {
  isOpen: boolean;
  initialTab?: 'request' | 'owner';
  profile: ProfileData;
  ownerToken: string | null;
  onSetOwnerToken: (token: string | null) => void;
  onOpenFormattedCv: () => void;
  onClose: () => void;
}

export function CvAccessModal({
  isOpen,
  initialTab = 'request',
  profile,
  ownerToken,
  onSetOwnerToken,
  onOpenFormattedCv,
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
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [ownerRequests, setOwnerRequests] = useState<CvRequestPublic[]>([]);
  const [ownerLoading, setOwnerLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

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
      onSetOwnerToken(data.token);
      setOwnerConfigured(true);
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
        setOwnerRequests((prev) =>
          prev.map((r) => (r.id === id ? data.request : r))
        );
        if (requestId === id) {
          setRequestStatus(data.request.status);
        }
      }
    } catch {
      // ignore transient error
    }
  };

  const mailtoNotifyHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    `CV Download Permission Request (${requestId ?? 'New'}) — ${name}`
  )}&body=${encodeURIComponent(
    `Hello ${profile.name},\n\nI just requested permission on your portfolio to download your CV.\n\nName: ${name}\nEmail: ${email}\nOrganization: ${
      organization || 'N/A'
    }\nReason: ${reason}\nRequest ID: ${requestId ?? ''}\n\nPlease approve my request in your Owner Portal when convenient.`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-access-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#0F0F12]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-[#0F0F12]/95">
          <div>
            <h2
              id="cv-access-title"
              className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50"
            >
              Curriculum Vitae Access
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              CV downloads notify {profile.name} by email for permission.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close CV access modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setTab('request')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'request'
                    ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                Request CV Download
              </button>
              <button
                type="button"
                onClick={() => setTab('owner')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'owner'
                    ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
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
              className="text-xs font-medium text-[#2563EB] underline-offset-4 hover:underline dark:text-[#3B82F6] cursor-pointer"
            >
              View Online CV Summary
            </button>
          </div>
        </div>

        <div className="p-6">
          {tab === 'request' ? (
            visitorToken && requestStatus ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {requestStatus === 'approved' ? (
                        <div className="mt-0.5 rounded-full bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          <Check className="h-5 w-5" />
                        </div>
                      ) : requestStatus === 'declined' ? (
                        <div className="mt-0.5 rounded-full bg-rose-100 p-2 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                          <XCircle className="h-5 w-5" />
                        </div>
                      ) : (
                        <div className="mt-0.5 rounded-full bg-amber-100 p-2 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                          <Clock className="h-5 w-5" />
                        </div>
                      )}

                      <div>
                        <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                          {requestStatus === 'approved'
                            ? 'Permission Granted — Ready to Download'
                            : requestStatus === 'declined'
                            ? 'Download Request Declined'
                            : 'Waiting for Owner Permission'}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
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
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {requestStatus === 'approved' ? (
                      <a
                        href={`/api/cv/download?token=${encodeURIComponent(visitorToken)}`}
                        download="Okiror_Erasmus_CV.pdf"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6]"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download Official CV (PDF)</span>
                      </a>
                    ) : (
                      <>
                        {!emailDispatched && requestStatus === 'pending' && (
                          <a
                            href={mailtoNotifyHref}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Send Email Alert to {profile.email}</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => checkVisitorStatus(visitorToken)}
                          disabled={checkingStatus}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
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
                      className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      New Request
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="space-y-4" noValidate>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-200">
                    <Lock className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
                    <span>Permission Required:</span>
                  </span>{' '}
                  Submit your details below. {profile.name} will be notified at{' '}
                  <span className="font-mono text-zinc-900 dark:text-zinc-200">
                    {profile.email}
                  </span>{' '}
                  to grant PDF download access.
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cv-req-name"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="cv-req-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cv-req-email"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="cv-req-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@company.com"
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cv-req-org"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Organization / Company (Optional)
                  </label>
                  <input
                    id="cv-req-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Acme Systems Ltd."
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cv-req-reason"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Purpose / Role Consideration
                  </label>
                  <textarea
                    id="cv-req-reason"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g., Reviewing candidates for an IT Support & Networking internship..."
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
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
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 dark:bg-[#3B82F6] cursor-pointer"
                >
                  <Mail className="h-4 w-4" />
                  <span>{submitting ? 'Submitting Request...' : 'Request CV Download'}</span>
                </button>
              </form>
            )
          ) : ownerLoading && ownerConfigured === null ? (
            <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Checking owner portal status...
            </p>
          ) : !ownerToken ? (
            <form
              onSubmit={(e) => handleOwnerAuthSubmit(e, ownerConfigured === false)}
              className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div>
                <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {ownerConfigured === false
                    ? 'Set Up Your Owner Approval Passcode'
                    : 'Sign In to Approve CV Requests'}
                </h3>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {ownerConfigured === false
                    ? 'Create a private passcode (min. 6 characters) to protect your CV approval queue. You can also set OWNER_PASSCODE in Secrets.'
                    : 'Enter your owner passcode to review pending CV download requests and grant permission.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="owner-passcode"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {ownerConfigured === false ? 'New Owner Passcode' : 'Owner Passcode'}
                </label>
                <input
                  id="owner-passcode"
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-[#3B82F6] dark:hover:text-white cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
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
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  Download Requests ({ownerRequests.length})
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={loadOwnerStatusAndRequests}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetOwnerToken(null)}
                    className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    Lock
                  </button>
                </div>
              </div>

              {ownerRequests.length === 0 ? (
                <p className="rounded-xl border border-zinc-200 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  No CV download requests yet.
                </p>
              ) : (
                <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                  {ownerRequests.map((reqItem) => (
                    <div key={reqItem.id} className="space-y-3 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                            {reqItem.name}
                            {reqItem.organization ? ` · ${reqItem.organization}` : ''}
                          </p>
                          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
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

                      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {reqItem.reason}
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDecideRequest(reqItem.id, 'approve')}
                          disabled={reqItem.status === 'approved'}
                          className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-40 dark:bg-[#3B82F6] cursor-pointer"
                        >
                          Approve Download
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecideRequest(reqItem.id, 'decline')}
                          disabled={reqItem.status === 'declined'}
                          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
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
  );
}
