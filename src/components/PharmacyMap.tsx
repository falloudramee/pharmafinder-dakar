import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Pharmacy, getPharmacyStatus } from '@/types/pharmacy';

// Fix icônes Leaflet avec Vite/bundlers
// @ts-expect-error - Leaflet internal
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const STATUS_COLORS = {
  ouvert: '#16a34a',
  garde: '#ca8a04',
  ferme: '#dc2626',
} as const;

function createColoredIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:28px;height:28px;
      background:${color};
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      border:3px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -32],
  });
}

interface PharmacyMapProps {
  pharmacies: Pharmacy[];
}

export default function PharmacyMap({ pharmacies }: PharmacyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [14.6937, -17.4441],
      zoom: 12,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Géolocalisation utilisateur
    map.locate({ setView: false }).on('locationfound', (e) => {
      L.circleMarker(e.latlng, {
        radius: 10,
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.8,
        weight: 2,
      }).addTo(map).bindPopup('📍 Votre position');
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Met à jour les marqueurs quand les pharmacies changent
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Supprimer anciens marqueurs
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    pharmacies.forEach((pharmacy) => {
      const status = getPharmacyStatus(pharmacy);
      const color = STATUS_COLORS[status];
      const icon = createColoredIcon(color);

      const statusLabel =
        status === 'ouvert' ? '✅ Ouvert' : status === 'garde' ? '🌙 De garde' : '❌ Fermé';

      const badgeColor = color;

      const popupHtml = `
        <div style="min-width:220px;font-family:system-ui,sans-serif;">
          <div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:8px;">
            <div style="width:10px;height:10px;border-radius:50%;background:${color};flex-shrink:0;margin-top:4px;"></div>
            <div>
              <div style="font-weight:700;font-size:14px;line-height:1.2;">${pharmacy.nom}</div>
              <div style="font-size:12px;color:#6b7280;margin-top:2px;">${pharmacy.adresse}</div>
              <div style="font-size:11px;color:#9ca3af;">${pharmacy.quartier}</div>
            </div>
          </div>
          <span style="display:inline-block;background:${badgeColor};color:white;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:600;margin-bottom:8px;">
            ${statusLabel}
          </span>
          <div style="font-size:11px;color:#374151;margin-bottom:8px;">
            <div>📅 <strong>Lun–Sam :</strong> ${pharmacy.horaires.lundi_samedi}</div>
            <div>📅 <strong>Dimanche :</strong> ${pharmacy.horaires.dimanche}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${pharmacy.telephone ? `<a href="tel:${pharmacy.telephone}" style="display:flex;align-items:center;gap:4px;background:#2563eb;color:white;text-decoration:none;padding:4px 10px;border-radius:8px;font-size:11px;font-weight:500;">📞 Appeler</a>` : ''}
            <a href="https://www.google.com/maps/dir/?api=1&destination=${pharmacy.latitude},${pharmacy.longitude}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;gap:4px;background:#16a34a;color:white;text-decoration:none;padding:4px 10px;border-radius:8px;font-size:11px;font-weight:500;">🗺️ Itinéraire</a>
          </div>
        </div>
      `;

      const marker = L.marker([pharmacy.latitude, pharmacy.longitude], { icon })
        .addTo(map)
        .bindPopup(popupHtml, { maxWidth: 280 });

      markersRef.current.push(marker);
    });
  }, [pharmacies]);

  return <div ref={containerRef} style={{ height: '100%', width: '100%' }} />;
}
