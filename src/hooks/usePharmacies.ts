import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Pharmacy, Horaires } from '@/types/pharmacy';
import { toast } from '@/hooks/use-toast';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): Pharmacy {
  return { ...row, horaires: row.horaires as Horaires } as Pharmacy;
}

export function usePharmacies() {
  return useQuery({
    queryKey: ['pharmacies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pharmacies')
        .select('*')
        .eq('actif', true)
        .order('nom');
      if (error) throw error;
      return (data ?? []).map(mapRow);
    },
  });
}

export function useAllPharmacies() {
  return useQuery({
    queryKey: ['pharmacies-all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pharmacies')
        .select('*')
        .order('nom');
      if (error) throw error;
      return (data ?? []).map(mapRow);
    },
  });
}

export function useUpdatePharmacy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Pharmacy> & { id: string }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await supabase.from('pharmacies').update(updates as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pharmacies'] });
      qc.invalidateQueries({ queryKey: ['pharmacies-all'] });
      toast({ title: 'Pharmacie mise à jour' });
    },
    onError: () => toast({ title: 'Erreur lors de la mise à jour', variant: 'destructive' }),
  });
}

export function useCreatePharmacy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pharmacy: Omit<Pharmacy, 'id' | 'created_at'>) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await supabase.from('pharmacies').insert(pharmacy as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pharmacies'] });
      qc.invalidateQueries({ queryKey: ['pharmacies-all'] });
      toast({ title: 'Pharmacie ajoutée' });
    },
    onError: () => toast({ title: 'Erreur lors de la création', variant: 'destructive' }),
  });
}

export function useDeletePharmacy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('pharmacies').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pharmacies'] });
      qc.invalidateQueries({ queryKey: ['pharmacies-all'] });
      toast({ title: 'Pharmacie supprimée' });
    },
    onError: () => toast({ title: 'Erreur lors de la suppression', variant: 'destructive' }),
  });
}
