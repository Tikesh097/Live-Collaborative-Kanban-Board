export const ALL_LABELS = ['bug', 'urgent', 'feature', 'enhancement', 'docs', 'design', 'backend', 'frontend'];

const TASK_TITLES = [
  'Implement user authentication flow',
  'Fix broken pagination on dashboard',
  'Add dark mode support',
  'Refactor API service layer',
  'Write unit tests for auth module',
  'Design new onboarding screens',
  'Optimize database queries',
  'Update documentation for v2 API',
  'Fix memory leak in WebSocket handler',
  'Add CSV export functionality',
  'Implement rate limiting middleware',
  'Create reusable button component',
  'Set up CI/CD pipeline',
  'Fix CORS issues in production',
  'Add search functionality to user list',
  'Implement email notification system',
  'Migrate to TypeScript',
  'Add input validation to all forms',
  'Fix XSS vulnerability in comment field',
  'Improve error handling in file upload',
  'Add drag-and-drop file uploads',
  'Implement infinite scroll on feed',
  'Create admin role management',
  'Fix broken link in footer',
  'Add two-factor authentication',
  'Improve loading states UX',
  'Refactor legacy jQuery code',
  'Add analytics tracking',
  'Fix timezone conversion bug',
  'Implement real-time notifications',
];

const COLUMN_IDS = ['col-todo', 'col-inprogress', 'col-review', 'col-done'];

export function generateInitialData() {
  const cards = {};
  const columns = {
    'col-todo':       { id: 'col-todo',       title: 'To Do',      color: '#6366f1', cardIds: [] },
    'col-inprogress': { id: 'col-inprogress', title: 'In Progress', color: '#f59e0b', cardIds: [] },
    'col-review':     { id: 'col-review',     title: 'Review',     color: '#8b5cf6', cardIds: [] },
    'col-done':       { id: 'col-done',       title: 'Done',       color: '#10b981', cardIds: [] },
  };

  for (let i = 1; i <= 120; i++) {
    const id = `card-${i}`;
    const colId = COLUMN_IDS[i % 4];
    const titleBase = TASK_TITLES[(i - 1) % TASK_TITLES.length];
    const numLabels = Math.floor(Math.random() * 3);
    const labels = [];
    for (let j = 0; j < numLabels; j++) {
      const lbl = ALL_LABELS[Math.floor(Math.random() * ALL_LABELS.length)];
      if (!labels.includes(lbl)) labels.push(lbl);
    }

    cards[id] = {
      id,
      title: `${titleBase} #${i}`,
      description: '',
      labels,
      columnId: colId,
      priority: ['low', 'medium', 'high'][i % 3],
      createdAt: Date.now() - i * 86400000,
    };
    columns[colId].cardIds.push(id);
  }

  return { cards, columns, columnOrder: COLUMN_IDS };
}
