'use client';

import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import {
  HiOutlineArrowUp,
  HiOutlineNewspaper,
  HiOutlinePhone,
} from 'react-icons/hi';

export default function Footer() {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e172a] transition-colors">
      {/* Top Action Strip */}
      <div className="border-b border-slate-200/80 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900/60 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold tracking-wide text-[#0f294a] shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-teal-300">
              <span className="h-2 w-2 rounded-full bg-teal-600 dark:bg-teal-400" />
              The Master Sahib &middot; Smart Learning
            </span>
            <span className="hidden text-slate-400 sm:inline">&bull;</span>
            <span className="hidden font-medium text-slate-600 dark:text-slate-400 sm:inline">
              Educational Resources &amp; School Portals
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold">
            <a
              href="https://wa.me/923458340669"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-slate-800 shadow-sm transition hover:border-teal-500 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <FaWhatsapp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              WhatsApp Help
            </a>
            <a
              href="tel:+923458340669"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-slate-800 shadow-sm transition hover:border-[#0f294a] hover:text-[#0f294a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <HiOutlinePhone className="h-3.5 w-3.5 text-[#0f294a] dark:text-sky-400" />
              Direct Call
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              aria-label="Scroll to top"
            >
              <HiOutlineArrowUp className="h-3.5 w-3.5" />
              Top
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Mission */}
          <div className="space-y-3 lg:col-span-1">
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#0f294a] dark:text-white">
                The Master Sahib
              </span>
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">Smart Learning</p>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Educational hub, teacher resource portal, official government school forms, and practical EdTech training.
            </p>
            <div className="pt-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Email Inquiries
              </p>
              <a
                href="mailto:mohammadfaisalpirzada@gmail.com"
                className="mt-1 block break-all text-xs font-semibold text-slate-700 transition hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400"
              >
                mohammadfaisalpirzada@gmail.com
              </a>
            </div>
          </div>

          {/* Column 1: AI & Software */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f294a] dark:text-sky-300">
              AI &amp; Softwares
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs">
              <li>
                <Link
                  href="/master_blogs"
                  className="inline-flex items-center gap-1.5 font-semibold text-teal-700 transition hover:text-teal-900 dark:text-teal-400 dark:hover:text-white"
                >
                  <HiOutlineNewspaper className="h-3.5 w-3.5" />
                  Master Blogs &amp; Posters
                </Link>
              </li>
              <li>
                <Link
                  href="/the-master-store/video-editor"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  MasterSahib Video Editor (MSVE)
                </Link>
              </li>
              <li>
                <Link
                  href="/the-master-store"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  The Master Store
                </Link>
              </li>
              <li>
                <Link
                  href="/ggss-nishtar-road/admin/id-cards"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Student ID Card Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/courses/ai-for-all"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  AI for All Mastery Course
                </Link>
              </li>
              <li>
                <Link
                  href="/my-presentations"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Presentations &amp; Quizzes
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Teacher & Official Utilities */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Teacher &amp; Staff Utilities
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs">
              <li>
                <Link
                  href="/govt-forms"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Printable Govt School Forms
                </Link>
              </li>
              <li>
                <Link
                  href="/resume-builder"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Teacher Resume Builder
                </Link>
              </li>
              <li>
                <Link
                  href="/upgraded-salary-calculator"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Upgraded Salary Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/pay-fixation-2008"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Pay Fixation 2008 Records
                </Link>
              </li>
              <li>
                <Link
                  href="/iba-result-2008"
                  className="font-semibold text-[#0f294a] transition hover:text-teal-700 dark:text-sky-300 dark:hover:text-white"
                >
                  IBA PST &amp; JST Result 2008 Gazette
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Academic Books & Planning */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Academic &amp; Planning
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs">
              <li>
                <Link
                  href="/class_notes"
                  className="font-semibold text-slate-800 transition hover:text-teal-700 dark:text-slate-200 dark:hover:text-teal-400"
                >
                  STBB Notes (ECE–XII)
                </Link>
              </li>
              <li>
                <Link
                  href="/educational-resources/automatic-lesson-plan"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Automatic Lesson Plan Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/educational-resources/timetable-generator"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Timetable Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/educational-resources/academic-calendar"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Academic Calendar Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/educational-resources/students-age-calculator"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Students Age Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/teaching-license"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Sindh Teaching License (STEDA)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: School Portals & Support */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Portals &amp; Support
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs">
              <li>
                <Link
                  href="/ggss-nishtar-road"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  GGSS Nishtar Road Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/igcse-0580-mathematics"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Cambridge IGCSE 0580 Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/padlet"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Community Padlet Board
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Founder Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Contact &amp; Feature Request
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-10 border-t border-slate-200/80 pt-6 dark:border-slate-800">
          <div className="flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row dark:text-slate-400">
            <p>&copy; {new Date().getFullYear()} The Master Sahib. Built for teachers, students, and educators.</p>
            <span>The Master Sahib &middot; Karachi, Pakistan</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
