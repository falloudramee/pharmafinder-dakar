import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PharmacyFilter } from '@/types/pharmacy';

interface SearchFilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  filter: PharmacyFilter;
  onFilterChange: (f: PharmacyFilter) => void;
  counts: { toutes: number; ouvertes: number; garde: number };
}

const FILTERS: { key: PharmacyFilter; label: string; emoji: string }[] = [
  { key: 'toutes', label: 'Toutes', emoji: '🏥' },
  { key: 'ouvertes', label: 'Ouvertes', emoji: '✅' },
  { key: 'garde', label: 'De garde', emoji: '🌙' },
];

export default function SearchFilterBar({ search, onSearchChange, filter, onFilterChange, counts }: SearchFilterBarProps) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-lg px-4">
      <div className="bg-background/95 backdrop-blur-sm rounded-2xl shadow-lg border border-border p-3 flex flex-col gap-2">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9 h-9 text-sm rounded-xl"
            placeholder="Rechercher par nom ou quartier..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        {/* Filters */}
        <div className="flex gap-2 items-center">
          <Filter size={14} className="text-muted-foreground flex-shrink-0" />
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => onFilterChange(f.key)}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                filter === f.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              {f.emoji} {f.label}
              <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px]">
                {f.key === 'toutes' ? counts.toutes : f.key === 'ouvertes' ? counts.ouvertes : counts.garde}
              </Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
