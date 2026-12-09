'use client';

import { useEffect, useState } from 'react';
import { HiOutlineStar } from 'react-icons/hi';
import {
  getTopicCompletionPercent,
  getTopicProgress,
  TopicProgressRecord,
} from '@/lib/interactive-learning-progress';

export default function TopicProgressSummary({
  subjectSlug,
  topicSlug,
}: {
  subjectSlug: string;
  topicSlug: string;
}) {
  const [record, setRecord] = useState<TopicProgressRecord | null>(null);

  useEffect(() => {
    setRecord(getTopicProgress(subjectSlug, topicSlug));
  }, [subjectSlug, topicSlug]);

  if (!record || (!record.lastPlayedAt && record.starsEarned === 0)) {
    return null;
  }

  const pct = getTopicCompletionPercent(record);

  return (
    <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 dark:border-emerald-800/60 dark:bg-emerald-950/30">
      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 dark:text-emerald-300">
        <span>{record.completed ? 'Completed' : `Progress: ${pct}%`}</span>
        <span className="inline-flex items-center gap-1">
          <HiOutlineStar className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
          <span>{record.starsEarned} Stars</span>
          {record.quizBestScore > 0 ? (
            <span className="text-slate-500 dark:text-slate-400">
              · Quiz {record.quizBestScore}/{record.quizTotal}
            </span>
          ) : null}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/80 dark:bg-emerald-900/60">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
