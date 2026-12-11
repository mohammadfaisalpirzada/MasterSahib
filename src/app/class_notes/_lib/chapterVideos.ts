export interface ChapterVideo {
  slug: string;
  youtubeId: string;
  url: string;
  title: string;
  duration?: string;
  classId: string;
  classLabel: string;
  subjectId: string;
  notesChapterId: string;
  exercisesChapterId: string;
}

const UNIT_1_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-1',
  youtubeId: 'W6Moq8MhVVw',
  url: 'https://youtu.be/W6Moq8MhVVw',
  title: 'Class 9 English Unit 1: The Last Sermon of the Holy Prophet (PBUH)',
  duration: '6:21',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-1-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-1-solved-textbook-exercises',
};

const UNIT_2_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-2',
  youtubeId: 'FxS0Bm0Jx3U',
  url: 'https://youtu.be/FxS0Bm0Jx3U',
  title: 'Class 9 English Unit 2: Role Models - Shah Abdul Latif Bhitai',
  duration: '7:58',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-2-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-2-solved-textbook-exercises',
};

const UNIT_3_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-3',
  youtubeId: 'ogYbMniQh34',
  url: 'https://youtu.be/ogYbMniQh34',
  title: 'Class 9 English Unit 3: Education and Careers - Chasing Dreams',
  duration: '9:46',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-3-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-3-solved-textbook-exercises',
};

const UNIT_4_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-4',
  youtubeId: 'FqmtWpeNy6g',
  url: 'https://youtu.be/FqmtWpeNy6g',
  title: 'Class 9 English Unit 4: Pakistan and National Pride - The Great Visionaries',
  duration: '9:16',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-4-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-4-solved-textbook-exercises',
};

const UNIT_5_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-5',
  youtubeId: '_UhK9ZT-w7Y',
  url: 'https://youtu.be/_UhK9ZT-w7Y',
  title: 'Class 9 English Unit 5: Healthy Lifestyle - Health Problems Caused by Mosquitoes',
  duration: '9:11',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-5-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-5-solved-textbook-exercises',
};

const UNIT_6_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-6',
  youtubeId: 'EmZWpBVT5-Y',
  url: 'https://youtu.be/EmZWpBVT5-Y',
  title: "Class 9 English Unit 6: Gender Equity - The Role of Women in Pakistan's Creation",
  duration: '8:31',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-6-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-6-solved-textbook-exercises',
};

const UNIT_7_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-7',
  youtubeId: 'DmLeyaAX0pA',
  url: 'https://youtu.be/DmLeyaAX0pA',
  title: 'Class 9 English Unit 7: Life Skills - The Secret of Success',
  duration: '10:29',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-7-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-7-solved-textbook-exercises',
};

const UNIT_8_VIDEO: ChapterVideo = {
  slug: 'class-9-english-unit-8',
  youtubeId: 'rRw5yPZo10k',
  url: 'https://youtu.be/rRw5yPZo10k',
  title: "Class 9 English Unit 8: People and Places - Ghazi's Diary & Poems",
  duration: '9:25',
  classId: 'class-ix',
  classLabel: 'Class 9 (Matric Part 1)',
  subjectId: 'class-ix-english',
  notesChapterId: 'class-ix-english-class-ix-english-unit-8-notes',
  exercisesChapterId: 'class-ix-english-class-ix-english-unit-8-solved-textbook-exercises',
};

const CLASS_X_UNIT_1_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-1',
  youtubeId: '7M5VkWyk9BM',
  url: 'https://youtu.be/7M5VkWyk9BM',
  title: 'Class 10 English Unit 1: The Voice of God & The Wise Caliph',
  duration: '7:19',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-1-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-1-solved-textbook-exercises',
};

const CLASS_X_UNIT_2_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-2',
  youtubeId: 'iE-PWmIQTlE',
  url: 'https://youtu.be/iE-PWmIQTlE',
  title: 'Class 10 English Unit 2: Dignity of Work',
  duration: '7:59',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-2-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-2-solved-textbook-exercises',
};

const CLASS_X_UNIT_3_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-3',
  youtubeId: '6Q8oPxFAafM',
  url: 'https://youtu.be/6Q8oPxFAafM',
  title: 'Class 10 English Unit 3: King Bruce and the Spider',
  duration: '9:00',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-3-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-3-solved-textbook-exercises',
};

const CLASS_X_UNIT_4_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-4',
  youtubeId: 'IyMlyJqrBXY',
  url: 'https://youtu.be/IyMlyJqrBXY',
  title: 'Class 10 English Unit 4: Social Media',
  duration: '6:32',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-4-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-4-solved-textbook-exercises',
};

const CLASS_X_UNIT_5_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-5',
  youtubeId: '_sYWeyn7rNk',
  url: 'https://youtu.be/_sYWeyn7rNk',
  title: 'Class 10 English Unit 5: A Bad Dream',
  duration: '7:29',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-5-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-5-solved-textbook-exercises',
};

const CLASS_X_UNIT_6_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-6',
  youtubeId: 'cANkaiwZcoA',
  url: 'https://youtu.be/cANkaiwZcoA',
  title: 'Class 10 English Unit 6: Speak Gently',
  duration: '7:42',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-6-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-6-solved-textbook-exercises',
};

const CLASS_X_UNIT_7_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-7',
  youtubeId: 'tUZ4V-glsAk',
  url: 'https://youtu.be/tUZ4V-glsAk',
  title: 'Class 10 English Unit 7: Journey to the Gorakh Hills Station',
  duration: '7:14',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-7-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-7-solved-textbook-exercises',
};

const CLASS_X_UNIT_8_VIDEO: ChapterVideo = {
  slug: 'class-10-english-unit-8',
  youtubeId: 'SbCSCtxbZQg',
  url: 'https://youtu.be/SbCSCtxbZQg',
  title: 'Class 10 English Unit 8: Safety Measures That Can Save Your Life',
  duration: '7:54',
  classId: 'class-x',
  classLabel: 'Class 10 (Matric Part 2)',
  subjectId: 'class-x-english',
  notesChapterId: 'class-x-english-class-x-english-unit-8-notes',
  exercisesChapterId: 'class-x-english-class-x-english-unit-8-solved-textbook-exercises',
};

export const ALL_CHAPTER_VIDEOS: ChapterVideo[] = [
  UNIT_1_VIDEO,
  UNIT_2_VIDEO,
  UNIT_3_VIDEO,
  UNIT_4_VIDEO,
  UNIT_5_VIDEO,
  UNIT_6_VIDEO,
  UNIT_7_VIDEO,
  UNIT_8_VIDEO,
  CLASS_X_UNIT_1_VIDEO,
  CLASS_X_UNIT_2_VIDEO,
  CLASS_X_UNIT_3_VIDEO,
  CLASS_X_UNIT_4_VIDEO,
  CLASS_X_UNIT_5_VIDEO,
  CLASS_X_UNIT_6_VIDEO,
  CLASS_X_UNIT_7_VIDEO,
  CLASS_X_UNIT_8_VIDEO,
];

export const CHAPTER_VIDEOS: Record<string, ChapterVideo> = Object.fromEntries(
  ALL_CHAPTER_VIDEOS.flatMap((v) => [
    [v.notesChapterId, v],
    [v.exercisesChapterId, v],
  ])
);

export function getChapterVideo(chapterId: string | undefined): ChapterVideo | null {
  if (!chapterId) return null;
  return CHAPTER_VIDEOS[chapterId] ?? null;
}

export function getVideoBySlug(slug: string | undefined): ChapterVideo | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return ALL_CHAPTER_VIDEOS.find((v) => v.slug === normalized) ?? null;
}

export function getWatchPath(video: ChapterVideo): string {
  return `/watch/${video.slug}`;
}

export function getWatchUrl(video: ChapterVideo): string {
  return `https://themastersahib.com/watch/${video.slug}`;
}
