'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  HiOutlineAcademicCap,
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlineBookOpen,
  HiOutlineChatAlt2,
  HiOutlineSearch,
  HiOutlineSparkles,
  HiOutlineUserGroup,
  HiOutlineUsers,
  HiOutlineX,
} from 'react-icons/hi';
import PageHero from '@/app/components/PageHero';
import {
  educationalResourceItems,
  latestEducationalResourceTitles,
} from '@/app/lib/educationalResources';
import { interactiveSubjects, interactiveTopics } from '@/data/interactive-learning';

const WHAPI_NUM = '923458340669';

type ViewCategory = 'overview' | 'all' | 'kids' | 'teachers' | 'parents';

const categoryLabels: Record<Exclude<ViewCategory, 'overview'>, string> = {
  all: 'All Tools',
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
  const [category, setCategory] = useState<ViewCategory>('overview');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get('category');
      if (param === 'kids' || param === 'teachers' || param === 'parents' || param === 'all') {
        setCategory(param);
      } else {
        setCategory('overview');
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const isSearching = search.trim().length > 0;
  const showOverview = category === 'overview' && !isSearching;

  const sorted = useMemo(() => sortItems(educationalResourceItems, sortMode), [sortMode]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return sorted.filter((tool) => {
      const matchSearch =
        !q || tool.title.toLowerCase().includes(q) || tool.description.toLowerCase().includes(q);
      const matchCat = category === 'overview' || category === 'all' || tool.category === category;
      return matchSearch && matchCat;
    });
  }, [search, category, sorted]);

  const matchingInteractiveTopics = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return [];
    return interactiveTopics.filter(
      (topic) =>
        topic.title.toLowerCase().includes(q) ||
        topic.description.toLowerCase().includes(q) ||
        topic.subjectSlug.toLowerCase().includes(q)
    );
  }, [search]);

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

  const showKids = category === 'all' || category === 'kids' || isSearching;
  const showTeachers = category === 'all' || category === 'teachers' || isSearching;
  const showParents = category === 'all' || category === 'parents' || isSearching;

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
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 transition-colors duration-300 dark:text-slate-100">
      <PageHero
        eyebrow="The Master Sahib · Educational Hub"
        title="Educational Resources"
        description="Explore subject-wise interactive learning modules, student practice tools, teacher utilities, and parent guides."
        backHref="/"
        backLabel="Back to Home"
        meta={
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
            {educationalResourceItems.length + interactiveTopics.length} Learning Resources
          </span>
        }
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Search & Navigation Controls */}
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
                placeholder="Search interactive topics, tools, calculators, planners..."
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

            {!showOverview ? (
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
            ) : null}
          </div>

          {!showOverview ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setCategory('overview');
                  setSearch('');
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:text-sm"
              >
                <HiOutlineArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Categories</span>
              </button>

              {Object.entries(categoryLabels).map(([key, label]) => {
                const active = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key as ViewCategory)}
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
          ) : null}
        </section>

        {/* CATEGORY OVERVIEW CARDS */}
        {showOverview ? (
          <section aria-label="Resource Categories">
            <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                  Choose a Category
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Select a section below to open subject-wise lessons or classroom tools.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCategory('all')}
                className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-[#0f294a] hover:text-teal-700 dark:text-teal-400 sm:self-auto"
              >
                <span>View All {educationalResourceItems.length} Tools</span>
                <HiOutlineArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {/* 1. Interactive Learning (Subject & Topic Wise) */}
              <Link
                href="/educational-resources/learn"
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-emerald-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-lg dark:border-emerald-800/70 dark:bg-[#111c2e]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
                      <HiOutlineSparkles className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                      New · Subject-Wise
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                    Interactive Learning Hub
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Step-by-step subject and topic lessons for kids with 3D flip word cards, Q&amp;A labs, sorting games, and star quizzes.
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {interactiveSubjects.length} Subjects · {interactiveTopics.length} Topics
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    <span>Open Subjects</span>
                    <HiOutlineArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>

              {/* 2. Students & Kids Tools */}
              <button
                type="button"
                onClick={() => setCategory('kids')}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg dark:border-slate-800 dark:bg-[#111c2e]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
                      <HiOutlineBookOpen className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                      {catCounts.kids} Tools
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                    Students &amp; Kids Tools
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Math practice, English grammar, Urdu reading, fun learning tabs, spelling bee, typing tutor, and 3D shapes.
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Ages 3–16
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f294a] transition-colors group-hover:text-teal-700 dark:text-teal-400">
                    <span>Browse Kids Tools</span>
                    <HiOutlineArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>

              {/* 3. Teachers Toolkit */}
              <button
                type="button"
                onClick={() => setCategory('teachers')}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg dark:border-slate-800 dark:bg-[#111c2e]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300">
                      <HiOutlineAcademicCap className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#0f294a] dark:bg-slate-800 dark:text-sky-300">
                      {catCounts.teachers} Tools
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                    Teachers Toolkit
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Report card generator, lesson planners, timetable builder, academic calendar, attendance tracker, and worksheets.
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Classroom &amp; Admin
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f294a] transition-colors group-hover:text-teal-700 dark:text-teal-400">
                    <span>Browse Teacher Tools</span>
                    <HiOutlineArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>

              {/* 4. Parents & Guides */}
              <button
                type="button"
                onClick={() => setCategory('parents')}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg dark:border-slate-800 dark:bg-[#111c2e]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
                      <HiOutlineUsers className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      {catCounts.parents} Tools
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                    Parents &amp; Guides
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Helpful guides and calculators for parents supporting their children&apos;s learning journey at home.
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Home Support
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f294a] transition-colors group-hover:text-teal-700 dark:text-teal-400">
                    <span>Browse Parent Tools</span>
                    <HiOutlineArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Interactive Learning Search Matches */}
            {isSearching && matchingInteractiveTopics.length > 0 ? (
              <section>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <HiOutlineSparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Interactive Learning Topics
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    {matchingInteractiveTopics.length}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {matchingInteractiveTopics.map((topic) => {
                    const isReady = topic.status === 'Ready';
                    return (
                      <Link
                        key={topic.slug}
                        href={
                          isReady
                            ? `/educational-resources/learn/${topic.subjectSlug}/${topic.slug}`
                            : `/educational-resources/learn/${topic.subjectSlug}`
                        }
                        className="group flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-lg dark:border-emerald-800/70 dark:bg-[#111c2e]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                              {topic.subjectSlug}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {topic.status}
                            </span>
                          </div>
                          <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                            {topic.title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {topic.description}
                          </p>
                        </div>
                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {topic.gradeLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                            Open Lesson
                            <HiOutlineArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {/* Tool Category Sections */}
            {showTeachers &&
              teacherTools.length > 0 &&
              renderSection('For Teachers', teacherTools.length, teacherTools, 'navy', HiOutlineAcademicCap)}

            {showKids &&
              kidsTools.length > 0 &&
              renderSection('For Students & Kids', kidsTools.length, kidsTools, 'teal', HiOutlineBookOpen)}

            {showParents &&
              parentTools.length > 0 &&
              renderSection('For Parents', parentTools.length, parentTools, 'amber', HiOutlineUsers)}

            {filtered.length === 0 && matchingInteractiveTopics.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111c2e]">
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  No matching resources found
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Try a different keyword or return to all categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('overview');
                  }}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f294a] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#163a66] dark:bg-teal-600"
                >
                  Back to Categories
                </button>
              </div>
            ) : null}
          </>
        )}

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
