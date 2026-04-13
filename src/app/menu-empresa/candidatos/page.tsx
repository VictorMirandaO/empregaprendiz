"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Users, Search, ArrowRight, Filter } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contextos/AuthContext"
import { buscarVagasPorEmpresa, buscarInteressesPorVaga, Interesse, Vaga } from "@/servicos/vagas"
import { carregarCurriculo, CurriculoData } from "@/servicos/curriculo"
import { Button } from "@/components/ui/Button"

type CandidatoGlobal = Interesse & { curriculo: CurriculoData | null; vagaInfo: Vaga }

export default function TodosCandidatos() {
  const { user } = useAuth()
  const [candidatos, setCandidatos] = React.useState<CandidatoGlobal[]>([])
  const [loading, setLoading] = React.useState(true)
  const [filtroStatus, setFiltroStatus] = React.useState("todos")
  const [busca, setBusca] = React.useState("")

  React.useEffect(() => {
    async function carregarTodos() {
      if (!user) return
      try {
        const vagas = await buscarVagasPorEmpresa(user.uid)
        
        let todosCandidatos: CandidatoGlobal[] = []

        for (const vaga of vagas) {
          const interesses = await buscarInteressesPorVaga(vaga.id)
          for (const inter of interesses) {
            const cv = await carregarCurriculo(inter.userId)
            todosCandidatos.push({ ...inter, curriculo: cv, vagaInfo: vaga })
          }
        }
        
        // Ordenar por mais recentes
        todosCandidatos.sort((a, b) => {
           const ta = a.criadoEm?.toMillis() || 0
           const tb = b.criadoEm?.toMillis() || 0
           return tb - ta
        })

        setCandidatos(todosCandidatos)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    carregarTodos()
  }, [user])

  const candidatosFiltrados = candidatos.filter(c => {
    const matchStatus = filtroStatus === "todos" || c.status === filtroStatus
    const matchBusca = c.nomeUsuario.toLowerCase().includes(busca.toLowerCase()) || 
                       c.vagaInfo.titulo.toLowerCase().includes(busca.toLowerCase()) ||
                       (c.curriculo?.cidade || "").toLowerCase().includes(busca.toLowerCase())
    return matchStatus && matchBusca
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-[var(--foreground)] flex items-center gap-3">
          <Users className="w-8 h-8 text-[var(--color-accent)]" />
          Todos os Candidatos
        </h1>
        <p className="text-[var(--color-neutral-base)] mt-1">Visão consolidada de todas as suas vagas.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-neutral-base)]" />
          <input 
            type="text" 
            placeholder="Buscar por nome, vaga ou cidade..." 
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="w-full h-12 pl-12 pr-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] outline-none focus:border-[var(--color-accent)] transition-colors text-sm"
          />
        </div>
        <div className="relative w-full sm:w-64">
           <Filter className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-neutral-base)] pointer-events-none" />
           <select 
             value={filtroStatus}
             onChange={e => setFiltroStatus(e.target.value)}
             className="w-full h-12 pl-12 pr-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors text-sm appearance-none cursor-pointer"
           >
             <option value="todos">Todos os status</option>
             <option value="pendente">Pendentes</option>
             <option value="em_analise">Em Análise</option>
             <option value="pre_selecionado">Pré-selecionados</option>
             <option value="nao_avancamos">Não selecionados</option>
           </select>
        </div>
      </div>

      <div className="grid gap-4">
        {candidatosFiltrados.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-[var(--border-color)]">
             <p className="text-[var(--color-neutral-base)] font-medium">Nenhum candidato encontrado com estes filtros.</p>
          </div>
        ) : (
          candidatosFiltrados.map((cand) => (
            <Link key={cand.id} href={`/menu-empresa/vagas/${cand.vagaId}/candidatos`}>
              <motion.div whileHover={{ scale: 1.01 }} className="glass-panel p-5 rounded-2xl border border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[var(--color-accent)]/50 transition-all group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] font-bold text-xl shrink-0">
                    {cand.nomeUsuario.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-[var(--foreground)]">{cand.nomeUsuario}</h4>
                    <p className="text-sm text-[var(--color-neutral-base)] font-medium truncate max-w-[200px] sm:max-w-[300px]">
                      Vaga: {cand.vagaInfo.titulo}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-2 sm:mt-0 w-full sm:w-auto">
                   <span className="text-sm text-[var(--color-neutral-base)]">{cand.curriculo?.cidade || "Cidade n/a"}</span>
                   <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap ${
                     cand.status === 'pre_selecionado' ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)]'
                     : cand.status === 'nao_avancamos' ? 'bg-red-500/10 text-red-600'
                     : 'bg-amber-500/10 text-amber-600'
                   }`}>
                     {cand.status.replace("_", " ")}
                   </span>
                   <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="w-4 h-4 text-[var(--color-neutral-base)] group-hover:text-[var(--foreground)]" />
                   </div>
                </div>
              </motion.div>
            </Link>
          ))
        )}
      </div>
    </motion.div>
  )
}
