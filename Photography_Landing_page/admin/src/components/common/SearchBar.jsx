import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <label className={`flex items-center gap-2 rounded-xl border border-cardBorder bg-beige px-3 py-2 text-muted focus-within:border-gold ${className}`}>
      <Search size={16} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-sm text-ink outline-none"
      />
    </label>
  );
}
