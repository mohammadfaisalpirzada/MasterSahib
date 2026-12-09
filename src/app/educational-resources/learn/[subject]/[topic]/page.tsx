import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSubjectBySlug, getTopicBySlugs } from '@/data/interactive-learning';
import WorldOfPlantsExplorer from '../../components/WorldOfPlantsExplorer';

export default async function InteractiveTopicPage({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  const { subject: subjectSlug, topic: topicSlug } = await params;
  const subject = getSubjectBySlug(subjectSlug);
  const topic = getTopicBySlugs(subjectSlug, topicSlug);

  if (!subject || !topic) {
    notFound();
  }

  if (subject.slug === 'science' && topic.slug === 'world-of-plants') {
    return <WorldOfPlantsExplorer />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--ms-bg-main)] px-4 text-center text-slate-900 dark:text-slate-100">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#111c2e]">
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-900/30 dark:text-amber-300">
          Coming Soon
        </span>
        <h1 className="mt-3 text-2xl font-extrabold">{topic.title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{topic.description}</p>
        <Link
          href={`/educational-resources/learn/${subject.slug}`}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#0f294a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#163a66] dark:bg-teal-600"
        >
          Back to {subject.title} Topics
        </Link>
      </div>
    </main>
  );
}
