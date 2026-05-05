import { db } from "./firebase";
import { collection, query, where, getDocs, limit, getDoc, doc } from "firebase/firestore";
import { CurriculoData } from "./curriculo";
import { PerfilBuscaJovem } from "./empresas";

export interface TalentoBusca {
  id: string;
  nomeCompleto: string;
  cidade: string;
  areasInteresse: string[];
  habilidades: string[];
  resumo: string;
  fotoPerfil?: string;
  dataAtualizacao?: any;
  matchScore?: number;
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

function calcularIdade(dataNascimento: string): number {
  if (!dataNascimento) return -1;
  const hoje = new Date();
  const nasc = new Date(dataNascimento);
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) {
    idade--;
  }
  return idade;
}

export interface MatchDetail {
  texto: string;
  atingiu: boolean | "parcial";
}

export interface MatchResult {
  score: number;
  detalhes: MatchDetail[];
}

export function calcularMatch(perfilBusca: PerfilBuscaJovem, curriculo: CurriculoData): MatchResult {
  let score = 0;
  let totalWeight = 0;
  const detalhes: MatchDetail[] = [];

  // 1. Áreas de Interesse (Peso 25)
  if (perfilBusca.areasInteresse && perfilBusca.areasInteresse.length > 0) {
    totalWeight += 25;
    const areasEmpresa = perfilBusca.areasInteresse.map(a => normalizarArea(a).toLowerCase());
    const areasJovem = (curriculo.areasInteresse || []).map(a => normalizarArea(a).toLowerCase());
    
    // Se o jovem tem pelo menos uma das áreas buscadas, pontua
    const matchAreas = areasEmpresa.filter(a => areasJovem.some(aj => aj.includes(a) || a.includes(aj)));
    if (matchAreas.length > 0) {
      score += 25 * (matchAreas.length / areasEmpresa.length); // proporcional a quantas areas bateu
      if (matchAreas.length === areasEmpresa.length) {
        detalhes.push({ texto: "Áreas de Interesse compatíveis", atingiu: true });
      } else {
        detalhes.push({ texto: "Áreas de Interesse parcialmente compatíveis", atingiu: "parcial" });
      }
    } else {
      detalhes.push({ texto: "Áreas de Interesse não compatíveis", atingiu: false });
    }
  }

  // 2. Habilidades (Peso 25)
  if (perfilBusca.habilidades && perfilBusca.habilidades.length > 0) {
    totalWeight += 25;
    const habEmpresa = perfilBusca.habilidades.map(h => h.toLowerCase().trim());
    const habJovem = (curriculo.habilidades || []).map(h => h.toLowerCase().trim());

    const matchHab = habEmpresa.filter(h => habJovem.some(hj => hj.includes(h) || h.includes(hj)));
    if (matchHab.length > 0) {
      score += 25 * (matchHab.length / habEmpresa.length);
      if (matchHab.length === habEmpresa.length) {
        detalhes.push({ texto: "Habilidades compatíveis", atingiu: true });
      } else {
        detalhes.push({ texto: "Habilidades parcialmente compatíveis", atingiu: "parcial" });
      }
    } else {
      detalhes.push({ texto: "Não possui as habilidades desejadas", atingiu: false });
    }
  }

  // 3. Idiomas (Peso 15)
  if (perfilBusca.idiomas && perfilBusca.idiomas.length > 0) {
    totalWeight += 15;
    const idiomasBusca = perfilBusca.idiomas.map(i => i.toLowerCase().trim());
    const idiomasJovem = (curriculo.idiomas || []).map(i => i.nome.toLowerCase().trim());

    const matchIdiomas = idiomasBusca.filter(i => idiomasJovem.some(ij => ij.includes(i) || i.includes(ij)));
    if (matchIdiomas.length > 0) {
      score += 15 * (matchIdiomas.length / idiomasBusca.length);
      if (matchIdiomas.length === idiomasBusca.length) {
        detalhes.push({ texto: "Idiomas desejados atingidos", atingiu: true });
      } else {
        detalhes.push({ texto: "Alguns idiomas desejados ausentes", atingiu: "parcial" });
      }
    } else {
      detalhes.push({ texto: "Não possui os idiomas desejados", atingiu: false });
    }
  }

  // 4. Cidade (Peso 10)
  if (perfilBusca.cidade && perfilBusca.cidade.trim() !== "") {
    totalWeight += 10;
    const cidadeEmpresa = perfilBusca.cidade.toLowerCase().trim();
    const cidadeJovem = (curriculo.cidade || "").toLowerCase().trim();
    if (cidadeJovem.includes(cidadeEmpresa) || cidadeEmpresa.includes(cidadeJovem)) {
      score += 10;
      detalhes.push({ texto: "Mora na região desejada", atingiu: true });
    } else {
      detalhes.push({ texto: "Mora fora da região desejada", atingiu: false });
    }
  }

  // 5. Idade (Peso 10)
  if (perfilBusca.idadeMinima || perfilBusca.idadeMaxima) {
    totalWeight += 10;
    const idade = calcularIdade(curriculo.dataNascimento);
    if (idade !== -1) {
      const min = perfilBusca.idadeMinima || 0;
      const max = perfilBusca.idadeMaxima || 999;
      if (idade >= min && idade <= max) {
        score += 10;
        detalhes.push({ texto: "Idade dentro do esperado", atingiu: true });
      } else {
        detalhes.push({ texto: "Idade fora do esperado", atingiu: false });
      }
    } else {
      detalhes.push({ texto: "Data de nascimento não informada", atingiu: false });
    }
  }

  // 6. Perfil Completo / Bônus de Engajamento (Peso 15)
  // Recompensa jovens que preencheram o currículo de forma mais rica
  totalWeight += 15;
  let perfilCompletoScore = 0;
  if (curriculo.resumo && curriculo.resumo.trim().length > 10) {
    perfilCompletoScore += 5; // Tem Sobre Mim / Resumo
  }
  if (curriculo.experiencias && curriculo.experiencias.length > 0) {
    perfilCompletoScore += 5; // Tem Experiências
  }
  if ((curriculo.certificados && curriculo.certificados.length > 0) || (curriculo.competencias && curriculo.competencias.length > 0)) {
    perfilCompletoScore += 5; // Tem Cursos ou Competências adicionais
  }
  score += perfilCompletoScore;
  
  if (perfilCompletoScore === 15) {
    detalhes.push({ texto: "Perfil super completo", atingiu: true });
  } else if (perfilCompletoScore > 0) {
    detalhes.push({ texto: "Perfil parcialmente preenchido", atingiu: "parcial" });
  } else {
    detalhes.push({ texto: "Perfil básico (falta informações)", atingiu: false });
  }

  // Se não tem nenhum critério de busca definido, não tem match
  if (totalWeight === 0) return { score: 0, detalhes: [] };

  const finalScore = Math.round((score / totalWeight) * 100);
  return { score: finalScore, detalhes };
}

// Busca todos os talentos visíveis e filtra em memória com aliases
export async function buscarTalentosVitrine(
  filtros?: {
    cidade?: string;
    area?: string;
  },
  limite: number = 50,
  perfilBusca?: PerfilBuscaJovem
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

      // Ignora perfis sem nome (conta deletada ou incompleta)
      if (!data.nomeCompleto || data.nomeCompleto.trim() === "") return;

      const matchScore = perfilBusca ? calcularMatch(perfilBusca, data).score : undefined;

      talentos.push({
        id: docSnap.id,
        nomeCompleto: data.nomeCompleto,
        cidade: data.cidade,
        areasInteresse: data.areasInteresse || [],
        habilidades: data.habilidades || [],
        resumo: data.resumo || "",
        fotoPerfil: data.mostrarFotoNaVitrine ? ((data as any).fotoPerfil || (data as any).fotoUrl || (data as any).foto) : undefined,
        matchScore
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

    // Ordenar por matchScore
    if (perfilBusca) {
      talentos.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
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

