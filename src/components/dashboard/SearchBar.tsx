import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Loader2 } from 'lucide-react';
import type { LocationInfo } from '@/services/weather';

interface SearchBarProps {
  onSearch: (loc: LocationInfo | string) => void;
  searchLocations: (query: string) => Promise<LocationInfo[]>;
}

export const SearchBar = ({ onSearch, searchLocations }: SearchBarProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      // Check if it's likely a zip/pincode (numbers only or small alphanumeric)
      if (/^\d{4,6}$/.test(query.trim())) {
        // Just let the user press enter for zip, or we can't easily autocomplete it
        setResults([]);
        setIsOpen(false);
        return;
      }

      setLoading(true);
      try {
        const res = await searchLocations(query);
        setResults(res);
        setIsOpen(res.length > 0);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, searchLocations]);

  const handleSelect = (loc: LocationInfo) => {
    onSearch(loc);
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && query.trim()) {
      // If it matches a pincode pattern or just raw search, pass string
      onSearch(query.trim());
      setQuery('');
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative z-50 w-full max-w-md mx-auto mb-6">
      <div className="relative flex items-center w-full h-12 rounded-full glass-panel-heavy overflow-hidden px-4">
        <Search className="w-5 h-5 text-white/50" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (results.length > 0) setIsOpen(true); }}
          placeholder="Search city or pincode..."
          className="w-full h-full bg-transparent border-none outline-none text-white px-3 placeholder:text-white/40 font-medium"
        />
        {loading && <Loader2 className="w-5 h-5 text-white/50 animate-spin" />}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-14 left-0 w-full glass-panel-heavy rounded-2xl overflow-hidden py-2"
          >
            {results.map((loc, i) => (
              <div
                key={`${loc.lat}-${loc.lon}-${i}`}
                onClick={() => handleSelect(loc)}
                className="flex items-center px-4 py-3 hover:bg-white/10 cursor-pointer transition-colors"
              >
                <MapPin className="w-4 h-4 text-white/50 mr-3" />
                <div className="flex flex-col">
                  <span className="text-white font-medium">{loc.name}</span>
                  <span className="text-white/50 text-xs">
                    {loc.state ? `${loc.state}, ` : ''}{loc.country}
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
