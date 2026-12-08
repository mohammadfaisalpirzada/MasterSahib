'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  HiOutlineAcademicCap,
  HiOutlineArrowRight,
  HiOutlineBookOpen,
  HiOutlineChatAlt2,
  HiOutlineSearch,
  HiOutlineUserGroup,
  HiOutlineUsers,
  HiOutlineX,
} from 'react-icons/hi';
import PageHero from '@/app/components/PageHero';
import {
  educationalResourceItems,
  latestEducationalResourceTitles,
} from '@/app/lib/educationalResources';

const WHAPI_NUM = '923458340669';

const categoryLabels: Record<string, string> = {
  all: 'All Resources',
  kids: 'Students & Kids',
  teachers: 'Teachers',
  parents: 'Parents',
};

const ageLabels: Record<string, string> = {
  '3-6': 'Ages 3–6',
  '5-11': 'Ages 5–11',
  '7-12': 'Ages 7–12',
  '13-16': 'Ages 13+',
  general: 'Teachers',
  parents: 'Parents',
};

type SortMode = 'newest' | 'oldest' | 'az' | 'za';

const recentlyAddedTitles = new Set(latestEducationalResourceTitles);

function sortItems(items: typeof educationalResourceItems, mode: SortMode) {
  const copy = [...items];
  switch (mode) {
    case 'newest':
      return copy.sort((a, b) => (b.addedOn || '').localeCompare(a.addedOn || ''));
    case 'oldest':
      return copy.sort((a, b) => (a.addedOn || '').localeCompare(b.addedOn || ''));
    case 'az':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'za':
      return copy.sort((a, b) => b.title.localeCompare(a.title));
  }
}

export default function EducationalResourcesPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  const sorted = useMemo(() => sortItems(educationalResourceItems, sortMode), [sortMode]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return sorted.filter((tool) => {
      const matchSearch =
        !q || tool.title.toLowerCase().includes(q) || tool.description.toLowerCase().includes(q);
      const matchCat = category === 'all' || tool.category === category;
      return matchSearch && matchCat;
    });
  }, [search, category, sorted]);

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = { all: educationalResourceItems.length };
    for (const c of ['kids', 'teachers', 'parents']) {
      counts[c] = educationalResourceItems.filter((t) => t.category === c).length;
    }
    return counts;
  }, []);

  const kidsTools = useMemo(() => filtered.filter((t) => t.category === 'kids'), [filtered]);
  const teacherTools = useMemo(() => filtered.filter((t) => t.category === 'teachers'), [filtered]);
  const parentTools = useMemo(() => filtered.filter((t) => t.category === 'parents'), [filtered]);

  const showKids = category === 'all' || category === 'kids';
  const showTeachers = category === 'all' || category === 'teachers';
  const showParents = category === 'all' || category === 'parents';

  const renderSection = (
    title: string,
    count: number,
    items: typeof educationalResourceItems,
    accent: 'navy' | 'teal' | 'amber',
    Icon: typeof HiOutlineAcademicCap
  ) => {
    const tone =
      accent === 'navy'
        ? {
            iconBg: 'bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300',
            pill: 'bg-slate-100 text-[#0f294a] dark:bg-slate-800 dark:text-sky-300',
          }
        : accent === 'teal'
          ? {
              iconBg: 'bg-teal-600/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
              pill: 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300',
            }
          : {
              iconBg: 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
              pill: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
            };

    return (
      <section>
        <div className="mb-4 flex items-center gap-2.5">
          <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${tone.iconBg}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">{title}</h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone.pill}`}>{count}</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((tool) => {
            const isReady = tool.status === 'Ready' && Boolean(tool.href);
            return (
              <Link
                key={tool.title}
                href={isReady && tool.href ? tool.href : '#'}
                className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 dark:border-slate-800 dark:bg-[#111c2e] ${
                  isReady
                    ? 'hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:hover:border-teal-400/50'
                    : 'pointer-events-none opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.iconBg}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {recentlyAddedTitles.has(tool.title) ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                          New
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isReady
                            ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {tool.status}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {tool.ageGroup ? ageLabels[tool.ageGroup] : title}
                  </span>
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
              </Link>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <PageHero
        eyebrow="The Master Sahib · Educational Hub"
        title="Educational Resources"
        description="Structured learning tools, interactive classroom utilities, and study guides for teachers, students, and parents."
        backHref="/"
        backLabel="Back to Home"
        meta={
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
            {educationalResourceItems.length} Interactive Tools
          </span>
        }
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Search, Sort & Category Controls */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111c2e] sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <HiOutlineSearch
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search educational tools, calculators, planners..."
                aria-label="Search educational resources"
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

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sort resources">
              {(
                [
                  { v: 'newest', l: 'Newest' },
                  { v: 'oldest', l: 'Oldest' },
                  { v: 'az', l: 'A–Z' },
                  { v: 'za', l: 'Z–A' },
                ] as const
              ).map(({ v, l }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSortMode(v)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    sortMode === v
                      ? 'border-[#0f294a] bg-[#0f294a] text-white dark:border-teal-500 dark:bg-teal-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            {Object.entries(categoryLabels).map(([key, label]) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'border-[#0f294a] bg-[#0f294a] text-white shadow-sm dark:border-teal-500 dark:bg-teal-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                      active
                        ? 'bg-white/15 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {catCounts[key] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Resource Sections */}
        {showTeachers &&
          teacherTools.length > 0 &&
          renderSection('For Teachers', teacherTools.length, teacherTools, 'navy', HiOutlineAcademicCap)}

        {showKids &&
          kidsTools.length > 0 &&
          renderSection('For Students & Kids', kidsTools.length, kidsTools, 'teal', HiOutlineBookOpen)}

        {showParents &&
          parentTools.length > 0 &&
          renderSection('For Parents', parentTools.length, parentTools, 'amber', HiOutlineUsers)}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111c2e]">
            <p className="text-base font-bold text-slate-900 dark:text-white">No matching resources found</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Try a different keyword or reset the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('all');
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f294a] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#163a66] dark:bg-teal-600"
            >
              Reset Filters
            </button>
          </div>
        ) : null}

        {/* Request a Resource */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111c2e] sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Need a Custom Classroom Tool?
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                Suggest a learning activity, calculator, or school management utility for teachers and students.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${WHAPI_NUM}?text=${encodeURIComponent(
                  'Assalam-o-Alaikum! I would like to suggest an educational resource for The Master Sahib.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0f294a] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163a66] dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <HiOutlineChatAlt2 className="h-4 w-4" aria-hidden="true" />
                <span>Request on WhatsApp</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <HiOutlineUserGroup className="h-4 w-4" aria-hidden="true" />
                <span>Contact Page</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
