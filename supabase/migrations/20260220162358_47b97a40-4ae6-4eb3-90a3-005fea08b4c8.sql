
-- 1. Enum pour les rôles
CREATE TYPE public.app_role AS ENUM ('admin');

-- 2. Table user_roles (séparée, sécurisée)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Fonction has_role (SECURITY DEFINER pour éviter récursion RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 4. Table pharmacies
CREATE TABLE public.pharmacies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  adresse TEXT NOT NULL,
  quartier TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  telephone TEXT,
  horaires JSONB NOT NULL DEFAULT '{"lundi_samedi": "08:00-22:00", "dimanche": "09:00-13:00"}',
  est_de_garde BOOLEAN NOT NULL DEFAULT FALSE,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies pharmacies
-- Lecture publique (tout le monde)
CREATE POLICY "Lecture publique des pharmacies"
ON public.pharmacies FOR SELECT
USING (true);

-- Insert réservé aux admins
CREATE POLICY "Admins peuvent insérer"
ON public.pharmacies FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Update réservé aux admins
CREATE POLICY "Admins peuvent modifier"
ON public.pharmacies FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Delete réservé aux admins
CREATE POLICY "Admins peuvent supprimer"
ON public.pharmacies FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 6. RLS user_roles : seuls les admins voient les rôles
CREATE POLICY "Admins voient tous les rôles"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
