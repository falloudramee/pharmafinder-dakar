import { useState } from 'react';
import { Pharmacy } from '@/types/pharmacy';
import { useCreatePharmacy, useUpdatePharmacy } from '@/hooks/usePharmacies';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface PharmacyFormProps {
  pharmacy?: Pharmacy | null;
  open: boolean;
  onClose: () => void;
}

const DEFAULT_FORM = {
  nom: '',
  adresse: '',
  quartier: '',
  latitude: '',
  longitude: '',
  telephone: '',
  horaires_semaine: '08:00-22:00',
  horaires_dimanche: '09:00-13:00',
  est_de_garde: false,
  actif: true,
};

export default function PharmacyForm({ pharmacy, open, onClose }: PharmacyFormProps) {
  const create = useCreatePharmacy();
  const update = useUpdatePharmacy();

  const [form, setForm] = useState(() =>
    pharmacy
      ? {
          nom: pharmacy.nom,
          adresse: pharmacy.adresse,
          quartier: pharmacy.quartier,
          latitude: String(pharmacy.latitude),
          longitude: String(pharmacy.longitude),
          telephone: pharmacy.telephone ?? '',
          horaires_semaine: pharmacy.horaires.lundi_samedi,
          horaires_dimanche: pharmacy.horaires.dimanche,
          est_de_garde: pharmacy.est_de_garde,
          actif: pharmacy.actif,
        }
      : DEFAULT_FORM
  );

  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nom: form.nom,
      adresse: form.adresse,
      quartier: form.quartier,
      latitude: parseFloat(form.latitude),
      longitude: parseFloat(form.longitude),
      telephone: form.telephone || null,
      horaires: { lundi_samedi: form.horaires_semaine, dimanche: form.horaires_dimanche },
      est_de_garde: form.est_de_garde,
      actif: form.actif,
    };

    if (pharmacy) {
      await update.mutateAsync({ id: pharmacy.id, ...payload });
    } else {
      await create.mutateAsync(payload);
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{pharmacy ? 'Modifier la pharmacie' : 'Ajouter une pharmacie'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 mt-2">
          <div className="grid grid-cols-1 gap-3">
            <Field label="Nom *" value={form.nom} onChange={(v) => set('nom', v)} required />
            <Field label="Adresse *" value={form.adresse} onChange={(v) => set('adresse', v)} required />
            <Field label="Quartier *" value={form.quartier} onChange={(v) => set('quartier', v)} required />
            <div className="grid grid-cols-2 gap-2">
              <Field label="Latitude *" value={form.latitude} onChange={(v) => set('latitude', v)} required type="number" step="any" />
              <Field label="Longitude *" value={form.longitude} onChange={(v) => set('longitude', v)} required type="number" step="any" />
            </div>
            <Field label="Téléphone" value={form.telephone} onChange={(v) => set('telephone', v)} placeholder="+221 33 xxx xx xx" />
            <Field label="Horaires Lun–Sam" value={form.horaires_semaine} onChange={(v) => set('horaires_semaine', v)} placeholder="08:00-22:00" />
            <Field label="Horaires Dimanche" value={form.horaires_dimanche} onChange={(v) => set('horaires_dimanche', v)} placeholder="09:00-13:00 ou Fermé" />
          </div>

          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center gap-2">
              <Switch checked={form.est_de_garde} onCheckedChange={(v) => set('est_de_garde', v)} id="garde" />
              <Label htmlFor="garde">De garde</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.actif} onCheckedChange={(v) => set('actif', v)} id="actif" />
              <Label htmlFor="actif">Active</Label>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Annuler</Button>
            <Button type="submit" className="flex-1" disabled={create.isPending || update.isPending}>
              {pharmacy ? 'Enregistrer' : 'Ajouter'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label, value, onChange, required, type = 'text', placeholder, step,
}: {
  label: string; value: string; onChange: (v: string) => void;
  required?: boolean; type?: string; placeholder?: string; step?: string;
}) {
  return (
    <div>
      <Label className="mb-1 block text-xs">{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        required={required} placeholder={placeholder} step={step} />
    </div>
  );
}
