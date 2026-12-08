import Link from 'next/link';
import type { ReactNode } from 'react';
import { HiOutlineArrowLeft } from 'react-icons/hi';

export type PageHeroProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
  meta?: ReactNode;
  variant?: 'navy' | 'surface';
};

/**
 * Standardized page header for The Master Sahib | Smart Learning.
 * Ensures every hub and tool page shares one cohesive brand pattern:
 * Deep Navy (#0F294A), crisp typography, Teal (#0D9488) & Amber (#D97706) accents.
 */
export default function PageHero({
  eyebrow = 'The Master Sahib · Smart Learning',
  title,
  description,
  backHref,
  backLabel = 'Back to Home',
  actions,
  meta,
  variant = 'navy',
}: PageHeroProps) {
  if (variant === 'surface') {
    return (
      <header className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e172a]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0f294a] via-teal-600 to-amber-500"
        />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {backHref ? (
            <Link
              href={backHref}
              className="mb-4 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
            >
              <HiOutlineArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          ) : null}

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                {eyebrow}
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
                {title}
              </h1>
              {description ? (
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  {description}
                </p>
              ) : null}
              {meta ? <div className="mt-4 flex flex-wrap items-center gap-2.5">{meta}</div> : null}
            </div>
            {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="relative overflow-hidden border-b border-slate-800/40 bg-gradient-to-br from-[#0b1f3a] via-[#0f294a] to-[#13355e] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-400 via-sky-400 to-amber-400"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-12">
        {backHref ? (
          <Link
            href={backHref}
            className="mb-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100 ring-1 ring-white/15 transition hover:bg-white/15"
          >
            <HiOutlineArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        ) : null}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {eyebrow}
            </p>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">{description}</p>
            ) : null}
            {meta ? <div className="mt-5 flex flex-wrap items-center gap-2.5">{meta}</div> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
        </div>
      </div>
    </header>
  );
}
