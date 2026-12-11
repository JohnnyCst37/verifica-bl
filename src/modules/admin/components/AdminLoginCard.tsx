import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { ADMIN_AUTHORIZED_EMAIL } from '../../../shared/domain/bolaoConstants';
import { GlassCard } from '../../../shared/ui/GlassCard';
import { StatusBanner } from '../../../shared/ui/StatusBanner';

interface AdminLoginCardProps {
  isFirebaseConfigured: boolean;
  submitting: boolean;
  authError: string | null;
  onLoginGoogle: () => Promise<void>;
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AdminLoginCard({
  isFirebaseConfigured,
  submitting,
  authError,
  onLoginGoogle,
}: AdminLoginCardProps) {
  return (
    <GlassCard className="mx-auto max-w-3xl grid grid-cols-1 md:grid-cols-2">
      <div className="p-5 sm:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-amber-300">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Acesso Admin</h2>
            <p className="text-xs text-zinc-400">
              Autenticação via Conta Google (Firebase Auth)
            </p>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <StatusBanner tone="warning" title="Firebase não configurado">
            Preencha <code>VITE_FIREBASE_*</code> no <code>.env.local</code> (ou
            na Vercel) e ative o provedor Google no Firebase Authentication.
          </StatusBanner>
        )}

        {authError && <StatusBanner tone="error">{authError}</StatusBanner>}

        <div className="space-y-4">
          <div className="rounded-xl border border-white/[0.08] bg-black/40 p-3.5 text-xs text-zinc-400 space-y-1">
            <p className="font-medium text-zinc-200">Conta autorizada</p>
            <p className="font-mono text-emerald-400">{ADMIN_AUTHORIZED_EMAIL}</p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            disabled={!isFirebaseConfigured || submitting}
            onClick={() => void onLoginGoogle()}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-white text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
          >
            <GoogleIcon />
            <span>{submitting ? 'Conectando ao Google...' : 'Entrar com Google'}</span>
          </motion.button>

          <p className="md:hidden text-[11px] leading-relaxed text-zinc-400">
            Somente a conta autorizada pode publicar o sorteio ou importar jogos. O painel público permanece somente leitura.
          </p>
        </div>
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
            Somente a conta Google autorizada pode importar os 420 jogos via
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
