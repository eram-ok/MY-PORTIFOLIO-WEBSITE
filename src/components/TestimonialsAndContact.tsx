import { Check, Copy, Github, Instagram, Linkedin, Mail, Phone, Send, Shield, Twitter, UserCheck } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import { REFEREES } from '../data/portfolioData';
import { ProfileData } from '../types/portfolio';

interface TestimonialsAndContactProps {
  profile: ProfileData;
}

export function TestimonialsAndContact({ profile }: TestimonialsAndContactProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Internship / Industrial Training');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  // Anti-spam protections: hidden honeypot + simple human verification + timing guard
  const [honeypot, setHoneypot] = useState('');
  const [humanCheck, setHumanCheck] = useState('');
  const formLoadedAt = useRef<number>(Date.now());

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (honeypot.trim().length > 0) {
      setError('Submission blocked by spam protection.');
      return;
    }

    if (Date.now() - formLoadedAt.current < 1500) {
      setError('Please take a moment to review your message before sending.');
      return;
    }

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please enter your name, email address, subject, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (humanCheck.trim() !== '7') {
      setError('Please answer the quick verification question (3 + 4 = 7) to prevent spam.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const socialItems = [
    { label: 'GitHub', href: profile.socials.github, icon: Github },
    { label: 'LinkedIn', href: profile.socials.linkedin, icon: Linkedin },
    { label: 'Instagram', href: profile.socials.instagram, icon: Instagram },
    { label: 'X / Twitter', href: profile.socials.x, icon: Twitter },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  return (
    <>
      {/* Referees */}
      <section className="border-t border-zinc-200 bg-zinc-100/50 py-16 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
                References
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                Character &amp; professional referees.
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Available for academic, internship, and entry-level verification
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {REFEREES.map((ref) => (
              <div
                key={ref.id}
                className="flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-[#2563EB] dark:border-zinc-800 dark:bg-zinc-950 dark:text-[#3B82F6]">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {ref.name}
                  </p>
                  <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                    {ref.role} · {ref.organization}
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                    {ref.phone}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-zinc-200 py-20 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div>
                <p className="text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
                  Contact Me
                </p>
                <h2
                  className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
                  style={{ textWrap: 'balance' }}
                >
                  Let&apos;s connect.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {profile.availability}. Reach out for internships, software projects, IT support,
                  networking labs, or technical collaborations.
                </p>
              </div>

              <div className="space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <div>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Direct Email
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-mono text-sm font-medium text-zinc-950 underline-offset-4 hover:text-[#2563EB] hover:underline dark:text-zinc-100 dark:hover:text-[#3B82F6]"
                    >
                      {profile.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-xs text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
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
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Phone
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm text-zinc-800 tabular-nums dark:text-zinc-200">
                    <Phone className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    <span>{profile.phone}</span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Location &amp; Timezone
                  </p>
                  <p className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">
                    {profile.location}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Quick Connect Links
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-[#2563EB] hover:text-[#2563EB] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-[#3B82F6] dark:hover:text-[#3B82F6]"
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-[#2563EB] hover:text-[#2563EB] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-[#3B82F6] dark:hover:text-[#3B82F6]"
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
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60">
                {submitted ? (
                  <div className="space-y-4 py-8 text-center">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      <Check className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                      Inquiry prepared for {profile.name}
                    </h3>
                    <p className="mx-auto max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Thank you, {name}. Your message regarding{' '}
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {subject}
                      </span>{' '}
                      is ready to send via your email client.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <a
                        href={`mailto:${profile.email}?subject=${encodeURIComponent(
                          `[${topic}] ${subject} — ${name}`
                        )}&body=${encodeURIComponent(
                          `Name: ${name}\nEmail: ${email}\nCategory: ${topic}\n\n${message}`
                        )}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6]"
                      >
                        <Mail className="h-4 w-4" />
                        <span>Open in Mail App</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setMessage('');
                          setSubject('');
                          setHumanCheck('');
                        }}
                        className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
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
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Sarah Namukasa"
                          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-zinc-950 placeholder-zinc-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder-zinc-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="sarah@company.com"
                          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-zinc-950 placeholder-zinc-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder-zinc-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-topic"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Category
                        </label>
                        <select
                          id="contact-topic"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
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
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Internship / Project inquiry"
                          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-zinc-950 placeholder-zinc-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder-zinc-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share details about the opportunity, project scope, or timeline..."
                        className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-zinc-950 placeholder-zinc-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder-zinc-500"
                      />
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="w-full sm:w-56">
                        <label
                          htmlFor="contact-human-check"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          <Shield className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" aria-hidden="true" />
                          <span>Spam check: What is 3 + 4?</span>
                        </label>
                        <input
                          id="contact-human-check"
                          type="text"
                          inputMode="numeric"
                          required
                          value={humanCheck}
                          onChange={(e) => setHumanCheck(e.target.value)}
                          placeholder="Enter answer"
                          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAFA] px-3.5 py-2 text-sm text-zinc-950 placeholder-zinc-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder-zinc-500"
                        />
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Send Message</span>
                      </button>
                    </div>

                    {error && (
                      <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                        {error}
                      </p>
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
