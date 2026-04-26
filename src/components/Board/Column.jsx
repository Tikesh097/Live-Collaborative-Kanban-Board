import React, { useCallback, useRef, useState } from 'react';
import { FixedSizeList as List } from 'react-window';
import { useBoardStore } from '../../store/boardStore';
import Card from './Card';

const CARD_HEIGHT = 110;
const CARD_GAP = 8;
const ITEM_SIZE = CARD_HEIGHT + CARD_GAP;

function Column({ columnId, query, activeLabels, filteredCardIds, onOpenDetail, onDragStart, onDragEnd }) {
  const column = useBoardStore((s) => s.columns[columnId]);
  const moveCard = useBoardStore((s) => s.moveCard);
  const dragState = useBoardStore((s) => s.dragState);

  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const listRef = useRef(null);
  const containerRef = useRef(null);

  const displayIds = filteredCardIds ?? column.cardIds;
  const totalIds = column.cardIds;

  // Keyboard navigation: arrow keys move focus between cards in this column
  const handleColumnKeyDown = useCallback(
    (e) => {
      const items = containerRef.current?.querySelectorAll('[role="listitem"]');
      if (!items || items.length === 0) return;
      const focused = document.activeElement;
      const idx = Array.from(items).indexOf(focused);
      if (e.key === 'ArrowDown' && idx < items.length - 1) {
        e.preventDefault();
        items[idx + 1].focus();
      } else if (e.key === 'ArrowUp' && idx > 0) {
        e.preventDefault();
        items[idx - 1].focus();
      }
    },
    []
  );

  const handleDragOver = useCallback(
    (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setIsDragOver(true);

      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const idx = Math.floor(y / ITEM_SIZE);
      setDragOverIndex(Math.max(0, Math.min(idx, displayIds.length)));
    },
    [displayIds.length]
  );

  const handleDragLeave = useCallback((e) => {
    if (!containerRef.current?.contains(e.relatedTarget)) {
      setIsDragOver(false);
      setDragOverIndex(null);
    }
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      setDragOverIndex(null);

      const cardId = e.dataTransfer.getData('text/plain');
      if (!cardId || !dragState) return;

      const { sourceColumnId } = dragState;

      // Map filtered index back to real index
      let insertIndex = dragOverIndex ?? displayIds.length;
      if (filteredCardIds) {
        // When filtered, insert at end of actual column
        insertIndex = totalIds.length;
      }

      moveCard(cardId, sourceColumnId, columnId, insertIndex);

      const announcer = document.getElementById('sr-announcer');
      if (announcer) {
        announcer.textContent = `Card moved to column ${column.title} at position ${insertIndex + 1}`;
      }
    },
    [dragState, dragOverIndex, displayIds.length, filteredCardIds, totalIds.length, moveCard, columnId, column?.title]
  );

  const addCardHandler = useCallback(() => {
    const title = prompt('Card title:');
    if (title?.trim()) {
      useBoardStore.getState().addCard(columnId, title.trim());
    }
  }, [columnId]);

  const ItemRenderer = useCallback(
    ({ index, style }) => {
      const cardId = displayIds[index];
      if (!cardId) return null;
      // Check if card matches filters
      const isDimmed = false;

      return (
        <div style={{ ...style, padding: '0 4px 8px 4px' }}>
          <Card
            key={cardId}
            cardId={cardId}
            query={query}
            isDimmed={isDimmed}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onOpenDetail={onOpenDetail}
          />
        </div>
      );
    },
    [displayIds, query, onDragStart, onDragEnd, onOpenDetail]
  );

  const listHeight = Math.min(displayIds.length * ITEM_SIZE + 20, 600);

  return (
    <div
      className={`column ${isDragOver ? 'column--drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onKeyDown={handleColumnKeyDown}
      aria-dropeffect="move"
      role="region"
      aria-label={`${column.title} column, ${displayIds.length} cards`}
    >
      <div className="column__header" style={{ borderTopColor: column.color }}>
        <h2 className="column__title">{column.title}</h2>
        <span className="column__count" style={{ background: column.color + '22', color: column.color }}>
          {displayIds.length}
        </span>
      </div>

      <div
        ref={containerRef}
        className="column__cards"
        role="list"
        aria-label={`${column.title} cards`}
        style={{ minHeight: 80, position: 'relative' }}
      >
        {/* Drag placeholder */}
        {isDragOver && dragOverIndex !== null && (
          <div
            className="drop-placeholder"
            style={{ top: dragOverIndex * ITEM_SIZE, position: 'absolute', left: 4, right: 4 }}
          />
        )}

        {displayIds.length === 0 ? (
          <div className="column__empty">
            {isDragOver ? '📥 Drop here' : 'No cards'}
          </div>
        ) : (
          <List
            ref={listRef}
            height={listHeight}
            itemCount={displayIds.length}
            itemSize={ITEM_SIZE}
            width="100%"
            style={{ overflowX: 'hidden' }}
          >
            {ItemRenderer}
          </List>
        )}
      </div>

      <button className="column__add-btn" onClick={addCardHandler} aria-label={`Add card to ${column.title}`}>
        + Add Card
      </button>
    </div>
  );
}

export default React.memo(Column);
