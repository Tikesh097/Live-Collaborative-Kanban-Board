import React, { useRef, useCallback } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { Highlight } from '../UI/Highlight';
import { LABEL_COLORS } from '../Search/FilterBar';

const PRIORITY_ICONS = { low: '🟢', medium: '🟡', high: '🔴' };

const Card = React.memo(function Card({
  cardId,
  query,
  isDimmed,
  onDragStart,
  onDragEnd,
  onOpenDetail,
  style, // from react-window
}) {
  const card = useBoardStore((s) => s.cards[cardId]);
  const dragState = useBoardStore((s) => s.dragState);
  const ref = useRef(null);

  const handleDragStart = useCallback(
    (e) => {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', cardId);

      // Custom ghost — semi-transparent clone
      const ghost = ref.current.cloneNode(true);
      ghost.style.cssText = `
        position:fixed; top:-1000px; left:-1000px;
        width:${ref.current.offsetWidth}px;
        opacity:0.85; transform:rotate(3deg) scale(1.03);
        pointer-events:none; z-index:9999;
        background: var(--card-bg); border-radius:10px;
        box-shadow:0 8px 32px rgba(0,0,0,0.25);
      `;
      document.body.appendChild(ghost);
      e.dataTransfer.setDragImage(ghost, ghost.offsetWidth / 2, 30);
      setTimeout(() => document.body.removeChild(ghost), 0);

      onDragStart(cardId, card.columnId);

      // Screen reader announcement
      const announcer = document.getElementById('sr-announcer');
      if (announcer) announcer.textContent = `Picked up card: ${card.title}`;
    },
    [cardId, card?.columnId, card?.title, onDragStart]
  );

  const handleDragEnd = useCallback(
    (e) => {
      onDragEnd();
    },
    [onDragEnd]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpenDetail(cardId);
      }
    },
    [cardId, onOpenDetail]
  );

  if (!card) return null;

  const isBeingDragged = dragState?.cardId === cardId;

  return (
    <div
      ref={ref}
      style={style}
      className={`card ${isBeingDragged ? 'card--dragging' : ''} ${isDimmed ? 'card--dimmed' : ''}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onOpenDetail(cardId)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="listitem"
      aria-grabbed={isBeingDragged}
      aria-label={`Card: ${card.title}. Priority: ${card.priority}. Labels: ${card.labels.join(', ') || 'none'}.`}
    >
      <div className="card__header">
        <span className="card__priority" title={`Priority: ${card.priority}`}>
          {PRIORITY_ICONS[card.priority]}
        </span>
        <span className="card__id">#{card.id.replace('card-', '')}</span>
      </div>

      <div className="card__title">
        <Highlight text={card.title} query={query} />
      </div>

      {card.labels.length > 0 && (
        <div className="card__labels">
          {card.labels.map((lbl) => (
            <span
              key={lbl}
              className="card__label"
              style={{ background: LABEL_COLORS[lbl] + '22', color: LABEL_COLORS[lbl], borderColor: LABEL_COLORS[lbl] + '55' }}
            >
              {lbl}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});

export default Card;
