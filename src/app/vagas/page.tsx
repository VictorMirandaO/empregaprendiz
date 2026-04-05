"use client"

import * as React from "react"
import Link from "next/link"
import { Search, MapPin, Briefcase, Clock, Filter, AlertCircle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { motion, AnimatePresence } from "framer-motion"

import { db } from "@/servicos/firebase"
import { collection, getDocs, query, where } from "firebase/firestore"

interface Vaga {
  id: string
  titulo: string
  empresa: string
  cidade: string
  tipo: string
  area: string
  horas: string
  urgente?: boolean
  ativa?: boolean
}

export default function VagasLista() {
  const [searchTerm, setSearchTerm] = React.useState("")
  const [filterTipo, setFilterTipo] = React.useState("Todos")
  const [vagas, setVagas] = React.useState<Vaga[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetchVagas() {
      if (!db) { setLoading(false); return; }
      try {
        const q = query(collection(db, "vagas"), where("ativa", "==", true))
        const snapshot = await getDocs(q)
        const vagasData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vaga))
        setVagas(vagasData)
      } catch (error) {
        console.error("Erro ao buscar vagas", error)
      } finally {
        setLoading(false)
      }
    }
    fetchVagas()
  }, [])

  const filteredVagas = vagas.filter(vaga => {
    if (filterTipo !== "Todos" && vaga.tipo !== filterTipo) return false
    if (searchTerm && !vaga.titulo.toLowerCase().includes(searchTerm.toLowerCase()) && !vaga.cidade.toLowerCase().includes(searchTerm.toLowerCase()) && !vaga.empresa.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  return (
    <div className="min-h-screen bg-[var(--background)] pt-8 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto pt-20">
        
        {/* Header Hero for Vagas */}
        <div className="mb-12 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-black/10 mix-blend-multiply"></div>
          <motion.div 
             initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
             className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-white"
          >
            <div className="max-w-xl">
              <h1 className="text-4xl md:text-5xl font-display font-black mb-4 leading-tight">
                Mergulhe no mercado de trabalho.
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Oportunidades mapeadas e verificadas pela equipe do SEST SENAT para dar o play na sua carreira.
              </p>
            </div>
            
            {/* Main Search Input Floating */}
            <div className="w-full md:w-[400px] relative">
              <Search className="absolute left-6 top-1/3 text-slate-800" />
              <input 
                type="text" 
                placeholder="Ex: Jovem Aprendiz Logística" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full h-16 pl-14 pr-4 rounded-full bg-white text-slate-900 font-bold outline-none shadow-[0_8px_30px_rgb(0,0,0,0.12)] placeholder:text-slate-400 focus:ring-4 focus:ring-white/30 transition-all text-lg"
              />
            </div>
          </motion.div>
        </div>

        {/* Layout Grid (Sidebar + Content) */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Sticky Sidebar Filters */}
          <div className="w-full lg:w-1/4 lg:sticky lg:top-32 space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-[var(--border-color)]">
              <h3 className="font-bold text-[var(--foreground)] mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4" /> Filtros Rápidos
              </h3>
              
              <div className="space-y-2">
                {["Todos", "Jovem Aprendiz", "Estágio"].map((tipo) => (
                  <button
                    key={tipo}
                    onClick={() => setFilterTipo(tipo)}
                    className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                      filterTipo === tipo 
                        ? "bg-[var(--color-primary)] text-white shadow-md"
                        : "bg-black/5 dark:bg-white/5 text-[var(--color-neutral-base)] hover:bg-black/10 dark:hover:bg-white/10"
                    }`}
                  >
                    {tipo === "Todos" ? "Todas as Vagas" : tipo}
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-[var(--border-color)]">
                 <div className="flex items-start gap-3 bg-[var(--color-accent)]/10 text-[var(--color-accent)] p-4 rounded-2xl">
                    <Sparkles className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm mb-1">Dica da Apre</h4>
                      <p className="text-xs font-medium opacity-90">Jovens aprendizes não precisam de experiência prévia. Fale sobre seus hobbies e projetos escolares na entrevista!</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          {/* Vagas List */}
          <div className="flex-1 w-full space-y-4">
            
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-xl font-bold text-[var(--foreground)]">
                {loading ? "Carregando..." : `${filteredVagas.length} vagas encontradas`}
              </h2>
            </div>

            <AnimatePresence mode="popLayout">
              {loading ? (
                // Skeletons
                [1, 2, 3].map((n) => (
                  <motion.div key={`skel-${n}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-panel p-6 rounded-3xl border border-[var(--border-color)] animate-pulse flex flex-col md:flex-row gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-slate-200 dark:bg-slate-800 shrink-0"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded"></div>
                      <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded"></div>
                      <div className="flex gap-2 pt-2">
                         <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                         <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : filteredVagas.length > 0 ? (
                filteredVagas.map((vaga, i) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    key={vaga.id}
                    className="glass-panel p-6 md:p-8 rounded-[2rem] border border-[var(--border-color)] hover:border-[var(--color-primary)]/50 transition-colors group flex flex-col md:flex-row items-start gap-6 cursor-pointer"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--color-primary)]/20 to-[var(--color-primary)]/5 flex items-center justify-center font-black text-2xl text-[var(--color-primary)] shrink-0 border border-[var(--color-primary)]/10 shadow-inner group-hover:scale-110 transition-transform">
                      {vaga.empresa ? vaga.empresa.charAt(0) : "V"}
                    </div>
                    
                    <div className="flex-1 w-full">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <h3 className="font-bold text-2xl text-[var(--foreground)] group-hover:text-[var(--color-primary)] transition-colors">
                          {vaga.titulo}
                        </h3>
                        {vaga.urgente && (
                          <span className="bg-red-500/10 text-red-500 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Urgente
                          </span>
                        )}
                      </div>
                      
                      <p className="text-lg text-[var(--color-neutral-base)] font-medium mb-6">{vaga.empresa}</p>
                      
                      <div className="flex flex-wrap gap-3">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-neutral-dark)] dark:text-[var(--color-neutral-base)] bg-[var(--surface)] px-3 py-1.5 rounded-lg border border-[var(--border-color)] shadow-sm">
                          <MapPin className="w-4 h-4 text-[var(--color-primary)]" /> {vaga.cidade}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-neutral-dark)] dark:text-[var(--color-neutral-base)] bg-[var(--surface)] px-3 py-1.5 rounded-lg border border-[var(--border-color)] shadow-sm">
                          <Briefcase className="w-4 h-4 text-[var(--color-accent)]" /> {vaga.tipo}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-neutral-dark)] dark:text-[var(--color-neutral-base)] bg-[var(--surface)] px-3 py-1.5 rounded-lg border border-[var(--border-color)] shadow-sm">
                          <Clock className="w-4 h-4 text-emerald-500" /> {vaga.horas}
                        </span>
                      </div>
                    </div>

                    <div className="w-full md:w-auto flex flex-col items-end justify-center shrink-0 mt-4 md:mt-0">
                      <Link href={`/vagas/${vaga.id}`} className="w-full md:w-auto">
                        <Button className="w-full md:w-auto h-12 md:h-14 px-8 rounded-xl font-bold bg-[var(--foreground)] text-[var(--background)] hover:bg-[var(--color-primary)] hover:text-white transition-colors">
                          Ver Detalhes
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel py-20 rounded-[2rem] border border-[var(--border-color)] text-center flex flex-col items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6">
                     <Search className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-[var(--foreground)] mb-2">Nenhuma vaga encontrada</h3>
                  <p className="text-lg text-[var(--color-neutral-base)] max-w-md">Não encontramos vagas combinando com a sua busca atual. Tente alterar os filtros na barra lateral.</p>
                  <Button onClick={() => {setSearchTerm(""); setFilterTipo("Todos");}} variant="outline" className="mt-8 rounded-full">
                    Limpar Filtros
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  )
}
