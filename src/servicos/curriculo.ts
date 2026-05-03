import { db } from "./firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

// ============================================================
// TIPOS
// ============================================================

export interface LinkPessoal {
  tipo: string; // "linkedin" | "github" | "portfolio" | "outro"
  url: string;
  label: string;
}

export interface Certificado {
  nome: string;
  instituicao: string;
  ano: string;
}

export interface Experiencia {
  titulo: string;
  local: string;
  periodo: string;
  descricao: string;
}

export interface Competencia {
  nome: string;
  nivel: string; // "Básico" | "Intermediário" | "Avançado"
}

export interface Idioma {
  nome: string;
  nivel: string; // "Básico" | "Intermediário" | "Avançado" | "Nativo"
  dominios?: string[];
}

export interface Escolaridade {
  instituicao: string;
  curso: string;
  status: string;
  conclusao: string;
}

export interface CurriculoData {
  // Dados pessoais
  nomeCompleto: string;
  email: string;
  telefone: string;
  cidade: string;
  dataNascimento: string;
  mostrarTelefoneNoPdf: boolean;

  // Objetivo / Sobre Mim
  resumo: string;

  // Links
  links: LinkPessoal[];

  // Formação
  escolaridade: Escolaridade;

  // Cursos & Certificados
  certificados: Certificado[];

  // Experiência
  experiencias: Experiencia[];

  // Competências
  competencias: Competencia[];

  // Habilidades (tags)
  habilidades: string[];

  // Áreas de Interesse
  areasInteresse: string[];

  // Idiomas
  idiomas: Idioma[];

  // Metadados
  visivelParaEmpresas: boolean;
  mostrarFotoNaVitrine: boolean;
  fotoPerfil?: string;
  templateId: string;

  totalVisualizacoes: number;
  totalFavoritos: number;
  totalDesbloqueios: number;
}

// ============================================================
// VALOR PADRÃO
// ============================================================

export const CURRICULO_VAZIO: CurriculoData = {
  nomeCompleto: "",
  email: "",
  telefone: "",
  cidade: "",
  dataNascimento: "",
  mostrarTelefoneNoPdf: true,
  resumo: "",
  links: [],
  escolaridade: {
    instituicao: "",
    curso: "Ensino Médio",
    status: "Cursando",
    conclusao: "",
  },
  certificados: [],
  experiencias: [],
  competencias: [],
  habilidades: [],
  areasInteresse: [],
  idiomas: [{ nome: "Português", nivel: "Nativo" }],
  visivelParaEmpresas: true,
  mostrarFotoNaVitrine: false,
  fotoPerfil: "",
  templateId: "padrao",
  totalVisualizacoes: 0,
  totalFavoritos: 0,
  totalDesbloqueios: 0,
};

// ============================================================
// FIRESTORE OPERATIONS
// ============================================================

export async function carregarCurriculo(
  userId: string
): Promise<CurriculoData | null> {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, "curriculos", userId));
    if (snap.exists()) {
      const data = snap.data();
      // Migrar dados antigos para a nova estrutura
      return migrarDadosAntigos(data);
    }
    return null;
  } catch (error) {
    console.error("Erro ao carregar currículo:", error);
    return null;
  }
}

export async function salvarCurriculo(
  userId: string,
  dados: CurriculoData
): Promise<{ sucesso: boolean; erro?: string }> {
  if (!db) return { sucesso: false, erro: "Banco de dados não disponível" };
  try {
    await setDoc(
      doc(db, "curriculos", userId),
      {
        ...dados,
        atualizadoEm: serverTimestamp(),
      },
      { merge: true }
    );
    return { sucesso: true };
  } catch (error: any) {
    console.error("Erro ao salvar currículo:", error);
    if (error?.code === "permission-denied") {
      return {
        sucesso: false,
        erro: "Sem permissão para salvar. Peça ao administrador para configurar as regras do Firestore.",
      };
    }
    return {
      sucesso: false,
      erro: "Erro ao salvar. Verifique sua conexão e tente novamente.",
    };
  }
}

// ============================================================
// MIGRAÇÃO DE DADOS ANTIGOS
// ============================================================

function migrarDadosAntigos(data: any): CurriculoData {
  // Migrar habilidades de string para array
  let habilidades: string[] = [];
  if (data.habilidades) {
    if (Array.isArray(data.habilidades)) {
      habilidades = data.habilidades;
    } else if (typeof data.habilidades === "string") {
      habilidades = data.habilidades
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);
    }
  }

  // Migrar escolaridade
  const escolaridade: Escolaridade = {
    instituicao:
      data.escolaridade?.instituicao || data.instituicao || "",
    curso: data.escolaridade?.curso || data.curso || "Ensino Médio",
    status: data.escolaridade?.status || data.status || "Cursando",
    conclusao: data.escolaridade?.conclusao || data.conclusao || "",
  };

  return {
    nomeCompleto: data.nomeCompleto || "",
    email: data.email || "",
    telefone: data.telefone || "",
    cidade: data.cidade || "",
    dataNascimento: data.dataNascimento || "",
    mostrarTelefoneNoPdf:
      data.mostrarTelefoneNoPdf !== undefined
        ? data.mostrarTelefoneNoPdf
        : true,
    resumo: data.resumo || "",
    links: Array.isArray(data.links) ? data.links : [],
    escolaridade,
    certificados: Array.isArray(data.certificados)
      ? data.certificados
      : [],
    experiencias: Array.isArray(data.experiencias)
      ? data.experiencias
      : [],
    competencias: Array.isArray(data.competencias)
      ? data.competencias
      : [],
    habilidades,
    areasInteresse: Array.isArray(data.areasInteresse)
      ? data.areasInteresse
      : [],
    idiomas: Array.isArray(data.idiomas)
      ? data.idiomas
      : [{ nome: "Português", nivel: "Nativo" }],
    visivelParaEmpresas:
      data.visivelParaEmpresas !== undefined
        ? data.visivelParaEmpresas
        : true,
    mostrarFotoNaVitrine:
      data.mostrarFotoNaVitrine !== undefined
        ? data.mostrarFotoNaVitrine
        : false,
    fotoPerfil: data.fotoPerfil || "",
    templateId: data.templateId || "padrao",
    totalVisualizacoes: data.totalVisualizacoes || 0,
    totalFavoritos: data.totalFavoritos || 0,
    totalDesbloqueios: data.totalDesbloqueios || 0,
  };
}

// ============================================================
// AUTO-SAVE HELPER
// ============================================================

export function criarAutoSave(
  userId: string,
  onSaving: () => void,
  onSaved: () => void,
  onError: (msg: string) => void
) {
  let timer: NodeJS.Timeout | null = null;
  let ultimaData: CurriculoData | null = null;

  const agendar = (dados: CurriculoData) => {
    ultimaData = dados;
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      timer = null;
      ultimaData = null;
      onSaving();
      const result = await salvarCurriculo(userId, dados);
      if (result.sucesso) {
        onSaved();
      } else {
        onError(result.erro || "Erro ao salvar rascunho");
      }
    }, 3000); // 3 segundos de debounce
  };

  const cancelar = () => {
    if (timer && ultimaData) {
      clearTimeout(timer);
      salvarCurriculo(userId, ultimaData); // Dispara o salvamento imediatamente caso saia antes dos 3s
      timer = null;
      ultimaData = null;
    } else if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return { agendar, cancelar };
}

// ============================================================
// HELPERS
// ============================================================

export function detectarTipoLink(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes("linkedin.com")) return "linkedin";
  if (lower.includes("github.com")) return "github";
  if (lower.includes("behance.net")) return "behance";
  if (lower.includes("dribbble.com")) return "dribbble";
  return "outro";
}

export function calcularProgresso(cv: CurriculoData): number {
  let preenchidos = 0;
  const total = 10;

  if (cv.nomeCompleto) preenchidos++;
  if (cv.telefone || cv.cidade) preenchidos++;
  if (cv.resumo && cv.resumo.length > 10) preenchidos++;
  if (cv.escolaridade.instituicao) preenchidos++;
  if (cv.certificados.length > 0) preenchidos++;
  if (cv.experiencias.length > 0) preenchidos++;
  if (cv.competencias.length > 0) preenchidos++;
  if (cv.habilidades.length > 0) preenchidos++;
  if (cv.areasInteresse.length > 0) preenchidos++;
  if (cv.idiomas.length > 0) preenchidos++;

  return Math.round((preenchidos / total) * 100);
}
