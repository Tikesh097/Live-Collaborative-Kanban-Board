import { useCallback, useState, useMemo } from 'react';
import { useBoardStore } from '../../store/boardStore';
import Column from './Column';
import { SearchBar } from '../Search/SearchBar';
import { FilterBar } from '../Search/FilterBar';
import { ThemeToggle } from '../UI/ThemeToggle';
import { ConflictBanner } from '../UI/ConflictBanner';
import { CardDetail } from '../CardDetail/CardDetail';
import { useUndoRedo } from '../../hooks/useUndoRedo';
import { useSimulator } from '../../hooks/useSimulator';
import { useSearch } from '../../hooks/useSearch';
import { useTheme } from '../../hooks/useTheme';

export function Board() {
  const columnOrder = useBoardStore((s) => s.columnOrder);
  const columns = useBoardStore((s) => s.columns);
  const cards = useBoardStore((s) => s.cards);
  const setDragState = useBoardStore((s) => s.setDragState);
  const past = useBoardStore((s) => s.past);
  const future = useBoardStore((s) => s.future);
  const simulateApiFailure = useBoardStore((s) => s.simulateApiFailure);
  const toggleApiFailure = useBoardStore((s) => s.toggleApiFailure);

  const [openCardId, setOpenCardId] = useState(null);
  const [simulatorEnabled, setSimulatorEnabled] = useState(true);

  const { theme, toggleTheme } = useTheme();
  const { rawQuery, query, activeLabels, handleQueryChange, toggleLabel, clearFilters } = useSearch();

  useUndoRedo();
  useSimulator(simulatorEnabled);

  const handleDragStart = useCallback((cardId, sourceColumnId) => {
    setDragState({ cardId, sourceColumnId });
  }, [setDragState]);

  const handleDragEnd = useCallback(() => {
    setDragState(null);
  }, [setDragState]);

  const handleOpenDetail = useCallback((cardId) => {
    setOpenCardId(cardId);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setOpenCardId(null);
  }, []);

  // Compute filtered card IDs per column
  const filteredByColumn = useMemo(() => {
    const hasFilter = query.trim() || activeLabels.length > 0;
    if (!hasFilter) return null; // null means show all

    const result = {};
    for (const colId of columnOrder) {
      const col = columns[colId];
      result[colId] = col.cardIds.filter((id) => {
        const card = cards[id];
        if (!card) return false;
        const matchesQuery = !query.trim() || card.title.toLowerCase().includes(query.toLowerCase());
        const matchesLabels =
          activeLabels.length === 0 || activeLabels.every((lbl) => card.labels.includes(lbl));
        return matchesQuery && matchesLabels;
      });
    }
    return result;
  }, [query, activeLabels, columnOrder, columns, cards]);

  const totalCards = useMemo(() => Object.keys(cards).length, [cards]);
  const filteredCount = useMemo(() => {
    if (!filteredByColumn) return totalCards;
    return Object.values(filteredByColumn).reduce((sum, arr) => sum + arr.length, 0);
  }, [filteredByColumn, totalCards]);

  return (
    <div className="app">
      {/* Screen reader live region */}
      <div id="sr-announcer" className="sr-only" aria-live="polite" aria-atomic="true" />

      <header className="app__header">
        <div className="app__header-left">
          <h1 className="app__title">
            <span className="app__title-icon">📋</span>
            Kanban Board
          </h1>
          <div className="app__stats">
            <span>{totalCards} cards</span>
            {filteredByColumn && <span className="app__stats-filtered">· {filteredCount} shown</span>}
          </div>
        </div>

        <div className="app__header-right">
          <div className="app__controls">
            <button
              className={`btn btn--sm ${simulatorEnabled ? 'btn--active' : ''}`}
              onClick={() => setSimulatorEnabled((v) => !v)}
              title="Toggle simulated user (moves a card every 10s)"
            >
              🤖 Simulator: {simulatorEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              className={`btn btn--sm ${simulateApiFailure ? 'btn--danger-active' : ''}`}
              onClick={toggleApiFailure}
              title="Simulate API failures on card moves"
            >
              💥 API Fail: {simulateApiFailure ? 'ON' : 'OFF'}
            </button>
            <button
              className="btn btn--sm"
              onClick={() => useBoardStore.getState().undo()}
              disabled={past.length === 0}
              title="Undo (Ctrl+Z)"
            >
              ↩ Undo
            </button>
            <button
              className="btn btn--sm"
              onClick={() => useBoardStore.getState().redo()}
              disabled={future.length === 0}
              title="Redo (Ctrl+Y)"
            >
              ↪ Redo
            </button>
          </div>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <div className="app__toolbar">
        <SearchBar value={rawQuery} onChange={handleQueryChange} onClear={clearFilters} />
        <FilterBar activeLabels={activeLabels} onToggle={toggleLabel} />
      </div>

      <ConflictBanner />

      <main className="board" role="main" aria-label="Kanban board">
        {columnOrder.map((colId) => (
          <Column
            key={colId}
            columnId={colId}
            query={query}
            activeLabels={activeLabels}
            filteredCardIds={filteredByColumn ? filteredByColumn[colId] : null}
            onOpenDetail={handleOpenDetail}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          />
        ))}
      </main>

      {openCardId && (
        <CardDetail cardId={openCardId} onClose={handleCloseDetail} />
      )}
    </div>
  );
}
