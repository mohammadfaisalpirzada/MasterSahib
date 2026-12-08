export interface ChapterVideo {
  youtubeId: string;
  url: string;
  title: string;
  duration?: string;
}

const UNIT_1_VIDEO: ChapterVideo = {
  youtubeId: 'W6Moq8MhVVw',
  url: 'https://youtu.be/W6Moq8MhVVw',
  title: 'Class 9 English Unit 1: The Last Sermon of the Holy Prophet (PBUH)',
  duration: '6:21',
};

const UNIT_2_VIDEO: ChapterVideo = {
  youtubeId: 'FxS0Bm0Jx3U',
  url: 'https://youtu.be/FxS0Bm0Jx3U',
  title: 'Class 9 English Unit 2: Role Models - Shah Abdul Latif Bhitai',
  duration: '7:58',
};

const UNIT_3_VIDEO: ChapterVideo = {
  youtubeId: 'ogYbMniQh34',
  url: 'https://youtu.be/ogYbMniQh34',
  title: 'Class 9 English Unit 3: Education and Careers - Chasing Dreams',
  duration: '9:46',
};

const UNIT_4_VIDEO: ChapterVideo = {
  youtubeId: 'FqmtWpeNy6g',
  url: 'https://youtu.be/FqmtWpeNy6g',
  title: 'Class 9 English Unit 4: Pakistan and National Pride - The Great Visionaries',
  duration: '9:16',
};

const UNIT_5_VIDEO: ChapterVideo = {
  youtubeId: '_UhK9ZT-w7Y',
  url: 'https://youtu.be/_UhK9ZT-w7Y',
  title: 'Class 9 English Unit 5: Healthy Lifestyle - Health Problems Caused by Mosquitoes',
  duration: '9:11',
};

const UNIT_6_VIDEO: ChapterVideo = {
  youtubeId: 'EmZWpBVT5-Y',
  url: 'https://youtu.be/EmZWpBVT5-Y',
  title: 'Class 9 English Unit 6: Gender Equity - The Role of Women in Pakistan\'s Creation',
  duration: '8:31',
};

const UNIT_7_VIDEO: ChapterVideo = {
  youtubeId: 'DmLeyaAX0pA',
  url: 'https://youtu.be/DmLeyaAX0pA',
  title: 'Class 9 English Unit 7: Life Skills - The Secret of Success',
  duration: '10:29',
};

const UNIT_8_VIDEO: ChapterVideo = {
  youtubeId: 'rRw5yPZo10k',
  url: 'https://youtu.be/rRw5yPZo10k',
  title: 'Class 9 English Unit 8: People and Places - Ghazi\'s Diary & Poems',
  duration: '9:25',
};

const CLASS_X_UNIT_1_VIDEO: ChapterVideo = {
  youtubeId: '7M5VkWyk9BM',
  url: 'https://youtu.be/7M5VkWyk9BM',
  title: 'Class 10 English Unit 1: The Voice of God & The Wise Caliph',
  duration: '7:19',
};

const CLASS_X_UNIT_2_VIDEO: ChapterVideo = {
  youtubeId: 'iE-PWmIQTlE',
  url: 'https://youtu.be/iE-PWmIQTlE',
  title: 'Class 10 English Unit 2: Dignity of Work',
  duration: '7:59',
};

export const CHAPTER_VIDEOS: Record<string, ChapterVideo> = {
  'class-ix-english-class-ix-english-unit-1-notes': UNIT_1_VIDEO,
  'class-ix-english-class-ix-english-unit-1-solved-textbook-exercises': UNIT_1_VIDEO,
  'class-ix-english-class-ix-english-unit-2-notes': UNIT_2_VIDEO,
  'class-ix-english-class-ix-english-unit-2-solved-textbook-exercises': UNIT_2_VIDEO,
  'class-ix-english-class-ix-english-unit-3-notes': UNIT_3_VIDEO,
  'class-ix-english-class-ix-english-unit-3-solved-textbook-exercises': UNIT_3_VIDEO,
  'class-ix-english-class-ix-english-unit-4-notes': UNIT_4_VIDEO,
  'class-ix-english-class-ix-english-unit-4-solved-textbook-exercises': UNIT_4_VIDEO,
  'class-ix-english-class-ix-english-unit-5-notes': UNIT_5_VIDEO,
  'class-ix-english-class-ix-english-unit-5-solved-textbook-exercises': UNIT_5_VIDEO,
  'class-ix-english-class-ix-english-unit-6-notes': UNIT_6_VIDEO,
  'class-ix-english-class-ix-english-unit-6-solved-textbook-exercises': UNIT_6_VIDEO,
  'class-ix-english-class-ix-english-unit-7-notes': UNIT_7_VIDEO,
  'class-ix-english-class-ix-english-unit-7-solved-textbook-exercises': UNIT_7_VIDEO,
  'class-ix-english-class-ix-english-unit-8-notes': UNIT_8_VIDEO,
  'class-ix-english-class-ix-english-unit-8-solved-textbook-exercises': UNIT_8_VIDEO,
  'class-x-english-class-x-english-unit-1-notes': CLASS_X_UNIT_1_VIDEO,
  'class-x-english-class-x-english-unit-1-solved-textbook-exercises': CLASS_X_UNIT_1_VIDEO,
  'class-x-english-class-x-english-unit-2-notes': CLASS_X_UNIT_2_VIDEO,
  'class-x-english-class-x-english-unit-2-solved-textbook-exercises': CLASS_X_UNIT_2_VIDEO,
};

export function getChapterVideo(chapterId: string | undefined): ChapterVideo | null {
  if (!chapterId) return null;
  return CHAPTER_VIDEOS[chapterId] ?? null;
}
