'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { allLessons, curriculum, findLesson, nextLessonId } from '@/lib/curriculum';
import { trackEvent } from '@/lib/analytics';
import {
  PROGRESS_KEY,
  completionPercent,
  defaultProgress,
  firstUnlockedLessonId,
  isPassed,
  isUnlocked,
  mergeAttempt
} from '@/lib/progress';
import type { Lesson, UserProgress } from '@/types/lesson';

type Metrics = {
  wpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
};

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function pickText(lesson: Lesson, useAssist: boolean): string {
  const pool = useAssist && lesson.assistTextPool.length ? lesson.assistTextPool : lesson.textPool;
  return pool[Math.floor(Math.random() * pool.length)] ?? '';
}

function calculateMetrics(input: string, targetText: string, elapsedSec: number): Metrics {
  let errors = 0;
  for (let i = 0; i < input.length; i += 1) {
    if (input[i] !== targetText[i]) {
      errors += 1;
    }
  }
  const correctChars = Math.max(0, input.length - errors);
  const accuracy = input.length === 0 ? 100 : (correctChars / input.length) * 100;
  const wpm = elapsedSec > 0 ? (correctChars / 5) * (60 / elapsedSec) : 0;

  return {
    wpm: round(wpm),
    accuracy: round(accuracy),
    errors,
    correctChars
  };
}

function renderTargetText(targetText: string, input: string): React.JSX.Element {
  return (
    <p className="whitespace-pre-wrap break-words leading-8">
      {targetText.split('').map((char, index) => {
        let className = 'text-slate-500';
        if (index < input.length) {
          className = input[index] === char ? 'text-emerald-700' : 'text-rose-700 bg-rose-100';
        } else if (index === input.length) {
          className = 'text-slate-900 bg-amber-200';
        }

        return (
          <span key={`${index}-${char}`} className={className}>
            {char}
          </span>
        );
      })}
    </p>
  );
}

export function TypingGame(): React.JSX.Element {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const retryButtonRef = useRef<HTMLButtonElement | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const [progress, setProgress] = useState<UserProgress>(defaultProgress());
  const [selectedLessonId, setSelectedLessonId] = useState<string>(allLessons[0]?.id ?? '');
  const [input, setInput] = useState('');
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [finishedPassed, setFinishedPassed] = useState<boolean | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [targetText, setTargetText] = useState('');
  const [progressLoaded, setProgressLoaded] = useState(false);
  const lastViewedLessonId = useRef<string | null>(null);

  const focusTypingInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    });
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw) as UserProgress;
      setProgress(parsed);
      const firstId =
        parsed.currentLessonId ?? firstUnlockedLessonId(parsed) ?? allLessons[0]?.id ?? '';
      setSelectedLessonId(firstId);
    } catch {
      setProgress(defaultProgress());
      setSelectedLessonId(allLessons[0]?.id ?? '');
    } finally {
      setProgressLoaded(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }, [progress]);

  const lesson = useMemo(() => findLesson(selectedLessonId) ?? allLessons[0], [selectedLessonId]);

  useEffect(() => {
    if (!progressLoaded || !lesson || lastViewedLessonId.current === lesson.id) {
      return;
    }
    lastViewedLessonId.current = lesson.id;
    trackEvent('lesson_view', { lesson_id: lesson.id, lesson_title: lesson.title });
  }, [lesson, progressLoaded]);

  const assistMode = useMemo(() => {
    if (!lesson) {
      return false;
    }
    const failStreak = progress.attempts[lesson.id]?.failStreak ?? 0;
    return failStreak >= curriculum.passRules.failStreakForAssistMode;
  }, [lesson, progress.attempts]);

  useEffect(() => {
    if (!lesson) {
      return;
    }
    setInput('');
    setRunning(false);
    setFinished(false);
    setFinishedPassed(null);
    setTimeLeft(lesson.durationSec);
    setTargetText(pickText(lesson, assistMode));
    focusTypingInput();
  }, [lesson, assistMode, focusTypingInput]);

  useEffect(() => {
    if (!running || finished) {
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, finished]);

  useEffect(() => {
    if (!lesson || finished || !running) {
      return;
    }
    if (timeLeft === 0 || input.length >= targetText.length) {
      const elapsedSec = Math.max(1, lesson.durationSec - timeLeft);
      const metrics = calculateMetrics(input, targetText, elapsedSec);
      const passed = metrics.accuracy >= lesson.minAccuracy && metrics.wpm >= lesson.targetWpm;

      setFinished(true);
      setFinishedPassed(passed);
      setRunning(false);
      setProgress((prev) => {
        const previous = prev.attempts[lesson.id];
        const failStreak = passed ? 0 : (previous?.failStreak ?? 0) + 1;
        const attempt = mergeAttempt(previous, {
          passed,
          lastWpm: metrics.wpm,
          lastAccuracy: metrics.accuracy,
          failStreak,
          updatedAt: new Date().toISOString()
        });

        const nextId = passed ? nextLessonId(lesson.id) : prev.currentLessonId;

        return {
          currentLessonId: nextId ?? prev.currentLessonId,
          attempts: {
            ...prev.attempts,
            [lesson.id]: attempt
          }
        };
      });
    }
  }, [finished, input, lesson, running, targetText, timeLeft]);

  useEffect(() => {
    if (!finished || finishedPassed === null) {
      return;
    }
    window.requestAnimationFrame(() => {
      if (finishedPassed && nextButtonRef.current) {
        nextButtonRef.current.focus();
        return;
      }
      retryButtonRef.current?.focus();
    });
  }, [finished, finishedPassed]);

  useEffect(() => {
    if (finished || running) {
      return;
    }
    focusTypingInput();
  }, [finished, running, focusTypingInput]);

  const elapsedSec = lesson ? Math.max(1, lesson.durationSec - timeLeft) : 1;
  const metrics = useMemo(
    () => calculateMetrics(input, targetText, elapsedSec),
    [input, targetText, elapsedSec]
  );

  const currentAttempt = lesson ? progress.attempts[lesson.id] : undefined;
  const currentPassed = lesson ? isPassed(lesson.id, progress) : false;
  const canMoveNext = Boolean(lesson && currentPassed && nextLessonId(lesson.id));
  const nextId = lesson ? nextLessonId(lesson.id) : null;
  const showNextButton = Boolean(nextId && (canMoveNext || finishedPassed));

  const completion = completionPercent(progress);

  function resetJourney(): void {
    trackEvent('button_click', { button_name: 'reset_journey', lesson_id: lesson?.id });
    const confirmed = window.confirm('Reset all progress and restart from the first lesson?');
    if (!confirmed) {
      return;
    }
    const fresh = defaultProgress();
    setProgress(fresh);
    setSelectedLessonId(fresh.currentLessonId ?? allLessons[0]?.id ?? '');
  }

  function restartLesson(): void {
    if (!lesson) {
      return;
    }
    trackEvent('button_click', { button_name: 'retry_lesson', lesson_id: lesson.id });
    setInput('');
    setRunning(false);
    setFinished(false);
    setFinishedPassed(null);
    setTimeLeft(lesson.durationSec);
    setTargetText(pickText(lesson, assistMode));
    focusTypingInput();
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50 p-4 md:p-8">
      <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-[340px_1fr]">
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h1 className="text-xl font-semibold">Typing Journey</h1>
          <p className="mt-1 text-sm text-slate-600">
            Step-by-step lessons, fully frontend and static-host ready.
          </p>
          <div className="mt-3 rounded-xl bg-slate-100 p-3 text-sm">
            <p>
              Progress: <span className="font-semibold">{completion}%</span>
            </p>
            <p>
              Passed:{' '}
              <span className="font-semibold">
                {Object.values(progress.attempts).filter((x) => x.passed).length}
              </span>
              /{allLessons.length}
            </p>
          </div>
          <button
            type="button"
            onClick={resetJourney}
            className="mt-3 w-full rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800 hover:bg-rose-100"
          >
            Reset Journey
          </button>

          <div className="mt-4 max-h-[70vh] space-y-3 overflow-y-auto pr-1">
            {curriculum.modules.map((module) => (
              <section key={module.id} className="rounded-xl border border-slate-200 p-3">
                <h2 className="text-sm font-semibold text-slate-900">{module.title}</h2>
                <p className="text-xs text-slate-500">{module.targetTier}</p>
                <div className="mt-2 space-y-1">
                  {module.lessons.map((item) => {
                    const unlocked = isUnlocked(item, progress);
                    const passed = isPassed(item.id, progress);
                    const active = item.id === lesson?.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          trackEvent('button_click', {
                            button_name: 'select_lesson',
                            lesson_id: item.id,
                            lesson_title: item.title
                          });
                          setSelectedLessonId(item.id);
                        }}
                        disabled={!unlocked}
                        className={`w-full rounded-lg px-2 py-1 text-left text-xs ${
                          active
                            ? 'bg-teal-100 text-teal-900'
                            : unlocked
                              ? 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                              : 'cursor-not-allowed bg-slate-100 text-slate-400'
                        }`}
                      >
                        <span>{passed ? 'OK' : unlocked ? 'o' : 'L'}</span> {item.title}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </aside>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
          {lesson ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-semibold">{lesson.title}</h2>
                  <p className="text-sm text-slate-600">{lesson.description}</p>
                </div>
                <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700">
                  Goal: {lesson.targetWpm} WPM / {lesson.minAccuracy}% accuracy /{' '}
                  {lesson.durationSec}s
                </div>
              </div>

              <div className="mt-4 grid gap-3 rounded-xl bg-slate-100 p-3 text-sm sm:grid-cols-4">
                <p>
                  Time: <span className="font-semibold">{timeLeft}s</span>
                </p>
                <p>
                  WPM: <span className="font-semibold">{metrics.wpm}</span>
                </p>
                <p>
                  Accuracy: <span className="font-semibold">{metrics.accuracy}%</span>
                </p>
                <p>
                  Errors: <span className="font-semibold">{metrics.errors}</span>
                </p>
              </div>

              {assistMode ? (
                <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-900">
                  Assist mode is enabled for this attempt (activated after{' '}
                  {curriculum.passRules.failStreakForAssistMode} failed runs).
                </p>
              ) : null}

              <div className="mt-4 min-h-40 rounded-xl border border-slate-200 bg-white p-4 text-lg">
                {renderTargetText(targetText, input)}
              </div>

              <label
                className="mt-4 block text-sm font-medium text-slate-700"
                htmlFor="typing-input"
              >
                Type here
              </label>
              <textarea
                id="typing-input"
                ref={inputRef}
                className="mt-2 h-32 w-full rounded-xl border border-slate-300 p-3 text-base outline-none ring-accent focus:ring-2"
                value={input}
                onChange={(event) => {
                  if (!running) {
                    setRunning(true);
                  }
                  if (!finished) {
                    setInput(event.target.value.slice(0, targetText.length));
                  }
                }}
                placeholder="Start typing to begin..."
              />

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  ref={retryButtonRef}
                  type="button"
                  onClick={restartLesson}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Retry Lesson
                </button>
                {showNextButton ? (
                  <button
                    ref={nextButtonRef}
                    type="button"
                    onClick={() => {
                      if (nextId) {
                        trackEvent('button_click', {
                          button_name: 'next_lesson',
                          lesson_id: nextId
                        });
                        setSelectedLessonId(nextId);
                      }
                    }}
                    className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600"
                  >
                    Next Lesson
                  </button>
                ) : null}
              </div>

              {finished ? (
                <div
                  className={`mt-4 rounded-xl p-4 text-sm ${currentPassed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}
                >
                  <p className="font-semibold">{currentPassed ? 'Passed' : 'Not passed yet'}</p>
                  <p>
                    Last: {currentAttempt?.lastWpm ?? 0} WPM, {currentAttempt?.lastAccuracy ?? 0}%
                    accuracy
                  </p>
                  <p>
                    Best: {currentAttempt?.bestWpm ?? 0} WPM, {currentAttempt?.bestAccuracy ?? 0}%
                    accuracy
                  </p>
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      </div>
    </main>
  );
}
