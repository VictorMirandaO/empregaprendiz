import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ============================================================
// TIPOS
// ============================================================

export type EmpresaStatus = "pendente" | "ativo" | "suspenso";

export interface PerfilBuscaJovem {
  areasInteresse?: string[];
  habilidades?: string[];
  cidade?: string;
  idadeMinima?: number;
  idadeMaxima?: number;
  idiomas?: string[];
}

export interface Empresa {
  id: string; // O mesmo que o Firebase Auth UID
  razaoSocial: string;
  nomeFantasia?: string;
  emailCorporativo: string;
  dominioEmail: string;
  telefone?: string;
  cidade: string;
  estado: string;
  segmento?: string;
  website?: string;
  descricao?: string;
  logoUrl?: string;
  status: EmpresaStatus;
  senhaAcessoHash?: string; // hash da senha gerada de acesso temporário
  senhaUsada?: boolean;
  tentativasLogin?: number;
  contatoSuporteExibido?: boolean;
  perfilBusca?: PerfilBuscaJovem;
  criadaEm: Timestamp | null;
  atualizadaEm: Timestamp | null;
}

export interface EmpresaFormData {
  razaoSocial: string;
  emailCorporativo: string;
  cidade: string;
  estado: string;
  telefone?: string;
  segmento?: string;
}

// ============================================================
// CRUD
// ============================================================

export async function criarEmpresa(
  userId: string,
  dados: EmpresaFormData,
  statusInicial: EmpresaStatus = "pendente"
): Promise<boolean> {
  if (!db) return false;
  try {
    const dominio = dados.emailCorporativo.split("@")[1]?.toLowerCase() || "";
    
    await setDoc(doc(db, "empresas", userId), {
      id: userId,
      razaoSocial: dados.razaoSocial,
      emailCorporativo: dados.emailCorporativo,
      dominioEmail: dominio,
      cidade: dados.cidade,
      estado: dados.estado,
      telefone: dados.telefone || "",
      segmento: dados.segmento || "",
      status: statusInicial,
      senhaUsada: false,
      tentativasLogin: 0,
      contatoSuporteExibido: false,
      criadaEm: serverTimestamp(),
      atualizadaEm: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("Erro ao criar empresa:", error);
    return false;
  }
}

export async function buscarEmpresaPorId(userId: string): Promise<Empresa | null> {
  if (!db) return null;
  try {
    const docSnap = await getDoc(doc(db, "empresas", userId));
    if (docSnap.exists()) {
      return { ...docSnap.data() } as Empresa;
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar empresa:", error);
    return null;
  }
}

export async function atualizarEmpresa(
  userId: string,
  dados: Partial<Empresa>
): Promise<boolean> {
  if (!db) return false;
  try {
    await updateDoc(doc(db, "empresas", userId), {
      ...dados,
      atualizadaEm: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("Erro ao atualizar empresa:", error);
    return false;
  }
}

export async function verificarEmailExiste(email: string): Promise<boolean> {
  if (!db) return false;
  try {
    const q = query(
      collection(db, "empresas"),
      where("emailCorporativo", "==", email)
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error("Erro ao verificar email corporativo:", error);
    return false;
  }
}
