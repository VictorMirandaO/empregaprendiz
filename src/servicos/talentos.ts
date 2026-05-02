import { db } from "./firebase";
import { collection, query, where, getDocs, limit, orderBy, getDoc, doc } from "firebase/firestore";
import { CurriculoData } from "./curriculo";

export interface TalentoBusca {
  id: string;
  nomeCompleto: string;
  cidade: string;
  areasInteresse: string[];

  habilidades: string[];
  resumo: string;
  fotoPerfil?: string;
  dataAtualizacao?: any;
}

// Retorna perfis básicos para a vitrine (com ou sem filtros)
export async function buscarTalentosVitrine(
  filtros?: {
    cidade?: string;
    area?: string;
  },
  limite: number = 20
): Promise<TalentoBusca[]> {
  if (!db) return [];

  try {
    let q = query(
      collection(db, "curriculos"),
      where("visivelParaEmpresas", "==", true),
      limit(limite)
    );

    // O Firestore tem restrições com múltiplas cláusulas de desigualdade/where
    // Faremos filtragem em memória se for complexo, mas aqui tentamos algo simples.
    if (filtros?.area) {
      q = query(q, where("areasInteresse", "array-contains", filtros.area));
    }
    
    if (filtros?.cidade) {
      q = query(q, where("cidade", "==", filtros.cidade));
    }

    const snapshot = await getDocs(q);
    const talentos: TalentoBusca[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as CurriculoData;
      
      // Monta objeto reduzido (Vitrine pública)
      talentos.push({
        id: docSnap.id,
        nomeCompleto: data.nomeCompleto,
        cidade: data.cidade,
        areasInteresse: data.areasInteresse || [],

        habilidades: data.habilidades || [],
        resumo: data.resumo || "",
        // fotoPerfil seria adicionada aqui se houver futuramente no documento ou no auth
      });
    });

    return talentos;
  } catch (error) {
    console.error("Erro ao buscar talentos:", error);
    return [];
  }
}

// Busca o perfil completo de um talento pelo ID
export async function buscarTalentoPorId(id: string): Promise<CurriculoData | null> {
  if (!db) return null;
  try {
    const docRef = doc(db, "curriculos", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists() && docSnap.data().visivelParaEmpresas) {
      return docSnap.data() as CurriculoData;
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar talento por ID:", error);
    return null;
  }
}
