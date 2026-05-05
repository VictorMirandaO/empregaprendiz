"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { ArrowLeft } from "lucide-react"
import { motion } from "framer-motion"
import { obterLocalizacaoExata } from "@/servicos/localizacao"

export default function Cadastro() {
  const router = useRouter()
  const { signInWithGoogle, signUp, user, userType } = useAuth()
  
  const [loadingLocation, setLoadingLocation] = React.useState(false)
  const [locationPrompt, setLocationPrompt] = React.useState(false)
  const [cityField, setCityField] = React.useState("")

  const [nome, setNome] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [senha, setSenha] = React.useState("")
  const [termos, setTermos] = React.useState(false)
  const [loadingRegister, setLoadingRegister] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState("")

  const getApproximateLocation = async () => {
    setLoadingLocation(true)
    try {
      const loc = await obterLocalizacaoExata()
      if (loc && loc.cidade && loc.estado) {
         setCityField(`${loc.cidade}, ${loc.estado}`)
      }
    } catch(e) {
      console.error(e)
    } finally {
      setLoadingLocation(false)
      setLocationPrompt(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!termos) return
    setErrorMsg("")

    const cleanNome = nome.trim()
    const letterCount = (cleanNome.match(/[a-zA-ZÀ-ÿ]/g) || []).length
    if (letterCount < 2) {
      setErrorMsg("O nome deve conter pelo menos 2 letras.")
      return
    }
    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(cleanNome)) {
      setErrorMsg("O nome deve conter apenas letras e espaços.")
      return
    }

    setLoadingRegister(true)
    
    try {
      await signUp(email, senha, nome)
      router.push("/onboarding")
    } catch (error: any) {
      console.error(error)
      setErrorMsg(error.message)
    } finally {
      setLoadingRegister(false)
    }
  }
  
  React.useEffect(() => {
    if (user) {
      if (userType === "empresa") {
        router.push("/menu-empresa")
      } else {
        router.push("/onboarding")
      }
    }
  }, [user, userType, router])

  return (
    <div className="min-h-screen flex flex-col pt-24 px-4 bg-[var(--background)]">
      <div className="absolute top-8 left-4 md:left-8">
        <Link href="/" className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Voltar ao Início</span>
        </Link>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm mx-auto flex-1 flex flex-col justify-center pb-20"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-accent)] mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl shadow-lg">
            EA
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Crie sua conta</h1>
          <p className="text-[var(--color-neutral-base)] mt-2">Dê o primeiro passo para sua próxima vaga.</p>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-[var(--border-color)]">
          <Button 
            variant="outline" 
            className="w-full gap-3 h-12 mb-4"
            onClick={signInWithGoogle}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              <path d="M1 1h22v22H1z" fill="none" />
            </svg>
            Cadastrar com Google
          </Button>
          
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border-color)]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-[var(--background)] px-2 text-[var(--color-neutral-base)]">ou com e-mail</span>
            </div>
          </div>

          <form className="flex flex-col gap-3" onSubmit={handleRegister}>
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
                {errorMsg}
              </div>
            )}
            <input 
              type="text" 
              placeholder="Nome completo" 
              className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-colors"
              required
              value={nome}
              onChange={(e) => {
                const val = e.target.value;
                if (/^[a-zA-ZÀ-ÿ\s]*$/.test(val)) {
                  setNome(val);
                }
                setErrorMsg("")
              }}
            />
            <input 
              type="email" 
              placeholder="E-mail" 
              className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-colors"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrorMsg("")
              }}
            />
            {/* Input Inteligente de Localização */}
            <div className="relative">
              <input 
                type="text" 
                value={cityField}
                onChange={(e) => setCityField(e.target.value)}
                placeholder="Ex: São Paulo, SP - Sudeste" 
                className="w-full h-12 px-4 pr-24 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-colors"
                required
              />
              {!cityField && !locationPrompt && (
                 <button type="button" onClick={() => setLocationPrompt(true)} className="absolute right-2 top-2 h-8 px-3 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold hover:bg-[var(--color-primary)]/20 transition-colors">
                   Local Rápido
                 </button>
              )}
            </div>

            {locationPrompt && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 text-sm overflow-hidden mb-2">
                 <p className="text-[var(--foreground)] mb-3 font-medium">Podemos preencher sua localização (Estado/Região) automaticamente para acharmos vagas perto de casa?</p>
                 <div className="flex gap-2">
                   <Button type="button" size="sm" onClick={getApproximateLocation} disabled={loadingLocation} className="bg-blue-600 text-white hover:bg-blue-700 h-9 border-none">
                      {loadingLocation ? "Buscando..." : "Sim, preencher"}
                   </Button>
                   <Button type="button" size="sm" variant="outline" onClick={() => setLocationPrompt(false)} className="h-9">
                      Vou digitar manual
                   </Button>
                 </div>
              </motion.div>
            )}

            <input 
              type="password" 
              placeholder="Criar senha" 
              className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-colors"
              required
              value={senha}
              onChange={(e) => {
                setSenha(e.target.value)
                setErrorMsg("")
              }}
            />
            
            <div className="flex items-start gap-2 mt-2">
              <input 
                type="checkbox" 
                id="terms" 
                className="mt-1" 
                required 
                checked={termos}
                onChange={(e) => setTermos(e.target.checked)}
              />
              <label htmlFor="terms" className="text-xs text-[var(--color-neutral-base)]">
                Tenho mais de 14 anos e concordo com a <Link href="/termos" className="text-[var(--color-primary)] hover:underline">Política de Privacidade</Link>.
              </label>
            </div>

            <Button type="submit" variant="primary" className="w-full h-12 mt-2" disabled={loadingRegister}>
              {loadingRegister ? "Criando conta..." : "Criar conta"}
            </Button>
          </form>
        </div>

        <p className="text-center mt-6 text-sm text-[var(--color-neutral-base)]">
          Já tem uma conta? <Link href="/entrar" className="text-[var(--color-primary)] font-medium hover:underline">Faça login</Link>
        </p>
      </motion.div>
    </div>
  )
}
