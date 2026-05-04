"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, MapPin, ArrowRight, User, Sparkles, ChevronDown, Target, Heart, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import Link from "next/link"
import { buscarTalentosVitrine, TalentoBusca } from "@/servicos/talentos"
import { useAuth } from "@/contextos/AuthContext"
import { buscarEmpresaPorId, PerfilBuscaJovem } from "@/servicos/empresas"
import { buscarInteracoesEmpresa, favoritarJovem } from "@/servicos/interacoes"

const AREAS_SUGERIDAS = ["Administrativo", "Tecnologia", "Vendas", "Atendimento", "Logística", "Primeiro Emprego"]

// Gera uma cor consistente baseada no nome (para o gradiente do avatar)
function getAvatarGradient(nome: string) {
  const gradients = [
    "from-blue-400 to-indigo-600",
    "from-emerald-400 to-teal-600",
    "from-orange-400 to-red-500",
    "from-purple-400 to-pink-600",
    "from-cyan-400 to-blue-500",
    "from-rose-400 to-pink-500",
    "from-amber-400 to-orange-500",
    "from-green-400 to-emerald-600",
  ]
  const index = (nome?.charCodeAt(0) || 0) % gradients.length
  return gradients[index]
}

export default function VitrinePage() {
  const { user, userType } = useAuth()
  const [perfilBusca, setPerfilBusca] = React.useState<PerfilBuscaJovem | undefined>()

  const [talentos, setTalentos] = React.useState<TalentoBusca[]>([])
  const [loading, setLoading] = React.useState(true)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [favoritosIds, setFavoritosIds] = React.useState<Set<string>>(new Set())
  const [favoritandoId, setFavoritandoId] = React.useState<string | null>(null)
  
  // Filtros
  const [filtroArea, setFiltroArea] = React.useState("")
  const [filtroCidade, setFiltroCidade] = React.useState("")

  React.useEffect(() => {
    if (user && userType === "empresa") {
      buscarEmpresaPorId(user.uid).then(emp => {
        if (emp?.perfilBusca) {
          setPerfilBusca(emp.perfilBusca)
          carregarTalentos(undefined, emp.perfilBusca)
        } else {
          carregarTalentos()
        }
      })
      
      buscarInteracoesEmpresa(user.uid, "favorito").then(ids => {
        setFavoritosIds(new Set(ids))
      })
      
    } else if (userType !== undefined) {
      carregarTalentos()
    }
  }, [user, userType])

  const carregarTalentos = async (filtros?: { area?: string, cidade?: string }, pb?: PerfilBuscaJovem) => {
    setLoading(true)
    try {
      const data = await buscarTalentosVitrine(filtros, 50, pb || perfilBusca)
      setTalentos(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleFiltrar = (e: React.FormEvent) => {
    e.preventDefault()
    carregarTalentos({ area: filtroArea, cidade: filtroCidade })
  }

  const handleFavoritar = async (e: React.MouseEvent, jovemId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || userType !== "empresa") return;
    if (favoritosIds.has(jovemId)) return;

    setFavoritandoId(jovemId)
    try {
      const success = await favoritarJovem(user.uid, jovemId)
      if (success) {
        setFavoritosIds(prev => new Set(prev).add(jovemId))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setFavoritandoId(null)
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-7xl mx-auto">
      <header className="mb-12">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold mb-4">
              <Sparkles className="w-3 h-3" />
              <span>Explorar Talentos</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-black text-[var(--foreground)] tracking-tight">
              Vitrine de <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Aprendizes</span>
            </h1>
            <p className="text-[var(--color-neutral-base)] mt-4 max-w-2xl text-lg">
              {userType === "jovem" 
                ? "Conheça outros jovens talentos da plataforma. Mantenha seu perfil completo para se destacar e ser encontrado pelas empresas."
                : "Encontre jovens talentos prontos para transformar sua empresa. Use os filtros para refinar sua busca por área ou localização."}
            </p>
          </div>
        </motion.div>
      </header>

      {/* Busca e Filtros */}
      <section className="mb-12">
        <form onSubmit={handleFiltrar} className="glass-panel p-2 md:p-3 rounded-[2rem] flex flex-col md:flex-row items-center gap-2 shadow-xl border-white/20">
          <div className="relative flex-1 w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input 
              type="text" 
              placeholder="Qual área você busca? (ex: Tecnologia)"
              className="w-full bg-transparent border-none focus:ring-0 pl-12 h-14 text-[var(--foreground)] font-medium"
              value={filtroArea}
              onChange={(e) => setFiltroArea(e.target.value)}
            />
          </div>
          <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 hidden md:block mx-2" />
          <div className="relative flex-1 w-full group">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[var(--color-accent)] transition-colors" />
            <input 
              type="text" 
              placeholder="Em qual cidade?"
              className="w-full bg-transparent border-none focus:ring-0 pl-12 h-14 text-[var(--foreground)] font-medium"
              value={filtroCidade}
              onChange={(e) => setFiltroCidade(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full md:w-auto h-14 px-8 rounded-2xl shadow-lg shadow-[var(--color-primary)]/20">
            Buscar Talentos
          </Button>
        </form>

        <div className="flex flex-wrap gap-2 mt-6 justify-center md:justify-start">
          {AREAS_SUGERIDAS.map(area => (
            <button
              key={area}
              onClick={() => { setFiltroArea(area); carregarTalentos({ area, cidade: filtroCidade }); }}
              className={`px-4 py-2 rounded-xl border transition-all text-xs font-bold ${
                filtroArea === area 
                  ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]" 
                  : "bg-white dark:bg-slate-900 border-[var(--border-color)] text-[var(--color-neutral-base)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              }`}
            >
              {area}
            </button>
          ))}
        </div>
      </section>

      {/* Grid de Cards (Desktop) / Lista Expansível (Mobile) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="h-96 rounded-3xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : talentos.length > 0 ? (
        <>
          {/* Desktop Grid (Hidden on Mobile) */}
          <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {talentos.map((talento, idx) => {
              const gradient = getAvatarGradient(talento.nomeCompleto)
              const inicial = talento.nomeCompleto?.charAt(0).toUpperCase() || "A"
              
              return (
                <motion.div
                  key={talento.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group bg-[var(--surface)] border border-[var(--border-color)] rounded-[2.5rem] p-6 hover:shadow-2xl hover:shadow-[var(--color-primary)]/10 hover:-translate-y-2 transition-all duration-500 flex flex-col h-full"
                >
                  <div className="flex flex-col flex-1">
                    <div className="flex items-start justify-between mb-6">
                      <div className="relative">
                        {userType === "empresa" && (
                          <button
                            onClick={(e) => handleFavoritar(e, talento.id)}
                            disabled={favoritandoId === talento.id || favoritosIds.has(talento.id)}
                            className={`absolute -top-3 -left-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md ${
                              favoritosIds.has(talento.id) 
                                ? 'bg-red-50 dark:bg-red-500/10 text-red-500 border border-red-200 dark:border-red-500/30' 
                                : 'bg-white dark:bg-slate-800 text-slate-300 dark:text-slate-500 border border-slate-100 dark:border-slate-700 hover:text-red-400 hover:border-red-100'
                            }`}
                            title={favoritosIds.has(talento.id) ? "Favoritado" : "Favoritar"}
                          >
                            {favoritandoId === talento.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Heart className={`w-4 h-4 ${favoritosIds.has(talento.id) ? 'fill-current' : ''}`} />
                            )}
                          </button>
                        )}
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} p-1 shadow-lg shadow-black/5 ring-4 ring-white dark:ring-slate-900`}>
                          <div className="w-full h-full rounded-[12px] bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
                            {talento.fotoPerfil ? (
                              <img src={talento.fotoPerfil} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <span className={`text-xl font-black bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}>
                                {inicial}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {talento.matchScore !== undefined && (
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-sm border border-[var(--border-color)] ${talento.matchScore >= 70 ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : talento.matchScore >= 40 ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                            <Target className="w-3 h-3" />
                            {talento.matchScore}% Match
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500">
                          <MapPin className="w-3 h-3" />
                          {talento.cidade}
                        </div>
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mb-1 group-hover:text-[var(--color-primary)] transition-colors">
                      {talento.nomeCompleto}
                    </h3>
                    
                    <div className="flex flex-wrap gap-1.5 mb-4 h-6 overflow-hidden">
                      {talento.areasInteresse.length > 0 ? (
                        talento.areasInteresse.slice(0, 2).map((area, i) => (
                          <span key={i} className="text-[10px] py-0.5 px-2.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold whitespace-nowrap">
                            {area}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] py-0.5 px-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-medium italic">Sem áreas</span>
                      )}
                    </div>

                    <div className="h-12 mb-4">
                      <p className="text-xs text-[var(--color-neutral-base)] leading-relaxed line-clamp-3">
                        {talento.resumo || "Sem descrição disponível."}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-6 h-12 overflow-hidden items-start">
                      {talento.habilidades.slice(0, 6).map((hab, i) => (
                        <span key={i} className="text-[10px] py-0.5 px-2 border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)] whitespace-nowrap">
                          {hab}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto">
                      <Link href={`/vitrine/${talento.id}`} className="block">
                        <Button className="w-full rounded-2xl group-hover:bg-[var(--color-accent)] group-hover:text-white transition-all">
                          Ver Perfil Completo
                        </Button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Mobile List (Hidden on Desktop) */}
          <div className="md:hidden space-y-4">
            {talentos.map((talento, idx) => {
              const gradient = getAvatarGradient(talento.nomeCompleto)
              const inicial = talento.nomeCompleto?.charAt(0).toUpperCase() || "A"
              const isExpanded = expandedId === talento.id
              
              return (
                <motion.div
                  key={talento.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`bg-[var(--surface)] border ${isExpanded ? "border-[var(--color-primary)]/50 shadow-lg shadow-[var(--color-primary)]/5" : "border-[var(--border-color)]"} rounded-[2rem] overflow-hidden transition-all duration-300`}
                >
                  <div 
                    className="p-4 flex items-center gap-4 cursor-pointer h-[80px]"
                    onClick={() => setExpandedId(isExpanded ? null : talento.id)}
                  >
                    <div className={`w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br ${gradient} p-0.5 shadow-sm overflow-hidden`}>
                      <div className="w-full h-full rounded-[12px] bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
                        {talento.fotoPerfil ? (
                          <img src={talento.fotoPerfil} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <span className={`text-lg font-black bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}>{inicial}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-hidden">
                      <h3 className="font-bold text-[var(--foreground)] truncate text-base leading-tight">{talento.nomeCompleto}</h3>
                      <p className="text-[10px] text-[var(--color-primary)] font-bold uppercase tracking-wider truncate">
                        {talento.areasInteresse[0] || "Aprendiz"}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{talento.cidade}</span>
                        {talento.matchScore !== undefined && (
                          <>
                            <span className="mx-1">•</span>
                            <span className={`font-bold flex items-center gap-1 ${talento.matchScore >= 70 ? 'text-emerald-500' : talento.matchScore >= 40 ? 'text-amber-500' : 'text-slate-400'}`}>
                              <Target className="w-3 h-3" /> {talento.matchScore}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {userType === "empresa" && (
                        <button
                          onClick={(e) => handleFavoritar(e, talento.id)}
                          disabled={favoritandoId === talento.id || favoritosIds.has(talento.id)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                            favoritosIds.has(talento.id) 
                              ? 'text-red-500 bg-red-50 dark:bg-red-500/10' 
                              : 'text-slate-400 bg-slate-50 dark:bg-slate-800 hover:bg-red-50 hover:text-red-400'
                          }`}
                        >
                          {favoritandoId === talento.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Heart className={`w-4 h-4 ${favoritosIds.has(talento.id) ? 'fill-current' : ''}`} />
                          )}
                        </button>
                      )}
                      <div className={`w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center transition-transform ${isExpanded ? "rotate-180" : ""}`}>
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 space-y-4">
                          <div className="h-px bg-slate-100 dark:bg-slate-800 w-full" />
                          
                          <div>
                            <p className="text-xs text-[var(--color-neutral-base)] leading-relaxed">
                              {talento.resumo || "Sem descrição disponível."}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {talento.habilidades.slice(0, 5).map((hab, i) => (
                              <span key={i} className="text-[9px] py-0.5 px-2 border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)]">
                                {hab}
                              </span>
                            ))}
                          </div>

                          <Link href={`/vitrine/${talento.id}`} className="block">
                            <Button className="w-full h-12 rounded-xl text-sm gap-2">
                              Ver Perfil Completo <ArrowRight className="w-4 h-4" />
                            </Button>
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </>
      ) : (
        <div className="text-center py-20 glass-panel rounded-[3rem]">
          <User className="w-16 h-16 text-slate-300 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-2">Nenhum talento encontrado</h2>
          <p className="text-[var(--color-neutral-base)]">Tente ajustar seus filtros ou buscar por outra área.</p>
        </div>
      )}
    </div>
  )
}
