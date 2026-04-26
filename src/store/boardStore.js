import { create } from 'zustand';
import { generateInitialData } from '../utils/generateCards';
import toast from 'react-hot-toast';

const MAX_HISTORY = 50;

function saveToStorage(state) {
  try {
    localStorage.setItem(
      'kanban-board-state',
      JSON.stringify({ cards: state.cards, columns: state.columns, columnOrder: state.columnOrder })
    );
  } catch (e) {
    console.warn('localStorage save failed', e);
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('kanban-board-state');
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('localStorage load failed', e);
  }
  return null;
}

const initial = loadFromStorage() || generateInitialData();

export const useBoardStore = create((set, get) => ({
  // ── Board state ────────────────────────────────────────────────────────────
  cards: initial.cards,
  columns: initial.columns,
  columnOrder: initial.columnOrder,

  // ── History for undo/redo ─────────────────────────────────────────────────
  past: [],
  future: [],

  // ── Drag state (current user) ─────────────────────────────────────────────
  dragState: null, // { cardId, sourceColumnId }

  // ── Conflict state ────────────────────────────────────────────────────────
  conflict: null, // { cardId, fromColumnId, toColumnId, resolvedBy: 'revert'|'accept' }

  // ── Simulate API failure toggle ───────────────────────────────────────────
  simulateApiFailure: false,

  // ── Actions ───────────────────────────────────────────────────────────────

  setDragState: (dragState) => set({ dragState }),

  moveCard: (cardId, fromColumnId, toColumnId, toIndex, options = {}) => {
    const state = get();
    const { skipHistory = false } = options;

    const fromCol = state.columns[fromColumnId];
    const toCol = state.columns[toColumnId];
    if (!fromCol || !toCol) return;

    // snapshot for history
    const snapshot = {
      cards: state.cards,
      columns: state.columns,
    };

    const newFromIds = fromCol.cardIds.filter((id) => id !== cardId);
    let newToIds = toCol.cardIds.filter((id) => id !== cardId);
    const insertAt = toIndex != null ? Math.min(toIndex, newToIds.length) : newToIds.length;
    newToIds.splice(insertAt, 0, cardId);

    const updatedColumns = {
      ...state.columns,
      [fromColumnId]: { ...fromCol, cardIds: newFromIds },
      [toColumnId]: { ...toCol, cardIds: newToIds },
    };
    const updatedCards = {
      ...state.cards,
      [cardId]: { ...state.cards[cardId], columnId: toColumnId },
    };

    const newPast = skipHistory
      ? state.past
      : [...state.past.slice(-MAX_HISTORY), snapshot];

    set({
      cards: updatedCards,
      columns: updatedColumns,
      past: newPast,
      future: skipHistory ? state.future : [],
    });

    // Optimistic persist
    saveToStorage({ cards: updatedCards, columns: updatedColumns, columnOrder: state.columnOrder });

    // Simulate API failure
    if (state.simulateApiFailure && !skipHistory) {
      setTimeout(() => {
        // revert
        set((s) => {
          const last = s.past[s.past.length - 1];
          if (!last) return {};
          saveToStorage({ cards: last.cards, columns: last.columns, columnOrder: s.columnOrder });
          return {
            cards: last.cards,
            columns: last.columns,
            past: s.past.slice(0, -1),
          };
        });
        toast.error('API failure simulated — move reverted. Retry?', { duration: 4000 });
      }, 1500);
    }
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;
    const previous = state.past[state.past.length - 1];
    const currentSnapshot = { cards: state.cards, columns: state.columns };
    set({
      cards: previous.cards,
      columns: previous.columns,
      past: state.past.slice(0, -1),
      future: [currentSnapshot, ...state.future].slice(0, MAX_HISTORY),
    });
    saveToStorage({ cards: previous.cards, columns: previous.columns, columnOrder: state.columnOrder });
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;
    const next = state.future[0];
    const currentSnapshot = { cards: state.cards, columns: state.columns };
    set({
      cards: next.cards,
      columns: next.columns,
      past: [...state.past, currentSnapshot].slice(-MAX_HISTORY),
      future: state.future.slice(1),
    });
    saveToStorage({ cards: next.cards, columns: next.columns, columnOrder: state.columnOrder });
  },

  updateCard: (cardId, updates) => {
    set((state) => {
      const updatedCards = {
        ...state.cards,
        [cardId]: { ...state.cards[cardId], ...updates },
      };
      saveToStorage({ cards: updatedCards, columns: state.columns, columnOrder: state.columnOrder });
      return { cards: updatedCards };
    });
  },

  addCard: (columnId, title) => {
    const id = `card-${Date.now()}`;
    set((state) => {
      const col = state.columns[columnId];
      const newCard = { id, title, description: '', labels: [], columnId, priority: 'medium', createdAt: Date.now() };
      const updatedCards = { ...state.cards, [id]: newCard };
      const updatedColumns = { ...state.columns, [columnId]: { ...col, cardIds: [...col.cardIds, id] } };
      saveToStorage({ cards: updatedCards, columns: updatedColumns, columnOrder: state.columnOrder });
      return { cards: updatedCards, columns: updatedColumns };
    });
  },

  setConflict: (conflict) => set({ conflict }),
  resolveConflict: (strategy) => {
    const state = get();
    if (!state.conflict) return;
    if (strategy === 'revert') {
      // card was already moved by simulator — we revert it back
      const { cardId, fromColumnId } = state.conflict;
      const card = state.cards[cardId];
      if (card && card.columnId !== fromColumnId) {
        get().moveCard(cardId, card.columnId, fromColumnId, undefined, { skipHistory: true });
      }
    }
    set({ conflict: null });
  },

  toggleApiFailure: () => set((s) => ({ simulateApiFailure: !s.simulateApiFailure })),
}));
