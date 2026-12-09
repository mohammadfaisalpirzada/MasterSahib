export interface TopicProgressRecord {
  subjectSlug: string;
  topicSlug: string;
  starsEarned: number;
  learnedTerms: string[];
  openedQAs: number[];
  sortingBestScore: number;
  sortingTotal: number;
  quizBestScore: number;
  quizTotal: number;
  quizAttempts: number;
  completed: boolean;
  lastPlayedAt: string;
}

export interface InteractiveLearningStore {
  playerName: string;
  topics: Record<string, TopicProgressRecord>;
}

const STORAGE_KEY = 'ms_interactive_learning_v1';

const defaultStore: InteractiveLearningStore = {
  playerName: 'Young Explorer',
  topics: {},
};

export function getTopicKey(subjectSlug: string, topicSlug: string): string {
  return `${subjectSlug}/${topicSlug}`;
}

export function loadLearningStore(): InteractiveLearningStore {
  if (typeof window === 'undefined') return defaultStore;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStore;
    const parsed = JSON.parse(raw) as Partial<InteractiveLearningStore>;
    return {
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim()
          ? parsed.playerName.trim()
          : defaultStore.playerName,
      topics: parsed.topics && typeof parsed.topics === 'object' ? parsed.topics : {},
    };
  } catch {
    return defaultStore;
  }
}

export function saveLearningStore(store: InteractiveLearningStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota or private mode errors
  }
}

export function savePlayerName(name: string): InteractiveLearningStore {
  const store = loadLearningStore();
  const cleanName = name.trim() || defaultStore.playerName;
  const next: InteractiveLearningStore = {
    ...store,
    playerName: cleanName,
  };
  saveLearningStore(next);
  return next;
}

export function createEmptyTopicProgress(
  subjectSlug: string,
  topicSlug: string
): TopicProgressRecord {
  return {
    subjectSlug,
    topicSlug,
    starsEarned: 0,
    learnedTerms: [],
    openedQAs: [],
    sortingBestScore: 0,
    sortingTotal: 8,
    quizBestScore: 0,
    quizTotal: 5,
    quizAttempts: 0,
    completed: false,
    lastPlayedAt: '',
  };
}

export function getTopicProgress(
  subjectSlug: string,
  topicSlug: string
): TopicProgressRecord {
  const store = loadLearningStore();
  const key = getTopicKey(subjectSlug, topicSlug);
  return store.topics[key] ?? createEmptyTopicProgress(subjectSlug, topicSlug);
}

export function updateTopicProgress(
  subjectSlug: string,
  topicSlug: string,
  updater: (current: TopicProgressRecord) => TopicProgressRecord
): TopicProgressRecord {
  const store = loadLearningStore();
  const key = getTopicKey(subjectSlug, topicSlug);
  const current = store.topics[key] ?? createEmptyTopicProgress(subjectSlug, topicSlug);
  const updated = {
    ...updater(current),
    lastPlayedAt: new Date().toISOString(),
  };
  const nextStore: InteractiveLearningStore = {
    ...store,
    topics: {
      ...store.topics,
      [key]: updated,
    },
  };
  saveLearningStore(nextStore);
  return updated;
}

export function resetTopicProgress(
  subjectSlug: string,
  topicSlug: string
): TopicProgressRecord {
  const store = loadLearningStore();
  const key = getTopicKey(subjectSlug, topicSlug);
  const nextTopics = { ...store.topics };
  delete nextTopics[key];
  saveLearningStore({
    ...store,
    topics: nextTopics,
  });
  return createEmptyTopicProgress(subjectSlug, topicSlug);
}

/**
 * Computes 0-100% completion across the 4 learning modes:
 * 25% Flashcards (5 terms), 25% Q&A (4 items), 25% Sorting Game, 25% Quiz.
 */
export function getTopicCompletionPercent(
  record: TopicProgressRecord,
  totalFlashcards = 5,
  totalQAs = 4
): number {
  const cardsPct = Math.min(record.learnedTerms.length / Math.max(totalFlashcards, 1), 1) * 25;
  const qaPct = Math.min(record.openedQAs.length / Math.max(totalQAs, 1), 1) * 25;
  const sortPct =
    Math.min(record.sortingBestScore / Math.max(record.sortingTotal || 8, 1), 1) * 25;
  const quizPct =
    Math.min(record.quizBestScore / Math.max(record.quizTotal || 5, 1), 1) * 25;

  return Math.round(cardsPct + qaPct + sortPct + quizPct);
}

export function getOverallLearningStats(store: InteractiveLearningStore): {
  totalStars: number;
  topicsPlayed: number;
  topicsCompleted: number;
} {
  const records = Object.values(store.topics);
  return {
    totalStars: records.reduce((sum, r) => sum + (r.starsEarned || 0), 0),
    topicsPlayed: records.filter((r) => Boolean(r.lastPlayedAt)).length,
    topicsCompleted: records.filter((r) => r.completed).length,
  };
}
