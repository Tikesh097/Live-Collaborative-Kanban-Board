import { ALL_LABELS } from '../../utils/generateCards';

const LABEL_COLORS = {
  bug: '#ef4444',
  urgent: '#f97316',
  feature: '#3b82f6',
  enhancement: '#8b5cf6',
  docs: '#6b7280',
  design: '#ec4899',
  backend: '#14b8a6',
  frontend: '#f59e0b',
};

export function FilterBar({ activeLabels, onToggle }) {
  return (
    <div className="filter-bar" role="group" aria-label="Filter by label">
      <span className="filter-bar__label">Labels:</span>
      {ALL_LABELS.map((label) => (
        <button
          key={label}
          className={`label-chip ${activeLabels.includes(label) ? 'label-chip--active' : ''}`}
          style={{ '--chip-color': LABEL_COLORS[label] || '#6366f1' }}
          onClick={() => onToggle(label)}
          aria-pressed={activeLabels.includes(label)}
          aria-label={`Filter by ${label}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export { LABEL_COLORS };
