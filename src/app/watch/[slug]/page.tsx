import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ALL_CHAPTER_VIDEOS,
  getVideoBySlug,
  getWatchPath,
  getWatchUrl,
} from '@/app/class_notes/_lib/chapterVideos';
import { CopyLinkButton } from './CopyLinkButton';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return ALL_CHAPTER_VIDEOS.map((video) => ({ slug: video.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const video = getVideoBySlug(slug);
  if (!video) {
    return { title: 'Video Not Found | The Master Sahib' };
  }
  const watchUrl = getWatchUrl(video);
  const thumbnailUrl = `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`;
  return {
    title: `${video.title} | The Master Sahib`,
    description: `Watch ${video.title} (${video.classLabel}, Sindh Textbook Board) directly on The Master Sahib with complete chapter notes and solved textbook exercises.`,
    openGraph: {
      title: `${video.title} | The Master Sahib`,
      description: `Bilingual Urdu & English Video Lesson for ${video.classLabel} (Sindh Board) by The Master Sahib.`,
      url: watchUrl,
      type: 'video.other',
      images: [{ url: thumbnailUrl, width: 1280, height: 720, alt: video.title }],
    },
  };
}

export default async function WatchVideoPage({ params }: PageProps) {
  const { slug } = await params;
  const video = getVideoBySlug(slug);
  if (!video) {
    notFound();
  }

  const watchUrl = getWatchUrl(video);
  const notesHref = `/class_notes?class=${encodeURIComponent(video.classId)}&tab=notes&subject=${encodeURIComponent(video.subjectId)}&chapter=${encodeURIComponent(video.notesChapterId)}`;
  const exercisesHref = `/class_notes?class=${encodeURIComponent(video.classId)}&tab=notes&subject=${encodeURIComponent(video.subjectId)}&chapter=${encodeURIComponent(video.exercisesChapterId)}`;
  const related = ALL_CHAPTER_VIDEOS.filter((v) => v.classId === video.classId);

  return (
    <main className="min-h-screen bg-[#f6f7f9] px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Link href="/class_notes" className="font-semibold text-[#0f5132] hover:underline">
              STBB Notes
            </Link>
            <span>/</span>
            <span>{video.classLabel}</span>
          </div>
          {video.duration && (
            <span className="rounded-full bg-[#0f5132]/10 px-3 py-1 text-xs font-bold text-[#0f5132]">
              Video Lesson • {video.duration}
            </span>
          )}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="aspect-video w-full bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0`}
              title={video.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0f5132]">
              The Master Sahib Educational Series • Sindh Board
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{video.title}</h1>
            <p className="mt-2 text-sm text-slate-600">
              Direct Website Link:{' '}
              <span className="font-mono text-xs text-slate-800">{watchUrl}</span>
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={notesHref}
                className="inline-flex items-center rounded-full bg-[#0f5132] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#0b3d26]"
              >
                Read Complete Notes
              </Link>
              <Link
                href={exercisesHref}
                className="inline-flex items-center rounded-full border border-[#0f5132] bg-white px-5 py-2 text-sm font-bold text-[#0f5132] transition hover:bg-[#0f5132]/5"
              >
                Solved Textbook Exercises
              </Link>
              <CopyLinkButton url={watchUrl} />
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-[#cc0000] hover:text-[#cc0000]"
              >
                Open on YouTube
              </a>
            </div>
          </div>
        </section>

        {related.length > 1 && (
          <section className="mt-8">
            <h2 className="mb-3 text-base font-bold text-slate-900">
              More Video Lessons — {video.classLabel}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {related.map((item) => {
                const active = item.slug === video.slug;
                return (
                  <Link
                    key={item.slug}
                    href={getWatchPath(item)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 transition ${
                      active
                        ? 'border-[#0f5132] bg-[#0f5132]/5'
                        : 'border-slate-200 bg-white hover:border-[#0f5132]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {active ? 'Currently Watching' : `Watch on themastersahib.com`}
                      </p>
                    </div>
                    {item.duration && (
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {item.duration}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
