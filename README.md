# Taskr — A Modern To-Do App

A clean, feature-rich task management app built with vanilla HTML, CSS, and JavaScript. No frameworks, no dependencies, no build step.

## Features

### Core
- Add, delete, and complete tasks
- Data persists via `localStorage` (survives page refresh)

### Intermediate
- Edit tasks inline
- Categories: Work, Study, Personal, Health
- Due dates with visual deadlines
- Search tasks in real time
- Filter: All / Pending / Done
- Dark mode (respects system preference, toggleable)

### Advanced
- Priority system: High / Medium / Low with color indicators
- Progress bar + stats (total, done, overdue)
- Overdue task highlighting with warning indicator
- Sort by newest / priority / due date
- Drag-and-drop reorder
- Fully responsive (mobile-friendly)

## Project Structure

```
todo-app/
├── index.html    # Markup & structure
├── style.css     # All styles (CSS variables, dark mode, animations)
├── script.js     # App logic, state, localStorage
└── README.md
```

## Getting Started

Just open `index.html` in any browser — no server needed.

## Screenshots

| Light Mode | Dark Mode |
|-----------|-----------|
| Clean warm palette | Elegant dark surface |

## Design Decisions

- **Serif + sans pairing** — Instrument Serif for headings gives an editorial feel
- **Warm earth tones** — not another blue/purple SaaS app
- **Grain texture** — subtle depth without heavy shadows
- **CSS variables** — every color tokens for instant theme switching

## Deployment

Upload the three files to any static host:
- [GitHub Pages](https://pages.github.com)
- [Netlify](https://netlify.com) (drag & drop)
- [Vercel](https://vercel.com)

---

Built as a portfolio project covering Levels 1–3 of modern To-Do app features.
