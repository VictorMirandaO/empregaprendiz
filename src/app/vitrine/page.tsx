"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, MapPin, Star, ShieldCheck, ArrowRight, User } from "lucide-react"
import { Button } from "@/components/ui/Button"
import Link from "next/link"
import { buscarTalentosVitrine, TalentoBusca } from "@/servicos/talentos"

export default function VitrinePage() {
  const [talentos, setTalentos] = React.useState<TalentoBusca[]>([])
  const [loading, setLoading] = React.useState(true)
  const [filtroArea, setFiltroArea] = React.useState("")
  const [filtroCidade, setFiltroCidade] = React.useState("")

  const [showRestrictedModal, setShowRestrictedModal] = React.useState(false)

  React.useEffect(() => {
    carregarTalentos()

    if (typeof window !== 'undefined') {
      if (sessionStorage.getItem("mostrarErroRestrito") === "true") {
        setShowRestrictedModal(true)
        sessionStorage.removeItem("mostrarErroRestrito")
      }
    }
  }, [])

  const carregarTalentos = async () => {
    setLoading(true)
    try {
      const filtros: any = {}
      if (filtroArea) filtros.area = filtroArea
      if (filtroCidade) filtros.cidade = filtroCidade
      
      const res = await buscarTalentosVitrine(filtros)
      setTalentos(res)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    carregarTalentos()
  }



  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block py-1 px-3 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold text-sm mb-4">
            Recrutamento Invertido
          </span>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-6 text-[var(--foreground)]">
            Vitrine de <span className="text-[var(--color-primary)]">Talentos</span>
          </h1>
          <p className="text-lg text-[var(--color-neutral-base)]">
            Explore os perfis dos jovens aprendizes em destaque. Encontre o talento certo para a sua empresa sem a burocracia das vagas tradicionais.
          </p>
        </motion.div>
      </div>

      <motion.form 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        onSubmit={handleSearch}
        className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 mb-12"
      >
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Área de interesse (ex: Administrativo)" 
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-[var(--color-primary)] outline-none text-[var(--foreground)]"
            value={filtroArea}
            onChange={(e) => setFiltroArea(e.target.value)}
          />
        </div>
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cidade" 
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-[var(--color-primary)] outline-none text-[var(--foreground)]"
            value={filtroCidade}
            onChange={(e) => setFiltroCidade(e.target.value)}
          />
        </div>
        <Button type="submit" className="py-3 px-8 text-base">
          Buscar
        </Button>
      </motion.form>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
        </div>
      ) : talentos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {talentos.map((talento, idx) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              key={talento.id}
              className="bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl p-6 hover:shadow-xl transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden border border-slate-200 dark:border-slate-700">
                  {talento.fotoPerfil ? (
                    <img src={talento.fotoPerfil} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[var(--foreground)]">
                    {talento.nomeCompleto.split(" ")[0]} {/* Primeiro Nome */}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-[var(--color-neutral-base)] mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {talento.cidade || "Localização não informada"}
                  </div>

                </div>
              </div>

              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {talento.areasInteresse.slice(0, 3).map((area, i) => (
                    <span key={i} className="text-xs py-1 px-2 rounded-md bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium">
                      {area}
                    </span>
                  ))}
                  {talento.areasInteresse.length > 3 && (
                    <span className="text-xs py-1 px-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                      +{talento.areasInteresse.length - 3}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-6 h-14 overflow-hidden">
                {talento.habilidades.slice(0, 5).map((hab, i) => (
                  <span key={i} className="text-[10px] py-0.5 px-2 border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)]">
                    {hab}
                  </span>
                ))}
              </div>

              <Link href={`/vitrine/${talento.id}`} className="block w-full">
                <Button variant="outline" className="w-full justify-between group-hover:bg-[var(--color-primary)] group-hover:text-white group-hover:border-[var(--color-primary)] transition-all">
                  <span>Ver Detalhes</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 glass-panel rounded-2xl">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">Nenhum talento encontrado</h3>
          <p className="text-[var(--color-neutral-base)]">Tente ajustar seus filtros de busca para encontrar mais perfis.</p>
        </div>
      )}
    </div>
  )
}
