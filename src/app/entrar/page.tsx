"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { ArrowLeft, GraduationCap, Building2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

type ViewState = "select" | "jovem_login"

export default function Entrar() {
  const router = useRouter()
  const { signInWithGoogle, signIn, user, userType, loading: authLoading } = useAuth()
  
  const [view, setView] = React.useState<ViewState>("select")
  const [email, setEmail] = React.useState("")
  const [senha, setSenha] = React.useState("")
  const [erro, setErro] = React.useState("")
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!authLoading && user) {
      if (userType === "empresa") {
        router.push("/menu-empresa")
      } else {
        router.push("/vagas")
      }
    }
  }, [user, userType, authLoading, router])

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro("")
    setLoading(true)
    try {
      await signIn(email, senha)
      // user object will update in useEffect, pushing to /perfil
    } catch (err: any) {
      setErro(err.message || "Credenciais inválidas. Verifique seu e-mail e senha.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col pt-24 px-4 bg-[var(--background)]">
      <div className="absolute top-8 left-4 md:left-8">
        {view === "select" ? (
          <Link href="/" className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar ao início</span>
          </Link>
        ) : (
          <button onClick={() => setView("select")} className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors appearance-none bg-transparent border-none cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {view === "select" && (
          <motion.div 
            key="select"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-lg mx-auto flex-1 flex flex-col justify-center pb-20"
          >
            <div className="text-center mb-10">
              <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Como você deseja acessar?</h1>
              <p className="text-[var(--color-neutral-base)] mt-2">Escolha o seu perfil para continuar</p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button 
                onClick={() => setView("jovem_login")}
                className="flex-1 glass-panel p-6 sm:p-8 rounded-3xl border border-[var(--border-color)] hover:border-[var(--color-primary)] hover:shadow-lg transition-all text-left flex flex-col items-center md:items-start group cursor-pointer bg-transparent appearance-none"
              >
                <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[var(--foreground)] text-center md:text-left w-full mb-2">Sou Jovem Aprendiz</h3>
                <p className="text-sm text-[var(--color-neutral-base)] text-center md:text-left">Quero encontrar minha primeira oportunidade</p>
              </button>

              <button 
                onClick={() => router.push("/entrar/empresa")}
                className="flex-1 glass-panel p-6 sm:p-8 rounded-3xl border border-[var(--border-color)] hover:border-[var(--color-accent)] hover:shadow-lg transition-all text-left flex flex-col items-center md:items-start group cursor-pointer bg-transparent appearance-none"
              >
                <div className="w-14 h-14 rounded-2xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Building2 className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[var(--foreground)] text-center md:text-left w-full mb-2">Sou Empresa</h3>
                <p className="text-sm text-[var(--color-neutral-base)] text-center md:text-left">Quero publicar vagas e encontrar talentos</p>
              </button>
            </div>
          </motion.div>
        )}

        {view === "jovem_login" && (
          <motion.div 
            key="jovem_login"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-full max-w-sm mx-auto flex-1 flex flex-col justify-center pb-20"
          >
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-accent)] mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                EA
              </div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Bem-vindo de volta</h1>
              <p className="text-[var(--color-neutral-base)] mt-2">Acesse sua conta para ver novas vagas.</p>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-[var(--border-color)]">
              <div className="flex flex-col gap-4">
                <Button 
                  variant="outline" 
                  className="w-full gap-3 h-12"
                  onClick={signInWithGoogle}
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    <path d="M1 1h22v22H1z" fill="none" />
                  </svg>
                  Entrar com Google
                </Button>
                
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[var(--border-color)]"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-[var(--background)] px-2 text-[var(--color-neutral-base)]">ou com e-mail</span>
                  </div>
                </div>

                <form className="flex flex-col gap-3" onSubmit={handleEmailLogin}>
                  {erro && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm mb-1 text-center font-medium">
                      {erro}
                    </div>
                  )}
                  <input 
                    type="email" 
                    placeholder="Seu e-mail" 
                    value={email}
                    onChange={e => {
                      setEmail(e.target.value)
                      setErro("")
                    }}
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-colors"
                    required
                  />
                  <input 
                    type="password" 
                    placeholder="Sua senha" 
                    value={senha}
                    onChange={e => {
                      setSenha(e.target.value)
                      setErro("")
                    }}
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-colors"
                    required
                  />
                  <Button type="submit" disabled={loading} variant="primary" className="w-full h-12 mt-2 py-0 border-none bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] shadow-lg transition-all font-bold">
                    {loading ? "Verificando..." : "Entrar"}
                  </Button>
                </form>
              </div>
            </div>

            <p className="text-center mt-6 text-sm text-[var(--color-neutral-base)]">
              Não tem uma conta? <Link href="/cadastro" className="text-[var(--color-primary)] font-medium hover:underline">Cadastre-se grátis</Link>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

