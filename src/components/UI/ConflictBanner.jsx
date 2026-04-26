import { useBoardStore } from '../../store/boardStore';
import toast from 'react-hot-toast';

export function ConflictBanner() {
  const conflict = useBoardStore((s) => s.conflict);
  const resolveConflict = useBoardStore((s) => s.resolveConflict);
  const cards = useBoardStore((s) => s.cards);
  const columns = useBoardStore((s) => s.columns);

  if (!conflict) return null;

  const card = cards[conflict.cardId];
  const toCol = columns[conflict.toColumnId];

  const handleAccept = () => {
    resolveConflict('accept');
    toast.success('Conflict resolved — remote change accepted.');
    const announcer = document.getElementById('sr-announcer');
    if (announcer) announcer.textContent = 'Conflict resolved, remote change accepted.';
  };

  const handleRevert = () => {
    resolveConflict('revert');
    toast('Conflict resolved — your card position restored.', { icon: '↩️' });
    const announcer = document.getElementById('sr-announcer');
    if (announcer) announcer.textContent = 'Conflict resolved, your position restored.';
  };

  return (
    <div className="conflict-banner" role="alertdialog" aria-live="assertive" aria-label="Drag conflict detected">
      <div className="conflict-banner__inner">
        <span className="conflict-banner__icon">⚠️</span>
        <div className="conflict-banner__text">
          <strong>Conflict!</strong> Another user moved{' '}
          <em>"{card?.title?.slice(0, 40)}..."</em> to <strong>{toCol?.title}</strong>{' '}
          while you were dragging it.
        </div>
        <div className="conflict-banner__actions">
          <button className="btn btn--sm btn--danger" onClick={handleRevert}>
            ↩ Revert
          </button>
          <button className="btn btn--sm btn--primary" onClick={handleAccept}>
            ✓ Accept
          </button>
        </div>
      </div>
    </div>
  );
}
