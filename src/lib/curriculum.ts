import curriculumData from '@/data/typing-lessons.json';
import type { Curriculum, Lesson } from '@/types/lesson';

export const curriculum = curriculumData as Curriculum;

export const allLessons: Lesson[] = curriculum.modules.flatMap((module) => module.lessons);

export function findLesson(lessonId: string): Lesson | undefined {
  return allLessons.find((lesson) => lesson.id === lessonId);
}

export function nextLessonId(lessonId: string): string | null {
  const idx = allLessons.findIndex((lesson) => lesson.id === lessonId);
  if (idx === -1 || idx === allLessons.length - 1) {
    return null;
  }
  return allLessons[idx + 1].id;
}
