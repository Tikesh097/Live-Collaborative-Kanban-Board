# Live Collaborative Kanban Board

A full-featured Kanban board built with React + Vite + JavaScript.

## Live Demo
> Deploy to Vercel: `https://kanbanboardlivetikesh.netlify.app/` from project root

---

## Architectural Decisions

### State Management — Zustand
Zustand was chosen over Redux Toolkit for its minimal boilerplate while still providing a single global store. The store (`src/store/boardStore.js`) holds:
- `cards` — flat object keyed by card ID (O(1) lookups, no unnecessary array scans)
- `columns` — flat object keyed by column ID, each holding an ordered `cardIds` array
- `past` / `future` arrays — snapshot-based undo/redo (max 50 entries)
- `dragState` — tracks which card the current user is dragging
- `conflict` — populated when the simulated user collides with an active drag

Optimistic updates: state changes reflect in the UI instantly. The `saveToStorage` helper persists to `localStorage` synchronously after each mutation. When `simulateApiFailure` is ON, a 1.5s timeout reverts the last move and shows a toast.

### Drag & Drop — Native HTML5 Drag API
No `react-dnd` or `dnd-kit`. The drag pipeline:
1. `onDragStart` on `<Card>` — stores drag state in Zustand, creates a custom rotated ghost image via `dataTransfer.setDragImage`
2. `onDragOver` on `<Column>` — calculates insert index from mouse Y position, shows animated drop placeholder
3. `onDrop` on `<Column>` — reads `cardId` from `dataTransfer`, calls `moveCard(cardId, fromCol, toCol, index)`
4. `onDragLeave` — cleans up placeholder when pointer leaves the column bounds

Edge cases handled:
- Dropping on an empty column (placeholder shown + drop accepted)
- Dropping outside any valid target (`onDragEnd` clears drag state)
- Ghost element removed from DOM immediately after `setDragImage`

### Performance — react-window Virtualization
Each column renders cards via `FixedSizeList` from `react-window`. With 120 cards spread across 4 columns only ~6 DOM nodes are rendered per column at any time. Cards are wrapped in `React.memo` with selector-level Zustand subscriptions so a card only re-renders when **its own data** changes.

### Real-time Simulation
`useSimulator` (custom hook) runs a `setInterval` every 10 seconds that:
1. Picks a random card
2. If the current user is dragging that card → sets `conflict` state → shows `ConflictBanner`
3. Otherwise moves the card silently + shows a toast

Conflict resolution options: **Revert** (put card back) or **Accept** (keep remote position).

### Search & Filter
- `useSearch` custom hook debounces the query by 300ms using a plain `debounce` utility
- Label filters are multi-select; active labels are synced to the URL via `?labels=bug,urgent`
- Filtering is computed in `Board.jsx` via `useMemo` and passed down as `filteredCardIds` — columns still exist for drag targets even when all cards are filtered out
- `<Highlight>` splits card titles on a regex and wraps matches in `<mark>` — no library

### Accessibility
- `role="list"` on column card containers, `role="listitem"` on each card
- `aria-grabbed`, `aria-dropeffect` on drag elements
- `aria-live="polite"` region (`#sr-announcer`) announces drag picks, drops, and simulator moves
- Full keyboard nav: `Tab` to focus cards, `Arrow Up/Down` to move within a column, `Enter` to open detail modal
- Focus trap inside the card detail modal with `Escape` to close

### Theme
CSS custom properties on `[data-theme]` attribute. A `<script>` in `index.html` sets the attribute before React mounts to prevent flash. Persisted to `localStorage`.

---

## Custom Hooks

| Hook | Purpose |
|------|---------|
| `useUndoRedo` | Listens for `Ctrl+Z` / `Ctrl+Y` globally, calls store `undo`/`redo` |
| `useSimulator` | Interval-based simulated user, conflict detection |
| `useSearch` | Debounced search query + URL-synced label filters |
| `useTheme` | Read/write theme to DOM attribute + localStorage |

---

## Tech Stack

| Concern | Library |
|---------|---------|
| UI framework | React 18 |
| Build tool | Vite 5 |
| State | Zustand 4 |
| Virtualization | react-window |
| Rich text | TipTap (StarterKit + Placeholder) |
| Toasts | react-hot-toast |
| Drag & Drop | Native HTML5 Drag API |

---

## Getting Started

```bash
npm install
npm run dev
```

Build:
```bash
npm run build
npm run preview
```

---

## Features Checklist

- [x] Drag & Drop — native HTML5, custom ghost, insert placeholder
- [x] 120 cards generated on first load, react-window virtualization
- [x] Zustand global state, no prop drilling
- [x] localStorage persistence with optimistic updates
- [x] Undo / Redo (Ctrl+Z / Ctrl+Y), 50-step history
- [x] Simulated user moves card every 10s
- [x] Conflict UI when simulated user touches an active drag
- [x] Live search with 300ms debounce + text highlight
- [x] Multi-select label filter, URL-synced
- [x] Full keyboard navigation + ARIA roles
- [x] Screen reader live announcements
- [x] Dark / light theme, no flash on reload
- [x] Card detail modal with TipTap rich text editor
- [x] API failure simulation with revert + toast
- [x] Custom hooks extracted
