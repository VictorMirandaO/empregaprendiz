"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Users, MapPin, Briefcase, Clock, Building, MessageSquare, Mail, Phone, ExternalLink, CheckCircle2, Eye, UserCheck } from "lucide-react"
import { motion } from "framer-motion"

import { buscarVagaPorId, buscarInteressesPorVaga, atualizarStatusInteresse, formatarDataRelativa, Vaga, Interesse } from "@/servicos/vagas"
import { db } from "@/servicos/firebase"
import { doc, getDoc } from "firebase/firestore"

interface CandidatoInfo {
  resumo?: string
  instituicao?: string
  curso?: string
  cidade?: string
  telefone?: string
  habilidades?: string
  areasInteresse?: string[]
}

export default function AdminVagaDetalhe() {
  const { id } = useParams()
  const [vaga, setVaga] = React.useState<Vaga | null>(null)
  const [interesses, setInteresses] = React.useState<Interesse[]>([])
  const [loading, setLoading] = React.useState(true)
  const [expandedUser, setExpandedUser] = React.useState<string | null>(null)
  const [candidatoData, setCandidatoData] = React.useState<Record<string, CandidatoInfo>>({})

  React.useEffect(() => {
    async function fetch() {
      if (!id) return
      const [vagaData, interessesData] = await Promise.all([
        buscarVagaPorId(id as string),
        buscarInteressesPorVaga(id as string),
      ])
      setVaga(vagaData)
      setInteresses(interessesData)
      setLoading(false)
    }
    fetch()
  }, [id])

  const handleStatus = async (interesseId: string, status: string) => {
    const ok = await atualizarStatusInteresse(interesseId, status)
    if (ok) {
      setInteresses(prev => prev.map(i => i.id === interesseId ? { ...i, status } : i))
    }
  }

  const toggleExpandUser = async (interesse: Interesse) => {
    if (expandedUser === interesse.id) {
      setExpandedUser(null)
      return
    }
    setExpandedUser(interesse.id)

    // Buscar dados do currículo se não tiver ainda
    if (!candidatoData[interesse.userId] && db) {
      try {
        const snap = await getDoc(doc(db, "curriculos", interesse.userId))
        if (snap.exists()) {
          setCandidatoData(prev => ({ ...prev, [interesse.userId]: snap.data() as CandidatoInfo }))
        }
      } catch (e) {
        console.error("Erro ao buscar currículo:", e)
      }
    }
  }

  const statusColors: Record<string, string> = {
    pendente: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    visualizado: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    contatado: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!vaga) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">Vaga não encontrada</h2>
        <Link href="/admin/vagas" className="text-blue-500 hover:underline">Voltar para gestão de vagas</Link>
      </div>
    )
  }

  const pendentes = interesses.filter(i => i.status === "pendente").length
  const contatados = interesses.filter(i => i.status === "contatado").length

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/vagas" className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors bg-black/5 dark:bg-white/5 px-3 py-2 rounded-xl">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Link>
      </div>

      {/* Vaga Info Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">{vaga.titulo}</h1>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${vaga.ativa ? "bg-green-500/10 text-green-600" : "bg-amber-500/10 text-amber-600"}`}>
                {vaga.ativa ? "Ativa" : "Pausada"}
              </span>
              {vaga.urgente && <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-500">Urgente</span>}
            </div>
            <p className="text-lg text-[var(--color-neutral-base)] font-medium flex items-center gap-2">
              <Building className="w-4 h-4" /> {vaga.empresa}
              <span className="mx-2">•</span>
              <MapPin className="w-4 h-4" /> {vaga.cidade}
            </p>
          </div>
          <Link href={`/vagas/${vaga.id}`} target="_blank" className="flex items-center gap-2 px-4 py-2 bg-black/5 dark:bg-white/5 rounded-xl text-sm font-medium text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors shrink-0 self-start">
            <ExternalLink className="w-4 h-4" /> Ver como candidato
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[var(--border-color)]">
          <div className="bg-blue-500/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{interesses.length}</p>
            <p className="text-xs font-medium text-[var(--color-neutral-base)]">Total Interesses</p>
          </div>
          <div className="bg-amber-500/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{pendentes}</p>
            <p className="text-xs font-medium text-[var(--color-neutral-base)]">Pendentes</p>
          </div>
          <div className="bg-emerald-500/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{contatados}</p>
            <p className="text-xs font-medium text-[var(--color-neutral-base)]">Contatados</p>
          </div>
          <div className="bg-purple-500/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{vaga.tipo}</p>
            <p className="text-xs font-medium text-[var(--color-neutral-base)]">Tipo</p>
          </div>
        </div>
      </motion.div>

      {/* Lista de Interessados */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[var(--border-color)]">
          <h2 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Candidatos Interessados ({interesses.length})
          </h2>
        </div>

        {interesses.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-12 h-12 text-[var(--color-neutral-base)]/30 mx-auto mb-4" />
            <p className="text-lg font-semibold text-[var(--foreground)] mb-2">Nenhum interesse registrado</p>
            <p className="text-sm text-[var(--color-neutral-base)]">Quando candidatos demonstrarem interesse, eles aparecerão aqui.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {interesses.map((interesse) => {
              const isExpanded = expandedUser === interesse.id
              const curriculo = candidatoData[interesse.userId]

              return (
                <div key={interesse.id} className="hover:bg-black/[0.01] dark:hover:bg-white/[0.01] transition-colors">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                        {interesse.nomeUsuario?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">{interesse.nomeUsuario || "Candidato"}</p>
                        <p className="text-sm text-[var(--color-neutral-base)]">{interesse.emailUsuario}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap w-full sm:w-auto justify-end">
                      <span className="text-xs text-[var(--color-neutral-base)]">{formatarDataRelativa(interesse.criadoEm)}</span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[interesse.status] || statusColors.pendente}`}>
                        {interesse.status}
                      </span>

                      {interesse.status === "pendente" && (
                        <button onClick={() => handleStatus(interesse.id, "visualizado")} className="px-3 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold hover:bg-blue-500/20 transition-colors flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> Marcar Visualizado
                        </button>
                      )}
                      {(interesse.status === "pendente" || interesse.status === "visualizado") && (
                        <button onClick={() => handleStatus(interesse.id, "contatado")} className="px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-semibold hover:bg-emerald-500/20 transition-colors flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5" /> Marcar Contatado
                        </button>
                      )}

                      <button onClick={() => toggleExpandUser(interesse)} className="px-3 py-1.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-lg text-xs font-semibold hover:bg-purple-500/20 transition-colors">
                        {isExpanded ? "Fechar Perfil" : "Ver Perfil"}
                      </button>
                    </div>
                  </div>

                  {/* Expandido: dados do currículo */}
                  {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="px-5 pb-5 overflow-hidden">
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-[var(--border-color)]">
                        {curriculo ? (
                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-xs font-bold uppercase text-[var(--color-neutral-base)] mb-1">Objetivo / Resumo</p>
                              <p className="text-[var(--foreground)]">{curriculo.resumo || <span className="italic text-[var(--color-neutral-base)]">Não informado</span>}</p>
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase text-[var(--color-neutral-base)] mb-1">Instituição</p>
                              <p className="text-[var(--foreground)]">{curriculo.instituicao || <span className="italic text-[var(--color-neutral-base)]">Não informado</span>}</p>
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase text-[var(--color-neutral-base)] mb-1">Escolaridade</p>
                              <p className="text-[var(--foreground)]">{curriculo.curso || "—"} ({curriculo.cidade || "—"})</p>
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase text-[var(--color-neutral-base)] mb-1">Telefone</p>
                              <p className="text-[var(--foreground)]">{curriculo.telefone || <span className="italic text-[var(--color-neutral-base)]">Não informado</span>}</p>
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase text-[var(--color-neutral-base)] mb-1">Cidade</p>
                              <p className="text-[var(--foreground)]">{curriculo.cidade || <span className="italic text-[var(--color-neutral-base)]">Não informado</span>}</p>
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase text-[var(--color-neutral-base)] mb-1">Habilidades</p>
                              <p className="text-[var(--foreground)]">{curriculo.habilidades || <span className="italic text-[var(--color-neutral-base)]">Não informado</span>}</p>
                            </div>
                            {curriculo.areasInteresse && curriculo.areasInteresse.length > 0 && (
                              <div className="md:col-span-2">
                                <p className="text-xs font-bold uppercase text-[var(--color-neutral-base)] mb-1">Áreas de Interesse</p>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {curriculo.areasInteresse.map((a, i) => (
                                    <span key={i} className="px-2.5 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-full text-xs font-medium">{a}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-[var(--color-neutral-base)] italic">Carregando dados do currículo...</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </motion.div>
    </div>
  )
}
