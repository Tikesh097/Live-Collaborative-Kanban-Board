import { useState, useCallback, useEffect, useMemo } from 'react';
import { debounce } from '../utils/debounce';

export function useSearch() {
  const [rawQuery, setRawQuery] = useState('');
  const [query, setQuery] = useState('');
  const [activeLabels, setActiveLabels] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const labels = params.get('labels');
    return labels ? labels.split(',').filter(Boolean) : [];
  });

  // Debounced query update
  const debouncedSetQuery = useCallback(debounce((val) => setQuery(val), 300), []);

  const handleQueryChange = useCallback(
    (val) => {
      setRawQuery(val);
      debouncedSetQuery(val);
    },
    [debouncedSetQuery]
  );

  // Sync labels to URL
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeLabels.length > 0) {
      url.searchParams.set('labels', activeLabels.join(','));
    } else {
      url.searchParams.delete('labels');
    }
    window.history.replaceState(null, '', url.toString());
  }, [activeLabels]);

  const toggleLabel = useCallback((label) => {
    setActiveLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setRawQuery('');
    setQuery('');
    setActiveLabels([]);
  }, []);

  return { rawQuery, query, activeLabels, handleQueryChange, toggleLabel, clearFilters };
}
