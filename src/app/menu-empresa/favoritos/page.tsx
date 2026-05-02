"use client"

import * as React from "react"
import { useAuth } from "@/contextos/AuthContext"
import { buscarInteracoesEmpresa } from "@/servicos/interacoes"
import { buscarTalentoPorId } from "@/servicos/talentos"
import { CurriculoData } from "@/servicos/curriculo"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { MapPin, Star, User, ArrowRight } from "lucide-react"

export default function FavoritosPage() {
  const { user } = useAuth()
  const [talentos, setTalentos] = React.useState<(CurriculoData & { id: string })[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (user) carregarFavoritos()
  }, [user])

  const carregarFavoritos = async () => {
    setLoading(true)
    try {
      const ids = await buscarInteracoesEmpresa(user!.uid, "favorito")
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
      <h1 className="text-2xl font-bold text-[var(--foreground)] mb-6">Talentos Favoritos</h1>
      
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)]"></div>
        </div>
      ) : talentos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {talentos.map((talento) => (
            <div key={talento.id} className="bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl p-6 hover:shadow-md transition-all">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <User className="w-6 h-6 text-slate-400" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[var(--foreground)]">{talento.nomeCompleto.split(" ")[0]}</h3>
                  <div className="flex items-center gap-1 text-sm text-[var(--color-neutral-base)]">
                    <MapPin className="w-3.5 h-3.5" />
                    {talento.cidade || "Não informada"}
                  </div>
                </div>
              </div>

              <Link href={`/vitrine/${talento.id}`} className="block w-full">
                <Button variant="outline" className="w-full justify-between">
                  <span>Ver Detalhes</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl">
          <Star className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-[var(--foreground)]">Nenhum favorito ainda</h3>
          <p className="text-[var(--color-neutral-base)] mb-6">Você ainda não salvou nenhum talento. Explore a vitrine para encontrar jovens promissores.</p>
          <Link href="/vitrine">
            <Button>Explorar Vitrine</Button>
          </Link>
        </div>
      )}
    </div>
  )
}
