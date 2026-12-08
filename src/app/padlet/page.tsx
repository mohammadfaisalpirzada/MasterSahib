'use client';

import { useEffect, useState } from 'react';
import { HiOutlineSearch, HiOutlineX } from 'react-icons/hi';
import PageHero from '@/app/components/PageHero';

type PadletPin = {
  id: string;
  author: string;
  idea: string;
  createdAt: string;
  styleIndex: number;
};

type PadletApiResponse = {
  success: boolean;
  items?: PadletPin[];
  message?: string;
};

const cardAccents = [
  'border-t-4 border-t-[#0f294a] dark:border-t-sky-400',
  'border-t-4 border-t-teal-600 dark:border-t-teal-400',
  'border-t-4 border-t-amber-500 dark:border-t-amber-400',
  'border-t-4 border-t-slate-500 dark:border-t-slate-400',
];

const formatPinDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Just now';
  }
  const day = date.getUTCDate().toString().padStart(2, '0');
  const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const hour = date.getUTCHours().toString().padStart(2, '0');
  const minute = date.getUTCMinutes().toString().padStart(2, '0');
  return `${day} ${month} ${hour}:${minute}`;
};

const ensureUniquePadletPins = (items: PadletPin[]): PadletPin[] => {
  const seenIds = new Map<string, number>();
  return items.map((item) => {
    const count = seenIds.get(item.id) || 0;
    seenIds.set(item.id, count + 1);
    if (count === 0) return item;
    return { ...item, id: `${item.id}-${count}` };
  });
};

export default function PadletPage() {
  const [pins, setPins] = useState<PadletPin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    const loadPadlet = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/padlet', { cache: 'no-store' });
        const data = (await response.json()) as PadletApiResponse;

        if (!response.ok || !data.success || !Array.isArray(data.items)) {
          throw new Error(data.message || 'Unable to load padlet ideas.');
        }

        setPins(ensureUniquePadletPins(data.items));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load padlet ideas.');
      } finally {
        setLoading(false);
      }
    };

    void loadPadlet();
  }, []);

  const filteredPins = pins.filter((pin) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return pin.idea.toLowerCase().includes(q) || pin.author.toLowerCase().includes(q);
  });

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <PageHero
        eyebrow="The Master Sahib · Community Board"
        title="Community Idea Wall"
        description="Explore educational ideas, feature suggestions, and classroom notes shared by teachers and students."
        backHref="/"
        backLabel="Back to Home"
        meta={
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
            {pins.length} Shared Notes
          </span>
        }
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Search */}
        <div className="relative max-w-md">
          <HiOutlineSearch
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ideas or contributor names..."
            aria-label="Search community ideas"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-[#111c2e] dark:text-white"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <HiOutlineX className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-[#111c2e] dark:text-slate-400">
            Loading community notes...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        ) : filteredPins.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-[#111c2e] dark:text-slate-400">
            No matching notes found.
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPins.slice(0, visibleCount).map((pin, idx) => (
                <article
                  key={pin.id}
                  className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-[#111c2e] ${
                    cardAccents[(pin.styleIndex ?? idx) % cardAccents.length]
                  }`}
                >
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">{pin.idea}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{pin.author || 'Educator'}</span>
                    <span>{formatPinDate(pin.createdAt)}</span>
                  </div>
                </article>
              ))}
            </div>

            {filteredPins.length > visibleCount ? (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 24)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f294a] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163a66] dark:bg-teal-600 dark:hover:bg-teal-500"
                >
                  Load More Notes
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
