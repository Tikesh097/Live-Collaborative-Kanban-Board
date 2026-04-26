export function SearchBar({ value, onChange, onClear }) {
  return (
    <div className="search-bar" role="search">
      <span className="search-bar__icon" aria-hidden="true">🔍</span>
      <input
        className="search-bar__input"
        type="text"
        placeholder="Search Cards here..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search cards"
      />
      {value && (
        <button className="search-bar__clear" onClick={onClear} aria-label="Clear search">
          ✕
        </button>
      )}
    </div>
  );
}
