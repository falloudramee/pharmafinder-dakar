import { useState } from 'react';
import { usePharmacies } from '@/hooks/usePharmacies';
import { getPharmacyStatus, PharmacyFilter } from '@/types/pharmacy';
import PharmacyMap from '@/components/PharmacyMap';
import SearchFilterBar from '@/components/SearchFilterBar';
import { Skeleton } from '@/components/ui/skeleton';

export default function Index() {
  const { data: pharmacies, isLoading } = usePharmacies();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<PharmacyFilter>('toutes');

  const filtered = (pharmacies ?? []).filter((p) => {
    const matchSearch =
      p.nom.toLowerCase().includes(search.toLowerCase()) ||
      p.quartier.toLowerCase().includes(search.toLowerCase());
    const status = getPharmacyStatus(p);
    const matchFilter =
      filter === 'toutes' ||
      (filter === 'ouvertes' && status === 'ouvert') ||
      (filter === 'garde' && status === 'garde');
    return matchSearch && matchFilter;
  });

  const counts = {
    toutes: (pharmacies ?? []).length,
    ouvertes: (pharmacies ?? []).filter((p) => getPharmacyStatus(p) === 'ouvert').length,
    garde: (pharmacies ?? []).filter((p) => p.est_de_garde).length,
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      {/* Logo / titre */}
      <div className="absolute top-4 left-4 z-[1000]">
        <div className="flex items-center gap-2 bg-background/95 backdrop-blur-sm rounded-xl px-3 py-2 shadow-md border border-border">
          <span className="text-2xl">💊</span>
          <div>
            <h1 className="font-extrabold text-base leading-none text-foreground">ParmaFinder</h1>
            <p className="text-[10px] text-muted-foreground leading-none">Dakar & banlieue</p>
          </div>
        </div>
      </div>

      {/* Légende */}
      <div className="absolute bottom-6 left-4 z-[1000]">
      <div className="bg-background/95 backdrop-blur-sm rounded-xl px-3 py-2 shadow-md border border-border text-xs space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full" style={{ background: '#16a34a' }} /> Ouverte
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full" style={{ background: '#ca8a04' }} /> De garde
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full" style={{ background: '#dc2626' }} /> Fermée
          </div>
        </div>
      </div>

      {/* Barre recherche + filtres */}
      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filter={filter}
        onFilterChange={setFilter}
        counts={counts}
      />

      {/* Carte */}
      {isLoading ? (
        <div className="w-full h-full flex items-center justify-center">
          <Skeleton className="w-full h-full" />
        </div>
      ) : (
        <PharmacyMap pharmacies={filtered} />
      )}

      {/* Compteur résultats */}
      {!isLoading && (
        <div className="absolute bottom-6 right-4 z-[1000]">
          <div className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1.5 rounded-full shadow-md">
            {filtered.length} pharmacie{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}
    </div>
  );
}
