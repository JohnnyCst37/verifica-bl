import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  FIRESTORE_COLLECTIONS,
  FIRESTORE_DOCS,
  JOGO_MANUAL_NUMERO,
} from '../../../shared/domain/bolaoConstants';
import type { Jogo, SorteioOficial } from '../../../shared/domain/bolao.types';
import { calcularCartao, criarJogoId } from '../../../shared/domain/matchEngine';
import { db, isFirebaseConfigured } from '../../../shared/firebase/client';

interface RawJogoDoc {
  grupo?: unknown;
  num_jogo?: unknown;
  cartao?: unknown;
  dezenas?: unknown;
  manual?: unknown;
}

interface RawSnapshotDoc {
  jogos?: unknown;
}

interface RawSorteioDoc {
  dezenas?: unknown;
  concurso?: unknown;
  publicado?: unknown;
  updatedAt?: unknown;
  updatedBy?: unknown;
}

function normalizeJogo(raw: RawJogoDoc, fallbackId?: string): Jogo | null {
  const grupo = Number(raw.grupo);
  const numJogo = Number(raw.num_jogo);
  if (!Number.isInteger(grupo) || !Number.isInteger(numJogo) || numJogo < 1) {
    return null;
  }

  const dezenas = Array.isArray(raw.dezenas)
    ? raw.dezenas.map((d) => Number(d)).filter((d) => Number.isInteger(d))
    : [];

  if (dezenas.length !== 6) return null;

  return {
    id: fallbackId ?? criarJogoId(grupo, numJogo),
    grupo,
    num_jogo: numJogo,
    cartao: Number.isInteger(Number(raw.cartao))
      ? Number(raw.cartao)
      : calcularCartao(numJogo),
    dezenas: [...dezenas].sort((a, b) => a - b),
    manual: typeof raw.manual === 'boolean' ? raw.manual : numJogo === JOGO_MANUAL_NUMERO,
  };
}

function sortJogos(jogos: Jogo[]): Jogo[] {
  return [...jogos].sort((a, b) =>
    a.grupo !== b.grupo ? a.grupo - b.grupo : a.num_jogo - b.num_jogo,
  );
}

export function subscribeSorteioOficial(params: {
  onUpdate: (sorteio: SorteioOficial) => void;
  onError: (err: Error) => void;
}): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    return () => {};
  }

  const ref = doc(db, FIRESTORE_COLLECTIONS.CONFIGURACAO, FIRESTORE_DOCS.SORTEIO_OFICIAL);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        params.onUpdate({
          dezenas: [],
          concurso: 'Mega da Virada',
          publicado: false,
          updatedAt: null,
        });
        return;
      }

      const data = snapshot.data() as RawSorteioDoc;
      const dezenas = Array.isArray(data.dezenas)
        ? data.dezenas.map((n) => Number(n)).filter((n) => Number.isInteger(n))
        : [];

      params.onUpdate({
        dezenas,
        concurso: typeof data.concurso === 'string' ? data.concurso : 'Mega da Virada',
        publicado: Boolean(data.publicado) && dezenas.length === 6,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
        updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : null,
      });
    },
    (error) => {
      params.onError(error);
    },
  );
}

export async function fetchAllJogos(): Promise<Jogo[]> {
  if (!isFirebaseConfigured || !db) {
    return [];
  }

  // FinOps: tenta 1 leitura compacta em configuracao/snapshot_jogos antes de varrer 420 docs.
  const snapshotRef = doc(
    db,
    FIRESTORE_COLLECTIONS.CONFIGURACAO,
    FIRESTORE_DOCS.SNAPSHOT_JOGOS,
  );
  const snapshotDoc = await getDoc(snapshotRef);
  if (snapshotDoc.exists()) {
    const data = snapshotDoc.data() as RawSnapshotDoc;
    if (Array.isArray(data.jogos) && data.jogos.length > 0) {
      const parsed = data.jogos
        .map((item) => normalizeJogo(item as RawJogoDoc))
        .filter((item): item is Jogo => item !== null);
      if (parsed.length > 0) {
        return sortJogos(parsed);
      }
    }
  }

  const querySnap = await getDocs(collection(db, FIRESTORE_COLLECTIONS.JOGOS));
  const jogos: Jogo[] = [];
  querySnap.forEach((docSnap) => {
    const parsed = normalizeJogo(docSnap.data() as RawJogoDoc, docSnap.id);
    if (parsed) jogos.push(parsed);
  });

  return sortJogos(jogos);
}
