"use client"

import * as React from "react"
import Link from "next/link"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { Briefcase, Plus, MapPin, Eye, Edit, Trash2, Power, PowerOff, Loader2 } from "lucide-react"
import { buscarVagasPorEmpresa, excluirVaga, atualizarVaga, Vaga } from "@/servicos/vagas"
import { motion, AnimatePresence } from "framer-motion"

export default function GestaoVagasEmpresa() {
  const { user } = useAuth()
  const [vagas, setVagas] = React.useState<Vaga[]>([])
  const [loading, setLoading] = React.useState(true)

  const carregarVagas = React.useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const resp = await buscarVagasPorEmpresa(user.uid)
      setVagas(resp)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [user])

  React.useEffect(() => {
    carregarVagas()
  }, [carregarVagas])

  const handleExcluir = async (id: string, candidaturas: number) => {
    if (candidaturas > 0) {
      const confirmar = window.confirm(`Esta vaga possui candidaturas. Ao excluir (ou alterar status para encerrada), os candidatos serão informados. Deseja continuar?`)
      if (!confirmar) return
    } else {
      const confirmar = window.confirm("Certeza que deseja excluir esta vaga?")
      if (!confirmar) return
    }

    try {
      // Soft delete: muda status para 'encerrada', ou remove se preferir.
      await atualizarVaga(id, { status: 'encerrada', ativa: false })
      await carregarVagas()
    } catch (e) {
      console.error(e)
      alert("Erro ao excluir vaga.")
    }
  }

  const handleTogglePausa = async (vaga: Vaga) => {
    const isPausada = vaga.status === "pausada"
    const novoStatus = isPausada ? "ativa" : "pausada"
    const isAtiva = novoStatus === "ativa"

    try {
      await atualizarVaga(vaga.id, { status: novoStatus, ativa: isAtiva })
      await carregarVagas()
    } catch (e) {
      console.error(e)
      alert("Erro ao alterar status da vaga.")
    }
  }

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-[var(--color-accent)]" />
            Minhas Vagas
          </h1>
          <p className="text-[var(--color-neutral-base)] mt-1">Gerencie as vagas publicadas por sua empresa.</p>
        </div>
        <Link href="/menu-empresa/vagas/nova">
          <Button className="bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold h-12 px-6 shadow-md border-none gap-2">
            <Plus className="w-5 h-5" /> Publicar Nova Vaga
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        <AnimatePresence>
          {vagas.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-12 text-center rounded-3xl border border-[var(--border-color)]">
              <div className="w-20 h-20 bg-[var(--color-accent)]/10 text-[var(--color-accent)] rounded-full flex items-center justify-center mx-auto mb-6">
                <Briefcase className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Nenhuma vaga publicada</h3>
              <p className="text-[var(--color-neutral-base)] mb-6">Publique sua primeira vaga para encontrar jovens talentos.</p>
              <Link href="/menu-empresa/vagas/nova">
                <Button className="bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white border-none">
                  Publicar Vaga
                </Button>
              </Link>
            </motion.div>
          ) : (
            vagas.map(vaga => (
              <motion.div 
                key={vaga.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`glass-panel p-6 rounded-2xl border transition-all ${
                  vaga.status === "encerrada" ? 'border-red-500/30 opacity-70' :
                  vaga.status === "pausada" ? 'border-amber-500/30' :
                  'border-[var(--border-color)] hover:border-[var(--color-accent)]/50 shadow-sm hover:shadow-md'
                }`}
              >
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-[var(--foreground)]">{vaga.titulo}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                        vaga.status === "ativa" || (!vaga.status && vaga.ativa) ? 'bg-emerald-500/10 text-emerald-600' :
                        vaga.status === "pausada" ? 'bg-amber-500/10 text-amber-600' :
                        'bg-red-500/10 text-red-600'
                      }`}>
                        {vaga.status || (vaga.ativa ? "ativa" : "pausada")}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-[var(--color-neutral-base)] mb-4">
                      <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {vaga.area}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {vaga.cidade}</span>
                      <span className="font-semibold text-[var(--color-accent)]">
                        {vaga.totalInteresses || 0} candidatos
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-2 md:justify-end">
                    <Link href={`/menu-empresa/vagas/${vaga.id}/candidatos`}>
                      <Button variant="outline" size="sm" className="gap-2 shrink-0 border-[var(--color-accent)] text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10">
                        <UsersIcon className="w-4 h-4" /> Ver Candidatos
                      </Button>
                    </Link>
                    
                    {vaga.status !== "encerrada" && (
                      <Link href={`/menu-empresa/vagas/${vaga.id}/editar`}>
                        <Button variant="outline" size="sm" className="gap-2 px-3">
                          <Edit className="w-4 h-4" /> <span className="hidden sm:inline">Editar</span>
                        </Button>
                      </Link>
                    )}

                    {vaga.status !== "encerrada" && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleTogglePausa(vaga)}
                        className={`gap-2 px-3 ${vaga.status === 'pausada' ? 'text-emerald-600' : 'text-amber-600'}`}
                      >
                        {vaga.status === "pausada" ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                        <span className="hidden sm:inline">
                          {vaga.status === "pausada" ? "Ativar" : "Pausar"}
                        </span>
                      </Button>
                    )}

                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleExcluir(vaga.id, vaga.totalInteresses || 0)}
                      className="gap-2 px-3 text-red-500 hover:text-red-600 hover:bg-red-500/10 border-red-500/20"
                    >
                      <Trash2 className="w-4 h-4" /> <span className="hidden sm:inline">Excluir</span>
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function UsersIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
