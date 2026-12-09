import Link from 'next/link';
import {
  HiOutlineAcademicCap,
  HiOutlineArrowRight,
  HiOutlineBookOpen,
  HiOutlineCalculator,
  HiOutlineChip,
  HiOutlineGlobeAlt,
  HiOutlineSparkles,
} from 'react-icons/hi';
import PageHero from '@/app/components/PageHero';
import LearningProgressBanner from './components/LearningProgressBanner';
import {
  getTopicsBySubject,
  interactiveSubjects,
  InteractiveSubjectSlug,
} from '@/data/interactive-learning';

const subjectIcons: Record<InteractiveSubjectSlug, typeof HiOutlineSparkles> = {
  science: HiOutlineSparkles,
  mathematics: HiOutlineCalculator,
  english: HiOutlineBookOpen,
  urdu: HiOutlineGlobeAlt,
  'computer-science': HiOutlineChip,
};

export default function InteractiveLearningSubjectsPage() {
  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 transition-colors duration-300 dark:text-slate-100">
      <PageHero
        eyebrow="The Master Sahib · Interactive Learning"
        title="Subject-Wise Learning Hub"
        description="Choose a subject to explore topic-wise flashcards, Q&A labs, mini-games, and star quizzes."
        backHref="/educational-resources"
        backLabel="Back to Educational Resources"
        meta={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
            <HiOutlineAcademicCap className="h-4 w-4" aria-hidden="true" />
            <span>{interactiveSubjects.length} Subjects</span>
          </span>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <LearningProgressBanner />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {interactiveSubjects.map((subject) => {
            const Icon = subjectIcons[subject.slug] || HiOutlineSparkles;
            const topics = getTopicsBySubject(subject.slug);
            const readyCount = topics.filter((t) => t.status === 'Ready').length;

            return (
              <Link
                key={subject.slug}
                href={`/educational-resources/learn/${subject.slug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-[#111c2e] dark:hover:border-teal-400/50"
              >
                <div>
                  <div className={`bg-gradient-to-r ${subject.gradient} px-5 py-5 text-white`}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm">
                        {subject.gradeRange}
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-extrabold tracking-tight">{subject.title}</h2>
                    <p className="mt-0.5 text-xs font-semibold text-white/85">{subject.tagline}</p>
                  </div>

                  <div className="p-5">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {subject.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {topics.length} {topics.length === 1 ? 'Topic' : 'Topics'}
                    </span>
                    {readyCount > 0 ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                        {readyCount} Ready
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        Coming Soon
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0f294a] transition-colors group-hover:text-teal-700 dark:text-teal-400">
                    Explore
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
      </div>
    </main>
  );
}
