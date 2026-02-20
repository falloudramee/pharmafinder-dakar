import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import AdminDashboard from '@/components/AdminDashboard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldCheck } from 'lucide-react';

export default function Admin() {
  const { user, isAdmin, loading, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const err = await signIn(email, password);
    if (err) setError('Email ou mot de passe incorrect');
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Skeleton className="w-80 h-64 rounded-2xl" />
      </div>
    );
  }

  // Connecté mais pas admin
  if (user && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8 border rounded-2xl shadow-md bg-card">
          <p className="text-destructive font-semibold mb-2">Accès refusé</p>
          <p className="text-muted-foreground text-sm">Vous n'avez pas les droits administrateur.</p>
        </div>
      </div>
    );
  }

  // Admin connecté
  if (user && isAdmin) {
    return <AdminDashboard />;
  }

  // Formulaire de connexion
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-primary-foreground mb-4 shadow-md">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-2xl font-bold">Admin ParmaFinder</h1>
          <p className="text-muted-foreground text-sm mt-1">Connexion réservée aux administrateurs</p>
        </div>

        <form onSubmit={handleLogin} className="bg-card border rounded-2xl p-6 shadow-md space-y-4">
          <div>
            <Label className="mb-1 block text-sm">Email</Label>
            <Input
              type="email"
              placeholder="admin@parmafinder.sn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <Label className="mb-1 block text-sm">Mot de passe</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Connexion...' : 'Se connecter'}
          </Button>
        </form>

        <p className="text-center mt-4 text-xs text-muted-foreground">
          <a href="/" className="underline hover:text-foreground">← Retour à la carte</a>
        </p>
      </div>
    </div>
  );
}
