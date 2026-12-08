'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  HiOutlineArrowRight,
  HiOutlineClipboardList,
  HiOutlineDocumentText,
  HiOutlineMail,
  HiOutlinePrinter,
  HiOutlineSearch,
  HiOutlineX,
} from 'react-icons/hi';
import { FaWhatsapp } from 'react-icons/fa';
import PageHero from '@/app/components/PageHero';
import { sortedGovtFormItems, type GovtFormItem } from '@/app/lib/govtForms';

const WHATSAPP_NUMBER = '923458340669';

const audienceLabels: Record<string, string> = {
  all: 'All Forms',
  'school-office': 'School Office',
  employee: 'Employees',
  'ag-sindh': 'AG Sindh / Payroll',
  teacher: 'Teachers',
  student: 'Students',
  parents: 'Parents',
};

const audienceKeys = ['all', 'employee', 'ag-sindh', 'school-office', 'teacher', 'student', 'parents'];

export default function GovtFormsPage() {
  const [search, setSearch] = useState('');
  const [audience, setAudience] = useState('all');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return sortedGovtFormItems.filter((item) => {
      const matchSearch =
        !q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      const matchAudience = audience === 'all' || item.audience === audience;
      return matchSearch && matchAudience;
    });
  }, [search, audience]);

  const readyCount = sortedGovtFormItems.filter((i) => i.status === 'Ready').length;

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <PageHero
        eyebrow="The Master Sahib · Official Forms"
        title="Govt Educational Forms"
        description="Ready-to-print official forms for government schools and employees — admission form, no dues, bonafide, character certificate, and AG Sindh payroll letters. Enter your details once and download a clean A4 PDF."
        backHref="/"
        backLabel="Back to Home"
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
              <HiOutlineClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              {readyCount} Forms Ready
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 ring-1 ring-white/15">
              <HiOutlinePrinter className="h-3.5 w-3.5" aria-hidden="true" />
              A4 Print &amp; PDF Ready
            </span>
          </>
        }
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Search + Audience Filter */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111c2e] sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <HiOutlineSearch
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search forms (e.g. leave, pension, bonafide)..."
                aria-label="Search government educational forms"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                >
                  <HiOutlineX className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {audienceKeys.map((key) => {
                const active = audience === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAudience(key)}
                    className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#0f294a] bg-[#0f294a] text-white shadow-sm dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {audienceLabels[key]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <FormCard key={item.title} item={item} />
          ))}
          {filtered.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111c2e]">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No form matches your search yet — more official forms are added regularly.
              </p>
            </div>
          ) : null}
        </div>

        {/* Request a Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111c2e] sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Need a form that isn&apos;t here?</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Tell us which official form your school or office uses most and it will be added to this directory. If your
            school needs a complete <strong>online system</strong> with an admin dashboard, Excel export, and bulk
            printing, The Master Sahib builds and hosts it for you.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Assalam-o-Alaikum! I want to request / order a govt educational form for my school.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0f294a] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163a66] dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp +92 345 8340669</span>
            </a>
            <a
              href="mailto:mohammadfaisalpirzada@gmail.com?subject=Govt%20Educational%20Forms%20Enquiry"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <HiOutlineMail className="h-4 w-4" aria-hidden="true" />
              <span>Email</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Contact Page
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function FormCard({ item }: { item: GovtFormItem }) {
  const isReady = item.status === 'Ready' && item.href;

  const inner = (
    <div
      className={`group flex h-full flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 dark:bg-[#111c2e] ${
        isReady
          ? 'border-slate-200 hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg dark:border-slate-800 dark:hover:border-teal-400/50'
          : 'border-dashed border-slate-300 opacity-75 dark:border-slate-700'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300">
            <HiOutlineDocumentText className="h-5 w-5" aria-hidden="true" />
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isReady
                ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {isReady ? 'Ready' : 'Coming Soon'}
          </span>
        </div>

        <h3 className="mt-4 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
          {item.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.description}</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
        {item.audience ? (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {audienceLabels[item.audience]}
          </span>
        ) : (
          <span />
        )}
        {isReady ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f294a] transition-colors group-hover:text-teal-700 dark:text-teal-400">
            Open
            <HiOutlineArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        ) : null}
      </div>
    </div>
  );

  return isReady ? (
    <Link href={item.href as string} className="h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-2xl">
      {inner}
    </Link>
  ) : (
    inner
  );
}
