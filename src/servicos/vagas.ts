import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  increment,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ============================================================
// TIPOS
// ============================================================

export interface Vaga {
  id: string;
  titulo: string;
  empresa: string;
  descricao: string;
  cidade: string;
  tipo: string; // "Jovem Aprendiz" | "Estágio"
  area: string; // "Administrativo" | "Logística" | "Tecnologia" | etc.
  cargaHoraria: string;
  salario: string;
  requisitos: string[];
  palavrasChave: string[];
  beneficios: string[];
  contatoWhatsapp: string;
  contatoEmail: string;
  contatoPresencial: string;
  contatoSite?: string;
  canalPreferido: string; // "whatsapp" | "email" | "presencial" | "site"
  ativa: boolean;
  urgente: boolean;
  criadaEm: Timestamp | null;
  atualizadaEm: Timestamp | null;
  totalInteresses: number;
  
  // -- NOVOS CAMPOS Fase 1: Empresas --
  empresaId?: string; 
  criadoPor?: string; // "admin" | "empresa"
  estado?: string;
  turno?: string; // "manha" | "tarde" | "integral"
  faixaEtariaMin?: number;
  faixaEtariaMax?: number;
  escolaridadeMinima?: string;
  vagasDisponiveis?: number;
  status?: string; // "ativa" | "pausada" | "encerrada"
}

export interface VagaFormData {
  titulo: string;
  empresa: string;
  descricao: string;
  cidade: string;
  tipo: string;
  area: string;
  cargaHoraria: string;
  salario: string;
  requisitos: string[];
  palavrasChave: string[];
  beneficios: string[];
  contatoWhatsapp: string;
  contatoEmail: string;
  contatoPresencial: string;
  contatoSite?: string;
  canalPreferido: string;
  ativa: boolean;
  urgente: boolean;

  // -- NOVOS CAMPOS Fase 1: Empresas --
  empresaId?: string;
  criadoPor?: string;
  estado?: string;
  turno?: string;
  faixaEtariaMin?: number;
  faixaEtariaMax?: number;
  escolaridadeMinima?: string;
  vagasDisponiveis?: number;
  status?: string;
}

export interface Interesse {
  id: string;
  vagaId: string;
  userId: string;
  nomeUsuario: string;
  emailUsuario: string;
  criadoEm: Timestamp | null;
  status: string; // "pendente" | "visualizado" | "em_analise" | "pre_selecionado" | "nao_avancamos" | "contatado"
  viewedContactAt?: Timestamp | null; // quando a empresa acessou os dados de contato
}

export interface InteresseComVaga extends Interesse {
  vagaTitulo?: string;
  vagaEmpresa?: string;
}

// ============================================================
// VAGAS — CRUD
// ============================================================

export async function buscarVagasAtivas(): Promise<Vaga[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "vagas"),
      where("ativa", "==", true)
    );
    const snapshot = await getDocs(q);
    const vagas = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Vaga));
    // Sort client-side to avoid needing composite Firestore index
    return vagas.sort((a, b) => {
      const tA = a.criadaEm?.toMillis?.() ?? 0;
      const tB = b.criadaEm?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (error) {
    console.error("Erro ao buscar vagas ativas:", error);
    return [];
  }
}

export async function buscarVagasPorEmpresa(empresaId: string): Promise<Vaga[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "vagas"),
      where("empresaId", "==", empresaId)
    );
    const snapshot = await getDocs(q);
    const vagas = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Vaga));
    return vagas.sort((a, b) => {
      const tA = a.criadaEm?.toMillis?.() ?? 0;
      const tB = b.criadaEm?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (error) {
    console.error("Erro ao buscar vagas da empresa:", error);
    return [];
  }
}

export async function buscarTodasVagas(): Promise<Vaga[]> {
  if (!db) return [];
  try {
    const snapshot = await getDocs(collection(db, "vagas"));
    const vagas = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Vaga));
    return vagas.sort((a, b) => {
      const tA = a.criadaEm?.toMillis?.() ?? 0;
      const tB = b.criadaEm?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (error) {
    console.error("Erro ao buscar todas as vagas:", error);
    return [];
  }
}

export async function buscarVagaPorId(id: string): Promise<Vaga | null> {
  if (!db) return null;
  try {
    const docSnap = await getDoc(doc(db, "vagas", id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Vaga;
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar vaga:", error);
    return null;
  }
}

export async function criarVaga(dados: VagaFormData): Promise<string | null> {
  if (!db) return null;
  try {
    const docRef = await addDoc(collection(db, "vagas"), {
      ...dados,
      criadaEm: serverTimestamp(),
      atualizadaEm: serverTimestamp(),
      totalInteresses: 0,
    });
    return docRef.id;
  } catch (error) {
    console.error("Erro ao criar vaga:", error);
    return null;
  }
}

export async function atualizarVaga(
  id: string,
  dados: Partial<VagaFormData>
): Promise<boolean> {
  if (!db) return false;
  try {
    await updateDoc(doc(db, "vagas", id), {
      ...dados,
      atualizadaEm: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("Erro ao atualizar vaga:", error);
    return false;
  }
}

export async function excluirVaga(id: string): Promise<boolean> {
  if (!db) return false;
  try {
    await deleteDoc(doc(db, "vagas", id));
    return true;
  } catch (error) {
    console.error("Erro ao excluir vaga:", error);
    return false;
  }
}

// ============================================================
// INTERESSES
// ============================================================

export async function registrarInteresse(
  vagaId: string,
  userId: string,
  dadosUsuario: { nome: string; email: string }
): Promise<boolean> {
  if (!db) return false;
  try {
    // Verificar se já existe interesse
    const jaExiste = await verificarInteresse(vagaId, userId);
    if (jaExiste) return false;

    // Criar o interesse
    await addDoc(collection(db, "interesses"), {
      vagaId,
      userId,
      nomeUsuario: dadosUsuario.nome,
      emailUsuario: dadosUsuario.email,
      criadoEm: serverTimestamp(),
      status: "pendente",
    });

    // Incrementar contador na vaga
    await updateDoc(doc(db, "vagas", vagaId), {
      totalInteresses: increment(1),
    });

    return true;
  } catch (error) {
    console.error("Erro ao registrar interesse:", error);
    return false;
  }
}

export async function verificarInteresse(
  vagaId: string,
  userId: string
): Promise<boolean> {
  if (!db) return false;
  try {
    const q = query(
      collection(db, "interesses"),
      where("vagaId", "==", vagaId),
      where("userId", "==", userId)
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error("Erro ao verificar interesse:", error);
    return false;
  }
}

export async function buscarInteressesPorVaga(
  vagaId: string
): Promise<Interesse[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "interesses"),
      where("vagaId", "==", vagaId)
    );
    const snapshot = await getDocs(q);
    const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Interesse));
    return lista.sort((a, b) => {
      const tA = a.criadoEm?.toMillis?.() ?? 0;
      const tB = b.criadoEm?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (error) {
    console.error("Erro ao buscar interesses por vaga:", error);
    return [];
  }
}

export async function buscarInteressesPorUsuario(
  userId: string
): Promise<InteresseComVaga[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "interesses"),
      where("userId", "==", userId)
    );
    const snapshot = await getDocs(q);
    const interesses = snapshot.docs.map(
      (d) => ({ id: d.id, ...d.data() } as InteresseComVaga)
    );
    interesses.sort((a, b) => {
      const tA = a.criadoEm?.toMillis?.() ?? 0;
      const tB = b.criadoEm?.toMillis?.() ?? 0;
      return tB - tA;
    });

    // Enriquecer com dados da vaga
    for (const interesse of interesses) {
      const vaga = await buscarVagaPorId(interesse.vagaId);
      if (vaga) {
        interesse.vagaTitulo = vaga.titulo;
        interesse.vagaEmpresa = vaga.empresa;
      }
    }

    return interesses;
  } catch (error) {
    console.error("Erro ao buscar interesses do usuário:", error);
    return [];
  }
}

export async function atualizarStatusInteresse(
  interesseId: string,
  status: string
): Promise<boolean> {
  if (!db) return false;
  try {
    await updateDoc(doc(db, "interesses", interesseId), { status });
    return true;
  } catch (error) {
    console.error("Erro ao atualizar status do interesse:", error);
    return false;
  }
}

export async function buscarUltimosInteresses(
  limite: number = 10
): Promise<InteresseComVaga[]> {
  if (!db) return [];
  try {
    const snapshot = await getDocs(collection(db, "interesses"));
    const interesses = snapshot.docs.map(
      (d) => ({ id: d.id, ...d.data() } as InteresseComVaga)
    );
    interesses.sort((a, b) => {
      const tA = a.criadoEm?.toMillis?.() ?? 0;
      const tB = b.criadoEm?.toMillis?.() ?? 0;
      return tB - tA;
    });
    interesses.splice(limite); // limit client-side

    for (const interesse of interesses) {
      const vaga = await buscarVagaPorId(interesse.vagaId);
      if (vaga) {
        interesse.vagaTitulo = vaga.titulo;
        interesse.vagaEmpresa = vaga.empresa;
      }
    }

    return interesses;
  } catch (error) {
    console.error("Erro ao buscar últimos interesses:", error);
    return [];
  }
}

// ============================================================
// MÉTRICAS (Admin Dashboard)
// ============================================================

export async function buscarMetricas(): Promise<{
  totalUsuarios: number;
  vagasAtivas: number;
  totalInteresses: number;
}> {
  if (!db) return { totalUsuarios: 0, vagasAtivas: 0, totalInteresses: 0 };
  try {
    const [curriculos, vagas, interesses] = await Promise.all([
      getDocs(collection(db, "curriculos")),
      getDocs(query(collection(db, "vagas"), where("ativa", "==", true))),
      getDocs(collection(db, "interesses")),
    ]);
    return {
      totalUsuarios: curriculos.size,
      vagasAtivas: vagas.size,
      totalInteresses: interesses.size,
    };
  } catch (error) {
    console.error("Erro ao buscar métricas:", error);
    return { totalUsuarios: 0, vagasAtivas: 0, totalInteresses: 0 };
  }
}

// ============================================================
// MATCH SCORE
// ============================================================

export function calcularMatchScore(
  curriculo: {
    cidade?: string;
    habilidades?: string[];
    areasInteresse?: string[];
    resumo?: string;
    instituicao?: string;
    curso?: string;
    status?: string;
    conclusao?: string;
    telefone?: string;
  },
  vaga: Vaga
): {
  porcentagem: number;
  detalhes: { label: string; match: boolean; dica?: string }[];
} {
  const detalhes: { label: string; match: boolean; dica?: string }[] = [];
  let pontos = 0;
  let totalPontos = 0;

  // 1. Perfil está preenchido? (peso 1)
  totalPontos += 1;
  const camposString = [
    curriculo.resumo,
    curriculo.instituicao,
    curriculo.cidade,
    curriculo.telefone,
  ].filter((v) => typeof v === "string" && v.trim() !== "").length;
  
  const temHabilidades = curriculo.habilidades && curriculo.habilidades.length > 0 ? 1 : 0;
  
  const camposPreenchidos = camposString + temHabilidades;
  const perfilCompleto = camposPreenchidos >= 4;
  if (perfilCompleto) {
    pontos += 1;
    detalhes.push({ label: "Perfil completo", match: true });
  } else {
    detalhes.push({
      label: "Perfil incompleto",
      match: false,
      dica: "Complete seu perfil para aumentar suas chances",
    });
  }

  // 2. Área de interesse compatível? (peso 2)
  totalPontos += 2;
  const areasUsuario = curriculo.areasInteresse || [];
  if (areasUsuario.length > 0) {
    const areaMatch =
      areasUsuario.some(
        (a) => a.toLowerCase() === vaga.area?.toLowerCase()
      ) ||
      areasUsuario.some((a) => a.toLowerCase() === "primeiro emprego");
    if (areaMatch) {
      pontos += 2;
      detalhes.push({ label: "Área compatível", match: true });
    } else {
      detalhes.push({
        label: "Área diferente do seu interesse",
        match: false,
        dica: `Essa vaga é da área "${vaga.area}". Adicione essa área nos seus interesses se quiser.`,
      });
    }
  } else {
    detalhes.push({
      label: "Áreas de interesse não definidas",
      match: false,
      dica: "Defina suas áreas de interesse no perfil para um match melhor",
    });
  }

  // 3. Localização compatível? (peso 2)
  totalPontos += 2;
  if (curriculo.cidade && vaga.cidade) {
    const cidadeUsuario = curriculo.cidade.toLowerCase().trim();
    const cidadeVaga = vaga.cidade.toLowerCase().trim();
    if (
      cidadeUsuario.includes(cidadeVaga) ||
      cidadeVaga.includes(cidadeUsuario) ||
      cidadeUsuario.split(",")[0]?.trim() === cidadeVaga.split(",")[0]?.trim()
    ) {
      pontos += 2;
      detalhes.push({ label: "Localização compatível", match: true });
    } else {
      pontos += 0.5; // meio ponto por ter localização preenchida
      detalhes.push({
        label: "Localização diferente",
        match: false,
        dica: `Essa vaga é em "${vaga.cidade}". Verifique se é acessível para você.`,
      });
    }
  } else if (!curriculo.cidade) {
    detalhes.push({
      label: "Localização não informada",
      match: false,
      dica: "Adicione sua cidade no perfil",
    });
  }

  // 4. Habilidades compatíveis? (peso 2)
  totalPontos += 2;
  if (curriculo.habilidades && vaga.palavrasChave?.length > 0) {
    const habilidadesUsuario = curriculo.habilidades
      .map((h) => h.toLowerCase().trim())
      .filter((h) => h !== "");
    const palavrasVaga = vaga.palavrasChave.map((p) => p.toLowerCase());
    const matches = habilidadesUsuario.filter((h) =>
      palavrasVaga.some((p) => p.includes(h) || h.includes(p))
    );
    if (matches.length > 0) {
      const proporcao = Math.min(1, matches.length / palavrasVaga.length);
      pontos += 2 * proporcao;
      detalhes.push({
        label: `${matches.length} habilidade${matches.length > 1 ? "s" : ""} compatível${matches.length > 1 ? "is" : ""}`,
        match: true,
      });
    } else {
      detalhes.push({
        label: "Nenhuma habilidade compatível encontrada",
        match: false,
        dica: "Adicione habilidades relacionadas no seu perfil",
      });
    }
  } else if (!curriculo.habilidades) {
    detalhes.push({
      label: "Habilidades não informadas",
      match: false,
      dica: "Adicione suas habilidades no perfil (ex: Pacote Office, Comunicação)",
    });
  } else {
    // Vaga não tem palavras-chave, dá ponto parcial
    pontos += 1;
    detalhes.push({ label: "Habilidades informadas", match: true });
  }

  // 5. Escolaridade (peso 1)
  totalPontos += 1;
  if (curriculo.curso && curriculo.status) {
    pontos += 1;
    detalhes.push({ label: "Escolaridade informada", match: true });
  } else {
    detalhes.push({
      label: "Escolaridade não informada",
      match: false,
      dica: "Informe sua escolaridade no perfil",
    });
  }

  const porcentagem = Math.round((pontos / totalPontos) * 100);

  return { porcentagem, detalhes };
}

// ============================================================
// HELPERS
// ============================================================

export function formatarDataRelativa(timestamp: Timestamp | null): string {
  if (!timestamp) return "Data desconhecida";
  const agora = new Date();
  const data = timestamp.toDate();
  const diff = agora.getTime() - data.getTime();
  const minutos = Math.floor(diff / 60000);
  const horas = Math.floor(diff / 3600000);
  const dias = Math.floor(diff / 86400000);

  if (minutos < 1) return "Agora mesmo";
  if (minutos < 60) return `Há ${minutos} min`;
  if (horas < 24) return `Há ${horas}h`;
  if (dias < 7) return `Há ${dias} dia${dias > 1 ? "s" : ""}`;
  if (dias < 30) return `Há ${Math.floor(dias / 7)} semana${Math.floor(dias / 7) > 1 ? "s" : ""}`;
  return data.toLocaleDateString("pt-BR");
}

// ============================================================
// IA LOGS
// ============================================================

export type IaLog = {
  id: string;
  mensagemUsuario: string;
  respostaIa: string;
  criadoEm: Timestamp | null;
};

export async function registrarLogIa(mensagemUsuario: string, respostaIa: string): Promise<void> {
  if (!db) return;
  try {
    await addDoc(collection(db, "ia_logs"), {
      mensagemUsuario,
      respostaIa,
      criadoEm: serverTimestamp()
    });
  } catch (error) {
    console.error("Erro ao registrar log da IA:", error);
  }
}

export async function buscarQuantidadeLogsIa(): Promise<number> {
  if (!db) return 0;
  try {
    const snap = await getDocs(collection(db, "ia_logs"));
    return snap.size;
  } catch (error) {
    console.error("Erro ao buscar quantidade de logs IA:", error);
    return 0;
  }
}

export async function buscarLogsIa(): Promise<IaLog[]> {
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, "ia_logs"));
    const logs = snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as IaLog[];
    
    // Sort descending manually to avoid needing a composite index
    return logs.sort((a, b) => {
      const ta = a.criadoEm?.toMillis() || 0;
      const tb = b.criadoEm?.toMillis() || 0;
      return tb - ta;
    });
  } catch (error) {
    console.error("Erro ao buscar logs da IA:", error);
    return [];
  }
}
