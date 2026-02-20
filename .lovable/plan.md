
## ParmaFinder – Plan d'implémentation (Simple & Optimal)

### 🗄️ Backend (Lovable Cloud / Supabase)

**1 seule table principale : `pharmacies`**
- id, nom, adresse, quartier, latitude, longitude, telephone, horaires (JSON), est_de_garde, actif

**Authentification admin**
- Table `user_roles` (enum : admin) séparée pour la sécurité
- Connexion email/mot de passe via Supabase Auth
- Route `/admin` protégée côté serveur

**RLS Policies**
- Lecture publique des pharmacies (tout le monde)
- Écriture (insert/update/delete) réservée aux admins uniquement

---

### 🖥️ Frontend (React + Leaflet)

**Page publique `/`**
- Carte Leaflet centrée sur Dakar avec géolocalisation utilisateur
- Marqueurs colorés (vert = ouvert, rouge = fermé, jaune = de garde)
- Calcul automatique ouvert/fermé selon l'heure actuelle vs horaires stockés
- Popup par pharmacie : nom, adresse, statut, horaires, téléphone cliquable, bouton itinéraire Google Maps
- Barre de recherche (nom / quartier) + filtre (Toutes / Ouvertes / De garde) au-dessus de la carte

**Page admin `/admin`**
- Formulaire de connexion simple
- Tableau des pharmacies avec boutons Ajouter / Modifier / Supprimer
- Toggle rapide "De garde" sur chaque ligne
- Formulaire complet pour créer/éditer une pharmacie

**Données pré-remplies**
- ~20 pharmacies réelles de Dakar (Plateau, Almadies, Médina, Mermoz, Guédiawaye, Pikine) insérées via le tool Supabase

---

### 📦 Librairies ajoutées
- `react-leaflet` + `leaflet` pour la carte
- Supabase client déjà disponible via Lovable Cloud
