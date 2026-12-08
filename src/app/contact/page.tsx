'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  HiOutlineLocationMarker,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineUser,
} from 'react-icons/hi';
import { FaWhatsapp } from 'react-icons/fa';
import PageHero from '@/app/components/PageHero';

const ContactPage = () => {
  const WHATSAPP_NUMBER = '923458340669';
  const router = useRouter();
  const redirectTimerRef = useRef<number | null>(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [responseTone, setResponseTone] = useState<'success' | 'error'>('success');

  const handleInputChange = (key: 'name' | 'phone' | 'email' | 'message', value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const redirectToPreviousPage = () => {
    if (typeof window === 'undefined') {
      router.push('/');
      return;
    }

    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    try {
      const referrer = document.referrer;
      if (referrer) {
        const refUrl = new URL(referrer);
        if (refUrl.origin === window.location.origin) {
          const targetPath = `${refUrl.pathname}${refUrl.search}${refUrl.hash}`;
          if (targetPath && targetPath !== currentPath) {
            router.push(targetPath);
            return;
          }
        }
      }
    } catch {
      // Ignore malformed referrer and fallback below.
    }

    if (window.history.length > 1) {
      router.back();
      return;
    }

    router.push('/');
  };

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const buildWhatsAppUrl = () => {
    const lines = [
      'Hello',
      `Name: ${form.name || '-'}`,
      `Phone: ${form.phone || '-'}`,
      `Email: ${form.email || '-'}`,
      `Message: ${form.message || '-'}`,
    ];
    const text = encodeURIComponent(lines.join('\n'));
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSending(true);
      setResponseMessage('');

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as { success: boolean; message?: string };
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to send message.');
      }

      setResponseTone('success');
      setResponseMessage('Submitted successfully. Redirecting...');
      setForm({ name: '', phone: '', email: '', message: '' });

      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = window.setTimeout(() => {
        redirectToPreviousPage();
      }, 1000);
    } catch (error) {
      setResponseTone('error');
      setResponseMessage(error instanceof Error ? error.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <PageHero
        eyebrow="The Master Sahib · Support & Inquiries"
        title="Contact Us"
        description="Reach out for school digitization, custom software tools, educator workshops, or official form requests."
        backHref="/"
        backLabel="Back to Home"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Information & Location */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111c2e]">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Direct Contact</h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Available for school leaders, teachers, and institutional inquiries.
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300">
                    <HiOutlineUser className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Founder &amp; Lead</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Muhammad Faisal Peerzada</p>
                  </div>
                </div>

                <a
                  href="tel:03458340669"
                  className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-teal-500/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300">
                    <HiOutlinePhone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Phone</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">+92 345 8340669</p>
                  </div>
                </a>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-teal-500/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
                    <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">WhatsApp</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">+92 345 8340669</p>
                  </div>
                </a>

                <a
                  href="mailto:mohammadfaisalpirzada@gmail.com"
                  className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-teal-500/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
                    <HiOutlineMail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Email Address</p>
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      mohammadfaisalpirzada@gmail.com
                    </p>
                  </div>
                </a>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Sadar+karachi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-teal-500/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900/10 text-slate-800 dark:bg-slate-400/15 dark:text-slate-200">
                    <HiOutlineLocationMarker className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Location</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Saddar, Karachi, Pakistan</p>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* Message Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111c2e] sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Send Us a Message</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Your message is saved directly to our records and we respond promptly.
              </p>

              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                    >
                      Phone
                    </label>
                    <input
                      id="contact-phone"
                      type="text"
                      value={form.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      placeholder="03xx xxxxxxx"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    placeholder="Write your inquiry or school requirement..."
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f294a] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163a66] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
                  >
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <FaWhatsapp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Send on WhatsApp</span>
                  </a>
                  {responseMessage ? (
                    <p
                      className={`text-sm font-semibold ${
                        responseTone === 'success'
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {responseMessage}
                    </p>
                  ) : null}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
