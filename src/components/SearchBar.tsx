import { useEffect, useRef, useState } from 'react';
import { searchLocations } from '../services/weatherApi';
import type { GeoLocation, TempUnit } from '../types/weather';

interface SearchBarProps {
  currentLocation: GeoLocation;
  unit: TempUnit;
  refreshing: boolean;
  locating: boolean;
  onSelectLocation: (loc: GeoLocation) => void;
  onToggleUnit: (unit: TempUnit) => void;
  onLocateMe: () => void;
  onRefresh: () => void;
}

export function SearchBar({
  currentLocation,
  unit,
  refreshing,
  locating,
  onSelectLocation,
  onToggleUnit,
  onLocateMe,
  onRefresh,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const items = await searchLocations(trimmed, controller.signal);
        setResults(items);
        setOpen(true);
      } catch {
        // ignore abort/network error
      } finally {
        setSearching(false);
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePick = (loc: GeoLocation) => {
    onSelectLocation(loc);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  return (
    <header className="topbar">
      <div className="search-wrap" ref={containerRef}>
        <div className="glass-pill search-box">
          <svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder={`Search city… (${currentLocation.name})`}
            aria-label="Search city"
          />
          {searching && <span className="spinner-dot" aria-label="Searching" />}
          {query && !searching && (
            <button
              type="button"
              className="icon-clear"
              onClick={() => {
                setQuery('');
                setResults([]);
                setOpen(false);
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {open && results.length > 0 && (
          <ul className="search-dropdown glass-card" role="listbox">
            {results.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => handlePick(item)}>
                  <span className="result-name">{item.name}</span>
                  <span className="result-meta">
                    {[item.admin1, item.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="glass-pill action-btn"
          onClick={onLocateMe}
          disabled={locating}
          title="Use my current location"
          aria-label="Use my current location"
        >
          <svg
            className={`ui-icon ${locating ? 'anim-pulse-soft' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
          </svg>
          <span className="action-label">{locating ? 'Locating…' : 'Locate'}</span>
        </button>

        <button
          type="button"
          className="glass-pill action-btn"
          onClick={onRefresh}
          disabled={refreshing}
          title="Refresh live data"
          aria-label="Refresh live data"
        >
          <svg
            className={`ui-icon ${refreshing ? 'anim-spin-fast' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="glass-pill unit-switch" role="group" aria-label="Temperature unit">
          <button
            type="button"
            className={unit === 'C' ? 'active' : ''}
            onClick={() => onToggleUnit('C')}
          >
            °C
          </button>
          <button
            type="button"
            className={unit === 'F' ? 'active' : ''}
            onClick={() => onToggleUnit('F')}
          >
            °F
          </button>
        </div>
      </div>
    </header>
  );
}
