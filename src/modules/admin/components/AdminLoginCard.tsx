import { useState, type FormEvent } from 'react';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { GlassCard } from '../../../shared/ui/GlassCard';
import { StatusBanner } from '../../../shared/ui/StatusBanner';

interface AdminLoginCardProps {
  isFirebaseConfigured: boolean;
  submitting: boolean;
  authError: string | null;
  onLogin: (email: string, password: string) => Promise<void>;
}

export function AdminLoginCard({
  isFirebaseConfigured,
  submitting,
  authError,
  onLogin,
}: AdminLoginCardProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onLogin(email, password);
  };

  return (
    <GlassCard className="mx-auto max-w-3xl grid grid-cols-1 md:grid-cols-2">
      <div className="p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-amber-300">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Acesso Admin</h2>
            <p className="text-xs text-zinc-400">
              Autenticação via Firebase Auth
            </p>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <StatusBanner tone="warning" title="Firebase não configurado">
            Preencha <code>VITE_FIREBASE_*</code> no <code>.env.local</code> (ou
            na Vercel) e ative Authentication (E-mail/Senha).
          </StatusBanner>
        )}

        {authError && <StatusBanner tone="error">{authError}</StatusBanner>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              E-mail do Administrador
            </label>
            <input
              id="admin-email"
              type="email"
              required
              disabled={!isFirebaseConfigured || submitting}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@seudominio.com"
              className="h-11 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/20 disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              Senha
            </label>
            <input
              id="admin-password"
              type="password"
              required
              disabled={!isFirebaseConfigured || submitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/20 disabled:opacity-50"
            />
          </div>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.98 }}
            disabled={!isFirebaseConfigured || submitting}
            className="h-11 w-full rounded-xl bg-white text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
          >
            {submitting ? 'Autenticando...' : 'Entrar no Painel'}
          </motion.button>
        </form>
      </div>

      <div className="hidden md:flex flex-col justify-between border-l border-white/[0.07] bg-black/45 p-8">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Zero Trust Firestore
          </span>
          <h3 className="text-xl font-semibold tracking-tight text-white">
            Governança do Bolão · 50 Cotas
          </h3>
          <p className="text-xs leading-relaxed text-zinc-400">
            Somente administradores autenticados podem importar os 420 jogos via
            CSV, registrar os 5 jogos manuais (084) e publicar o resultado oficial
            de 31/12.
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[11px] text-zinc-400 space-y-1">
          <p className="font-medium text-zinc-200">Painel público protegido</p>
          <p>
            Participantes conferem e simulam 6 dezenas localmente sem permissão de
            escrita no banco.
          </p>
        </div>
      </div>
    </GlassCard>
  );
}
