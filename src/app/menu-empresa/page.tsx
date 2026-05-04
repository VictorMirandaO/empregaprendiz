"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { useAuth } from "@/contextos/AuthContext"
import { Heart, Unlock, Loader2, Search, ArrowRight } from "lucide-react"
import Link from "next/link"
import { buscarInteracoesEmpresa } from "@/servicos/interacoes"

export default function MenuEmpresaDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = React.useState(true)
  
  const [metricas, setMetricas] = React.useState({
    totalFavoritos: 0,
    totalDesbloqueados: 0
  })

  const carregarDashboard = React.useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const favoritos = await buscarInteracoesEmpresa(user.uid, "favorito")
      const desbloqueados = await buscarInteracoesEmpresa(user.uid, "desbloqueio")
      
      setMetricas({
        totalFavoritos: favoritos.length,
        totalDesbloqueados: desbloqueados.length
      })
      
    } catch (err) {
      console.error(err)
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="mb-2">
        <h1 className="text-3xl font-display font-bold text-[var(--foreground)]">Visão Geral</h1>
        <p className="text-[var(--color-neutral-base)] mt-1">Acompanhe os talentos que você interagiu.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/menu-empresa/favoritos" className="block">
          <motion.div whileHover={{ y: -5 }} className="glass-panel p-6 rounded-3xl border border-[var(--border-color)] relative overflow-hidden h-full cursor-pointer hover:border-pink-500/30 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 flex items-center justify-center text-pink-500 mb-4">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-4xl font-black text-[var(--foreground)] mb-1">{metricas.totalFavoritos}</h3>
            <p className="font-bold text-[var(--color-neutral-base)]">Talentos Favoritados</p>
          </motion.div>
        </Link>

        <Link href="/menu-empresa/desbloqueados" className="block">
          <motion.div whileHover={{ y: -5 }} className="glass-panel p-6 rounded-3xl border border-[var(--border-color)] relative overflow-hidden h-full cursor-pointer hover:border-emerald-500/30 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-4">
              <Unlock className="w-6 h-6" />
            </div>
            <h3 className="text-4xl font-black text-[var(--foreground)] mb-1">{metricas.totalDesbloqueados}</h3>
            <p className="font-bold text-[var(--color-neutral-base)]">Contatos Desbloqueados</p>
          </motion.div>
        </Link>
      </div>

      <div className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] bg-[var(--color-accent)]/5 border-[var(--color-accent)]/20 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-[var(--color-accent)]/20 flex items-center justify-center text-[var(--color-accent)] mb-6">
          <Search className="w-10 h-10" />
        </div>
        <h3 className="text-2xl font-display font-bold text-[var(--foreground)] mb-3">Encontre os talentos certos</h3>
        <p className="text-[var(--color-neutral-base)] font-medium max-w-md mx-auto mb-8 leading-relaxed">
          Navegue pela Vitrine de Talentos e encontre jovens promissores para compor o seu time.
        </p>
        <Link href="/vitrine" className="w-full max-w-sm">
          <button className="w-full h-14 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold transition-all shadow-lg shadow-[var(--color-accent)]/20 flex items-center justify-center gap-2">
             <Search className="w-5 h-5" /> 
             Acessar Vitrine
          </button>
        </Link>
      </div>
    </motion.div>
  )
}
