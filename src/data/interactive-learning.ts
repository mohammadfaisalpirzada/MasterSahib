export type InteractiveSubjectSlug =
  | 'science'
  | 'mathematics'
  | 'english'
  | 'urdu'
  | 'computer-science';

export type InteractiveTopicStatus = 'Ready' | 'Coming Soon';

export interface InteractiveSubject {
  slug: InteractiveSubjectSlug;
  title: string;
  tagline: string;
  description: string;
  gradeRange: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  gradient: string;
}

export interface InteractiveTopic {
  slug: string;
  subjectSlug: InteractiveSubjectSlug;
  title: string;
  description: string;
  gradeLabel: string;
  durationLabel: string;
  status: InteractiveTopicStatus;
  modes: string[];
}

export const interactiveSubjects: InteractiveSubject[] = [
  {
    slug: 'science',
    title: 'Science',
    tagline: 'Nature, Biology & Experiments',
    description:
      'Explore plants, living things, space, and everyday science through flashcards, visual labs, sorting games, and quizzes.',
    gradeRange: 'Grades 1–8',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    accentText: 'text-emerald-800 dark:text-emerald-300',
    accentBorder: 'border-emerald-200 dark:border-emerald-800',
    gradient: 'from-emerald-600 via-green-500 to-teal-600',
  },
  {
    slug: 'mathematics',
    title: 'Mathematics',
    tagline: 'Numbers, Fractions & Geometry',
    description:
      'Build strong number sense with interactive visualizers, step-by-step practice, and timed challenges.',
    gradeRange: 'Grades 1–10',
    accentBg: 'bg-sky-50 dark:bg-sky-950/60',
    accentText: 'text-sky-800 dark:text-sky-300',
    accentBorder: 'border-sky-200 dark:border-sky-800',
    gradient: 'from-sky-600 via-blue-500 to-indigo-600',
  },
  {
    slug: 'english',
    title: 'English',
    tagline: 'Vocabulary, Grammar & Reading',
    description:
      'Practice vocabulary flashcards, sentence building, reading comprehension, and pronunciation with audio support.',
    gradeRange: 'Grades 1–8',
    accentBg: 'bg-amber-50 dark:bg-amber-950/60',
    accentText: 'text-amber-800 dark:text-amber-300',
    accentBorder: 'border-amber-200 dark:border-amber-800',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
  },
  {
    slug: 'urdu',
    title: 'Urdu',
    tagline: 'Alfaz, Qawaid aur Kahaniyan',
    description:
      'Learn Urdu vocabulary, sentence structure, muhavray, and reading skills through guided interactive cards.',
    gradeRange: 'Grades 1–8',
    accentBg: 'bg-teal-50 dark:bg-teal-950/60',
    accentText: 'text-teal-800 dark:text-teal-300',
    accentBorder: 'border-teal-200 dark:border-teal-800',
    gradient: 'from-teal-600 via-cyan-600 to-emerald-600',
  },
  {
    slug: 'computer-science',
    title: 'Computer & Logic',
    tagline: 'Coding Logic & Digital Basics',
    description:
      'Understand binary numbers, logic gates, and step-by-step problem solving through hands-on puzzles.',
    gradeRange: 'Grades 4–10',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/60',
    accentText: 'text-indigo-800 dark:text-indigo-300',
    accentBorder: 'border-indigo-200 dark:border-indigo-800',
    gradient: 'from-indigo-600 via-violet-600 to-purple-600',
  },
];

export const interactiveTopics: InteractiveTopic[] = [
  {
    slug: 'world-of-plants',
    subjectSlug: 'science',
    title: 'World of Plants',
    description:
      'Flip glossary word cards, explore Q&A with a live Tree Ring Counter, sort Stem vs. Trunk clues, and win stars in the quiz.',
    gradeLabel: 'Primary Science',
    durationLabel: '5–8 mins',
    status: 'Ready',
    modes: ['Word Cards', 'Q&A Explorer', 'Stem vs. Trunk', 'Star Quiz'],
  },
  {
    slug: 'solar-system-explorer',
    subjectSlug: 'science',
    title: 'Solar System & Planets',
    description:
      'Discover all eight planets, compare their sizes and orbits, and test your space knowledge.',
    gradeLabel: 'Grades 3–6',
    durationLabel: '6 mins',
    status: 'Coming Soon',
    modes: ['Planet Cards', 'Orbit Lab', 'Star Quiz'],
  },
  {
    slug: 'human-body-systems',
    subjectSlug: 'science',
    title: 'Human Body & Organs',
    description:
      'Click through major organs to learn how the heart, lungs, and brain work together.',
    gradeLabel: 'Grades 4–8',
    durationLabel: '6 mins',
    status: 'Coming Soon',
    modes: ['Body Explorer', 'Q&A Cards', 'Star Quiz'],
  },
  {
    slug: 'fractions-visualizer',
    subjectSlug: 'mathematics',
    title: 'Fractions & Visual Slicer',
    description:
      'Slice shapes into halves, quarters, and eighths to compare equivalent fractions visually.',
    gradeLabel: 'Grades 2–6',
    durationLabel: '5 mins',
    status: 'Coming Soon',
    modes: ['Fraction Lab', 'Match Game', 'Star Quiz'],
  },
  {
    slug: 'parts-of-speech',
    subjectSlug: 'english',
    title: 'Parts of Speech Builder',
    description:
      'Sort nouns, verbs, adjectives, and adverbs into the right buckets with audio hints.',
    gradeLabel: 'Grades 2–6',
    durationLabel: '5 mins',
    status: 'Coming Soon',
    modes: ['Word Cards', 'Sorting Arena', 'Star Quiz'],
  },
  {
    slug: 'urdu-alfaz-aur-jumlay',
    subjectSlug: 'urdu',
    title: 'Urdu Alfaz aur Jumlay',
    description:
      'Build meaningful Urdu sentences and practice common vocabulary with interactive cards.',
    gradeLabel: 'Grades 1–5',
    durationLabel: '5 mins',
    status: 'Coming Soon',
    modes: ['Word Cards', 'Sentence Builder', 'Star Quiz'],
  },
  {
    slug: 'binary-light-switches',
    subjectSlug: 'computer-science',
    title: 'Binary & Number Switches',
    description:
      'Toggle 0 and 1 light switches to see how computers count and represent numbers.',
    gradeLabel: 'Grades 4–8',
    durationLabel: '5 mins',
    status: 'Coming Soon',
    modes: ['Binary Lab', 'Challenge', 'Star Quiz'],
  },
];

export function getSubjectBySlug(slug: string): InteractiveSubject | undefined {
  return interactiveSubjects.find((s) => s.slug === slug);
}

export function getTopicsBySubject(subjectSlug: string): InteractiveTopic[] {
  return interactiveTopics.filter((t) => t.subjectSlug === subjectSlug);
}

export function getTopicBySlugs(
  subjectSlug: string,
  topicSlug: string
): InteractiveTopic | undefined {
  return interactiveTopics.find(
    (t) => t.subjectSlug === subjectSlug && t.slug === topicSlug
  );
}
