'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlineLocationMarker,
  HiOutlineMail,
  HiOutlinePhone,
} from 'react-icons/hi';
import PageHero from '@/app/components/PageHero';

const sections = ['about', 'education', 'skills', 'experience', 'interests'] as const;

const PortfolioPage = () => {
  const [activeSection, setActiveSection] = useState<string>('about');

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <PageHero
        eyebrow="The Master Sahib · Founder Profile"
        title="Muhammad Faisal Peerzada"
        description="Education consultant, Mathematics & Physics educator, curriculum architect, and founder of The Master Sahib — over 20 years of classroom and EdTech leadership."
        backHref="/"
        backLabel="Back to Home"
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 ring-1 ring-white/15">
              <HiOutlineLocationMarker className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              Saddar, Karachi, Pakistan
            </span>
            <a
              href="tel:+923458340669"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 ring-1 ring-white/15 transition hover:bg-white/15"
            >
              <HiOutlinePhone className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              +92 345 8340669
            </a>
            <a
              href="mailto:mohammadfaisalpirzada@gmail.com"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 ring-1 ring-white/15 transition hover:bg-white/15"
            >
              <HiOutlineMail className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              mohammadfaisalpirzada@gmail.com
            </a>
          </>
        }
        actions={
          <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10 shadow-xl sm:h-32 sm:w-32">
            <Image
              src="/images/profile.jpg"
              alt="Muhammad Faisal Peerzada"
              width={256}
              height={256}
              className="h-full w-full object-cover"
            />
          </div>
        }
      />

      {/* Section Navigation */}
      <div className="sticky top-[68px] z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0e172a]/95">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-2 px-4 py-3 sm:justify-start sm:px-6 lg:px-8">
          {sections.map((section) => (
            <button
              key={section}
              type="button"
              onClick={() => scrollToSection(section)}
              className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-semibold capitalize transition sm:text-sm ${
                activeSection === section
                  ? 'bg-[#0f294a] text-white shadow-sm dark:bg-teal-600'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {section}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* About */}
        <section
          id="about"
          className="scroll-mt-36 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111c2e] sm:p-8"
        >
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Professional Summary</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Education professional and freelancer with over 20 years of expertise in teaching Mathematics and Physics,
            curriculum development, and department management. Currently working as a freelance education consultant —
            developing plans, curriculums, and academic frameworks for schools including Meezan School, Daniyal
            Montessori Academy, and others. A tech-savvy professional dedicated to integrating digital tools into
            education, building practical web applications, and fostering structured learning environments.
          </p>
        </section>

        {/* Education */}
        <section id="education" className="scroll-mt-36 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f294a]/10 text-[#0f294a] dark:bg-sky-400/15 dark:text-sky-300">
              <HiOutlineAcademicCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Education</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { title: 'Master of Arts in Distance and Formal Education', org: 'Allama Iqbal Open University' },
              { title: 'Bachelor of Education (B.Ed.)', org: 'University of Karachi' },
              { title: 'Bachelor of Arts (B.A.)', org: 'University of Karachi' },
            ].map((edu) => (
              <div
                key={edu.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111c2e]"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{edu.title}</h3>
                <p className="mt-1 text-xs font-medium text-teal-700 dark:text-teal-400">{edu.org}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="scroll-mt-36 space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Core Competencies</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Curriculum & Plan Development',
                desc: 'Designing academic plans, curriculums, assessment systems, and teaching frameworks for schools (Meezan, Daniyal Montessori, and others).',
              },
              {
                title: 'Software Proficiency',
                desc: 'Microsoft Office (Word, Excel, Visio), Adobe Illustrator, Photoshop, Canva, and Serif.',
              },
              {
                title: 'Digital Communication',
                desc: 'Managing Facebook pages, WhatsApp educator communities, and structured outreach.',
              },
              {
                title: 'Education Technology',
                desc: 'Online education management and building custom educational web applications.',
              },
              {
                title: 'Department Management',
                desc: 'Leading secondary departments, coordinating teachers, and aligning Cambridge & local standards.',
              },
              {
                title: 'Language Skills',
                desc: 'Multilingual typing and content preparation in Urdu, Arabic, and English.',
              },
            ].map((skill) => (
              <div
                key={skill.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111c2e]"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{skill.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{skill.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="scroll-mt-36 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
              <HiOutlineBriefcase className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Professional Experience</h2>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-teal-600 bg-white p-6 shadow-sm dark:border-slate-800 dark:border-l-teal-400 dark:bg-[#111c2e]">
              <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                Current
              </span>
              <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                Freelance Education Consultant
              </h3>
              <p className="text-xs font-semibold text-[#0f294a] dark:text-sky-300">
                Self-Employed &middot; July 2026 – Present
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Developing comprehensive academic plans, curriculums, and educational frameworks for schools including
                Meezan School, Daniyal Montessori Academy, and other institutions. Designing custom teaching strategies,
                assessment systems, and learning environments tailored to each school&apos;s vision.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111c2e]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Head of Department (Secondary)</h3>
              <p className="text-xs font-semibold text-[#0f294a] dark:text-sky-300">
                Private School &middot; 2018 – June 2026
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Led and managed the secondary department, oversaw curriculum planning, and coordinated teaching methods
                to align with Cambridge and local education standards.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111c2e]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Mathematics Teacher</h3>
              <p className="text-xs font-semibold text-[#0f294a] dark:text-sky-300">
                Government Girls Secondary School
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Focused on building students&apos; analytical and problem-solving skills through effective Mathematics
                teaching and engagement in extracurricular activities.
              </p>
            </div>
          </div>
        </section>

        {/* Interests */}
        <section id="interests" className="scroll-mt-36 space-y-4 pb-8">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Interests</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              'Learning New Software & Technology',
              'Gardening',
              'Travel & Exploration',
              'Photography',
            ].map((interest) => (
              <div
                key={interest}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-center text-xs font-semibold text-slate-700 shadow-sm dark:border-slate-800 dark:bg-[#111c2e] dark:text-slate-300 sm:text-sm"
              >
                {interest}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default PortfolioPage;
