export type ContentType = 'pattern' | 'words' | 'sentence' | 'paragraph' | 'practical' | 'test';

export type Lesson = {
  id: string;
  title: string;
  contentType: ContentType;
  description: string;
  layoutFocus: string[];
  targetWpm: number;
  minAccuracy: number;
  durationSec: number;
  unlockAfter: string | null;
  textPool: string[];
  assistTextPool: string[];
};

export type LessonModule = {
  id: string;
  title: string;
  targetTier: string;
  lessons: Lesson[];
};

export type Curriculum = {
  version: string;
  passRules: {
    minAccuracyDefault: number;
    failStreakForAssistMode: number;
  };
  modules: LessonModule[];
};

export type LessonAttempt = {
  passed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  lastWpm: number;
  lastAccuracy: number;
  failStreak: number;
  updatedAt: string;
};

export type UserProgress = {
  currentLessonId: string | null;
  attempts: Record<string, LessonAttempt>;
};
