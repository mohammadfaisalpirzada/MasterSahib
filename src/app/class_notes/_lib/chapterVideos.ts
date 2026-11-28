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

export const CHAPTER_VIDEOS: Record<string, ChapterVideo> = {
  'class-ix-english-class-ix-english-unit-1-notes': UNIT_1_VIDEO,
  'class-ix-english-class-ix-english-unit-1-solved-textbook-exercises': UNIT_1_VIDEO,
  'class-ix-english-class-ix-english-unit-2-notes': UNIT_2_VIDEO,
  'class-ix-english-class-ix-english-unit-2-solved-textbook-exercises': UNIT_2_VIDEO,
};

export function getChapterVideo(chapterId: string | undefined): ChapterVideo | null {
  if (!chapterId) return null;
  return CHAPTER_VIDEOS[chapterId] ?? null;
}
