export interface Horaires {
  lundi_samedi: string;
  dimanche: string;
}

export interface Pharmacy {
  id: string;
  nom: string;
  adresse: string;
  quartier: string;
  latitude: number;
  longitude: number;
  telephone: string | null;
  horaires: Horaires;
  est_de_garde: boolean;
  actif: boolean;
  created_at?: string;
}

export type PharmacyFilter = 'toutes' | 'ouvertes' | 'garde';

export function isPharmacyOpen(horaires: Horaires, est_de_garde: boolean): boolean {
  if (est_de_garde) return true;
  const now = new Date();
  const day = now.getDay(); // 0=dimanche, 1=lundi, ...6=samedi
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  const schedule = day === 0 ? horaires.dimanche : horaires.lundi_samedi;
  if (!schedule || schedule === 'Fermé') return false;
  
  const [open, close] = schedule.split('-');
  if (!open || !close) return false;
  
  return timeStr >= open && timeStr <= close;
}

export function getPharmacyStatus(pharmacy: Pharmacy): 'garde' | 'ouvert' | 'ferme' {
  if (pharmacy.est_de_garde) return 'garde';
  if (isPharmacyOpen(pharmacy.horaires, pharmacy.est_de_garde)) return 'ouvert';
  return 'ferme';
}
