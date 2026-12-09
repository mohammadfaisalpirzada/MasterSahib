'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineLightBulb,
  HiOutlineRefresh,
  HiOutlineSparkles,
  HiOutlineStar,
  HiOutlineVolumeUp,
} from 'react-icons/hi';

import {
  getTopicCompletionPercent,
  getTopicProgress,
  loadLearningStore,
  resetTopicProgress,
  TopicProgressRecord,
  updateTopicProgress,
} from '@/lib/interactive-learning-progress';
import { speakNaturalEnglish, stopSpeaking } from '@/lib/natural-speech';

type TabId = 'flashcards' | 'qa' | 'arena' | 'quiz';

interface GlossaryItem {
  id: number;
  term: string;
  definition: string;
  color: string;
  badge: string;
  illustration: React.ReactNode;
}

interface SortingClue {
  text: string;
  target: 'stem' | 'trunk';
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

const glossaryData: GlossaryItem[] = [
  {
    id: 1,
    term: 'Plant',
    definition: 'A living thing that grows in the soil and has leaves, stems, and roots.',
    color: 'from-emerald-500 to-green-600',
    badge: 'bg-emerald-100 text-emerald-900',
    illustration: (
      <svg viewBox="0 0 100 100" className="h-24 w-24">
        <ellipse cx="50" cy="82" rx="34" ry="8" fill="#795548" />
        <path
          d="M50 82 C44 90, 34 93, 28 96 M50 82 C56 90, 66 93, 72 96"
          stroke="#d7ccc8"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M50 80 L50 30" stroke="#1b5e20" strokeWidth="5" strokeLinecap="round" />
        <path
          d="M50 56 C30 56, 24 40, 38 36 C46 34, 50 46, 50 56 Z"
          fill="#a5d6a7"
          stroke="#1b5e20"
          strokeWidth="2"
        />
        <path
          d="M50 46 C70 46, 76 30, 62 26 C54 24, 50 36, 50 46 Z"
          fill="#c8e6c9"
          stroke="#1b5e20"
          strokeWidth="2"
        />
        <circle cx="50" cy="24" r="10" fill="#ffca28" stroke="#f57f17" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 2,
    term: 'Seed',
    definition: 'The part of a plant that can grow into a new plant.',
    color: 'from-amber-500 to-orange-500',
    badge: 'bg-amber-100 text-amber-900',
    illustration: (
      <svg viewBox="0 0 100 100" className="h-24 w-24">
        <ellipse cx="50" cy="84" rx="30" ry="6" fill="rgba(0,0,0,0.12)" />
        <path
          d="M50 22 C70 40, 74 68, 50 78 C26 68, 30 40, 50 22 Z"
          fill="#8d6e63"
          stroke="#4e342e"
          strokeWidth="3"
        />
        <path
          d="M50 32 C60 44, 62 60, 50 68"
          stroke="#d7ccc8"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="43" cy="52" r="2.5" fill="#fff" />
        <circle cx="57" cy="52" r="2.5" fill="#fff" />
        <path
          d="M45 58 Q50 63 55 58"
          stroke="#fff"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 3,
    term: 'Leaf',
    definition: 'The green part of the plant that makes food.',
    color: 'from-lime-500 to-emerald-600',
    badge: 'bg-lime-100 text-lime-900',
    illustration: (
      <svg viewBox="0 0 100 100" className="h-24 w-24">
        <path
          d="M22 78 C22 36, 54 18, 82 20 C80 52, 62 80, 22 78 Z"
          fill="#66bb6a"
          stroke="#1b5e20"
          strokeWidth="3"
        />
        <path d="M16 84 L72 28" stroke="#1b5e20" strokeWidth="3.5" strokeLinecap="round" />
        <path
          d="M40 60 L38 44 M54 46 L52 32 M44 56 L60 58 M56 44 L70 46"
          stroke="#2e7d32"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 4,
    term: 'Tree',
    definition: 'A big plant with a strong trunk.',
    color: 'from-teal-500 to-emerald-700',
    badge: 'bg-teal-100 text-teal-900',
    illustration: (
      <svg viewBox="0 0 100 100" className="h-24 w-24">
        <rect
          x="42"
          y="52"
          width="16"
          height="36"
          rx="3"
          fill="#6d4c41"
          stroke="#3e2723"
          strokeWidth="2.5"
        />
        <circle cx="50" cy="36" r="24" fill="#2e7d32" />
        <circle cx="33" cy="44" r="16" fill="#43a047" />
        <circle cx="67" cy="44" r="16" fill="#43a047" />
        <circle cx="50" cy="24" r="15" fill="#66bb6a" />
      </svg>
    ),
  },
  {
    id: 5,
    term: 'Sprout',
    definition: 'A new plant that comes out of a seed.',
    color: 'from-green-500 to-teal-600',
    badge: 'bg-green-100 text-green-900',
    illustration: (
      <svg viewBox="0 0 100 100" className="h-24 w-24">
        <ellipse cx="50" cy="82" rx="32" ry="7" fill="#6d4c41" />
        <ellipse
          cx="50"
          cy="76"
          rx="12"
          ry="8"
          fill="#a1887f"
          stroke="#4e342e"
          strokeWidth="2"
        />
        <path d="M50 72 C50 56, 50 46, 50 36" stroke="#2e7d32" strokeWidth="4.5" strokeLinecap="round" />
        <path
          d="M50 48 C34 48, 30 34, 40 30 C46 28, 50 38, 50 48 Z"
          fill="#81c784"
          stroke="#1b5e20"
          strokeWidth="2"
        />
        <path
          d="M50 40 C66 40, 70 26, 60 22 C54 20, 50 30, 50 40 Z"
          fill="#a5d6a7"
          stroke="#1b5e20"
          strokeWidth="2"
        />
      </svg>
    ),
  },
];

const sortingClues: SortingClue[] = [
  { text: 'Small in size', target: 'stem' },
  { text: 'Huge in size', target: 'trunk' },
  { text: 'Thin, soft, and green', target: 'stem' },
  { text: 'Thick, hard, and strong', target: 'trunk' },
  { text: 'Sends water and food from the roots to the leaves', target: 'stem' },
  { text: 'Helps the tree to stand firm', target: 'trunk' },
  { text: 'Present in plants', target: 'stem' },
  { text: 'Present only in trees', target: 'trunk' },
];

const quizQuestions: QuizQuestion[] = [
  {
    question: 'Which green part of a plant makes food?',
    options: ['Root', 'Leaf', 'Seed', 'Trunk'],
    correct: 1,
    explanation: 'A leaf is the green part of the plant that makes food.',
  },
  {
    question: 'How do roots help a plant?',
    options: [
      'They make flowers bloom',
      'They hold the plant in the ground and take in water and minerals like a straw',
      'They count the age of the plant',
      'They turn into seeds',
    ],
    correct: 1,
    explanation: 'Roots anchor the plant in soil and drink up water and minerals like a straw.',
  },
  {
    question: 'How can we tell the age of a tree?',
    options: [
      'By measuring its leaves',
      'By counting its branches',
      'By counting the rings inside its bark',
      'By weighing its seeds',
    ],
    correct: 2,
    explanation: 'Each year a tree grows a new ring inside its bark.',
  },
  {
    question: 'Which statement is TRUE about a trunk?',
    options: [
      'It is thin, soft, and green',
      'It is small in size',
      'It is thick, hard, strong, and present only in trees',
      'It is found in small herbs like mint',
    ],
    correct: 2,
    explanation: 'A trunk is huge, thick, hard, and strong, and is present only in trees.',
  },
  {
    question: 'What are herbs? Pick two examples.',
    options: [
      'Big trees like Oak and Pine',
      'Small plants with soft green stems like Mint and Coriander',
      'Hard seeds like Coconut and Walnut',
      'Underground roots like Carrot and Radish',
    ],
    correct: 1,
    explanation: 'Herbs are small plants with soft green stems and few branches, such as mint and coriander.',
  },
];

export default function WorldOfPlantsExplorer() {
  const [activeTab, setActiveTab] = useState<TabId>('flashcards');
  const [playerName, setPlayerName] = useState('Young Explorer');
  const [stars, setStars] = useState(0);
  const [progressRecord, setProgressRecord] = useState<TopicProgressRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Flashcards state
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [learnedTerms, setLearnedTerms] = useState<Set<string>>(() => new Set());

  // Q&A state
  const [openQAs, setOpenQAs] = useState<number[]>([]);
  const [openedQASet, setOpenedQASet] = useState<Set<number>>(() => new Set());
  const [treeRingsCount, setTreeRingsCount] = useState(4);

  // Sorting Mini-Game state
  const [sortIndex, setSortIndex] = useState(0);
  const [sortScore, setSortScore] = useState(0);

  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Hydrate saved progress & player record from localStorage
  useEffect(() => {
    const store = loadLearningStore();
    setPlayerName(store.playerName);
    const saved = getTopicProgress('science', 'world-of-plants');
    setProgressRecord(saved);
    setStars(saved.starsEarned);
    setLearnedTerms(new Set(saved.learnedTerms));
    setOpenedQASet(new Set(saved.openedQAs));
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      stopSpeaking();
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const addStars = useCallback(
    (amount: number, reason: string) => {
      setStars((prev) => prev + amount);
      const updated = updateTopicProgress('science', 'world-of-plants', (cur) => ({
        ...cur,
        starsEarned: cur.starsEarned + amount,
      }));
      setProgressRecord(updated);
      showToast(`+${amount} Star${amount > 1 ? 's' : ''}! ${reason}`);
    },
    [showToast]
  );

  const speakText = useCallback(
    (text: string) => {
      speakNaturalEnglish(text, () => {
        showToast('Voice narration is not supported on this browser.');
      });
    },
    [showToast]
  );

  // Flashcard handlers
  const handleFlipCard = (item: GlossaryItem) => {
    setFlippedIds((prev) =>
      prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
    );
    if (!learnedTerms.has(item.term)) {
      const nextTerms = new Set(learnedTerms);
      nextTerms.add(item.term);
      setLearnedTerms(nextTerms);
      const updated = updateTopicProgress('science', 'world-of-plants', (cur) => ({
        ...cur,
        learnedTerms: Array.from(new Set([...cur.learnedTerms, item.term])),
      }));
      setProgressRecord(updated);
      addStars(1, `Learned "${item.term}"!`);
    }
  };

  const handleFlipAll = () => {
    if (flippedIds.length === glossaryData.length) {
      setFlippedIds([]);
    } else {
      setFlippedIds(glossaryData.map((g) => g.id));
    }
  };

  // Q&A handlers
  const handleToggleQA = (num: number) => {
    setOpenQAs((prev) =>
      prev.includes(num) ? prev.filter((id) => id !== num) : [...prev, num]
    );
    if (!openedQASet.has(num)) {
      const nextQAs = new Set(openedQASet);
      nextQAs.add(num);
      setOpenedQASet(nextQAs);
      const updated = updateTopicProgress('science', 'world-of-plants', (cur) => ({
        ...cur,
        openedQAs: Array.from(new Set([...cur.openedQAs, num])),
      }));
      setProgressRecord(updated);
      addStars(1, `Explored Question ${num}!`);
    }
  };

  const handleChangeTreeRings = (delta: number) => {
    const next = treeRingsCount + delta;
    if (next < 1 || next > 20) {
      showToast(next < 1 ? 'A tree must have at least 1 ring.' : 'Maximum 20 rings reached.');
      return;
    }
    setTreeRingsCount(next);
  };

  // Sorting Game handlers
  const handleSortAnswer = (choice: 'stem' | 'trunk') => {
    const clue = sortingClues[sortIndex];
    if (!clue) return;
    let nextScore = sortScore;
    if (choice === clue.target) {
      nextScore = sortScore + 1;
      setSortScore(nextScore);
      addStars(1, 'Correct match!');
    } else {
      showToast(`That clue describes a ${clue.target.toUpperCase()}.`);
    }
    const nextIndex = sortIndex + 1;
    setSortIndex(nextIndex);
    if (nextIndex >= sortingClues.length || nextScore > (progressRecord?.sortingBestScore ?? 0)) {
      const updated = updateTopicProgress('science', 'world-of-plants', (cur) => ({
        ...cur,
        sortingTotal: sortingClues.length,
        sortingBestScore: Math.max(cur.sortingBestScore, nextScore),
      }));
      setProgressRecord(updated);
    }
  };

  const handleResetSortingGame = () => {
    setSortIndex(0);
    setSortScore(0);
  };

  // Quiz handlers
  const handleSelectQuizOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const q = quizQuestions[currentQuizIndex];
    let nextScore = quizScore;
    if (idx === q.correct) {
      nextScore = quizScore + 1;
      setQuizScore(nextScore);
      addStars(2, 'Quiz question right!');
    }
    const isLast = currentQuizIndex === quizQuestions.length - 1;
    const updated = updateTopicProgress('science', 'world-of-plants', (cur) => ({
      ...cur,
      quizTotal: quizQuestions.length,
      quizBestScore: Math.max(cur.quizBestScore, nextScore),
      quizAttempts: isLast ? cur.quizAttempts + 1 : cur.quizAttempts,
      completed: isLast ? true : cur.completed,
    }));
    setProgressRecord(updated);
  };

  const handleNextQuizQuestion = () => {
    setSelectedOption(null);
    setCurrentQuizIndex((prev) => prev + 1);
  };

  const handleRestartQuiz = () => {
    setCurrentQuizIndex(0);
    setQuizScore(0);
    setSelectedOption(null);
  };

  const handleResetAllProgress = () => {
    const fresh = resetTopicProgress('science', 'world-of-plants');
    setProgressRecord(fresh);
    setStars(0);
    setFlippedIds([]);
    setLearnedTerms(new Set());
    setOpenQAs([]);
    setOpenedQASet(new Set());
    setSortIndex(0);
    setSortScore(0);
    setCurrentQuizIndex(0);
    setQuizScore(0);
    setSelectedOption(null);
    showToast('Progress reset for this lesson.');
  };

  const completionPct = progressRecord
    ? getTopicCompletionPercent(progressRecord, glossaryData.length, 4)
    : 0;

  // Tree rings geometry
  const ringRadii = Array.from({ length: treeRingsCount }, (_, index) => {
    const i = index + 1;
    return 11 + (70 - 11) * (i / Math.max(treeRingsCount, 1));
  });

  const currentQuestion = quizQuestions[currentQuizIndex];
  const isQuizFinished = currentQuizIndex >= quizQuestions.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50 via-lime-50/70 to-amber-50/60 pb-16 text-slate-800">
      {/* Header Banner */}
      <header className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-r from-emerald-600 via-green-500 to-teal-600 px-4 pb-8 pt-6 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-300/30 blur-xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 h-52 w-52 rounded-full bg-lime-300/20 blur-xl" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="mb-4">
            <Link
              href="/educational-resources/learn/science"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <HiOutlineArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Science Topics</span>
            </Link>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border-4 border-white/80 bg-amber-300 shadow-md sm:h-20 sm:w-20">
                <svg viewBox="0 0 64 64" className="h-12 w-12">
                  <ellipse cx="32" cy="54" rx="18" ry="5" fill="#795548" />
                  <path
                    d="M32 52 C32 40, 32 32, 32 24"
                    stroke="#2e7d32"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M32 34 C20 34, 16 22, 24 18 C30 16, 32 26, 32 34 Z"
                    fill="#66bb6a"
                    stroke="#1b5e20"
                    strokeWidth="2"
                  />
                  <path
                    d="M32 28 C44 28, 48 16, 40 12 C34 10, 32 20, 32 28 Z"
                    fill="#81c784"
                    stroke="#1b5e20"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <div>
                <span className="mb-1 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-100 backdrop-blur-sm">
                  Primary Science • Nature Lesson
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight drop-shadow-sm sm:text-4xl md:text-5xl">
                  World of Plants!
                </h1>
                <p className="mt-0.5 text-sm font-semibold text-emerald-50 sm:text-base">
                  Flip cards, count tree rings, sort stems &amp; win stars!
                </p>
              </div>
            </div>

            {/* Score & Listen Pill */}
            <div className="flex items-center gap-3 rounded-3xl border-2 border-amber-300 bg-white/95 px-5 py-3 text-emerald-900 shadow-md">
              <div className="flex items-center gap-2">
                <HiOutlineStar className="h-7 w-7 fill-amber-400 text-amber-500" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-extrabold uppercase leading-none text-emerald-600">
                    Stars Earned
                  </div>
                  <div className="text-2xl font-extrabold leading-tight text-emerald-950">{stars}</div>
                </div>
              </div>
              <div className="mx-1 h-8 w-[2px] bg-emerald-100" />
              <button
                type="button"
                onClick={() =>
                  speakText('Welcome to the World of Plants! Tap any tab to explore, play, and learn.')
                }
                title="Listen to welcome message"
                className="flex items-center gap-1.5 rounded-2xl bg-amber-100 px-3 py-2 text-sm font-bold text-amber-900 transition hover:bg-amber-200 active:scale-95"
              >
                <HiOutlineVolumeUp className="h-5 w-5" aria-hidden="true" />
                <span className="hidden sm:inline">Listen</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto mt-6 max-w-5xl px-4">
        {/* Saved Player Progress Bar */}
        <div className="mb-5 rounded-2xl border border-emerald-200 bg-white/90 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-emerald-900 sm:text-sm">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-900">
                Player: {playerName}
              </span>
              <span>Progress: {completionPct}%</span>
              <span className="text-slate-400">•</span>
              <span>Cards: {learnedTerms.size}/{glossaryData.length}</span>
              <span className="text-slate-400">•</span>
              <span>Q&amp;A: {openedQASet.size}/4</span>
              <span className="text-slate-400">•</span>
              <span>Best Quiz: {progressRecord?.quizBestScore ?? 0}/{quizQuestions.length}</span>
            </div>
            {stars > 0 || completionPct > 0 ? (
              <button
                type="button"
                onClick={handleResetAllProgress}
                className="self-start text-xs font-bold text-slate-500 underline-offset-2 hover:text-rose-600 hover:underline sm:self-auto"
              >
                Reset Progress
              </button>
            ) : null}
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400 transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav aria-label="Learning Modes" className="mb-8 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4">
          {(
            [
              { id: 'flashcards', label: '1. Word Cards' },
              { id: 'qa', label: '2. Q&A Explorer' },
              { id: 'arena', label: '3. Stem vs Trunk' },
              { id: 'quiz', label: '4. Star Quiz' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-base font-bold transition-all duration-200 sm:text-lg ${
                  active
                    ? 'scale-[1.02] bg-amber-400 text-emerald-950 shadow-md ring-4 ring-amber-200'
                    : 'border-2 border-emerald-200 bg-white/90 text-emerald-800 shadow-sm hover:bg-white'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* SECTION 1: GLOSSARY FLASHCARDS */}
        {activeTab === 'flashcards' ? (
          <section>
            <div className="mb-6 flex flex-col items-center justify-between gap-4 rounded-3xl border-2 border-emerald-200 bg-white/85 p-5 shadow-sm backdrop-blur-sm sm:flex-row sm:p-6">
              <div>
                <h2 className="text-2xl font-bold text-emerald-900 sm:text-3xl">Plant Glossary Cards</h2>
                <p className="text-sm font-semibold text-emerald-700 sm:text-base">
                  Tap any card to flip it around and discover what each plant word means!
                </p>
              </div>
              <button
                type="button"
                onClick={handleFlipAll}
                className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-100 px-4 py-2.5 text-sm font-bold text-emerald-900 transition hover:bg-emerald-200 active:scale-95"
              >
                <HiOutlineRefresh className="h-4 w-4" aria-hidden="true" />
                <span>Flip All Cards</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {glossaryData.map((item) => {
                const isFlipped = flippedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => handleFlipCard(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleFlipCard(item);
                      }
                    }}
                    className="group h-72 cursor-pointer select-none [perspective:1000px]"
                  >
                    <div
                      className={`relative h-full w-full rounded-[1.75rem] shadow-md transition-transform duration-500 [transform-style:preserve-3d] ${
                        isFlipped ? '[transform:rotateY(180deg)]' : ''
                      }`}
                    >
                      {/* FRONT */}
                      <div className="absolute inset-0 flex flex-col items-center justify-between rounded-[1.75rem] border-4 border-emerald-200 bg-white p-6 transition-colors [backface-visibility:hidden] group-hover:border-amber-400">
                        <div className="flex w-full items-center justify-between">
                          <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${item.badge}`}>
                            Word #{item.id}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakText(`${item.term}. ${item.definition}`);
                            }}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-900 transition hover:bg-amber-200"
                            title="Pronounce word"
                            aria-label={`Pronounce ${item.term}`}
                          >
                            <HiOutlineVolumeUp className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="my-1 transition-transform group-hover:scale-105">
                          {item.illustration}
                        </div>
                        <div className="text-center">
                          <h3 className="text-3xl font-extrabold text-emerald-950">{item.term}</h3>
                          <span className="text-xs font-bold text-emerald-600">Tap to flip</span>
                        </div>
                      </div>

                      {/* BACK */}
                      <div
                        className={`absolute inset-0 flex flex-col items-center justify-between rounded-[1.75rem] border-4 border-white bg-gradient-to-br ${item.color} p-6 text-center text-white shadow-inner [backface-visibility:hidden] [transform:rotateY(180deg)]`}
                      >
                        <span className="rounded-full bg-white/25 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                          {item.term}
                        </span>
                        <p className="text-lg font-extrabold leading-snug drop-shadow-sm sm:text-xl">
                          &ldquo;{item.definition}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(`${item.term}: ${item.definition}`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-1.5 text-sm font-bold text-emerald-950 shadow transition hover:bg-amber-100"
                        >
                          <HiOutlineVolumeUp className="h-4 w-4" aria-hidden="true" />
                          <span>Listen Again</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* SECTION 2: Q&A EXPLORER + TREE RING COUNTER */}
        {activeTab === 'qa' ? (
          <section className="space-y-5">
            <div className="rounded-3xl border-2 border-emerald-200 bg-white/85 p-5 shadow-sm backdrop-blur-sm sm:p-6">
              <h2 className="text-2xl font-bold text-emerald-900 sm:text-3xl">
                Questions &amp; Answers Explorer
              </h2>
              <p className="text-sm font-semibold text-emerald-700 sm:text-base">
                Tap each question card to reveal the answer, listen aloud, and try the interactive Tree Ring Counter!
              </p>
            </div>

            {/* Q1 */}
            <div className="overflow-hidden rounded-3xl border-2 border-emerald-200 bg-white shadow-md">
              <button
                type="button"
                onClick={() => handleToggleQA(1)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-emerald-50/60 sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-xl font-extrabold text-emerald-950 shadow-sm">
                    Q1
                  </span>
                  <h3 className="text-lg font-bold text-emerald-950 sm:text-xl">
                    How do roots help a plant?
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800">
                  {openQAs.includes(1) ? '−' : '+'}
                </span>
              </button>
              {openQAs.includes(1) ? (
                <div className="border-t border-emerald-100 bg-gradient-to-r from-amber-50/50 to-emerald-50/40 px-5 pb-6 pt-4 sm:px-6">
                  <div className="flex flex-col items-center gap-5 md:flex-row">
                    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-amber-300 bg-amber-100 p-2">
                      <svg viewBox="0 0 100 100" className="h-full w-full">
                        <rect x="5" y="45" width="90" height="50" rx="8" fill="#8d6e63" />
                        <path d="M50 45 L50 15" stroke="#2e7d32" strokeWidth="5" strokeLinecap="round" />
                        <path d="M50 28 C35 28, 32 14, 42 12 C48 12, 50 20, 50 28 Z" fill="#66bb6a" />
                        <path d="M50 24 C65 24, 68 10, 58 8 C52 8, 50 16, 50 24 Z" fill="#81c784" />
                        <path
                          d="M50 45 C45 60, 30 70, 22 85 M50 45 C50 65, 48 75, 45 90 M50 45 C58 60, 70 72, 78 86"
                          stroke="#ffe082"
                          strokeWidth="3.5"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <circle cx="28" cy="65" r="3" fill="#29b6f6" />
                        <circle cx="68" cy="68" r="3" fill="#29b6f6" />
                        <circle cx="48" cy="72" r="3" fill="#29b6f6" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-base font-bold leading-relaxed text-slate-800 sm:text-lg">
                        <span className="font-extrabold text-emerald-700">Answer:</span> Roots hold the plant in the ground and take in water and food (minerals) from the soil like a straw.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            'Roots hold the plant in the ground and take in water and food minerals from the soil like a straw.'
                          )
                        }
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                      >
                        <HiOutlineVolumeUp className="h-4 w-4" aria-hidden="true" />
                        <span>Read Answer</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Q2 */}
            <div className="overflow-hidden rounded-3xl border-2 border-emerald-200 bg-white shadow-md">
              <button
                type="button"
                onClick={() => handleToggleQA(2)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-emerald-50/60 sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-xl font-extrabold text-white shadow-sm">
                    Q2
                  </span>
                  <h3 className="text-lg font-bold text-emerald-950 sm:text-xl">
                    Why is planting more trees important for the environment?
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800">
                  {openQAs.includes(2) ? '−' : '+'}
                </span>
              </button>
              {openQAs.includes(2) ? (
                <div className="border-t border-emerald-100 bg-gradient-to-r from-emerald-50/60 to-teal-50/50 px-5 pb-6 pt-4 sm:px-6">
                  <div className="flex flex-col items-center gap-5 md:flex-row">
                    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-sky-300 bg-sky-100 p-2">
                      <svg viewBox="0 0 100 100" className="h-full w-full">
                        <circle cx="50" cy="52" r="34" fill="#4fc3f7" stroke="#0288d1" strokeWidth="2" />
                        <path d="M32 38 Q42 30 50 38 T68 42 Q64 58 50 56 T32 38 Z" fill="#66bb6a" />
                        <path d="M40 64 Q52 60 60 70 Q48 78 40 64 Z" fill="#81c784" />
                        <rect x="47" y="10" width="6" height="10" fill="#6d4c41" />
                        <circle cx="50" cy="8" r="8" fill="#2e7d32" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-base font-bold leading-relaxed text-slate-800 sm:text-lg">
                        <span className="font-extrabold text-emerald-700">Answer:</span> Planting more trees is important because they take in carbon dioxide, cut down pollution, and keep the temperature cool.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
                          Absorbs Carbon Dioxide
                        </span>
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                          Cuts Pollution
                        </span>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                          Keeps Earth Cool
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            'Planting more trees is important because they take in carbon dioxide, cut down pollution, and keep the temperature cool.'
                          )
                        }
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                      >
                        <HiOutlineVolumeUp className="h-4 w-4" aria-hidden="true" />
                        <span>Read Answer</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Q3 + Interactive Tree Ring Counter */}
            <div className="overflow-hidden rounded-3xl border-2 border-amber-300 bg-white shadow-md">
              <button
                type="button"
                onClick={() => handleToggleQA(3)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-amber-50/50 sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-xl font-extrabold text-white shadow-sm">
                    Q3
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-emerald-950 sm:text-xl">
                      How can we tell the age of a tree?
                    </h3>
                    <span className="text-xs font-extrabold uppercase tracking-wide text-amber-700">
                      Includes Interactive Tree-Ring Counter
                    </span>
                  </div>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xl font-bold text-amber-900">
                  {openQAs.includes(3) ? '−' : '+'}
                </span>
              </button>
              {openQAs.includes(3) ? (
                <div className="border-t border-amber-200 bg-amber-50/40 px-5 pb-6 pt-4 sm:px-6">
                  <p className="mb-4 text-base font-bold leading-relaxed text-slate-800 sm:text-lg">
                    <span className="font-extrabold text-amber-800">Answer:</span> Each year a tree grows a new ring inside its bark, so we can tell its age by counting these rings.
                  </p>
                  <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border-2 border-amber-300 bg-white p-4 sm:flex-row sm:p-5">
                    <div className="flex items-center justify-center">
                      <svg viewBox="0 0 180 180" className="h-44 w-44 drop-shadow">
                        <circle cx="90" cy="90" r="84" fill="#5d4037" />
                        <circle cx="90" cy="90" r="76" fill="#ffe0b2" />
                        {ringRadii.map((r, index) => (
                          <circle
                            key={index}
                            cx="90"
                            cy="90"
                            r={r}
                            fill="none"
                            stroke={(index + 1) % 2 === 0 ? '#a1887f' : '#8d6e63'}
                            strokeWidth={treeRingsCount > 12 ? 1.6 : 2.4}
                          />
                        ))}
                        <circle cx="90" cy="90" r="5" fill="#8d6e63" />
                      </svg>
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <span className="mb-1 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                        INTERACTIVE TREE LAB
                      </span>
                      <h4 className="text-xl font-bold text-amber-950">Grow &amp; Count Tree Rings!</h4>
                      <p className="mt-1 text-sm font-semibold text-slate-600">
                        Tap <strong>+ Add 1 Year</strong> to see a new growth ring appear inside the bark.
                      </p>
                      <div className="my-3 inline-flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2">
                        <span className="text-sm font-bold text-emerald-800">Tree Age:</span>
                        <span className="text-2xl font-extrabold text-emerald-700">
                          {treeRingsCount} {treeRingsCount === 1 ? 'Year' : 'Years'} Old
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                        <button
                          type="button"
                          onClick={() => handleChangeTreeRings(1)}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
                        >
                          + Add 1 Year
                        </button>
                        <button
                          type="button"
                          onClick={() => handleChangeTreeRings(-1)}
                          className="rounded-xl bg-amber-200 px-4 py-2 text-sm font-bold text-amber-950 transition hover:bg-amber-300 active:scale-95"
                        >
                          - Remove 1 Year
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Q4 */}
            <div className="overflow-hidden rounded-3xl border-2 border-emerald-200 bg-white shadow-md">
              <button
                type="button"
                onClick={() => handleToggleQA(4)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-emerald-50/60 sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-500 text-xl font-extrabold text-white shadow-sm">
                    Q4
                  </span>
                  <h3 className="text-lg font-bold text-emerald-950 sm:text-xl">
                    What are herbs? Give two examples.
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800">
                  {openQAs.includes(4) ? '−' : '+'}
                </span>
              </button>
              {openQAs.includes(4) ? (
                <div className="border-t border-emerald-100 bg-gradient-to-r from-teal-50/50 to-lime-50/50 px-5 pb-6 pt-4 sm:px-6">
                  <div className="flex flex-col items-center gap-5 md:flex-row">
                    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-lime-300 bg-lime-100 p-2">
                      <svg viewBox="0 0 100 100" className="h-full w-full">
                        <polygon points="30,65 70,65 64,90 36,90" fill="#d84315" />
                        <rect x="27" y="60" width="46" height="7" rx="3" fill="#bf360c" />
                        <path
                          d="M44 60 Q40 42 35 26"
                          stroke="#43a047"
                          strokeWidth="3"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <path
                          d="M56 60 Q60 40 65 24"
                          stroke="#43a047"
                          strokeWidth="3"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <ellipse cx="33" cy="36" rx="8" ry="5" transform="rotate(-25 33 36)" fill="#66bb6a" />
                        <ellipse cx="45" cy="32" rx="8" ry="5" transform="rotate(20 45 32)" fill="#81c784" />
                        <ellipse cx="66" cy="34" rx="8" ry="5" transform="rotate(25 66 34)" fill="#66bb6a" />
                        <ellipse cx="55" cy="26" rx="8" ry="5" transform="rotate(-20 55 26)" fill="#81c784" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-base font-bold leading-relaxed text-slate-800 sm:text-lg">
                        <span className="font-extrabold text-teal-700">Answer:</span> Herbs are small plants with soft green stems and few branches.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2.5">
                        <span className="rounded-2xl border border-emerald-300 bg-emerald-100 px-3.5 py-1.5 text-sm font-extrabold text-emerald-950">
                          Example 1: Mint
                        </span>
                        <span className="rounded-2xl border border-lime-300 bg-lime-100 px-3.5 py-1.5 text-sm font-extrabold text-lime-950">
                          Example 2: Coriander
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            'Herbs are small plants with soft green stems and few branches. Examples: Mint and Coriander.'
                          )
                        }
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-1.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
                      >
                        <HiOutlineVolumeUp className="h-4 w-4" aria-hidden="true" />
                        <span>Read Answer</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* SECTION 3: STEM VS TRUNK ARENA */}
        {activeTab === 'arena' ? (
          <section className="space-y-6">
            <div className="rounded-3xl border-2 border-emerald-200 bg-white/90 p-5 shadow-md sm:p-7">
              <div className="mx-auto mb-6 max-w-2xl text-center">
                <span className="mb-1 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  Spot the Difference
                </span>
                <h2 className="text-2xl font-bold text-emerald-950 sm:text-3xl">
                  Stem vs. Trunk Comparison
                </h2>
                <p className="mt-1 text-sm font-semibold text-slate-600 sm:text-base">
                  Compare how a small plant&apos;s stem is different from a giant tree&apos;s trunk!
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* STEM */}
                <div className="rounded-3xl border-2 border-lime-400 bg-gradient-to-b from-lime-50 to-emerald-50 p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-4 border-b border-lime-200 pb-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-lime-300 bg-white p-2">
                      <svg viewBox="0 0 64 64" className="h-12 w-12">
                        <path d="M32 58 L32 16" stroke="#43a047" strokeWidth="4" strokeLinecap="round" />
                        <path d="M32 38 C20 38, 18 26, 26 24 C30 24, 32 32, 32 38 Z" fill="#7cb342" />
                        <path d="M32 28 C44 28, 46 16, 38 14 C34 14, 32 22, 32 28 Z" fill="#9ccc65" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-emerald-900">Stem</h3>
                      <p className="text-xs font-extrabold uppercase text-emerald-700">Found in small plants</p>
                    </div>
                  </div>
                  <ul className="space-y-3 text-sm font-bold text-slate-800 sm:text-base">
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-emerald-600">1.</span>
                      <span><strong>Size:</strong> Small in size.</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-emerald-600">2.</span>
                      <span><strong>Look &amp; Feel:</strong> Thin, soft, and green.</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-emerald-600">3.</span>
                      <span><strong>Job:</strong> Sends water and food from the roots to the leaves.</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-emerald-600">4.</span>
                      <span><strong>Where:</strong> Present in plants.</span>
                    </li>
                  </ul>
                </div>

                {/* TRUNK */}
                <div className="rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-amber-50 to-orange-50 p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-4 border-b border-amber-200 pb-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-300 bg-white p-2">
                      <svg viewBox="0 0 64 64" className="h-12 w-12">
                        <path d="M22 58 L25 22 L39 22 L42 58 Z" fill="#6d4c41" />
                        <path d="M28 58 L29 28 M35 58 L35 25" stroke="#4e342e" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="32" cy="18" r="14" fill="#2e7d32" />
                        <circle cx="22" cy="22" r="9" fill="#388e3c" />
                        <circle cx="42" cy="22" r="9" fill="#388e3c" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-amber-950">Trunk</h3>
                      <p className="text-xs font-extrabold uppercase text-amber-800">Found only in trees</p>
                    </div>
                  </div>
                  <ul className="space-y-3 text-sm font-bold text-slate-800 sm:text-base">
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-amber-700">1.</span>
                      <span><strong>Size:</strong> Huge in size.</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-amber-700">2.</span>
                      <span><strong>Look &amp; Feel:</strong> Thick, hard, and strong.</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-amber-700">3.</span>
                      <span><strong>Job:</strong> Helps the tree to stand firm.</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3">
                      <span className="font-extrabold text-amber-700">4.</span>
                      <span><strong>Where:</strong> Present only in trees.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Sorting Mini-Game */}
            <div className="rounded-3xl border-4 border-amber-300 bg-gradient-to-br from-emerald-800 to-teal-900 p-5 text-white shadow-lg sm:p-7">
              <div className="mb-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
                <div>
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold uppercase text-emerald-950">
                    Mini-Game Challenge
                  </span>
                  <h3 className="mt-1 text-2xl font-bold">Sort the Clues: Stem or Trunk?</h3>
                  <p className="text-sm font-semibold text-emerald-100">
                    Read the clue below, then choose whether it belongs to a <strong>Stem</strong> or a{' '}
                    <strong>Trunk</strong>!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetSortingGame}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/25"
                >
                  <HiOutlineRefresh className="h-4 w-4" aria-hidden="true" />
                  <span>Restart Game</span>
                </button>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 text-center backdrop-blur-sm">
                {sortIndex >= sortingClues.length ? (
                  <div className="py-4">
                    <HiOutlineSparkles className="mx-auto mb-2 h-12 w-12 text-amber-300" aria-hidden="true" />
                    <h4 className="text-2xl font-bold text-amber-300">Awesome Sorting!</h4>
                    <p className="mt-1 font-semibold text-emerald-100">
                      You sorted {sortScore} out of {sortingClues.length} clues correctly!
                    </p>
                    <button
                      type="button"
                      onClick={handleResetSortingGame}
                      className="mt-4 rounded-2xl bg-amber-400 px-6 py-2.5 font-bold text-emerald-950 shadow transition hover:bg-amber-300"
                    >
                      Play Again
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      Clue {sortIndex + 1} of {sortingClues.length}
                    </div>
                    <div className="mx-auto mb-5 max-w-lg rounded-2xl border-2 border-amber-300 bg-white px-6 py-5 text-lg font-bold text-emerald-950 shadow-md sm:text-xl">
                      &ldquo;{sortingClues[sortIndex].text}&rdquo;
                    </div>
                    <div className="mx-auto flex max-w-md flex-col justify-center gap-3 sm:flex-row sm:gap-5">
                      <button
                        type="button"
                        onClick={() => handleSortAnswer('stem')}
                        className="flex-1 rounded-2xl bg-lime-400 px-5 py-3.5 text-lg font-bold text-emerald-950 shadow-md transition hover:bg-lime-300 active:scale-95"
                      >
                        It&apos;s a STEM
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSortAnswer('trunk')}
                        className="flex-1 rounded-2xl bg-amber-400 px-5 py-3.5 text-lg font-bold text-amber-950 shadow-md transition hover:bg-amber-300 active:scale-95"
                      >
                        It&apos;s a TRUNK
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* SECTION 4: STAR QUIZ */}
        {activeTab === 'quiz' ? (
          <section className="mx-auto max-w-3xl rounded-3xl border-2 border-emerald-200 bg-white p-6 shadow-lg sm:p-8">
            {isQuizFinished ? (
              <div className="py-6 text-center">
                <HiOutlineSparkles className="mx-auto mb-3 h-14 w-14 text-amber-400" aria-hidden="true" />
                <span className="rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold uppercase text-amber-900">
                  Quiz Complete
                </span>
                <h2 className="mt-2 text-3xl font-extrabold text-emerald-950 sm:text-4xl">
                  You Scored {quizScore} / {quizQuestions.length}!
                </h2>
                <p className="mx-auto mt-2 max-w-md text-base font-bold text-slate-600 sm:text-lg">
                  {quizScore === quizQuestions.length
                    ? 'Superstar Botanist! You got every single plant question right!'
                    : 'Great effort! Keep exploring the cards and try again for a perfect score!'}
                </p>
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3.5 text-lg font-bold text-white shadow-md transition hover:bg-emerald-700"
                >
                  <HiOutlineRefresh className="h-5 w-5" aria-hidden="true" />
                  <span>Take Quiz Again</span>
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-900">
                    Question {currentQuizIndex + 1} of {quizQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(currentQuestion.question)}
                    className="flex items-center gap-1 text-sm font-bold text-emerald-700 hover:text-emerald-900"
                  >
                    <HiOutlineVolumeUp className="h-4 w-4" aria-hidden="true" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="mb-6 h-3 w-full overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-300"
                    style={{ width: `${((currentQuizIndex + 1) / quizQuestions.length) * 100}%` }}
                  />
                </div>

                <h3 className="mb-5 text-xl font-bold text-emerald-950 sm:text-2xl">
                  {currentQuestion.question}
                </h3>

                <div className="space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const answered = selectedOption !== null;
                    const isCorrect = idx === currentQuestion.correct;
                    const isSelected = idx === selectedOption;

                    let btnClass =
                      'border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/70 text-slate-800';
                    if (answered) {
                      if (isCorrect) {
                        btnClass = 'border-emerald-600 bg-emerald-100 text-emerald-950';
                      } else if (isSelected) {
                        btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        btnClass = 'border-slate-200 text-slate-500 opacity-60';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectQuizOption(idx)}
                        className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left text-base font-bold transition sm:text-lg ${btnClass}`}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 font-bold text-emerald-900">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null ? (
                  <div
                    className={`mt-5 flex items-start gap-2.5 rounded-2xl border p-4 text-sm font-bold sm:text-base ${
                      selectedOption === currentQuestion.correct
                        ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                        : 'border-amber-300 bg-amber-100 text-amber-950'
                    }`}
                  >
                    {selectedOption === currentQuestion.correct ? (
                      <HiOutlineCheckCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    ) : (
                      <HiOutlineLightBulb className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      <strong>
                        {selectedOption === currentQuestion.correct ? 'Spot on!' : 'Good try!'}
                      </strong>{' '}
                      {currentQuestion.explanation}
                    </span>
                  </div>
                ) : null}

                {selectedOption !== null ? (
                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuizQuestion}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-6 py-3 text-lg font-bold text-emerald-950 shadow transition hover:bg-amber-300"
                    >
                      <span>
                        {currentQuizIndex === quizQuestions.length - 1 ? 'See Results' : 'Next Question'}
                      </span>
                      <HiOutlineArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </section>
        ) : null}
      </div>

      {/* Toast Notification */}
      {toastMsg ? (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border-2 border-amber-300 bg-emerald-950 px-5 py-3 text-sm font-bold text-white shadow-xl sm:text-base">
          <HiOutlineStar className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      ) : null}
    </div>
  );
}
