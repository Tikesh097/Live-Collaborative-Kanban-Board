import { useEffect, useRef } from 'react';
import { useBoardStore } from '../store/boardStore';
import toast from 'react-hot-toast';

export function useSimulator(enabled = true) {
  const storeRef = useRef(null);

  useEffect(() => {
    storeRef.current = useBoardStore.getState;
  });

  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(() => {
      const state = useBoardStore.getState();
      const { cards, columns, columnOrder, dragState, moveCard, setConflict } = state;

      const cardIds = Object.keys(cards);
      if (cardIds.length === 0) return;

      const randomCardId = cardIds[Math.floor(Math.random() * cardIds.length)];
      const card = cards[randomCardId];
      const availableCols = columnOrder.filter((c) => c !== card.columnId);
      if (availableCols.length === 0) return;

      const targetColId = availableCols[Math.floor(Math.random() * availableCols.length)];

      // Check conflict — is user currently dragging this card?
      if (dragState && dragState.cardId === randomCardId) {
        setConflict({
          cardId: randomCardId,
          fromColumnId: card.columnId,
          toColumnId: targetColId,
        });
        return;
      }

      // No conflict — perform the simulated move
      moveCard(randomCardId, card.columnId, targetColId, undefined, { skipHistory: true });

      toast(`🤖 Simulated user moved "${card.title.slice(0, 30)}..." to ${columns[targetColId]?.title}`, {
        duration: 3000,
        style: { fontSize: '13px' },
      });

      // Announce for screen readers
      const announcer = document.getElementById('sr-announcer');
      if (announcer) {
        announcer.textContent = `Simulated user moved card ${card.title} to column ${columns[targetColId]?.title}`;
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [enabled]);
}
