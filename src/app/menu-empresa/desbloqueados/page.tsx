"use client"

import * as React from "react"
import { useAuth } from "@/contextos/AuthContext"
import { buscarInteracoesEmpresa } from "@/servicos/interacoes"
import { buscarTalentoPorId } from "@/servicos/talentos"
import { CurriculoData } from "@/servicos/curriculo"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { MapPin, Unlock, User, ArrowRight, Phone, Mail } from "lucide-react"

export default function DesbloqueadosPage() {
  const { user } = useAuth()
  const [talentos, setTalentos] = React.useState<(CurriculoData & { id: string })[]>([])
  const [loading, setLoading] = React.useState(true)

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

  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold text-[var(--foreground)] mb-6">Contatos Desbloqueados</h1>
      
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)]"></div>
        </div>
      ) : talentos.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {talentos.map((talento) => (
            <div key={talento.id} className="bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl p-6 hover:shadow-md transition-all flex flex-col md:flex-row gap-6 items-center md:items-start">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                <User className="w-10 h-10 text-slate-400" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-bold text-xl text-[var(--foreground)]">{talento.nomeCompleto}</h3>
                <div className="flex items-center justify-center md:justify-start gap-1 text-sm text-[var(--color-neutral-base)] mb-4">
                  <MapPin className="w-4 h-4" />
                  {talento.cidade || "Não informada"}
                </div>
                
                <div className="space-y-2 mb-4 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-left">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-[var(--color-primary)]" />
                    <span className="font-medium text-slate-700 dark:text-slate-300">{talento.telefone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm overflow-hidden">
                    <Mail className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{talento.email}</span>
                  </div>
                </div>

                <Link href={`/vitrine/${talento.id}`} className="block w-full">
                  <Button variant="outline" className="w-full">
                    Ver Perfil Completo
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl">
          <Unlock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-[var(--foreground)]">Nenhum contato desbloqueado</h3>
          <p className="text-[var(--color-neutral-base)] mb-6">Quando você desbloquear o contato de um talento, ele aparecerá aqui para fácil acesso.</p>
          <Link href="/vitrine">
            <Button>Explorar Vitrine</Button>
          </Link>
        </div>
      )}
    </div>
  )
}
