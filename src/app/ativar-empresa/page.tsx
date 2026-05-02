"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { KeyRound, Lock, ArrowRight, Loader2 } from "lucide-react"
import { motion } from "framer-motion"
import { buscarEmpresaPorId, atualizarEmpresa, Empresa } from "@/servicos/empresas"
import { hashSenha, gerarCodigoAtivacao, enviarEmailAtivacao } from "@/servicos/email"

export default function AtivarEmpresa() {
  const router = useRouter()
  const { user } = useAuth()
  
  const [empresa, setEmpresa] = React.useState<Empresa | null>(null)
  const [loadingInitial, setLoadingInitial] = React.useState(true)
  
  const [senhaAtivacao, setSenhaAtivacao] = React.useState("")
  const [loadingAtivacao, setLoadingAtivacao] = React.useState(false)
  const [erro, setErro] = React.useState("")
  const [sucesso, setSucesso] = React.useState(false)

  React.useEffect(() => {
    if (!user) {
      router.push("/entrar/empresa")
      return
    }

    const loadEmpresa = async () => {
      const dbEmpresa = await buscarEmpresaPorId(user.uid)
      if (!dbEmpresa) {
        router.push("/entrar")
        return
      }
      
      if (dbEmpresa.status === "ativo") {
        router.push("/menu-empresa")
        return
      }

      setEmpresa(dbEmpresa)
      setLoadingInitial(false)
    }

    loadEmpresa()
  }, [user, router])

  const handleAtivar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro("")
    
    if (!senhaAtivacao) {
      setErro("Insira a senha de ativação recebida no e-mail.")
      return
    }

    setLoadingAtivacao(true)
    try {
      if (!empresa?.senhaAcessoHash) {
        // Fallback: se não tiver hash, aceita qualquer coisa pra simular a falta de backend real enviando e-mail.
        // Em um sistema real, aqui o backend faz a checagem.
        console.warn("Dev mode: Empresa não tem hash de ativação. Ativando automaticamente.")
      } else {
        const hashDigitado = await hashSenha(senhaAtivacao.trim().toUpperCase())
        if (hashDigitado !== empresa.senhaAcessoHash) {
          setErro("Senha de ativação inválida.")
          setLoadingAtivacao(false)
          return
        }
      }

      // Ativar empresa
      await atualizarEmpresa(user!.uid, {
        status: "ativo",
        senhaUsada: true
      })

      setSucesso(true)
      setTimeout(() => {
        router.push("/menu-empresa")
      }, 2000)

    } catch (err) {
      console.error(err)
      setErro("Ocorreu um erro ao tentar ativar a conta. Tente novamente.")
    } finally {
      if (!sucesso) {
        setLoadingAtivacao(false)
      }
    }
  }

  const handleReenviar = async () => {
    if (!empresa || !user) return;
    
    try {
      const novoCodigo = gerarCodigoAtivacao();
      const novoHash = await hashSenha(novoCodigo);
      
      await atualizarEmpresa(user.uid, {
        senhaAcessoHash: novoHash
      });
      
      const emailEnviado = await enviarEmailAtivacao(empresa.emailCorporativo, novoCodigo, empresa.razaoSocial);
      
      if (emailEnviado) {
        alert("Novo código de ativação enviado para " + empresa.emailCorporativo);
      } else {
        alert("Erro ao solicitar o envio do e-mail. Verifique sua conexão ou contate o suporte.");
      }
    } catch (e) {
      alert("Ocorreu um erro ao tentar reenviar o código.");
    }
  }

  if (loadingInitial) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col pt-24 px-4 bg-[var(--background)]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm mx-auto flex-1 flex flex-col justify-center pb-20"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-[var(--color-accent)]/10 text-[var(--color-accent)] mx-auto mb-4 flex items-center justify-center">
            <KeyRound className="w-8 h-8" />
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Ativar Acesso</h1>
          <p className="text-[var(--color-neutral-base)] mt-2">
            Verifique o e-mail <strong>{empresa?.emailCorporativo}</strong> e insira o código recebido.
          </p>
        </div>

        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-[var(--border-color)]">
          {sucesso ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 mx-auto mb-4 flex items-center justify-center">
                <Lock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#10B981] mb-2">Conta ativada!</h3>
              <p className="text-[var(--color-neutral-base)]">Redirecionando para o seu painel...</p>
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={handleAtivar}>
              {erro && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm mb-1 text-center font-medium">
                  {erro}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-bold mb-2 text-center text-[var(--foreground)]">Senha Recebida no E-mail</label>
                <input 
                  type="text" 
                  placeholder="Ex: XYZ-1234" 
                  value={senhaAtivacao}
                  onChange={e => setSenhaAtivacao(e.target.value.toUpperCase())}
                  className="w-full h-14 px-4 text-center tracking-widest text-lg font-mono rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all uppercase"
                  required
                />
              </div>

              <Button 
                type="submit" 
                disabled={loadingAtivacao} 
                className="w-full h-12 mt-4 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold border-none flex items-center justify-center gap-2"
              >
                {loadingAtivacao ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Validando...
                  </>
                ) : (
                  <>
                    Ativar Acesso
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            </form>
          )}
        </div>

        {!sucesso && (
          <div className="text-center mt-8">
            <p className="text-sm text-[var(--color-neutral-base)]">
              Não recebeu o e-mail?
            </p>
            <button 
              onClick={handleReenviar}
              className="mt-2 text-sm font-bold text-[var(--color-accent)] hover:underline bg-transparent border-none cursor-pointer appearance-none"
            >
              Reenviar senha de ativação
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}
