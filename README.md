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

## Google Analytics

Production builds load GA4 measurement ID `G-12NT20J4Y5`. Development mode does not
load Analytics or send events. Page views are sent automatically by the Google tag;
the app currently has one page, so lesson popularity is tracked separately.

| Event          | When it fires                                                                    | Parameters                                                                  |
| -------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `page_view`    | Page loads                                                                       | Standard Google Analytics page fields                                       |
| `lesson_view`  | Initial lesson after saved progress loads, and when the displayed lesson changes | `lesson_id`, `lesson_title`, `page_path`                                    |
| `button_click` | Select Lesson, Retry Lesson, Next Lesson, or Reset Journey is clicked            | `button_name`, `lesson_id`, `page_path` (plus `lesson_title` for selection) |

Button names are `select_lesson`, `retry_lesson`, `next_lesson`, and `reset_journey`.
Next Lesson records the destination lesson. Reset records the click even if the
confirmation is cancelled. Disabled lessons do not send clicks. Typed text and
saved progress are not included in these custom events.

In Google Analytics:

1. Use **Pages and screens** to compare page views and **Events** to compare event counts.
2. Under **Admin → Custom definitions**, create event-scoped custom dimensions for
   `button_name`, `lesson_id`, and `lesson_title` (use those exact event parameter names).
3. In **Explore**, use Event count as the metric. Filter Event name to `lesson_view`
   and use Lesson title as rows to rank lessons; filter to `button_click` and use
   Button name as rows to rank buttons. Custom dimensions can take 24–48 hours to appear.
4. After deploying, open the site and click a button, then check **Realtime** for
   `page_view`, `lesson_view`, and `button_click`. Ad blockers may prevent collection.

For a local production check, run `npm run build` and serve `out/` with a static
server. This sends real events to the property. The initial page view is configured
once, and early custom events are queued while Google's script loads.

References: [Google page-view tracking](https://developers.google.com/analytics/devguides/collection/ga4/views)
and [custom dimensions](https://support.google.com/analytics/answer/14239696?hl=en).
