"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Search, Info, Bot, User, Menu, X, Settings, LogOut, LayoutDashboard, BookOpen, Heart, Unlock } from "lucide-react"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Button } from "@/components/ui/Button"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/contextos/AuthContext"
import { NavbarLogo } from "@/components/ThemeLogo"
import { buscarEmpresaPorId, Empresa } from "@/servicos/empresas"


export function Navbar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = React.useState(false)
  const { user, logOut, userType } = useAuth()
  const [empresaState, setEmpresaState] = React.useState<Empresa | null>(null)

  React.useEffect(() => {
    if (user && userType === "empresa") {
       buscarEmpresaPorId(user.uid).then(emp => {
          if (emp) setEmpresaState(emp)
       }).catch(console.error)
    }
  }, [user, userType])

  const displayName = userType === "empresa" && empresaState ? empresaState.razaoSocial : (user?.displayName || (userType === "empresa" ? "Empresa" : "Aprendiz"))
  const displayEmail = userType === "empresa" && empresaState ? empresaState.emailCorporativo : user?.email
  const displayAvatar = userType === "empresa" && empresaState?.logoUrl ? empresaState.logoUrl : (user?.photoURL || "/default-avatar.png")

  const navLinks = [
    { href: "/", label: "Início", icon: Search },
    { href: "/vitrine", label: "Vitrine de Talentos", icon: Search },
    { href: "/cursos", label: "Cursos Gratuitos", icon: BookOpen },
    { href: "/como-funciona", label: "Como Funciona", icon: Info },
    { href: userType === "empresa" ? "/menu-empresa" : "/dashboard", label: userType === "empresa" ? "Painel" : "Dashboard", icon: LayoutDashboard },
  ]

  const companyLinks = userType === "empresa" ? [
    { href: "/menu-empresa/talentos", label: "Buscar Talentos", icon: Search },
    { href: "/menu-empresa/favoritos", label: "Favoritos", icon: Heart },
    { href: "/menu-empresa/desbloqueados", label: "Desbloqueados", icon: Unlock },
    { href: "/perfil-empresa", label: "Meu Perfil", icon: User },
  ] : []

  // Bloqueia scroll quando menu mobile aberto
  React.useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden"
    else document.body.style.overflow = "unset"
    return () => { document.body.style.overflow = "unset" }
  }, [isOpen])

  return (
    <>
      <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 w-full">
        <motion.nav 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="glass-panel flex items-center justify-between px-4 md:px-6 lg:px-8 py-2.5 md:py-3 rounded-full w-full max-w-7xl shadow-sm transition-all border-b-0"
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 md:gap-3 group px-1">
            <NavbarLogo className="h-8 md:h-9 w-auto object-contain group-hover:scale-105 group-hover:rotate-3 transition-transform" />
            <span className="font-display font-bold text-[var(--foreground)] hidden sm:block tracking-tight text-base md:text-lg">
              EmpregAprendiz
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-2 lg:gap-6 px-1">
            <div className="flex items-center gap-1.5 lg:gap-2 bg-black/[0.03] dark:bg-white/[0.03] rounded-full p-1.5 border border-black/5 dark:border-white/5">
              {navLinks.map((link) => {
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-4 lg:px-5 py-2 rounded-full text-sm whitespace-nowrap font-semibold transition-colors ${
                      isActive 
                        ? "text-white bg-[var(--color-primary)] shadow-md" 
                        : "text-[var(--color-neutral-base)] hover:text-[var(--foreground)] hover:bg-black/5 dark:hover:bg-white/5"
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-3">
            <ThemeToggle />
            <Link href="/configuracoes" className="hidden sm:flex p-2 rounded-full text-[var(--color-neutral-base)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              <Settings className="w-5 h-5" />
            </Link>
            
            <div className="hidden sm:block">
              {user ? (
                <div className="relative group">
                   <button className="flex items-center gap-2 px-1 py-1 pr-3 rounded-full bg-black/5 dark:bg-white/5 border border-[var(--border-color)] hover:bg-black/10 transition-colors">
                      <img src={displayAvatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover bg-white" />
                      <span className="text-sm font-semibold max-w-[100px] truncate text-[var(--foreground)]">{displayName}</span>
                   </button>
                   {/* Dropdown Menu */}
                   <div className="absolute right-0 mt-2 w-56 py-2 bg-[var(--surface)] border border-[var(--border-color)] shadow-2xl rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                      <div className="px-4 py-2 border-b border-[var(--border-color)] mb-2">
                        <p className="text-sm font-bold text-[var(--foreground)] truncate">{displayName}</p>
                        <p className="text-xs text-[var(--color-neutral-base)] truncate">{displayEmail}</p>
                      </div>
                      
                      {userType === "empresa" ? (
                        <Link href="/perfil-empresa" className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--color-accent)]/10 text-[var(--foreground)] transition-colors text-sm font-medium">
                          <User className="w-4 h-4" /> Meu Perfil
                        </Link>
                      ) : (
                        <Link href="/perfil" className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--color-primary)]/10 text-[var(--foreground)] transition-colors text-sm font-medium">
                          <User className="w-4 h-4" /> Meu Perfil
                        </Link>
                      )}
                      
                      <button onClick={logOut} className="w-full flex items-center gap-3 px-4 py-2 mt-1 hover:bg-red-500/10 text-red-500 transition-colors text-sm font-medium text-left">
                        <LogOut className="w-4 h-4" /> Sair da Conta
                      </button>
                   </div>
                </div>
              ) : (
                <Link href="/entrar">
                  <Button variant="primary" size="sm" className="gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white border-0 shadow-md h-10 px-6 rounded-full font-bold">
                    <User className="w-4 h-4" />
                    <span>Entrar</span>
                  </Button>
                </Link>
              )}
            </div>
            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-2 rounded-full bg-black/5 dark:bg-white/5 text-[var(--foreground)] hover:bg-black/10 transition-colors"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Abrir menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </motion.nav>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            drag="y"
            dragConstraints={{ top: -100, bottom: 0 }}
            dragElastic={0.1}
            onDragEnd={(_, info) => {
              if (info.offset.y < -50) setIsOpen(false)
            }}
            className="fixed inset-x-4 top-24 z-40 glass-panel border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 flex flex-col gap-2 md:hidden shadow-2xl overflow-y-auto max-h-[80vh] overscroll-contain"
          >
            <div className="mb-4 pb-4 border-b border-border">
               <span className="font-display font-bold text-[var(--foreground)] text-lg">Menu</span>
            </div>
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-semibold transition-colors ${
                    isActive
                      ? "bg-[var(--color-primary)] text-white shadow-md"
                      : "text-[var(--foreground)] hover:bg-black/5 dark:hover:bg-white/5 bg-black/[0.02] dark:bg-white/[0.02]"
                  }`}
                >
                  <Icon className="w-5 h-5 opacity-80" />
                  {link.label}
                </Link>
              )
            })}

            {companyLinks.length > 0 && (
              <div className="mt-2 pt-4 border-t border-border flex flex-col gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-4 mb-1">Painel da Empresa</span>
                {companyLinks.map((link) => {
                  const isActive = pathname === link.href
                  const Icon = link.icon
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-semibold transition-colors ${
                        isActive
                          ? "bg-[var(--color-accent)] text-white shadow-md"
                          : "text-[var(--foreground)] hover:bg-black/5 dark:hover:bg-white/5 bg-black/[0.02] dark:bg-white/[0.02]"
                      }`}
                    >
                      <Icon className="w-5 h-5 opacity-80" />
                      {link.label}
                    </Link>
                  )
                })}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2">
              <Link href="/configuracoes" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 text-[var(--foreground)] font-semibold transition-colors">
                <Settings className="w-5 h-5 opacity-80" /> Configurações de Acessibilidade
              </Link>
              
              {user ? (
                <>
                  {userType === "empresa" ? (
                    <Link href="/perfil-empresa" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-semibold transition-colors">
                      <User className="w-5 h-5" /> Acessar Meu Perfil
                    </Link>
                  ) : (
                    <Link href="/perfil" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-semibold transition-colors">
                      <User className="w-5 h-5" /> Acessar Meu Perfil
                    </Link>
                  )}
                  <button onClick={() => { setIsOpen(false); logOut(); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 text-red-500 font-semibold text-left transition-colors">
                    <LogOut className="w-5 h-5" /> Sair
                  </button>
                </>
              ) : (
                <Link href="/entrar" onClick={() => setIsOpen(false)}>
                  <Button className="w-full justify-center h-12 text-base bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white shadow-lg">
                    Entrar na minha conta
                  </Button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
