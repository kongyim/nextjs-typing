import { allLessons } from '@/lib/curriculum';
import type { Lesson, LessonAttempt, UserProgress } from '@/types/lesson';

export const PROGRESS_KEY = 'typing-game-progress-v1';

export function defaultProgress(): UserProgress {
  return {
    currentLessonId: allLessons[0]?.id ?? null,
    attempts: {}
  };
}

export function isUnlocked(lesson: Lesson, progress: UserProgress): boolean {
  if (!lesson.unlockAfter) {
    return true;
  }
  return Boolean(progress.attempts[lesson.unlockAfter]?.passed);
}

export function isPassed(lessonId: string, progress: UserProgress): boolean {
  return Boolean(progress.attempts[lessonId]?.passed);
}

export function mergeAttempt(
  prev: LessonAttempt | undefined,
  attempt: Omit<LessonAttempt, 'bestWpm' | 'bestAccuracy'>
): LessonAttempt {
  const oldBestWpm = prev?.bestWpm ?? 0;
  const oldBestAccuracy = prev?.bestAccuracy ?? 0;

  return {
    ...attempt,
    bestWpm: Math.max(oldBestWpm, attempt.lastWpm),
    bestAccuracy: Math.max(oldBestAccuracy, attempt.lastAccuracy)
  };
}

export function firstUnlockedLessonId(progress: UserProgress): string | null {
  const lesson = allLessons.find((item) => isUnlocked(item, progress));
  return lesson?.id ?? null;
}

export function completionPercent(progress: UserProgress): number {
  if (!allLessons.length) {
    return 0;
  }
  const passedCount = allLessons.filter((lesson) => isPassed(lesson.id, progress)).length;
  return Math.round((passedCount / allLessons.length) * 100);
}
