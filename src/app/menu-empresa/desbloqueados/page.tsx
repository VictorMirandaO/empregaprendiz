"use client"

import * as React from "react"
import { useAuth } from "@/contextos/AuthContext"
import { buscarInteracoesEmpresa } from "@/servicos/interacoes"
import { buscarTalentoPorId } from "@/servicos/talentos"
import { CurriculoData } from "@/servicos/curriculo"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { motion, AnimatePresence } from "framer-motion"
import { MapPin, Unlock, User, Phone, Mail, ChevronDown, ExternalLink } from "lucide-react"

export default function DesbloqueadosPage() {
  const { user } = useAuth()
  const [talentos, setTalentos] = React.useState<(CurriculoData & { id: string })[]>([])
  const [loading, setLoading] = React.useState(true)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (user) carregarDesbloqueados()
  }, [user])

  const carregarDesbloqueados = async () => {
    setLoading(true)
    try {
      const ids = await buscarInteracoesEmpresa(user!.uid, "desbloqueio")
      const promises = ids.map(id => buscarTalentoPorId(id).then(data => data ? { ...data, id } : null))
      const results = await Promise.all(promises)
      setTalentos(results.filter(Boolean) as (CurriculoData & { id: string })[])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <div className="py-6 px-2 md:px-0">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-[var(--foreground)] tracking-tight">Contatos Desbloqueados</h1>
          <p className="text-sm text-[var(--color-neutral-base)] font-medium">Gerencie os talentos que você pré-selecionou para entrevista.</p>
        </div>
        <div className="hidden md:flex bg-emerald-500/10 text-emerald-600 px-4 py-2 rounded-full text-xs font-bold items-center gap-2">
          <Unlock className="w-3.5 h-3.5" /> {talentos.length} Talentos
        </div>
      </div>
      
      {loading ? (
        <div className="flex flex-col justify-center items-center py-20 gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-500"></div>
          <p className="text-sm font-bold text-[var(--color-neutral-base)] animate-pulse">Carregando seus contatos...</p>
        </div>
      ) : talentos.length > 0 ? (
        <div className="space-y-3">
          {talentos.map((talento) => {
            const isExpanded = expandedId === talento.id
            return (
              <div key={talento.id} className={`group overflow-hidden border transition-all duration-300 rounded-[1.5rem] bg-[var(--surface)] ${isExpanded ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/5' : 'border-[var(--border-color)] hover:border-emerald-500/30'}`}>
                {/* Header do Item (Sempre visível) */}
                <div 
                  onClick={() => toggleExpand(talento.id)}
                  className="p-4 md:p-5 flex items-center gap-4 cursor-pointer select-none"
                >
                  {/* Avatar Mini */}
                  <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-tr from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center shrink-0 border border-[var(--border-color)] overflow-hidden`}>
                    {talento.fotoPerfil && talento.mostrarFotoNaVitrine ? (
                      <img src={talento.fotoPerfil} alt={talento.nomeCompleto} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-base md:text-lg text-[var(--foreground)] truncate group-hover:text-emerald-500 transition-colors">
                      {talento.nomeCompleto}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--color-neutral-base)] font-medium">
                      <MapPin className="w-3 h-3 text-emerald-500" />
                      {talento.cidade || "Não informada"}
                    </div>
                  </div>

                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isExpanded ? 'bg-emerald-500 text-white rotate-180' : 'bg-black/5 dark:bg-white/5 text-[var(--color-neutral-base)]'}`}>
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </div>

                {/* Conteúdo Expansível */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <div className="px-4 md:px-5 pb-5 pt-2 border-t border-dashed border-[var(--border-color)] mt-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                          {/* Card Telefone */}
                          <a href={`tel:${talento.telefone}`} className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-emerald-500/5 transition-colors group/link">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 group-hover/link:bg-emerald-500 group-hover/link:text-white transition-all">
                              <Phone className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)]">Telefone</p>
                              <p className="text-sm font-bold text-[var(--foreground)] truncate">{talento.telefone || "Não informado"}</p>
                            </div>
                          </a>

                          {/* Card E-mail */}
                          <a href={`mailto:${talento.email}`} className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-emerald-500/5 transition-colors group/link">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 group-hover/link:bg-blue-500 group-hover/link:text-white transition-all">
                              <Mail className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)]">E-mail</p>
                              <p className="text-sm font-bold text-[var(--foreground)] truncate">{talento.email}</p>
                            </div>
                          </a>
                        </div>

                        <div className="flex gap-2">
                          <Link href={`/vitrine/${talento.id}`} className="flex-1">
                            <Button className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white border-none font-bold gap-2 shadow-lg shadow-emerald-500/10">
                              <ExternalLink className="w-4 h-4" /> Perfil Completo na Vitrine
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20 px-6 bg-[var(--surface)] border-2 border-dashed border-[var(--border-color)] rounded-[2.5rem]">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Unlock className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-[var(--foreground)] mb-2">Nenhum contato desbloqueado</h3>
          <p className="text-[var(--color-neutral-base)] mb-8 max-w-sm mx-auto font-medium">Quando você encontrar o talento ideal na vitrine e o pré-selecionar, os contatos aparecerão aqui.</p>
          <Link href="/vitrine">
            <Button className="rounded-xl px-8 h-12 bg-[var(--color-primary)] text-white font-bold border-none shadow-xl shadow-[var(--color-primary)]/20">
              Explorar Vitrine de Talentos
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
