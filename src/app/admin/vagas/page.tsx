"use client"

import * as React from "react"
import { Search, Plus, MoreVertical, Edit2, Trash2, ExternalLink } from "lucide-react"

import { db } from "@/servicos/firebase"
import { collection, getDocs, query, orderBy } from "firebase/firestore"

interface VagaAdmin {
  id: string
  titulo: string
  empresa: string
  cidade: string
  status: string
  candidaturas: number
}

export default function AdminVagas() {
  const [vagas, setVagas] = React.useState<VagaAdmin[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetchVagasAdmin() {
      if (!db) { setLoading(false); return; }
      try {
        const q = query(collection(db, "vagas"))
        const snapshot = await getDocs(q)
        const vagasData = snapshot.docs.map(doc => {
          const data = doc.data()
          return {
            id: doc.id,
            titulo: data.titulo || "Vaga Sem Título",
            empresa: data.empresa || "Confidencial",
            cidade: data.cidade || "Não informada",
            status: data.ativa !== false ? "Ativa" : "Pausada",
            candidaturas: data.candidaturas || 0
          }
        })
        setVagas(vagasData)
      } catch (error) {
        console.error("Erro ao buscar vagas admin", error)
      } finally {
        setLoading(false)
      }
    }
    fetchVagasAdmin()
  }, [])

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
        <button className="flex items-center gap-2 bg-[var(--color-primary)] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[var(--color-primary-hover)] transition-colors shrink-0">
          <Plus className="w-5 h-5" />
          Nova Vaga
        </button>
      </div>

      <div className="glass-panel rounded-2xl border border-[var(--border-color)] overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-[var(--border-color)] flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-neutral-base)]" />
            <input 
              type="text" 
              placeholder="Buscar vagas..." 
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-[var(--border-color)] bg-transparent focus:border-[var(--color-primary)] outline-none text-sm"
            />
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button className="text-sm font-medium text-[var(--color-neutral-base)] hover:text-[var(--foreground)] px-3 py-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              Filtrar Ativas
            </button>
          </div>
        </div>

        {/* Table e Loading */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/5 dark:bg-white/5 border-b border-[var(--border-color)]">
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Vaga</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Empresa / Local</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Candidaturas</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)]">Status</th>
                <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-base)] text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--color-neutral-base)]">
                    Carregando vagas...
                  </td>
                </tr>
              ) : vagas.length > 0 ? (
                vagas.map((vaga) => (
                  <tr key={vaga.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-semibold text-[var(--foreground)]">{vaga.titulo}</p>
                      <p className="text-xs text-[var(--color-neutral-base)] mt-1">ID: #{vaga.id.slice(0, 6)}</p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-sm font-medium text-[var(--foreground)]">{vaga.empresa}</p>
                      <p className="text-xs text-[var(--color-neutral-base)]">{vaga.cidade}</p>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center justify-center px-2 py-1 bg-black/5 dark:bg-white/10 rounded-md text-sm font-medium">
                        {vaga.candidaturas}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        vaga.status === 'Ativa' 
                          ? 'bg-green-500/10 text-green-500' 
                          : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {vaga.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-[var(--color-neutral-base)] hover:text-blue-500 rounded-md hover:bg-blue-500/10 transition-colors" title="Visualizar">
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-[var(--color-neutral-base)] hover:text-emerald-500 rounded-md hover:bg-emerald-500/10 transition-colors" title="Editar">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-[var(--color-neutral-base)] hover:text-red-500 rounded-md hover:bg-red-500/10 transition-colors" title="Excluir">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--color-neutral-base)]">
                    Nenhuma vaga publicada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination mock */}
        <div className="p-4 border-t border-[var(--border-color)] flex items-center justify-between text-sm text-[var(--color-neutral-base)]">
          <span>{vagas.length === 0 ? "0 vagas" : `Mostrando ${vagas.length} vagas`}</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded-md border border-[var(--border-color)] disabled:opacity-50" disabled>Anterior</button>
            <button className="px-3 py-1 rounded-md border border-[var(--border-color)] disabled:opacity-50" disabled>Próximo</button>
          </div>
        </div>
      </div>
    </div>
  )
}
