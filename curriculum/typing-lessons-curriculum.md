# Typing Game Lesson Curriculum (Frontend-Only)

This curriculum is designed for a static Next.js + Tailwind app with no backend.
Progress can be saved in `localStorage`.

## Learning Goals

- Build correct finger placement and posture.
- Train accuracy first, then speed.
- Progress from home-row letters to full sentences and realistic text.
- Finish with practical typing fluency.

## Global Rules

- Pass condition per lesson: `accuracy >= 95%` and `wpm >= targetWpm`.
- Unlock next lesson only after pass.
- Retry anytime; best score and latest score are both shown.
- Every module ends with a checkpoint test.
- If user fails a lesson 3 times, show easier “assist mode” content for one attempt.

## Difficulty Framework

- Tier 1 (Beginner): target WPM 8–16
- Tier 2 (Developing): target WPM 16–28
- Tier 3 (Intermediate): target WPM 28–42
- Tier 4 (Advanced): target WPM 42+

## Module Plan

### Module 1: Setup & Home Row Basics

1. Keyboard map + finger zones (guided, no scoring)
2. F J anchors (`ffff jjjj fjfj jfjf`) targetWpm 8
3. D K (`dddd kkkk dkdk kdkd`) targetWpm 9
4. S L (`ssss llll slsl lsls`) targetWpm 10
5. A ; (`aaaa ;;;; a;a; ;a;a`) targetWpm 11
6. Home row mixed patterns targetWpm 12
7. Checkpoint 1 (home row words) targetWpm 14

### Module 2: Top Row Introduction

1. R U focus patterns targetWpm 12
2. E I focus patterns targetWpm 13
3. W O focus patterns targetWpm 14
4. Q P focus patterns targetWpm 14
5. T Y + home row combinations targetWpm 15
6. Top + home short words targetWpm 16
7. Checkpoint 2 (mixed top/home words) targetWpm 18

### Module 3: Bottom Row Introduction

1. V M patterns targetWpm 16
2. C , patterns targetWpm 17
3. X . patterns targetWpm 18
4. Z / patterns targetWpm 18
5. B N + home row combinations targetWpm 19
6. Bottom + home short words targetWpm 20
7. Checkpoint 3 (all alpha keys) targetWpm 22

### Module 4: Core Word Building

1. 2-letter words (`an, as, at, in, on, to`) targetWpm 20
2. 3-letter words (`cat, sun, red, top`) targetWpm 21
3. 4-letter words (`time, task, hand`) targetWpm 22
4. Common word list 1 (top 100 frequency subset) targetWpm 23
5. Common word list 2 targetWpm 24
6. Mixed lengths and repeated problem letters targetWpm 24
7. Checkpoint 4 (word stream) targetWpm 26

### Module 5: Capitalization & Shift

1. Left shift drills (`A S D F`)
2. Right shift drills (`J K L :`)
3. Capitalized names (`John, Mary, Kevin`) targetWpm 24
4. Sentence starts with uppercase targetWpm 25
5. Mixed uppercase + lowercase words targetWpm 26
6. Checkpoint 5 (paragraph with capitals) targetWpm 27

### Module 6: Numbers & Symbols

1. Number row left (`1 2 3 4 5`) targetWpm 22
2. Number row right (`6 7 8 9 0`) targetWpm 22
3. Basic symbols (`. , ? !`) targetWpm 24
4. Brackets/quotes/apostrophe targetWpm 24
5. Email-like text (`name@example.com`) targetWpm 25
6. URL-like text (`https://example.dev`) targetWpm 25
7. Checkpoint 6 (mixed sentence with symbols) targetWpm 27

### Module 7: Sentence Fluency

1. Short simple sentences targetWpm 26
2. Medium sentences targetWpm 28
3. Longer sentences + punctuation targetWpm 30
4. Line break handling targetWpm 30
5. Mixed sentence drill targetWpm 32
6. Checkpoint 7 (multi-line paragraph) targetWpm 34

### Module 8: Real-World Typing

1. Chat-style messages targetWpm 30
2. To-do list entries targetWpm 32
3. Basic email paragraphs targetWpm 34
4. Article snippets targetWpm 36
5. Developer text (commands/code-like strings) targetWpm 36
6. Checkpoint 8 (practical mixed content) targetWpm 38

### Module 9: Accuracy Recovery & Weak-Key Training

1. Personalized weak-key drill A (auto-generated from mistakes)
2. Personalized weak-key drill B
3. Burst accuracy mode (short high-focus segments)
4. Endurance accuracy mode (2-minute lesson)
5. Checkpoint 9 targetWpm 38, accuracy >= 97%

### Module 10: Final Mastery Path

1. Speed run 1 (60s) targetWpm 40
2. Speed run 2 (120s) targetWpm 42
3. Accuracy run (strict) accuracy >= 98%
4. Marathon (5-minute mixed text)
5. Final exam: 3-part test (words, sentences, practical)

## Suggested Lesson Data Fields

- `id`: unique string
- `moduleId`: grouping key
- `title`: lesson title
- `description`: what user is learning
- `layoutFocus`: array of key groups (`home`, `top`, `bottom`, `numbers`, `symbols`)
- `contentType`: `pattern | words | sentence | paragraph | practical | test`
- `targetWpm`: integer
- `minAccuracy`: integer (percent)
- `durationSec`: integer
- `textPool`: array of practice strings
- `assistTextPool`: easier fallback strings
- `unlockAfter`: previous lesson id or null

## Static Deployment Notes

- Build output can be fully static if all lesson content is local files.
- Store user profile/progress in browser `localStorage`.
- Optional export/import progress using JSON file (still frontend-only).
