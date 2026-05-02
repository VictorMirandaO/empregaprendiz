import { db } from "./firebase";
import { collection, addDoc, query, where, getDocs, updateDoc, doc, serverTimestamp, orderBy, limit } from "firebase/firestore";

export interface Notificacao {
  id: string;
  jovemId: string;
  tipo: "perfil_visto" | "favoritado" | "desbloqueado" | "dica_ia";
  mensagem: string;
  lida: boolean;
  data: any;
  empresaNome?: string;
}

export async function criarNotificacao(
  jovemId: string, 
  tipo: "perfil_visto" | "favoritado" | "desbloqueado" | "dica_ia", 
  mensagem: string, 
  empresaNome?: string
) {
  if (!db) return;
  try {
    await addDoc(collection(db, "notificacoes_jovem"), {
      jovemId,
      tipo,
      mensagem,
      lida: false,
      data: serverTimestamp(),
      ...(empresaNome ? { empresaNome } : {})
    });
  } catch (error) {
    console.error("Erro ao criar notificação:", error);
  }
}

export async function buscarNotificacoes(jovemId: string): Promise<Notificacao[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "notificacoes_jovem"),
      where("jovemId", "==", jovemId),
      limit(50)
    );
    const snapshot = await getDocs(q);
    
    // Processar e ordenar localmente para evitar necessidade de índice composto no Firebase
    const notificacoes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notificacao));
    
    return notificacoes.sort((a, b) => {
      const timeA = a.data?.toMillis ? a.data.toMillis() : 0;
      const timeB = b.data?.toMillis ? b.data.toMillis() : 0;
      return timeB - timeA;
    });
  } catch (error) {
    console.error("Erro ao buscar notificações:", error);
    return [];
  }
}

export async function marcarComoLida(notificacaoId: string) {
  if (!db) return;
  try {
    await updateDoc(doc(db, "notificacoes_jovem", notificacaoId), {
      lida: true
    });
  } catch (error) {
    console.error("Erro ao marcar notificação como lida:", error);
  }
}
