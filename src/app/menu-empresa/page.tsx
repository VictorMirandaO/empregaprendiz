"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { useAuth } from "@/contextos/AuthContext"
import { Briefcase, Users, CheckCircle2, TrendingUp, Loader2, ArrowRight } from "lucide-react"
import Link from "next/link"
import { buscarVagasPorEmpresa, buscarInteressesPorVaga, Vaga, Interesse } from "@/servicos/vagas"

export default function MenuEmpresaDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = React.useState(true)
  
  const [metricas, setMetricas] = React.useState({
    vagasAtivas: 0,
    totalCandidatos: 0,
    candidatosPreSelecionados: 0
  })
  
  const [vagasRecentes, setVagasRecentes] = React.useState<Vaga[]>([])

  const [erro, setErro] = React.useState<string | null>(null)

  const carregarDashboard = React.useCallback(async () => {
    if (!user) return
    setLoading(true)
    setErro(null)
    try {
      const vagas = await buscarVagasPorEmpresa(user.uid)
      
      let totalCandidatos = 0
      let preSelecionados = 0
      
      for (const vaga of vagas) {
        const interesses = await buscarInteressesPorVaga(vaga.id)
        totalCandidatos += interesses.length
        preSelecionados += interesses.filter(i => i.status === "pre_selecionado").length
      }
      
      setMetricas({
        vagasAtivas: vagas.filter(v => v.status === "ativa" || (!v.status && v.ativa)).length,
        totalCandidatos,
        candidatosPreSelecionados: preSelecionados
      })
      
      setVagasRecentes(vagas.slice(0, 3))
      
    } catch (err) {
      console.error(err)
      setErro("Ocorreu um erro ao carregar os dados. Tente novamente mais tarde.")
    } finally {
      setLoading(false)
    }
  }, [user])

  React.useEffect(() => {
    carregarDashboard()
  }, [carregarDashboard])

  if (loading) {
     return <div className="flex justify-center min-h-[50vh] items-center"><Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" /></div>
  }

  if (erro) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[50vh] gap-4">
        <p className="text-red-500 font-bold">{erro}</p>
        <button onClick={carregarDashboard} className="px-4 py-2 border rounded-xl font-medium hover:bg-black/5 dark:hover:bg-white/5">Tentar Novamente</button>
      </div>
    )
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="mb-2">
        <h1 className="text-3xl font-display font-bold text-[var(--foreground)]">Visão Geral</h1>
        <p className="text-[var(--color-neutral-base)] mt-1">Acompanhe o desempenho das suas vagas e candidatos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div whileHover={{ y: -5 }} className="glass-panel p-6 rounded-3xl border border-[var(--border-color)] relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-4">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-4xl font-black text-[var(--foreground)] mb-1">{metricas.vagasAtivas}</h3>
          <p className="font-bold text-[var(--color-neutral-base)]">Vagas ativas</p>
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <Briefcase className="w-32 h-32" />
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass-panel p-6 rounded-3xl border border-[var(--border-color)] relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center text-[var(--color-accent)] mb-4">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-4xl font-black text-[var(--foreground)] mb-1">{metricas.totalCandidatos}</h3>
          <p className="font-bold text-[var(--color-neutral-base)]">Total de candidaturas</p>
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <Users className="w-32 h-32" />
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass-panel p-6 rounded-3xl border border-[var(--border-color)] relative overflow-hidden bg-gradient-to-br from-emerald-500/5 to-transparent border-emerald-500/20">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mb-1">{metricas.candidatosPreSelecionados}</h3>
          <p className="font-bold text-emerald-600/70 dark:text-emerald-400/70">Candidatos aprovados</p>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[var(--color-accent)]" /> 
              Vagas Recentes
            </h2>
            <Link href="/menu-empresa/vagas" className="text-sm font-bold text-[var(--color-accent)] hover:underline flex items-center gap-1">
              Ver todas <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {vagasRecentes.length === 0 ? (
               <div className="text-center py-6 bg-black/5 dark:bg-white/5 rounded-2xl">
                 <p className="text-[var(--color-neutral-base)] font-medium">Você ainda não tem vagas publicadas.</p>
                 <Link href="/menu-empresa/vagas/nova">
                   <button className="mt-3 text-sm font-bold text-[var(--color-accent)] hover:underline">Publicar primeira vaga</button>
                 </Link>
               </div>
            ) : (
              vagasRecentes.map(vaga => (
                <div key={vaga.id} className="flex items-center justify-between p-4 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                  <div>
                    <h4 className="font-bold text-[var(--foreground)]">{vaga.titulo}</h4>
                    <p className="text-xs text-[var(--color-neutral-base)] font-medium mt-1">{vaga.cidade} • {vaga.area}</p>
                  </div>
                  <div className="text-center bg-[var(--background)] px-3 py-1.5 rounded-xl border border-[var(--border-color)]">
                     <span className="block text-xs font-bold text-[var(--color-accent)]">{vaga.totalInteresses || 0}</span>
                     <span className="block text-[10px] uppercase text-[var(--color-neutral-base)]">candidatos</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)] bg-[var(--color-accent)]/5 border-[var(--color-accent)]/20 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-[var(--color-accent)]/20 flex items-center justify-center text-[var(--color-accent)] mb-6">
              <SparklesIcon className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-display font-bold text-[var(--foreground)] mb-3">Encontre os talentos certos</h3>
            <p className="text-[var(--color-neutral-base)] font-medium max-w-sm mb-8 leading-relaxed">
              Os Jovens Aprendizes são o futuro do mercado. Cuide bem dos currículos recebidos, analise com atenção e forme grandes profissionais.
            </p>
            <Link href="/menu-empresa/vagas/nova" className="w-full">
              <button className="w-full h-14 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold transition-all shadow-lg shadow-[var(--color-accent)]/20 flex items-center justify-center gap-2">
                 <Briefcase className="w-5 h-5" /> 
                 Publicar Nova Oportunidade
              </button>
            </Link>
        </div>
      </div>
    </motion.div>
  )
}

function SparklesIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  )
}
