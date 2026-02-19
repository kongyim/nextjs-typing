# Typing Journey (Next.js + Tailwind, Frontend Only)

A static-export-ready typing game with structured lessons.

## Features

- 10 modules and 66 lessons
- Unlock progression by pass rules
- WPM, accuracy, error tracking
- Assist mode after repeated failures
- Local progress persistence via `localStorage`
- No backend code

## Curriculum Files

- Human-readable design: `curriculum/typing-lessons-curriculum.md`
- Structured lesson data: `curriculum/typing-lessons.json`
- App import copy: `src/data/typing-lessons.json`

## Run

```bash
npm install
npm run dev
```

## Build Static Output

```bash
npm run build
```

With `output: 'export'` in `next.config.ts`, the static site is generated in `out/`.

## Deploy

Upload the `out/` directory to any static host.
