import { useEffect, useCallback, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useBoardStore } from '../../store/boardStore';
import { ALL_LABELS } from '../../utils/generateCards';
import { LABEL_COLORS } from '../Search/FilterBar';

export function CardDetail({ cardId, onClose }) {
  const card = useBoardStore((s) => s.cards[cardId]);
  const updateCard = useBoardStore((s) => s.updateCard);
  const columns = useBoardStore((s) => s.columns);
  const modalRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Add a description…' }),
    ],
    content: card?.description || '',
    onUpdate: ({ editor }) => {
      updateCard(cardId, { description: editor.getHTML() });
    },
  });

  // Focus trap & close on Escape
  useEffect(() => {
    const el = modalRef.current;
    if (!el) return;
    const focusable = el.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"]), .ProseMirror');
    if (focusable[0]) focusable[0].focus();

    function handleKey(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    el.addEventListener('keydown', handleKey);
    return () => el.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleLabelToggle = useCallback(
    (label) => {
      const newLabels = card.labels.includes(label)
        ? card.labels.filter((l) => l !== label)
        : [...card.labels, label];
      updateCard(cardId, { labels: newLabels });
    },
    [card?.labels, cardId, updateCard]
  );

  const handlePriorityChange = useCallback(
    (e) => updateCard(cardId, { priority: e.target.value }),
    [cardId, updateCard]
  );

  const handleTitleChange = useCallback(
    (e) => updateCard(cardId, { title: e.target.value }),
    [cardId, updateCard]
  );

  if (!card) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label={`Card detail: ${card.title}`}>
      <div className="modal" ref={modalRef}>
        <div className="modal__header">
          <input
            className="modal__title-input"
            value={card.title}
            onChange={handleTitleChange}
            aria-label="Card title"
          />
          <button className="modal__close" onClick={onClose} aria-label="Close modal">✕</button>
        </div>

        <div className="modal__body">
          <div className="modal__section">
            <label className="modal__label">Column</label>
            <span className="modal__value">{columns[card.columnId]?.title}</span>
          </div>

          <div className="modal__section">
            <label className="modal__label" htmlFor="priority-select">Priority</label>
            <select
              id="priority-select"
              className="modal__select"
              value={card.priority}
              onChange={handlePriorityChange}
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>

          <div className="modal__section">
            <label className="modal__label">Labels</label>
            <div className="modal__labels">
              {ALL_LABELS.map((lbl) => (
                <button
                  key={lbl}
                  className={`label-chip ${card.labels.includes(lbl) ? 'label-chip--active' : ''}`}
                  style={{ '--chip-color': LABEL_COLORS[lbl] || '#6366f1' }}
                  onClick={() => handleLabelToggle(lbl)}
                  aria-pressed={card.labels.includes(lbl)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="modal__section">
            <label className="modal__label">Description (Rich Text)</label>
            <div className="editor-wrapper">
              {editor && (
                <div className="editor-toolbar">
                  <button
                    className={`editor-btn ${editor.isActive('bold') ? 'editor-btn--active' : ''}`}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    title="Bold"
                    type="button"
                  >
                    <strong>B</strong>
                  </button>
                  <button
                    className={`editor-btn ${editor.isActive('italic') ? 'editor-btn--active' : ''}`}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    title="Italic"
                    type="button"
                  >
                    <em>I</em>
                  </button>
                  <button
                    className={`editor-btn ${editor.isActive('bulletList') ? 'editor-btn--active' : ''}`}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    title="Bullet list"
                    type="button"
                  >
                    ≡
                  </button>
                  <button
                    className={`editor-btn ${editor.isActive('heading', { level: 2 }) ? 'editor-btn--active' : ''}`}
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    title="Heading"
                    type="button"
                  >
                    H2
                  </button>
                  <button
                    className={`editor-btn ${editor.isActive('blockquote') ? 'editor-btn--active' : ''}`}
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    title="Blockquote"
                    type="button"
                  >
                    "
                  </button>
                </div>
              )}
              <EditorContent editor={editor} className="editor-content" />
            </div>
          </div>

          <div className="modal__section">
            <label className="modal__label">Created</label>
            <span className="modal__value">{new Date(card.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
