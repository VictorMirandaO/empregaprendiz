"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { LayoutDashboard, Briefcase, Users, Settings, LogOut, Loader2, Building2, Menu, ChevronLeft, ChevronRight, X, Search, Heart, Unlock, HelpCircle } from "lucide-react"
import { buscarEmpresaPorId, Empresa } from "@/servicos/empresas"
import { motion, AnimatePresence } from "framer-motion"

export default function EmpresaLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logOut, loading } = useAuth()
  
  const [empresa, setEmpresa] = React.useState<Empresa | null>(null)
  const [verificando, setVerificando] = React.useState(true)
  
  const [isCollapsed, setIsCollapsed] = React.useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    const prefs = localStorage.getItem("sidebar-colapsada")
    if (prefs === "true") setIsCollapsed(true)
  }, [])

  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const novoval = !prev
      localStorage.setItem("sidebar-colapsada", String(novoval))
      return novoval
    })
  }

  React.useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/entrar/empresa")
      return
    }

    const verificarEmpresa = async () => {
      try {
        const dadosEmpresa = await buscarEmpresaPorId(user.uid)
        
        if (!dadosEmpresa) {
          router.push("/perfil")
          return
        }

        if (dadosEmpresa.status === "pendente") {
          router.push("/ativar-empresa")
          return
        }

        if (dadosEmpresa.status === "suspenso") {
          alert("Sua conta está suspensa. Entre em contato com o suporte.")
          logOut()
          router.push("/")
          return
        }

        setEmpresa(dadosEmpresa)
      } catch (err) {
        console.error("Erro ao verificar empresa:", err)
      } finally {
        setVerificando(false)
      }
    }

    verificarEmpresa()
  }, [user, loading, router, logOut])

  // Fecha o drawer automaticamente se a tela aumentar e a sidebar virar padrão
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsDrawerOpen(false)
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  if (loading || verificando || !mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    )
  }

  if (!empresa) return null

  const menu = [
    { href: "/menu-empresa", label: "Dashboard", icon: LayoutDashboard },
    { href: "/menu-empresa/talentos", label: "Buscar Talentos", icon: Search },
    { href: "/menu-empresa/favoritos", label: "Favoritos", icon: Heart },
    { href: "/menu-empresa/desbloqueados", label: "Desbloqueados", icon: Unlock },
    { href: "/perfil-empresa", label: "Perfil Empresa", icon: Settings },
    { href: "/menu-empresa/faq", label: "Dúvidas Frequentes", icon: HelpCircle },
  ]

  const SidebarContent = ({ isDrawer = false }) => (
    <>
      <div className={`px-4 mb-8 mt-16 flex flex-col ${isCollapsed && !isDrawer ? 'items-center' : ''}`}>
        <Link href="/" className="flex items-center gap-3 mb-6" onClick={() => isDrawer && setIsDrawerOpen(false)}>
          <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-white font-bold shrink-0">
            {empresa.logoUrl ? (
               <img src={empresa.logoUrl} alt="Logo" className="w-full h-full rounded-lg object-cover" />
            ) : (
               <Building2 className="w-5 h-5"/>
            )}
          </div>
          {(!isCollapsed || isDrawer) && (
            <span className="font-display font-bold text-white text-sm uppercase tracking-wide truncate max-w-[150px]">{empresa.razaoSocial}</span>
          )}
        </Link>
        {(!isCollapsed || isDrawer) && (
          <div className="text-sm">
            <p className="font-bold text-slate-300 truncate w-48">{user?.displayName || "Administrador"}</p>
            <p className="text-slate-500 text-xs truncate w-48 mt-1">{empresa.emailCorporativo}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 space-y-2 flex flex-col overflow-y-auto hide-scrollbar">
        {menu.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isDrawer && setIsDrawerOpen(false)}
              className={`flex items-center px-3 py-3 rounded-lg font-medium transition-colors relative group ${
                isCollapsed && !isDrawer ? 'justify-center' : 'gap-3'
              } ${
                isActive
                  ? "bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30"
                  : "hover:bg-slate-800 hover:text-white"
              }`}
              title={isCollapsed && !isDrawer ? item.label : undefined}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {(!isCollapsed || isDrawer) && <span className="whitespace-nowrap">{item.label}</span>}
              
              {/* Tooltip para sidebar colapsada (se quiser tooltips baseados em div) */}
              {isCollapsed && !isDrawer && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 mt-auto flex flex-col gap-2">
        <button 
          onClick={() => {
            logOut()
            router.push("/")
          }}
          className={`flex items-center px-3 py-3 w-full rounded-lg font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors group relative ${
            isCollapsed && !isDrawer ? 'justify-center' : 'gap-3'
          }`}
          title={isCollapsed && !isDrawer ? "Sair" : undefined}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {(!isCollapsed || isDrawer) && <span>Sair</span>}
        </button>

        {!isDrawer && (
          <button 
            onClick={toggleCollapse}
            className="hidden xl:flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors w-full mt-2"
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        )}
      </div>
    </>
  )

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[var(--background)]">
      
      {/* Sidebar Desktop (Medium e Large) */}
      <aside 
        className={`hidden lg:flex flex-col bg-slate-900 border-r border-slate-800 text-slate-300 h-screen sticky top-0 transition-all duration-300 z-30 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <SidebarContent />
      </aside>

      <div className="hidden md:flex lg:hidden bg-[var(--surface)] border-b border-[var(--border-color)] h-16 items-center px-4 sticky top-0 z-20 justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-white">
            {empresa.logoUrl ? (
               <img src={empresa.logoUrl} alt="Logo" className="w-full h-full rounded-lg object-cover" />
            ) : (
               <Building2 className="w-4 h-4"/>
            )}
          </div>
          <span className="font-bold text-[var(--foreground)] truncate max-w-[200px]">{empresa.razaoSocial}</span>
        </div>
        <button onClick={() => setIsDrawerOpen(true)} className="p-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer Overlay (Tablet) */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-64 bg-slate-900 border-r border-slate-800 text-slate-300 z-50 flex flex-col"
            >
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
              <SidebarContent isDrawer={true} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden min-h-screen w-full pt-[80px] md:pt-8 lg:pt-[80px] px-4 md:px-8 bg-slate-50 dark:bg-transparent pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Nav Mobile (<768px) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-[var(--border-color)] bg-[var(--surface)]/90 backdrop-blur-md z-50 flex justify-around items-center h-16 px-2">
        {menu.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? "text-[var(--color-accent)]" : "text-[var(--color-neutral-base)]"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
