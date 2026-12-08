'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { IconType } from 'react-icons';
import {
  HiOutlineAcademicCap,
  HiOutlineArrowRight,
  HiOutlineBookOpen,
  HiOutlineCalculator,
  HiOutlineCalendar,
  HiOutlineClipboardList,
  HiOutlineClock,
  HiOutlineDesktopComputer,
  HiOutlineDocumentText,
  HiOutlineFilm,
  HiOutlineIdentification,
  HiOutlineMail,
  HiOutlineNewspaper,
  HiOutlineOfficeBuilding,
  HiOutlinePencilAlt,
  HiOutlinePhone,
  HiOutlineSearch,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineTemplate,
  HiOutlineUserGroup,
  HiOutlineX,
} from 'react-icons/hi';
import { FaWhatsapp } from 'react-icons/fa';
import WorkshopBannerCarousel from './components/WorkshopBannerCarousel';
import HomeMasterBlogsBanner from './components/HomeMasterBlogsBanner';
import HomeMasterStoreBanner from './components/HomeMasterStoreBanner';
import HomeSignIn from './components/HomeSignIn';
import HomeVisitorCount from './components/HomeVisitorCount';
import HomePadletBoard from './components/HomePadletBoard';
import Footer from './components/Footer';

type ToolCategory = 'all' | 'teacher' | 'academic' | 'latest';

type QuickCard = {
  title: string;
  description: string;
  href: string;
  icon: IconType;
  category: Exclude<ToolCategory, 'all'> | 'all';
  keywords: string;
  badge?: string;
  newUntil?: string;
};

type HeroPillar = {
  title: string;
  subtitle: string;
  href: string;
  icon: IconType;
  tone: 'navy' | 'teal' | 'amber' | 'slate';
};

const heroPillars: HeroPillar[] = [
  {
    title: 'Teacher Resources',
    subtitle: 'Lesson plans, timetables, worksheets & calendars',
    href: '/educational-resources',
    icon: HiOutlinePencilAlt,
    tone: 'navy',
  },
  {
    title: 'Government Forms',
    subtitle: 'Official printable Sindh school & AG payroll forms',
    href: '/govt-forms',
    icon: HiOutlineClipboardList,
    tone: 'teal',
  },
  {
    title: 'Student Portals',
    subtitle: 'STBB Notes (ECE–XII), IGCSE 0580 & school records',
    href: '/class_notes',
    icon: HiOutlineBookOpen,
    tone: 'amber',
  },
  {
    title: 'AI & EdTech Workshops',
    subtitle: 'AI for All training, Master Store & MSVE Studio',
    href: '/courses/ai-for-all',
    icon: HiOutlineSparkles,
    tone: 'slate',
  },
];

const allTools: QuickCard[] = [
  {
    title: 'Sukkur IBA PST & JST Result 2008 Gazette',
    description:
      'Search by Name, Father Name, Seat Number, or CNIC across all 70 official newspaper tables and print your exact page.',
    href: '/iba-result-2008',
    icon: HiOutlineDocumentText,
    category: 'latest',
    keywords: 'iba sukkur pst jst 2008 result gazette cnic seat number',
    badge: 'Official Gazette',
    newUntil: '2026-12-31T23:59:59+05:00',
  },
  {
    title: 'Master Blogs & Information Posters',
    description:
      'Educational articles, Sindh Government circulars, STEDA licensing updates, and downloadable infographic posters.',
    href: '/master_blogs',
    icon: HiOutlineNewspaper,
    category: 'latest',
    keywords: 'blogs articles circulars sindh govt posters news updates',
    badge: 'Updates',
    newUntil: '2026-12-31T23:59:59+05:00',
  },
  {
    title: 'Govt Educational Forms',
    description:
      'Printable official school forms: admission, no dues, bonafide, character certificate, and AG Sindh payroll letters.',
    href: '/govt-forms',
    icon: HiOutlineClipboardList,
    category: 'teacher',
    keywords: 'government forms admission bonafide character no dues bay baqi ag sindh pension leave',
    badge: 'Print Ready',
  },
  {
    title: 'STBB Notes & Planning Books',
    description:
      'Digital curriculum reader for Class ECE to XII with lesson plans, solved exercises, and clean PDF downloads.',
    href: '/class_notes',
    icon: HiOutlineBookOpen,
    category: 'academic',
    keywords: 'stbb sindh textbook board notes books class ece xii lesson plans solved exercises',
    badge: 'ECE – XII',
  },
  {
    title: 'Timetable Generator',
    description:
      'Generate balanced weekly school class timetables with manual slot swap, conflict checks, and PDF export.',
    href: '/educational-resources/timetable-generator',
    icon: HiOutlineClock,
    category: 'academic',
    keywords: 'timetable schedule periods class weekly pdf generator',
    badge: 'Popular',
  },
  {
    title: 'Automatic Lesson Plan AI',
    description:
      'Paste curriculum topics or upload outlines to generate structured, classroom-ready lesson plans.',
    href: '/educational-resources/automatic-lesson-plan',
    icon: HiOutlinePencilAlt,
    category: 'academic',
    keywords: 'lesson plan ai automatic teacher planning slo',
    badge: 'AI Assisted',
  },
  {
    title: 'MasterSahib Video Editor (MSVE)',
    description:
      'AI video merger, sequence audio/video editor, and social SEO studio built for educators and creators.',
    href: '/the-master-store/video-editor',
    icon: HiOutlineFilm,
    category: 'latest',
    keywords: 'video editor msve merge audio clips youtube reels studio',
    badge: 'Software',
    newUntil: '2026-12-31T23:59:59+05:00',
  },
  {
    title: 'The Master Store',
    description:
      'Everyday educational tools and utilities — desktop apps, audio converter, Excel templates, and school software.',
    href: '/the-master-store',
    icon: HiOutlineShoppingBag,
    category: 'latest',
    keywords: 'store apps software downloads audio converter excel templates utilities',
  },
  {
    title: 'Student ID Card Studio',
    description:
      'Generate, preview, and batch print official CR80 dual-side student ID cards with verification QR codes.',
    href: '/ggss-nishtar-road/admin/id-cards',
    icon: HiOutlineIdentification,
    category: 'latest',
    keywords: 'student id card cr80 print qr code batch school admin',
    badge: 'Admin Tool',
    newUntil: '2026-12-31T23:59:59+05:00',
  },
  {
    title: 'Students Age Calculator',
    description:
      'Calculate exact student age in years, months, and days with automated class admission eligibility checks.',
    href: '/educational-resources/students-age-calculator',
    icon: HiOutlineCalculator,
    category: 'teacher',
    keywords: 'age calculator date of birth admission eligibility school',
    badge: 'Admission',
  },
  {
    title: 'Teacher Resume Builder',
    description:
      'Create standardized teacher CVs and resumes with clean academic templates and instant PDF export.',
    href: '/resume-builder',
    icon: HiOutlineDocumentText,
    category: 'teacher',
    keywords: 'resume cv builder teacher job application pdf',
    badge: 'Career',
  },
  {
    title: 'Academic Calendar Generator',
    description:
      'Build yearly school academic calendars with official holidays, terms, examinations, and working-day counts.',
    href: '/educational-resources/academic-calendar',
    icon: HiOutlineCalendar,
    category: 'academic',
    keywords: 'academic calendar holidays terms exams school year',
  },
  {
    title: 'Sindh Teaching License (STEDA)',
    description:
      'Complete guide for the Sindh Teaching License examination — eligibility, syllabus, preparation, and past papers.',
    href: '/teaching-license',
    icon: HiOutlineAcademicCap,
    category: 'academic',
    keywords: 'steda sindh teaching license exam syllabus preparation past papers',
  },
  {
    title: 'IGCSE 0580 Study Guide',
    description:
      'Cambridge IGCSE Mathematics study guide with chapter-wise explanations, worked examples, and practice sessions.',
    href: '/igcse-0580-mathematics',
    icon: HiOutlineTemplate,
    category: 'academic',
    keywords: 'igcse 0580 cambridge mathematics math guide practice',
  },
  {
    title: 'Upgraded Salary Calculator',
    description:
      'Calculate upgraded teacher salary breakdowns, allowances, scale revisions, and net payable estimates.',
    href: '/upgraded-salary-calculator',
    icon: HiOutlineCalculator,
    category: 'teacher',
    keywords: 'salary calculator bps scale pay allowance teacher payroll',
  },
  {
    title: 'Pay Fixation 2008 Records',
    description:
      'Pre-2008 recruited employee records — pay fixation, increments, and arrears across District East, Karachi.',
    href: '/pay-fixation-2008',
    icon: HiOutlineDesktopComputer,
    category: 'teacher',
    keywords: 'pay fixation 2008 arrears increments district east karachi records',
  },
  {
    title: 'GGSS Nishtar Road Portal',
    description:
      'School staff records, admissions, student data, report cards, and administrative management workspace.',
    href: '/ggss-nishtar-road',
    icon: HiOutlineOfficeBuilding,
    category: 'teacher',
    keywords: 'ggss nishtar road school portal staff students admin',
  },
  {
    title: 'Worksheet Builder',
    description:
      'Generate printable classroom worksheets, question banks, and revision sheets from curriculum topics.',
    href: '/educational-resources/worksheet-builder',
    icon: HiOutlinePencilAlt,
    category: 'academic',
    keywords: 'worksheet builder question bank test paper printable',
  },
  {
    title: 'Contact & Custom School Tools',
    description:
      'Reach out for school digitization, custom software development, workshops, and educator training.',
    href: '/contact',
    icon: HiOutlineUserGroup,
    category: 'all',
    keywords: 'contact support workshops training custom school software',
  },
];

const pillarToneStyles: Record<HeroPillar['tone'], { iconWrap: string; border: string }> = {
  navy: {
    iconWrap: 'bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300',
    border: 'hover:border-[#0f294a]/40 dark:hover:border-sky-400/40',
  },
  teal: {
    iconWrap: 'bg-teal-600/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
    border: 'hover:border-teal-500/50 dark:hover:border-teal-400/40',
  },
  amber: {
    iconWrap: 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
    border: 'hover:border-amber-500/50 dark:hover:border-amber-400/40',
  },
  slate: {
    iconWrap: 'bg-slate-900/10 text-slate-800 dark:bg-slate-400/15 dark:text-slate-200',
    border: 'hover:border-slate-400 dark:hover:border-slate-500',
  },
};

function getCategoryStyle(category: QuickCard['category']) {
  if (category === 'teacher') {
    return {
      label: 'Teacher & Admin',
      iconBg: 'bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300',
      badge: 'bg-slate-100 text-[#0f294a] dark:bg-slate-800 dark:text-sky-300',
    };
  }
  if (category === 'academic') {
    return {
      label: 'Curriculum',
      iconBg: 'bg-teal-600/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
      badge: 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300',
    };
  }
  return {
    label: 'EdTech & Portal',
    iconBg: 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
    badge: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  };
}

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const now = Date.now();

  const categoryCounts = useMemo(
    () => ({
      all: allTools.length,
      teacher: allTools.filter((t) => t.category === 'teacher').length,
      academic: allTools.filter((t) => t.category === 'academic').length,
      latest: allTools.filter((t) => t.category === 'latest' || Boolean(t.newUntil)).length,
    }),
    []
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTools.filter((tool) => {
      const matchesCategory =
        selectedCategory === 'all'
          ? true
          : selectedCategory === 'latest'
            ? tool.category === 'latest' || Boolean(tool.newUntil)
            : tool.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <WorkshopBannerCarousel />

      {/* Authoritative Structured Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0e172a]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0f294a] via-teal-600 to-amber-500"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-500/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-[#0f294a]/5 blur-3xl dark:bg-sky-500/10"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Column: Value Proposition & Primary CTAs */}
            <div className="space-y-5 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#0f294a] dark:border-slate-700 dark:bg-slate-800/80 dark:text-teal-300">
                <span className="h-2 w-2 rounded-full bg-teal-600 dark:bg-teal-400" />
                The Master Sahib &middot; Smart Learning
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
                Trusted Educational Hub for{' '}
                <span className="text-teal-700 dark:text-teal-400">Teachers, Students &amp; Schools</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                Access curriculum notes, print-ready government school forms, teacher planning utilities, and practical
                EdTech training in one clean, reliable workspace.
              </p>

              {/* Primary & Secondary CTAs (44px+ accessible touch targets) */}
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/govt-forms"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0f294a] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163a66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:bg-teal-600 dark:hover:bg-teal-500"
                >
                  <HiOutlineClipboardList className="h-4 w-4" />
                  <span>Government Forms</span>
                  <HiOutlineArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/class_notes"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-600 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-teal-400"
                >
                  <HiOutlineBookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <span>STBB Notes (ECE–XII)</span>
                </Link>

                <HomeSignIn />
              </div>

              {/* Direct Support & Live Visitor Bar */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200/80 pt-4 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-400">
                <a
                  href="https://wa.me/923458340669"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-teal-700 dark:hover:text-teal-300"
                >
                  <FaWhatsapp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>+92 345 8340669</span>
                </a>
                <a
                  href="tel:+923458340669"
                  className="inline-flex items-center gap-1.5 transition hover:text-teal-700 dark:hover:text-teal-300"
                >
                  <HiOutlinePhone className="h-3.5 w-3.5 text-[#0f294a] dark:text-sky-400" />
                  <span>Call</span>
                </a>
                <a
                  href="mailto:mohammadfaisalpirzada@gmail.com"
                  className="inline-flex items-center gap-1.5 transition hover:text-teal-700 dark:hover:text-teal-300"
                >
                  <HiOutlineMail className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Support</span>
                </a>
                <div className="inline-flex items-center gap-2 sm:ml-auto">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Visitors
                  </span>
                  <HomeVisitorCount />
                </div>
              </div>
            </div>

            {/* Right Column: 4 Core Pillars Grid for 3-Second Scannability */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-6">
              {heroPillars.map((pillar) => {
                const Icon = pillar.icon;
                const style = pillarToneStyles[pillar.tone];
                return (
                  <Link
                    key={pillar.title}
                    href={pillar.href}
                    className={`group flex min-h-[116px] flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:bg-slate-900 ${style.border}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <HiOutlineArrowRight
                        className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-teal-600 dark:group-hover:text-teal-400"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-3">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">{pillar.title}</h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {pillar.subtitle}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Latest Educational Articles & Circulars */}
      <HomeMasterBlogsBanner />

      {/* The Master Store Promo Banner */}
      <HomeMasterStoreBanner />

      {/* Directory of Educational Resources & Tools */}
      <section
        id="tools-directory"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
        aria-labelledby="tools-directory-heading"
      >
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400">
              Resource Directory
            </p>
            <h2
              id="tools-directory-heading"
              className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
            >
              Academic &amp; Teacher Tools
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Find printable government forms, curriculum books, classroom utilities, and school portals in seconds.
            </p>
          </div>

          {/* Instant Search Input */}
          <div className="relative w-full lg:w-80">
            <HiOutlineSearch
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search forms, notes, salary, IBA..."
              aria-label="Search educational tools and portals"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <HiOutlineX className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Category Filter Tabs (Accessible 44px touch targets) */}
        <div
          role="tablist"
          aria-label="Filter resources by category"
          className="mb-7 flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'all', label: 'All Resources', count: categoryCounts.all },
              { id: 'teacher', label: 'Teacher & Forms', count: categoryCounts.teacher },
              { id: 'academic', label: 'Student & Curriculum', count: categoryCounts.academic },
              { id: 'latest', label: 'AI & Software', count: categoryCounts.latest },
            ] as const
          ).map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:text-sm ${
                  active
                    ? 'border-[#0f294a] bg-[#0f294a] text-white shadow-sm dark:border-teal-500 dark:bg-teal-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Resource Cards Grid */}
        {filteredTools.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-base font-bold text-slate-900 dark:text-white">No matching resources found</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Try a different keyword or reset the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f294a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#163a66] dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Show All Resources
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;
              const cat = getCategoryStyle(tool.category);
              const isNew = Boolean(tool.newUntil) && now <= new Date(tool.newUntil as string).getTime();

              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-[#111c2e] dark:hover:border-teal-400/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${cat.iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>

                      {tool.badge || isNew ? (
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isNew
                              ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                              : cat.badge
                          }`}
                        >
                          {tool.badge ?? 'New'}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-4 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                      {tool.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {cat.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f294a] transition-colors group-hover:text-teal-700 dark:text-teal-400 dark:group-hover:text-teal-300">
                      Open
                      <HiOutlineArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <HomePadletBoard />

      <Footer />
    </main>
  );
}
