import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import {
  AdminLoginCard,
  CsvImporterSection,
  ManualJogosSection,
  SorteioPublisherSection,
  useAdminAuth,
} from '../modules/admin';
import { useBolaoData } from '../modules/bolao';

type AdminTab = 'sorteio' | 'csv' | 'manuais';

export function AdminPage() {
  const {
    user,
    loadingAuth,
    submitting,
    authError,
    isFirebaseConfigured,
    loginGoogle,
    logout,
  } = useAdminAuth();

  const { jogos, sorteioOficial, recarregar } = useBolaoData();
  const [activeTab, setActiveTab] = useState<AdminTab>('sorteio');

  return (
    <div className="min-h-screen spatial-backdrop text-zinc-100 safe-bottom">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2.5 px-3 py-2.5 sm:px-4 sm:py-3.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.1]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Voltar ao Painel</span>
              <span className="sm:hidden">Voltar</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-5 w-5 shrink-0 text-amber-300" />
              <h1 className="text-sm sm:text-base font-semibold text-white truncate">
                <span className="sm:hidden">Admin</span>
                <span className="hidden sm:inline">Administração do Bolão</span>
              </h1>
            </div>
          </div>

          {user && (
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.1]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sair
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 sm:px-4 pt-4 sm:pt-6 space-y-4 sm:space-y-5">
        {loadingAuth ? (
          <div className="h-44 rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl animate-pulse" />
        ) : !user ? (
          <AdminLoginCard
            isFirebaseConfigured={isFirebaseConfigured}
            submitting={submitting}
            authError={authError}
            onLoginGoogle={loginGoogle}
          />
        ) : (
          <>
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-zinc-400">
              <span>
                Conectado como <strong className="text-zinc-100">{user.email}</strong>
              </span>
              <span>
                Jogos no banco:{' '}
                <strong className="text-emerald-400 font-mono">{jogos.length}</strong>
              </span>
            </div>

            <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveTab('sorteio')}
                className={`min-h-10 shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'sorteio'
                    ? 'bg-white text-zinc-950'
                    : 'border border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:text-zinc-100'
                }`}
              >
                1. Publicar Sorteio (31/12)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('csv')}
                className={`min-h-10 shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'csv'
                    ? 'bg-white text-zinc-950'
                    : 'border border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:text-zinc-100'
                }`}
              >
                2. Importar CSV (5 Grupos)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manuais')}
                className={`min-h-10 shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'manuais'
                    ? 'bg-white text-zinc-950'
                    : 'border border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:text-zinc-100'
                }`}
              >
                3. Jogos Manuais (084)
              </button>
            </nav>

            {activeTab === 'sorteio' && (
              <SorteioPublisherSection
                sorteioAtual={sorteioOficial}
                adminEmail={user.email}
              />
            )}

            {activeTab === 'csv' && (
              <CsvImporterSection onImportSuccess={recarregar} />
            )}

            {activeTab === 'manuais' && (
              <ManualJogosSection
                jogosExistentes={jogos}
                onSaveSuccess={recarregar}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
