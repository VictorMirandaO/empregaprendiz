"use client"

import * as React from "react"
import { useAuth } from "@/contextos/AuthContext"
import { useRouter } from "next/navigation"
import { carregarCurriculo, calcularProgresso, CurriculoData } from "@/servicos/curriculo"
import { motion } from "framer-motion"
import { Star, Eye, Heart, Unlock, ChevronRight, Edit3, ShieldAlert, Award } from "lucide-react"
import { Button } from "@/components/ui/Button"
import Link from "next/link"
import { NotificacoesJovem } from "@/components/NotificacoesJovem" // Forçando re-render

export default function DashboardJovemPage() {
  const { user, loading: authLoading, userType } = useAuth()
  const router = useRouter()
  const [cv, setCv] = React.useState<CurriculoData | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push("/entrar")
      return
    }
    if (user && userType === "jovem") {
      carregarDados()
    }
  }, [user, authLoading, userType, router])

  const carregarDados = async () => {
    try {
      const data = await carregarCurriculo(user!.uid)
      if (data) setCv(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen pt-24 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
      </div>
    )
  }

  if (userType === "empresa") {
    router.push("/menu-empresa")
    return null
  }

  const progresso = cv ? calcularProgresso(cv) : 0



  const renderEstatisticas = () => {
    const stats = [
      { label: "Visualizações", valor: cv?.totalVisualizacoes || 0, icon: Eye, color: "text-blue-500", bg: "bg-blue-500/10" },
      { label: "Favoritos", valor: cv?.totalFavoritos || 0, icon: Heart, color: "text-pink-500", bg: "bg-pink-500/10" },
      { label: "Desbloqueios", valor: cv?.totalDesbloqueios || 0, icon: Unlock, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    ]

    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className={`bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl md:rounded-3xl p-4 md:p-6 flex items-center gap-3 md:gap-4 hover:shadow-md transition-shadow ${i === 2 ? 'col-span-2 md:col-span-1 justify-center' : ''}`}>
            <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
              <stat.icon className="w-5 h-5 md:w-7 md:h-7" />
            </div>
            <div>
              <p className="text-[var(--color-neutral-base)] text-[10px] md:text-sm font-medium">{stat.label}</p>
              <h3 className="text-xl md:text-3xl font-black text-[var(--foreground)]">{stat.valor}</h3>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-28 md:pt-32 pb-12 px-4 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-[var(--foreground)]">
            Olá, <span className="text-[var(--color-primary)]">{user?.displayName?.split(" ")[0] || "Jovem"}</span>!
          </h1>
          <p className="text-[var(--color-neutral-base)] mt-1 text-sm md:text-base">Acompanhe o desempenho da sua vitrine profissional.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Link href={`/vitrine/${user?.uid}`} className="flex-1 md:flex-none">
            <Button variant="outline" className="w-full gap-2 rounded-xl h-11 md:h-12 font-bold border-[var(--border-color)]">
              <Eye className="w-4 h-4" />
              <span className="hidden xs:inline">Ver minha Vitrine</span>
              <span className="xs:hidden">Ver Vitrine</span>
            </Button>
          </Link>
          <Link href="/perfil" className="flex-1 md:flex-none">
            <Button className="w-full gap-2 rounded-xl h-11 md:h-12 font-bold bg-[var(--color-primary)] text-white shadow-md">
              <Edit3 className="w-4 h-4" />
              <span className="hidden xs:inline">Editar Currículo</span>
              <span className="xs:hidden">Editar</span>
            </Button>
          </Link>
        </div>
      </div>

      {!cv?.visivelParaEmpresas && (
        <div className="mb-8 p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-orange-700 dark:text-orange-400">Seu perfil está oculto</h4>
            <p className="text-sm text-orange-600 dark:text-orange-300">As empresas não podem te encontrar na Vitrine. Vá em "Editar Currículo" e ative a visibilidade.</p>
          </div>
        </div>
      )}



      {renderEstatisticas()}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-3xl p-6">
            <h3 className="font-bold text-xl mb-6">Próximos Passos</h3>
            <div className="space-y-4">
              <Link href="/perfil" className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="font-bold text-[var(--foreground)]">Preencher todo o Currículo</h4>
                    <p className="text-sm text-[var(--color-neutral-base)]">Aumente as chances de match (Atual: {progresso}%)</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[var(--color-primary)] transition-colors" />
              </Link>
              
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl opacity-70">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="font-bold text-[var(--foreground)]">Aguardar Visualizações</h4>
                    <p className="text-sm text-[var(--color-neutral-base)]">Deixe as empresas te encontrarem na Vitrine</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-1">
          {user && <NotificacoesJovem jovemId={user.uid} />}
        </div>
      </div>
    </div>
  )
}
