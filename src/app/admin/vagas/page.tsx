"use client"

import * as React from "react"
import Link from "next/link"
import { Search, Plus, ExternalLink, Edit2, Trash2, Eye, EyeOff, Users, Pen } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { buscarTodasVagas, excluirVaga, atualizarVaga, formatarDataRelativa, Vaga } from "@/servicos/vagas"

type FiltroStatus = "todas" | "ativas" | "pausadas"

export default function AdminVagas() {
  const [vagas, setVagas] = React.useState<Vaga[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchTerm, setSearchTerm] = React.useState("")
  const [filtroStatus, setFiltroStatus] = React.useState<FiltroStatus>("todas")
  const [deleteConfirm, setDeleteConfirm] = React.useState<string | null>(null)

  const fetchVagas = React.useCallback(async () => {
    setLoading(true)
    const data = await buscarTodasVagas()
    setVagas(data)
    setLoading(false)
  }, [])

  React.useEffect(() => {
    fetchVagas()
  }, [fetchVagas])

  const handleDelete = async (id: string) => {
    const ok = await excluirVaga(id)
    if (ok) {
      setVagas(prev => prev.filter(v => v.id !== id))
      setDeleteConfirm(null)
    }
  }

  const handleToggleAtiva = async (id: string, ativa: boolean) => {
    const ok = await atualizarVaga(id, { ativa: !ativa })
    if (ok) {
      setVagas(prev => prev.map(v => v.id === id ? { ...v, ativa: !ativa } : v))
    }
  }

  const filteredVagas = vagas.filter(vaga => {
    if (filtroStatus === "ativas" && !vaga.ativa) return false
    if (filtroStatus === "pausadas" && vaga.ativa) return false
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      if (!vaga.titulo.toLowerCase().includes(term) && !vaga.empresa.toLowerCase().includes(term)) return false
    }
    return true
  })

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)] mb-2">
            Gestão de Vagas
          </h1>
          <p className="text-[var(--color-neutral-base)]">
            Gerencie as oportunidades disponíveis na plataforma.
          </p>
        </div>
        <Link href="/admin/vagas/nova">
          <button className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors shrink-0 shadow-lg shadow-blue-600/20">
            <Plus className="w-5 h-5" />
            Nova Vaga
          </button>
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {/* Toolbar */}
        <div className="p-4 border-b border-[var(--border-color)] flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-neutral-base)]" />
            <input
              type="text"
              placeholder="Buscar vagas..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-[var(--border-color)] bg-transparent focus:border-blue-500 outline-none text-sm"
            />
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {(["todas", "ativas", "pausadas"] as FiltroStatus[]).map(status => (
              <button
                key={status}
                onClick={() => setFiltroStatus(status)}
                className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors capitalize ${
                  filtroStatus === status
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "text-[var(--color-neutral-base)] hover:text-[var(--foreground)] hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/5 dark:bg-white/5 border-b border-[var(--border-color)]">
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Vaga</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Empresa / Local</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Interesses</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Status</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Publicada</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)] text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--color-neutral-base)]">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      Carregando vagas...
                    </div>
                  </td>
                </tr>
              ) : filteredVagas.length > 0 ? (
                filteredVagas.map((vaga) => (
                  <motion.tr
                    key={vaga.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-4 px-6">
                      <p className="font-semibold text-[var(--foreground)]">{vaga.titulo}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-[var(--color-neutral-base)]">{vaga.tipo}</span>
                        {vaga.urgente && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 px-2 py-0.5 rounded-full">Urgente</span>
                        )}
                        {vaga.atualizadaEm && vaga.criadaEm && Math.abs(vaga.atualizadaEm.toMillis() - vaga.criadaEm.toMillis()) > 60000 && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full">Editada</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-sm font-medium text-[var(--foreground)]">{vaga.empresa}</p>
                      <p className="text-xs text-[var(--color-neutral-base)]">{vaga.cidade}</p>
                    </td>
                    <td className="py-4 px-6">
                      <Link href={`/admin/vagas/${vaga.id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-semibold hover:bg-blue-500/20 transition-colors">
                        <Users className="w-3.5 h-3.5" />
                        {vaga.totalInteresses || 0}
                      </Link>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        vaga.ativa
                          ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        {vaga.ativa ? "Ativa" : "Pausada"}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-[var(--color-neutral-base)]">
                        {formatarDataRelativa(vaga.criadaEm)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/vagas/${vaga.id}`} target="_blank" className="p-2 text-[var(--color-neutral-base)] hover:text-blue-500 rounded-lg hover:bg-blue-500/10 transition-colors" title="Visualizar como candidato">
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link href={`/admin/vagas/${vaga.id}`} className="p-2 text-[var(--color-neutral-base)] hover:text-purple-500 rounded-lg hover:bg-purple-500/10 transition-colors" title="Ver interessados">
                          <Users className="w-4 h-4" />
                        </Link>
                        <Link href={`/admin/vagas/editar/${vaga.id}`} className="p-2 text-[var(--color-neutral-base)] hover:text-emerald-500 rounded-lg hover:bg-emerald-500/10 transition-colors" title="Editar Vaga">
                          <Pen className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleToggleAtiva(vaga.id, vaga.ativa)} className={`p-2 rounded-lg transition-colors ${vaga.ativa ? "text-[var(--color-neutral-base)] hover:text-amber-500 hover:bg-amber-500/10" : "text-[var(--color-neutral-base)] hover:text-emerald-500 hover:bg-emerald-500/10"}`} title={vaga.ativa ? "Pausar vaga" : "Ativar vaga"}>
                          {vaga.ativa ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>

                        {deleteConfirm === vaga.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleDelete(vaga.id)} className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors">
                              Confirmar
                            </button>
                            <button onClick={() => setDeleteConfirm(null)} className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(vaga.id)} className="p-2 text-[var(--color-neutral-base)] hover:text-red-500 rounded-lg hover:bg-red-500/10 transition-colors" title="Excluir">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--color-neutral-base)]">
                    <p className="text-lg font-semibold mb-2">Nenhuma vaga encontrada</p>
                    <p className="text-sm mb-4">Publique a primeira vaga para começar a conectar jovens.</p>
                    <Link href="/admin/vagas/nova">
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
                        + Criar Primeira Vaga
                      </button>
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--border-color)] flex items-center justify-between text-sm text-[var(--color-neutral-base)]">
          <span>{filteredVagas.length === 0 ? "0 vagas" : `Mostrando ${filteredVagas.length} vaga${filteredVagas.length !== 1 ? "s" : ""}`}</span>
        </div>
      </div>
    </div>
  )
}
