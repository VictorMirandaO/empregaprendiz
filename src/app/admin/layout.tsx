"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { LayoutDashboard, Briefcase, Users, Settings, LogOut, ShieldAlert, PlusCircle } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logOut, loading } = useAuth()

  const [isAdmin, setIsAdmin] = React.useState(false)
  const [checkingAdmin, setCheckingAdmin] = React.useState(true)

  React.useEffect(() => {
    const checkAdmin = async () => {
      if (loading) return
      
      if (!user) {
        router.push("/entrar")
        return
      }

      try {
        const idTokenResult = await user.getIdTokenResult()
        // Verifica se tem a claim de admin OU se é um email autorizado específico
        // Para fins de desenvolvimento/apresentação, você pode adicionar seu email aqui
        const emailsAdmin = ["vmiranda.contato@gmail.com"] // Exemplo de lista branca
        
        if (idTokenResult.claims.admin || emailsAdmin.includes(user.email || "")) {
          setIsAdmin(true)
        } else {
          console.warn("Acesso negado: Usuário não é administrador")
          router.push("/")
        }
      } catch (e) {
        console.error("Erro ao verificar admin:", e)
        router.push("/")
      } finally {
        setCheckingAdmin(false)
      }
    }

    checkAdmin()
  }, [user, loading, router])

  if (loading || checkingAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white gap-4">
        <div className="w-12 h-12 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
        <p className="font-display font-bold text-lg animate-pulse">Autenticando Acesso Admin...</p>
      </div>
    )
  }

  if (!user || !isAdmin) {
    return null
  }

  const menu = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/talentos", label: "Gestão de Talentos", icon: Users },
    { href: "/admin/usuarios", label: "Usuários", icon: Settings },
  ]

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[var(--background)]">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 text-slate-300 md:min-h-screen flex flex-col pt-24 md:pt-6">
        <div className="px-6 mb-8 hidden md:block">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center text-white font-bold">EA</div>
            <span className="font-display font-bold text-white">Admin</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 flex flex-row overflow-x-auto md:flex-col pb-4 md:pb-0 hide-scrollbar">
          {menu.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/30"
                    : "hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 mt-auto hidden md:block">
          <button 
            onClick={logOut}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50 dark:bg-transparent">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
