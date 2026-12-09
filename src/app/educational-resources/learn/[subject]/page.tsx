import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  HiOutlineArrowRight,
  HiOutlineClock,
  HiOutlineSparkles,
} from 'react-icons/hi';
import PageHero from '@/app/components/PageHero';
import { getSubjectBySlug, getTopicsBySubject } from '@/data/interactive-learning';
import LearningProgressBanner from '../components/LearningProgressBanner';
import TopicProgressSummary from '../components/TopicProgressSummary';

export default async function SubjectTopicsPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectSlug } = await params;
  const subject = getSubjectBySlug(subjectSlug);

  if (!subject) {
    notFound();
  }

  const topics = getTopicsBySubject(subject.slug);

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 transition-colors duration-300 dark:text-slate-100">
      <PageHero
        eyebrow={`Interactive Learning · ${subject.gradeRange}`}
        title={subject.title}
        description={subject.description}
        backHref="/educational-resources/learn"
        backLabel="Back to All Subjects"
        meta={
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
            {topics.length} {topics.length === 1 ? 'Topic' : 'Topics'}
          </span>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <LearningProgressBanner subjectSlug={subject.slug} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => {
            const isReady = topic.status === 'Ready';

            return (
              <Link
                key={topic.slug}
                href={isReady ? `/educational-resources/learn/${subject.slug}/${topic.slug}` : '#'}
                className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 dark:border-slate-800 dark:bg-[#111c2e] ${
                  isReady
                    ? 'hover:-translate-y-1 hover:border-teal-500/60 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:hover:border-teal-400/50'
                    : 'pointer-events-none opacity-65'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${subject.accentBg} ${subject.accentText}`}
                    >
                      <HiOutlineSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{topic.gradeLabel}</span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isReady
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {topic.status}
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg font-extrabold text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                    {topic.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {topic.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {topic.modes.map((mode) => (
                      <span
                        key={mode}
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {mode}
                      </span>
                    ))}
                  </div>

                  {isReady ? (
                    <TopicProgressSummary subjectSlug={subject.slug} topicSlug={topic.slug} />
                  ) : null}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <HiOutlineClock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{topic.durationLabel}</span>
                  </span>
                  {isReady ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0f294a] transition-colors group-hover:text-teal-700 dark:text-teal-400">
                      Start Lesson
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
      </div>
    </main>
  );
}
