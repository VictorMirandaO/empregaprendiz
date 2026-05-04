import { db } from "./firebase";
import { collection, addDoc, query, where, getDocs, doc, serverTimestamp, increment, updateDoc, getDoc } from "firebase/firestore";
import { criarNotificacao } from "./notificacoes";

export interface Interacao {
  id?: string;
  empresaId: string;
  jovemId: string;
  tipo: "visualizacao" | "favorito" | "desbloqueio";
  data: any;
  empresaNome: string;
}

// Helper para pegar nome da empresa de forma simples
async function getNomeEmpresa(empresaId: string): Promise<string> {
  if (!db) return "Empresa Confidencial";
  try {
    const d = await getDoc(doc(db, "empresas", empresaId));
    if (d.exists() && d.data().nomeFantasia) return d.data().nomeFantasia;
  } catch (e) {}
  return "Uma empresa";
}

export async function registrarVisualizacao(empresaId: string, jovemId: string, matchScore?: number) {
  if (!db) return;
  
  try {
    // 1. Verifica se já visualizou recentemente (evitar flood)
    const q = query(
      collection(db, "interacoes"),
      where("empresaId", "==", empresaId),
      where("jovemId", "==", jovemId),
      where("tipo", "==", "visualizacao")
    );
    const snap = await getDocs(q);
    if (!snap.empty) return; // Já visualizou antes, não computa de novo

    const empresaNome = await getNomeEmpresa(empresaId);

    // 2. Registra a interação
    await addDoc(collection(db, "interacoes"), {
      empresaId,
      jovemId,
      tipo: "visualizacao",
      data: serverTimestamp(),
      empresaNome
    });

    // 3. Incrementa contador no currículo
    await updateDoc(doc(db, "curriculos", jovemId), {
      totalVisualizacoes: increment(1)
    });

    // 4. Cria notificação
    let textoNotificacao = `Seu perfil foi visualizado por ${empresaNome}.`;
    if (matchScore && matchScore >= 80) {
      textoNotificacao = `🔥 A empresa ${empresaNome} visualizou seu currículo e vocês possuem um Match Alto (${matchScore}%)!`;
    }

    await criarNotificacao(
      jovemId, 
      "perfil_visto", 
      textoNotificacao, 
      empresaNome
    );
  } catch (error) {
    console.error("Erro ao registrar visualização:", error);
  }
}

export async function favoritarJovem(empresaId: string, jovemId: string) {
  if (!db) return;
  try {
    // Verifica se já favoritou
    const q = query(
      collection(db, "interacoes"),
      where("empresaId", "==", empresaId),
      where("jovemId", "==", jovemId),
      where("tipo", "==", "favorito")
    );
    const snap = await getDocs(q);
    
    if (!snap.empty) {
      // Se já favoritou, a ação seria "desfavoritar", mas vamos simplificar aqui ou lidar na UI.
      return false; 
    }

    const empresaNome = await getNomeEmpresa(empresaId);

    await addDoc(collection(db, "interacoes"), {
      empresaId,
      jovemId,
      tipo: "favorito",
      data: serverTimestamp(),
      empresaNome
    });

    await updateDoc(doc(db, "curriculos", jovemId), {
      totalFavoritos: increment(1)
    });

    await criarNotificacao(
      jovemId, 
      "favoritado", 
      `${empresaNome} salvou seu perfil nos favoritos!`, 
      empresaNome
    );

    return true;
  } catch (error) {
    console.error("Erro ao favoritar:", error);
    return false;
  }
}

export async function desbloquearContato(empresaId: string, jovemId: string) {
  if (!db) return false;
  try {
    // Verifica se já desbloqueou
    const q = query(
      collection(db, "interacoes"),
      where("empresaId", "==", empresaId),
      where("jovemId", "==", jovemId),
      where("tipo", "==", "desbloqueio")
    );
    const snap = await getDocs(q);
    if (!snap.empty) return true; // Já está desbloqueado

    const empresaNome = await getNomeEmpresa(empresaId);

    await addDoc(collection(db, "interacoes"), {
      empresaId,
      jovemId,
      tipo: "desbloqueio",
      data: serverTimestamp(),
      empresaNome
    });

    await updateDoc(doc(db, "curriculos", jovemId), {
      totalDesbloqueios: increment(1)
    });

    await criarNotificacao(
      jovemId, 
      "desbloqueado", 
      `Incrível! ${empresaNome} desbloqueou seu contato. Eles podem entrar em contato em breve!`, 
      empresaNome
    );

    return true;
  } catch (error) {
    console.error("Erro ao desbloquear contato:", error);
    return false;
  }
}

export async function verificarDesbloqueio(empresaId: string, jovemId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const q = query(
      collection(db, "interacoes"),
      where("empresaId", "==", empresaId),
      where("jovemId", "==", jovemId),
      where("tipo", "==", "desbloqueio")
    );
    const snap = await getDocs(q);
    return !snap.empty;
  } catch (error) {
    console.error("Erro ao verificar desbloqueio:", error);
    return false;
  }
}

export async function verificarFavorito(empresaId: string, jovemId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const q = query(
      collection(db, "interacoes"),
      where("empresaId", "==", empresaId),
      where("jovemId", "==", jovemId),
      where("tipo", "==", "favorito")
    );
    const snap = await getDocs(q);
    return !snap.empty;
  } catch (error) {
    console.error("Erro ao verificar favorito:", error);
    return false;
  }
}

export async function buscarInteracoesEmpresa(empresaId: string, tipo: "favorito" | "desbloqueio"): Promise<string[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "interacoes"),
      where("empresaId", "==", empresaId),
      where("tipo", "==", tipo)
    );
    const snap = await getDocs(q);
    // Retorna array de jovemIds
    return snap.docs.map(d => d.data().jovemId as string);
  } catch (error) {
    console.error(`Erro ao buscar ${tipo}s:`, error);
    return [];
  }
}
