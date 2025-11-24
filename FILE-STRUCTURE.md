# NextJS App Router File Structure - Sudoku Project

## Minimal File Structure (10 Points)

- `app/page.jsx` – Main game page with dark mode toggle & difficulty selector
- `app/layout.jsx` – Root layout with metadata & global styles
- `components/GameBoard.jsx` – Sudoku grid rendering & cell interactions
- `components/Top10.jsx` – Leaderboard displaying top 10 scores from localStorage
- `components/Timer.jsx` – Game timer component
- `components/Controls.jsx` – Hint, Check, and Reset buttons
- `lib/sudoku.js` – Pure Sudoku logic (generation, validation, solving)
- `utils/storage.js` – localStorage helpers for scores
- `utils/accessibility.js` – WCAG AA color contrast utilities & ARIA helpers
- `styles/` – CSS modules or Tailwind for styling with dark mode support
