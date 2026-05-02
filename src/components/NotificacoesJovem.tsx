"use client"

import * as React from "react"
import { Notificacao, buscarNotificacoes, marcarComoLida } from "@/servicos/notificacoes"
import { Bell, Eye, Heart, Unlock, Lightbulb } from "lucide-react"

export function NotificacoesJovem({ jovemId }: { jovemId: string }) {
  const [notificacoes, setNotificacoes] = React.useState<Notificacao[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    carregar()
  }, [jovemId])

  const carregar = async () => {
    try {
      const notas = await buscarNotificacoes(jovemId)
      setNotificacoes(notas)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleMarcarLida = async (n: Notificacao) => {
    if (!n.lida) {
      await marcarComoLida(n.id)
      setNotificacoes(prev => prev.map(p => p.id === n.id ? { ...p, lida: true } : p))
    }
  }

  const getIcon = (tipo: string) => {
    switch (tipo) {
      case "perfil_visto": return <Eye className="w-4 h-4 text-blue-500" />
      case "favoritado": return <Heart className="w-4 h-4 text-pink-500" />
      case "desbloqueado": return <Unlock className="w-4 h-4 text-emerald-500" />
      default: return <Lightbulb className="w-4 h-4 text-yellow-500" />
    }
  }

  if (loading) {
    return (
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-3xl p-6">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-slate-400" />
          Avisos Recentes
        </h3>
        <div className="flex justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[var(--color-primary)]"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-3xl p-6 max-h-[500px] flex flex-col">
      <h3 className="font-bold text-lg mb-4 flex items-center gap-2 shrink-0">
        <Bell className="w-5 h-5 text-[var(--color-primary)]" />
        Avisos Recentes
      </h3>
      
      {notificacoes.length > 0 ? (
        <div className="overflow-y-auto pr-2 space-y-3 flex-1 hide-scrollbar">
          {notificacoes.map((notificacao) => (
            <div 
              key={notificacao.id} 
              onClick={() => handleMarcarLida(notificacao)}
              className={`p-4 rounded-2xl border transition-colors cursor-pointer flex gap-3 ${
                notificacao.lida 
                  ? 'bg-slate-50 border-slate-100 dark:bg-slate-800/50 dark:border-slate-800' 
                  : 'bg-blue-50/50 border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/30 shadow-sm'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${notificacao.lida ? 'bg-slate-200 dark:bg-slate-700' : 'bg-white dark:bg-slate-800 shadow-sm'}`}>
                {getIcon(notificacao.tipo)}
              </div>
              <div>
                <p className={`text-sm ${notificacao.lida ? 'text-slate-600 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200 font-medium'}`}>
                  {notificacao.mensagem}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10 flex-1 flex flex-col justify-center">
          <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-[var(--color-neutral-base)] text-sm">Nenhuma notificação ainda.</p>
        </div>
      )}
    </div>
  )
}
