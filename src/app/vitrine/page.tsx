"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Search, MapPin, ArrowRight, User, Sparkles, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/Button"
import Link from "next/link"
import { buscarTalentosVitrine, TalentoBusca } from "@/servicos/talentos"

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
  const [talentos, setTalentos] = React.useState<TalentoBusca[]>([])
  const [loading, setLoading] = React.useState(true)
  const [filtroArea, setFiltroArea] = React.useState("")
  const [filtroCidade, setFiltroCidade] = React.useState("")
  const [visiveis, setVisiveis] = React.useState(12)

  const [showRestrictedModal, setShowRestrictedModal] = React.useState(false)

  React.useEffect(() => {
    carregarTalentos()
    if (typeof window !== "undefined") {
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
      setVisiveis(12)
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

  const talentosFiltrados = talentos.slice(0, visiveis)
  const temMais = visiveis < talentos.length

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-7xl mx-auto">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold text-sm mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Recrutamento Invertido
          </span>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 text-[var(--foreground)]">
            Vitrine de <span className="text-[var(--color-primary)]">Talentos</span>
          </h1>
          <p className="text-lg text-[var(--color-neutral-base)]">
            Explore os perfis dos jovens aprendizes. Encontre o talento certo para a sua empresa sem burocracia.
          </p>
        </motion.div>
      </div>

      {/* Formulário de busca */}
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        onSubmit={handleSearch}
        className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-3 mb-6"
      >
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Área de interesse (ex: adm, ti, logística...)"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-[var(--color-primary)] outline-none text-[var(--foreground)]"
            value={filtroArea}
            onChange={(e) => setFiltroArea(e.target.value)}
          />
        </div>
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Cidade (busca parcial)"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-[var(--color-primary)] outline-none text-[var(--foreground)]"
            value={filtroCidade}
            onChange={(e) => setFiltroCidade(e.target.value)}
          />
        </div>
        <Button type="submit" className="py-3 px-8 text-base shrink-0">
          Buscar
        </Button>
      </motion.form>

      {/* Tags de sugestão rápida */}
      <div className="flex flex-wrap gap-2 mb-10">
        {AREAS_SUGERIDAS.map(area => (
          <button
            key={area}
            onClick={() => { setFiltroArea(area); setTimeout(carregarTalentos, 0) }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              filtroArea === area
                ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                : "border-[var(--border-color)] text-[var(--color-neutral-base)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            }`}
          >
            {area}
          </button>
        ))}
        {filtroArea && (
          <button
            onClick={() => { setFiltroArea(""); setFiltroCidade(""); setTimeout(carregarTalentos, 0) }}
            className="px-3 py-1.5 rounded-full text-xs font-bold border border-red-300 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
          >
            ✕ Limpar
          </button>
        )}
      </div>

      {/* Contagem */}
      {!loading && talentos.length > 0 && (
        <p className="text-sm text-[var(--color-neutral-base)] mb-6 font-medium">
          Exibindo <strong>{talentosFiltrados.length}</strong> de <strong>{talentos.length}</strong> talentos
          {filtroArea && <> em <strong>"{filtroArea}"</strong></>}
          {filtroCidade && <> em <strong>{filtroCidade}</strong></>}
        </p>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
        </div>
      ) : talentos.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {talentosFiltrados.map((talento, idx) => {
              const gradient = getAvatarGradient(talento.nomeCompleto)
              const inicial = talento.nomeCompleto?.charAt(0)?.toUpperCase() || "?"
              return (
                <motion.div
                  key={talento.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: (idx % 12) * 0.04 }}
                  className="group relative bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  {/* Faixa de cor no topo */}
                  <div className={`h-1.5 w-full bg-gradient-to-r ${gradient}`} />

                  <div className="p-5 flex flex-col flex-1">
                    {/* Avatar + nome */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} p-0.5 shrink-0 shadow-md`}>
                        <div className="w-full h-full rounded-[10px] bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
                          {talento.fotoPerfil ? (
                            <img src={talento.fotoPerfil} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            <span className={`text-xl font-black bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}>
                              {inicial}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-[var(--foreground)] truncate leading-tight">
                          {talento.nomeCompleto.split(" ")[0]}{" "}
                          {talento.nomeCompleto.split(" ").slice(-1)[0] !== talento.nomeCompleto.split(" ")[0]
                            ? talento.nomeCompleto.split(" ").slice(-1)[0]
                            : ""}
                        </h3>
                        {talento.cidade && (
                          <div className="flex items-center gap-1 text-xs text-[var(--color-neutral-base)] mt-0.5">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{talento.cidade}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Sobre mim */}
                    {talento.resumo && (
                      <p className="text-xs text-[var(--color-neutral-base)] leading-relaxed mb-3 line-clamp-2">
                        {talento.resumo}
                      </p>
                    )}

                    {/* Áreas de interesse */}
                    {talento.areasInteresse.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {talento.areasInteresse.slice(0, 2).map((area, i) => (
                          <span key={i} className="text-[10px] py-0.5 px-2.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold">
                            {area}
                          </span>
                        ))}
                        {talento.areasInteresse.length > 2 && (
                          <span className="text-[10px] py-0.5 px-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">
                            +{talento.areasInteresse.length - 2}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Habilidades */}
                    {talento.habilidades.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {talento.habilidades.slice(0, 4).map((hab, i) => (
                          <span key={i} className="text-[10px] py-0.5 px-2 border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)]">
                            {hab}
                          </span>
                        ))}
                        {talento.habilidades.length > 4 && (
                          <span className="text-[10px] py-0.5 px-2 border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)]">
                            +{talento.habilidades.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* CTA */}
                    <div className="mt-auto">
                      <Link href={`/vitrine/${talento.id}`} className="block w-full">
                        <button className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 bg-gradient-to-r ${gradient} text-white opacity-90 hover:opacity-100 hover:shadow-md group-hover:shadow-lg`}>
                          Ver Perfil Completo
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Carregar mais */}
          {temMais && (
            <div className="flex justify-center mt-10">
              <button
                onClick={() => setVisiveis(v => v + 12)}
                className="flex items-center gap-2 px-8 py-3 rounded-full border border-[var(--border-color)] text-[var(--color-neutral-base)] font-bold hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors text-sm"
              >
                <ChevronDown className="w-4 h-4" />
                Ver mais {Math.min(talentos.length - visiveis, 12)} perfis
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 glass-panel rounded-2xl">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">Nenhum talento encontrado</h3>
          <p className="text-[var(--color-neutral-base)]">Tente ajustar seus filtros ou use um termo diferente.</p>
        </div>
      )}
    </div>
  )
}
