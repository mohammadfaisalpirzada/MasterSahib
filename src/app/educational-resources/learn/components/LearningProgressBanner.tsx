'use client';

import { useEffect, useState } from 'react';
import {
  HiOutlineCheck,
  HiOutlinePencil,
  HiOutlineSparkles,
  HiOutlineStar,
  HiOutlineUser,
} from 'react-icons/hi';
import { interactiveTopics } from '@/data/interactive-learning';
import {
  getOverallLearningStats,
  loadLearningStore,
  savePlayerName,
} from '@/lib/interactive-learning-progress';

export default function LearningProgressBanner({
  subjectSlug,
}: {
  subjectSlug?: string;
}) {
  const [playerName, setPlayerName] = useState('Young Explorer');
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [totalStars, setTotalStars] = useState(0);
  const [topicsCompleted, setTopicsCompleted] = useState(0);

  const relevantTopics = subjectSlug
    ? interactiveTopics.filter((t) => t.subjectSlug === subjectSlug)
    : interactiveTopics;
  const readyTopicsCount = relevantTopics.filter((t) => t.status === 'Ready').length;

  useEffect(() => {
    const store = loadLearningStore();
    setPlayerName(store.playerName);
    setDraftName(store.playerName);

    if (subjectSlug) {
      const subjectRecords = Object.values(store.topics).filter(
        (r) => r.subjectSlug === subjectSlug
      );
      setTotalStars(subjectRecords.reduce((sum, r) => sum + (r.starsEarned || 0), 0));
      setTopicsCompleted(subjectRecords.filter((r) => r.completed).length);
    } else {
      const stats = getOverallLearningStats(store);
      setTotalStars(stats.totalStars);
      setTopicsCompleted(stats.topicsCompleted);
    }
  }, [subjectSlug]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = savePlayerName(draftName);
    setPlayerName(updated.playerName);
    setDraftName(updated.playerName);
    setEditing(false);
  };

  return (
    <section className="mb-8 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-800/70 dark:bg-[#111c2e]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <HiOutlineUser className="h-6 w-6" aria-hidden="true" />
          </span>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Player Record (Saved on This Device)
            </div>

            {editing ? (
              <form onSubmit={handleSaveName} className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={28}
                  placeholder="Enter your name"
                  aria-label="Player name"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  autoFocus
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <HiOutlineCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save</span>
                </button>
              </form>
            ) : (
              <div className="mt-0.5 flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {playerName}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(playerName);
                    setEditing(true);
                  }}
                  title="Edit player name"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                >
                  <HiOutlinePencil className="h-3 w-3" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 dark:border-amber-800/60 dark:bg-amber-950/40">
            <HiOutlineStar className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
            <div>
              <div className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
                Stars Earned
              </div>
              <div className="text-base font-extrabold leading-tight text-slate-900 dark:text-white">
                {totalStars}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 dark:border-emerald-800/60 dark:bg-emerald-950/40">
            <HiOutlineSparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <div>
              <div className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                Completed
              </div>
              <div className="text-base font-extrabold leading-tight text-slate-900 dark:text-white">
                {topicsCompleted} / {readyTopicsCount}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
