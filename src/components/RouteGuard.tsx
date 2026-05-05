"use client"

import * as React from "react"
import { useAuth } from "@/contextos/AuthContext"
import { usePathname, useRouter } from "next/navigation"

const ROTAS_SOMENTE_JOVEM = ["/cursos", "/dashboard", "/perfil"]
const ROTAS_SOMENTE_EMPRESA = ["/menu-empresa", "/perfil-empresa"]

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, userType, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  React.useEffect(() => {
    if (loading) return

    // Gateway protection
    if (typeof document !== 'undefined') {
      const hasChoice = document.cookie.includes('gateway_choice=')
      if (!hasChoice && pathname !== '/selecao') {
        router.push('/selecao')
        return
      }
    }

    // Proteção para Empresa acessando rotas de Jovem
    if (userType === "empresa") {
      const isRotaJovem = ROTAS_SOMENTE_JOVEM.some(rota => {
        // Verifica se é exatamente a rota ou se é uma subrota (ex: /perfil/edit)
        // mas garante que não seja o prefixo de uma rota de empresa (ex: /perfil-empresa)
        return pathname === rota || (pathname.startsWith(rota + "/") && !pathname.startsWith("/perfil-empresa"))
      })
      if (isRotaJovem) {
        console.log("Acesso negado: Empresa tentando acessar rota de Jovem")
        router.push("/")
      }
    }

    // Proteção para Jovem acessando rotas de Empresa
    if (userType === "jovem" || !user) {
      const isRotaEmpresa = ROTAS_SOMENTE_EMPRESA.some(rota => pathname.startsWith(rota))
      if (isRotaEmpresa) {
        console.log("Acesso negado: Jovem/Visitante tentando acessar rota de Empresa")
        router.push(user ? "/vitrine" : "/entrar/empresa")
      }
    }
  }, [user, userType, loading, pathname, router])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[var(--color-primary)]"></div>
      </div>
    )
  }

  return <>{children}</>
}
