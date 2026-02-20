import { useState } from 'react';
import { useAllPharmacies, useUpdatePharmacy, useDeletePharmacy } from '@/hooks/usePharmacies';
import { useAuth } from '@/hooks/useAuth';
import { Pharmacy, getPharmacyStatus } from '@/types/pharmacy';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import PharmacyForm from '@/components/PharmacyForm';
import { LogOut, Plus, Pencil, Trash2, ShieldCheck } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function AdminDashboard() {
  const { signOut } = useAuth();
  const { data: pharmacies, isLoading } = useAllPharmacies();
  const updatePharmacy = useUpdatePharmacy();
  const deletePharmacy = useDeletePharmacy();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Pharmacy | null>(null);

  const handleEdit = (p: Pharmacy) => { setEditing(p); setFormOpen(true); };
  const handleAdd = () => { setEditing(null); setFormOpen(true); };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground rounded-lg p-1.5">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">ParmaFinder Admin</h1>
              <p className="text-xs text-muted-foreground">Gestion des pharmacies</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleAdd}>
              <Plus size={14} className="mr-1" /> Ajouter
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut size={14} className="mr-1" /> Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Stats */}
        {pharmacies && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: 'Total', value: pharmacies.length, color: 'bg-primary/10 text-primary' },
              { label: 'Actives', value: pharmacies.filter(p => p.actif).length, color: 'bg-green-500/10 text-green-700' },
              { label: 'De garde', value: pharmacies.filter(p => p.est_de_garde).length, color: 'bg-yellow-500/10 text-yellow-700' },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl p-3 text-center ${s.color}`}>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  {['Nom', 'Quartier', 'Téléphone', 'Statut', 'De garde', 'Active', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading && Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))}
                {pharmacies?.map((p) => {
                  const status = getPharmacyStatus(p);
                  return (
                    <tr key={p.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{p.nom}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.quartier}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.telephone ?? '—'}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="secondary"
                          className={status === 'ouvert' ? 'bg-green-100 text-green-800' : status === 'garde' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}
                        >
                          {status === 'ouvert' ? '✅ Ouvert' : status === 'garde' ? '🌙 Garde' : '❌ Fermé'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Switch
                          checked={p.est_de_garde}
                          onCheckedChange={(v) => updatePharmacy.mutate({ id: p.id, est_de_garde: v })}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Switch
                          checked={p.actif}
                          onCheckedChange={(v) => updatePharmacy.mutate({ id: p.id, actif: v })}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(p)}>
                            <Pencil size={13} />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                                <Trash2 size={13} />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer {p.nom} ?</AlertDialogTitle>
                                <AlertDialogDescription>Cette action est irréversible.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deletePharmacy.mutate(p.id)} className="bg-destructive text-destructive-foreground">
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <PharmacyForm open={formOpen} onClose={() => setFormOpen(false)} pharmacy={editing} />
    </div>
  );
}
