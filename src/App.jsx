import { Toaster } from 'react-hot-toast';
import { Board } from './components/Board/Board';

export default function App() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <Board />

      <Toaster
        position="bottom-right"
        toastOptions={{
          className: `
            bg-[var(--toast-bg)] text-[var(--toast-color)]
            border border-[var(--border)]
            rounded-lg text-sm
          `,
        }}
      />
    </div>
  );
}
