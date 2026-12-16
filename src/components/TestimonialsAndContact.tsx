import {
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  Phone,
  Send,
  Shield,
  Twitter,
  UserCheck,
} from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import { REFEREES } from '../data/portfolioData';
import { ProfileData } from '../types/portfolio';
import { getConsentedUtmAttribution } from '../utils/consent';

interface TestimonialsAndContactProps {
  profile: ProfileData;
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

interface ContactFieldErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  humanCheck?: string;
}

export function TestimonialsAndContact({ profile, onToast }: TestimonialsAndContactProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Internship / Industrial Training');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  // Anti-spam protections: hidden honeypot + human check + timing guard
  const [honeypot, setHoneypot] = useState('');
  const [humanCheck, setHumanCheck] = useState('');
  const formLoadedAt = useRef<number>(Date.now());

  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [showMailtoFallback, setShowMailtoFallback] = useState(false);

  const triggerShake = () => {
    setShakeTrigger((prev) => prev + 1);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      onToast(`Copied ${profile.email} to clipboard`, 'success');
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      onToast('Clipboard permission unavailable in this browser.', 'error');
    }
  };

  const validateFields = (): ContactFieldErrors => {
    const errors: ContactFieldErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!subject.trim() || subject.trim().length < 3) {
      errors.subject = 'Please include a short subject line.';
    }
    if (!message.trim() || message.trim().length < 10) {
      errors.message = 'Please write at least 10 characters so I have enough context to reply.';
    }
    if (humanCheck.trim() !== '7') {
      errors.humanCheck = 'Enter 7 to verify you are human (3 + 4 = 7).';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (honeypot.trim().length > 0) {
      setFormError('Submission blocked by spam protection.');
      triggerShake();
      return;
    }

    if (Date.now() - formLoadedAt.current < 1500) {
      setFormError('Please take a moment to review your message before sending.');
      triggerShake();
      return;
    }

    const errors = validateFields();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError('Please fix the highlighted fields below.');
      triggerShake();
      return;
    }

    setFormError(null);
    setShowMailtoFallback(false);
    setSending(true);

    try {
      const utm = getConsentedUtmAttribution();
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          subject: subject.trim(),
          message: message.trim(),
          honeypot,
          humanCheck: humanCheck.trim(),
          ...(utm ? { utm } : {}),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        sent?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.sent) {
        const errMsg =
          payload.error || 'Could not send email automatically right now. Please try again.';
        setFormError(errMsg);
        triggerShake();
        if (response.status >= 500) {
          setShowMailtoFallback(true);
        }
        onToast('Unable to deliver email automatically. See details below.', 'error');
        return;
      }

      setSubmitted(true);
      setFieldErrors({});
      onToast(`Message sent directly to ${profile.name}`, 'success');
    } catch {
      setFormError('Network error while sending your message. Please try again or use your email app.');
      setShowMailtoFallback(true);
      triggerShake();
      onToast('Network error while sending message.', 'error');
    } finally {
      setSending(false);
    }
  };

  const socialItems = [
    { label: 'GitHub', href: profile.socials.github, icon: Github },
    { label: 'LinkedIn', href: profile.socials.linkedin, icon: Linkedin },
    { label: 'Instagram', href: profile.socials.instagram, icon: Instagram },
    { label: 'X / Twitter', href: profile.socials.x, icon: Twitter },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  const inputBaseClass =
    'mt-1.5 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2';

  return (
    <>
      {/* Referees */}
      <section className="border-t border-line bg-surface-secondary/50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-accent">References</p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Character &amp; professional referees.
              </h2>
            </div>
            <p className="text-xs text-ink-muted">
              Available for academic, internship, and entry-level verification
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {REFEREES.map((ref) => (
              <div
                key={ref.id}
                className="card-surface flex items-start gap-4 rounded-2xl p-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-secondary text-accent">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-base font-semibold text-ink">
                    {ref.name}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-secondary">
                    {ref.role} · {ref.organization}
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-ink-muted tabular-nums">
                    {ref.phone}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-line py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div>
                <p className="text-sm font-semibold text-accent">Contact Me</p>
                <h2
                  className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  Let&apos;s connect.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                  {profile.availability}. Reach out for internships, software projects, IT support,
                  networking labs, or technical collaborations.
                </p>
              </div>

              <div className="space-y-4 border-t border-line pt-6">
                <div>
                  <p className="text-xs font-medium text-ink-muted">Direct Email</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-mono text-sm font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                    >
                      {profile.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-xs text-ink-secondary transition-colors hover:border-accent hover:text-accent cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-ink-muted">Phone</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm text-ink tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    <span>{profile.phone}</span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-ink-muted">Location &amp; Timezone</p>
                  <p className="mt-1 text-sm text-ink">{profile.location}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-ink-muted">Quick Connect Links</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Email</span>
                    </a>
                    {socialItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.label}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                key={shakeTrigger}
                className={`card-surface rounded-2xl p-6 sm:p-8 ${
                  shakeTrigger > 0 && formError ? 'animate-shake' : ''
                }`}
              >
                {submitted ? (
                  <div className="space-y-4 py-8 text-center">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Check className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-ink">
                      Message sent to {profile.name}
                    </h3>
                    <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-secondary">
                      Thank you, {name}. Your email regarding{' '}
                      <span className="font-medium text-ink">{subject}</span> has been delivered
                      directly. I&apos;ll reply to{' '}
                      <span className="font-medium text-ink">{email}</span> soon.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setMessage('');
                          setSubject('');
                          setHumanCheck('');
                          setShowMailtoFallback(false);
                        }}
                        className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
                      >
                        Send Another Note
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    {/* Hidden Honeypot Field for Spam Protection */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
                    >
                      <label htmlFor="contact-website-url">Leave this field empty</label>
                      <input
                        id="contact-website-url"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (fieldErrors.name) {
                              setFieldErrors((prev) => ({ ...prev, name: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.name)}
                          aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                          placeholder="Sarah Namukasa"
                          className={`${inputBaseClass} ${
                            fieldErrors.name
                              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                              : 'border-line focus:border-accent focus:ring-accent/20'
                          }`}
                        />
                        {fieldErrors.name && (
                          <p
                            id="contact-name-error"
                            className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                          >
                            {fieldErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (fieldErrors.email) {
                              setFieldErrors((prev) => ({ ...prev, email: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                          placeholder="sarah@company.com"
                          className={`${inputBaseClass} ${
                            fieldErrors.email
                              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                              : 'border-line focus:border-accent focus:ring-accent/20'
                          }`}
                        />
                        {fieldErrors.email && (
                          <p
                            id="contact-email-error"
                            className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                          >
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-topic"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          Category
                        </label>
                        <select
                          id="contact-topic"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          className={`${inputBaseClass} border-line focus:border-accent focus:ring-accent/20`}
                        >
                          <option>Internship / Industrial Training</option>
                          <option>Full-Stack Web Development</option>
                          <option>IT Support &amp; Linux Administration</option>
                          <option>Networking &amp; Infrastructure Lab</option>
                          <option>Project Collaboration</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          value={subject}
                          onChange={(e) => {
                            setSubject(e.target.value);
                            if (fieldErrors.subject) {
                              setFieldErrors((prev) => ({ ...prev, subject: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.subject)}
                          aria-describedby={
                            fieldErrors.subject ? 'contact-subject-error' : undefined
                          }
                          placeholder="Internship / Project inquiry"
                          className={`${inputBaseClass} ${
                            fieldErrors.subject
                              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                              : 'border-line focus:border-accent focus:ring-accent/20'
                          }`}
                        />
                        {fieldErrors.subject && (
                          <p
                            id="contact-subject-error"
                            className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                          >
                            {fieldErrors.subject}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-ink-secondary"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (fieldErrors.message) {
                            setFieldErrors((prev) => ({ ...prev, message: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.message)}
                        aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                        placeholder="Share details about the opportunity, project scope, or timeline..."
                        className={`${inputBaseClass} ${
                          fieldErrors.message
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                            : 'border-line focus:border-accent focus:ring-accent/20'
                        }`}
                      />
                      {fieldErrors.message && (
                        <p
                          id="contact-message-error"
                          className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                        >
                          {fieldErrors.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="w-full sm:w-60">
                        <label
                          htmlFor="contact-human-check"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary"
                        >
                          <Shield className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          <span>Spam check: What is 3 + 4?</span>
                        </label>
                        <input
                          id="contact-human-check"
                          type="text"
                          inputMode="numeric"
                          required
                          value={humanCheck}
                          onChange={(e) => {
                            setHumanCheck(e.target.value);
                            if (fieldErrors.humanCheck) {
                              setFieldErrors((prev) => ({ ...prev, humanCheck: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.humanCheck)}
                          aria-describedby={
                            fieldErrors.humanCheck ? 'contact-human-error' : undefined
                          }
                          placeholder="Enter answer"
                          className={`mt-1.5 w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
                            fieldErrors.humanCheck
                              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                              : 'border-line focus:border-accent focus:ring-accent/20'
                          }`}
                        />
                        {fieldErrors.humanCheck && (
                          <p
                            id="contact-human-error"
                            className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                          >
                            {fieldErrors.humanCheck}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {sending ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Send className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{sending ? 'Sending...' : 'Send Message'}</span>
                      </button>
                    </div>

                    {formError && (
                      <div className="space-y-2 rounded-lg border border-rose-500/30 bg-rose-500/5 px-3.5 py-2.5">
                        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                          {formError}
                        </p>
                        {showMailtoFallback && (
                          <a
                            href={`mailto:${profile.email}?subject=${encodeURIComponent(
                              `[${topic}] ${subject} — ${name}`
                            )}&body=${encodeURIComponent(
                              `Name: ${name}\nEmail: ${email}\nCategory: ${topic}\n\n${message}`
                            )}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                          >
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Open in Mail App instead</span>
                          </a>
                        )}
                      </div>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
