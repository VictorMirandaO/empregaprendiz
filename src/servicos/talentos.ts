import { db } from "./firebase";
import { collection, query, where, getDocs, limit, getDoc, doc } from "firebase/firestore";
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

// Mapa de aliases para busca por área de interesse
// Normaliza variações, abreviações e erros comuns
const AREA_ALIASES: Record<string, string> = {
  // Administrativo
  "adm": "Administrativo",
  "admin": "Administrativo",
  "administracao": "Administrativo",
  "administração": "Administrativo",
  "administrativo": "Administrativo",
  "administrativo ": "Administrativo",
  "gestao": "Administrativo",
  "gestão": "Administrativo",
  "secretaria": "Administrativo",
  "secretariado": "Administrativo",
  "escritório": "Administrativo",
  "escritorio": "Administrativo",
  // Tecnologia
  "ti": "Tecnologia",
  "tech": "Tecnologia",
  "tecnologia": "Tecnologia",
  "informatica": "Tecnologia",
  "informática": "Tecnologia",
  "programacao": "Tecnologia",
  "programação": "Tecnologia",
  "dev": "Tecnologia",
  "developer": "Tecnologia",
  "desenvolvimento": "Tecnologia",
  "sistemas": "Tecnologia",
  "computacao": "Tecnologia",
  "computação": "Tecnologia",
  // Vendas
  "vendas": "Vendas",
  "venda": "Vendas",
  "comercial": "Vendas",
  "comércio": "Vendas",
  "comercio": "Vendas",
  "vend": "Vendas",
  // Atendimento
  "atendimento": "Atendimento",
  "atendente": "Atendimento",
  "recepção": "Atendimento",  
  "recepcao": "Atendimento",
  "recepcionista": "Atendimento",
  "sac": "Atendimento",
  "suporte": "Atendimento",
  "helpdesk": "Atendimento",
  "call center": "Atendimento",
  // Logística
  "logistica": "Logística",
  "logística": "Logística",
  "log": "Logística",
  "estoque": "Logística",
  "almoxarifado": "Logística",
  "expedicao": "Logística",
  "expedição": "Logística",
  "transporte": "Logística",
  "deposito": "Logística",
  "depósito": "Logística",
  // Primeiro Emprego
  "primeiro emprego": "Primeiro Emprego",
  "primeiro": "Primeiro Emprego",
  "aprendiz": "Primeiro Emprego",
  "jovem aprendiz": "Primeiro Emprego",
  "estagio": "Primeiro Emprego",
  "estágio": "Primeiro Emprego",
};

function normalizarArea(area: string): string {
  const lower = area.toLowerCase().trim();
  return AREA_ALIASES[lower] || area;
}

// Busca todos os talentos visíveis e filtra em memória com aliases
export async function buscarTalentosVitrine(
  filtros?: {
    cidade?: string;
    area?: string;
  },
  limite: number = 50
): Promise<TalentoBusca[]> {
  if (!db) return [];

  try {
    const q = query(
      collection(db, "curriculos"),
      where("visivelParaEmpresas", "==", true),
      limit(limite)
    );

    const snapshot = await getDocs(q);
    let talentos: TalentoBusca[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as CurriculoData;
      talentos.push({
        id: docSnap.id,
        nomeCompleto: data.nomeCompleto,
        cidade: data.cidade,
        areasInteresse: data.areasInteresse || [],
        habilidades: data.habilidades || [],
        resumo: data.resumo || "",
        // Respeita a preferência do jovem de exibir ou não a foto
        fotoPerfil: data.mostrarFotoNaVitrine ? ((data as any).fotoPerfil || (data as any).fotoUrl || (data as any).foto) : undefined,
      });
    });

    // Filtro de cidade (client-side, case-insensitive, parcial)
    if (filtros?.cidade) {
      const cidadeNorm = filtros.cidade.toLowerCase().trim();
      talentos = talentos.filter(t =>
        t.cidade?.toLowerCase().includes(cidadeNorm)
      );
    }

    // Filtro de área com aliases (client-side)
    if (filtros?.area) {
      const areaNorm = normalizarArea(filtros.area);
      const areaBusca = areaNorm.toLowerCase();
      talentos = talentos.filter(t =>
        t.areasInteresse.some(a =>
          a.toLowerCase().includes(areaBusca) ||
          normalizarArea(a).toLowerCase().includes(areaBusca)
        )
      );
    }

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

