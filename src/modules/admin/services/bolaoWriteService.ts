import {
  collection,
  doc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  FIRESTORE_COLLECTIONS,
  FIRESTORE_DOCS,
} from '../../../shared/domain/bolaoConstants';
import type { Jogo } from '../../../shared/domain/bolao.types';
import { auth, db } from '../../../shared/firebase/client';

const BATCH_LIMIT = 400;

async function ensureAdminSession(): Promise<void> {
  if (!db) {
    throw new Error('Firestore não configurado.');
  }
  const user = auth?.currentUser;
  if (!user) {
    throw new Error(
      'Sessão administrativa ausente. Saia e entre novamente com Google.',
    );
  }
  await user.getIdToken(true);
}

async function syncSnapshotJogos(): Promise<void> {
  if (!db) return;

  const snap = await getDocs(collection(db, FIRESTORE_COLLECTIONS.JOGOS));
  const jogos: Jogo[] = [];
  snap.forEach((docSnap) => {
    const data = docSnap.data() as Partial<Jogo>;
    if (
      typeof data.grupo === 'number' &&
      typeof data.num_jogo === 'number' &&
      Array.isArray(data.dezenas)
    ) {
      jogos.push({
        id: docSnap.id,
        grupo: data.grupo,
        num_jogo: data.num_jogo,
        cartao:
          typeof data.cartao === 'number'
            ? data.cartao
            : Math.floor((data.num_jogo - 1) / 3) + 1,
        dezenas: data.dezenas,
        manual: Boolean(data.manual),
      });
    }
  });

  jogos.sort((a, b) =>
    a.grupo !== b.grupo ? a.grupo - b.grupo : a.num_jogo - b.num_jogo,
  );

  await setDoc(
    doc(db, FIRESTORE_COLLECTIONS.CONFIGURACAO, FIRESTORE_DOCS.SNAPSHOT_JOGOS),
    {
      jogos,
      total: jogos.length,
      updatedAt: new Date().toISOString(),
    },
  );
}

export async function batchImportJogos(jogos: readonly Jogo[]): Promise<number> {
  await ensureAdminSession();
  if (!db) {
    throw new Error('Firestore não configurado.');
  }

  let committed = 0;
  for (let i = 0; i < jogos.length; i += BATCH_LIMIT) {
    const chunk = jogos.slice(i, i + BATCH_LIMIT);
    const batch = writeBatch(db);

    for (const jogo of chunk) {
      const ref = doc(db, FIRESTORE_COLLECTIONS.JOGOS, jogo.id);
      batch.set(ref, {
        grupo: jogo.grupo,
        num_jogo: jogo.num_jogo,
        cartao: jogo.cartao || Math.floor((jogo.num_jogo - 1) / 3) + 1,
        dezenas: [...jogo.dezenas],
        manual: jogo.manual,
      });
    }

    await batch.commit();
    committed += chunk.length;
  }

  await syncSnapshotJogos();
  return committed;
}

export async function saveManualJogos(
  jogosManuais: readonly Jogo[],
): Promise<number> {
  return batchImportJogos(jogosManuais);
}

export async function publishSorteioOficial(params: {
  dezenas: readonly number[];
  concurso: string;
  adminEmail?: string | null;
}): Promise<void> {
  await ensureAdminSession();
  if (!db) {
    throw new Error('Firestore não configurado.');
  }

  const ref = doc(
    db,
    FIRESTORE_COLLECTIONS.CONFIGURACAO,
    FIRESTORE_DOCS.SORTEIO_OFICIAL,
  );
  await setDoc(ref, {
    dezenas: [...params.dezenas],
    concurso: params.concurso.trim() || 'Mega da Virada',
    publicado: true,
    updatedAt: new Date().toISOString(),
    updatedBy: params.adminEmail ?? null,
  });
}

export async function clearSorteioOficial(
  adminEmail?: string | null,
): Promise<void> {
  await ensureAdminSession();
  if (!db) {
    throw new Error('Firestore não configurado.');
  }

  const ref = doc(
    db,
    FIRESTORE_COLLECTIONS.CONFIGURACAO,
    FIRESTORE_DOCS.SORTEIO_OFICIAL,
  );
  await setDoc(ref, {
    dezenas: [],
    concurso: 'Mega da Virada',
    publicado: false,
    updatedAt: new Date().toISOString(),
    updatedBy: adminEmail ?? null,
  });
}
