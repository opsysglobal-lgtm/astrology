import { useEffect, useRef, useState } from 'react';
import { searchBirthplaces } from '../services/birthChartService';

function BirthplaceAutocomplete({ value, selectedLocation, onTextChange, onSelectLocation, error }) {
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const query = (value || '').trim();
    if (selectedLocation && query === selectedLocation.display_name) {
      setSuggestions([]);
      setIsOpen(false);
      return undefined;
    }

    if (query.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return undefined;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchBirthplaces(query);
        setSuggestions(results);
        setIsOpen(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [value, selectedLocation]);

  return (
    <div ref={containerRef} className="relative flex flex-col gap-[6px]">
      <label
        htmlFor="enquiry-birth-place"
        className="text-[12px] font-semibold leading-[15px] text-[#251418]"
      >
        Birth Place
      </label>

      <input
        id="enquiry-birth-place"
        name="birth_place"
        type="text"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          onTextChange(e.target.value);
        }}
        placeholder="Search city (e.g. Jaipur, Delhi, Mumbai)"
        className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
      />

      {loading && (
        <span className="text-[11px] text-[#87662d]">Searching birthplaces...</span>
      )}

      {selectedLocation && (
        <span className="text-[11px] font-medium text-emerald-800">
          ✓ {selectedLocation.timezone} ({selectedLocation.latitude.toFixed(2)},{' '}
          {selectedLocation.longitude.toFixed(2)})
        </span>
      )}

      {error && <p className="text-[11px] text-rose-700">{error}</p>}

      {isOpen && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-[68px] z-30 max-h-56 overflow-y-auto rounded-[4px] border border-[#ded0c2] bg-white shadow-lg">
          {suggestions.map((loc, idx) => (
            <li key={`${loc.latitude}-${loc.longitude}-${idx}`}>
              <button
                type="button"
                onClick={() => {
                  onSelectLocation(loc);
                  setIsOpen(false);
                }}
                className="flex w-full cursor-pointer flex-col border-b border-[#f4ebe2] px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-[#f4ebe2]"
              >
                <span className="text-[12px] font-semibold text-[#251418]">
                  {[loc.city, loc.state, loc.country].filter(Boolean).join(', ') ||
                    loc.display_name}
                </span>
                <span className="text-[10.5px] text-[#5e4e4d]">
                  {loc.timezone} · {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default BirthplaceAutocomplete;
