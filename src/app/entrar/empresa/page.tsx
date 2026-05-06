"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { ArrowLeft, Building2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/servicos/firebase"
import { criarEmpresa, buscarEmpresaPorId, atualizarEmpresa } from "@/servicos/empresas"
import { useAuth } from "@/contextos/AuthContext"
import { gerarCodigoAtivacao, hashSenha, enviarEmailAtivacao } from "@/servicos/email"

const DOMINIOS_BLOQUEADOS = [
  'gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.com.br',
  'outlook.com', 'outlook.com.br', 'live.com', 'live.com.br',
  'yahoo.com', 'yahoo.com.br', 'bol.com.br', 'uol.com.br',
  'terra.com.br', 'ig.com.br', 'oi.com.br', 'globo.com',
  'protonmail.com', 'icloud.com', 'me.com', 'mac.com',
  'msn.com', 'ymail.com'
];

const DOMINIOS_TESTE = process.env.NODE_ENV === 'development'
  ? ['victor.dev.seguranca', 'teste.local']
  : [];

function isDominioPermitido(email: string): boolean {
  const dominio = email.split('@')[1]?.toLowerCase();
  if (!dominio) return false;
  if (DOMINIOS_TESTE.includes(dominio)) return true;
  return !DOMINIOS_BLOQUEADOS.includes(dominio);
}

type Tab = "login" | "cadastro" | "sucesso"

export default function EmpresaAuth() {
  const router = useRouter()
  const { user, userType, loading: authLoading } = useAuth()
  const [tab, setTab] = React.useState<Tab>("login")

  React.useEffect(() => {
    if (!authLoading && user) {
      if (userType === "empresa") {
        router.push("/menu-empresa")
      } else {
        router.push("/perfil")
      }
    }
  }, [user, userType, authLoading, router])
  
  // Login State
  const [loginEmail, setLoginEmail] = React.useState("")
  const [loginSenha, setLoginSenha] = React.useState("")
  const [loginLoading, setLoginLoading] = React.useState(false)
  const [loginErro, setLoginErro] = React.useState("")

  // Cadastro State
  const [nomeEmpresa, setNomeEmpresa] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [confirmaEmail, setConfirmaEmail] = React.useState("")
  const [senha, setSenha] = React.useState("")
  const [telefone, setTelefone] = React.useState("")
  const [cidade, setCidade] = React.useState("")
  const [estado, setEstado] = React.useState("")
  const [segmento, setSegmento] = React.useState("")
  const [cadastroLoading, setCadastroLoading] = React.useState(false)
  const [cadastroErro, setCadastroErro] = React.useState("")
  const [tentativasEmail, setTentativasEmail] = React.useState(0)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginErro("")
    setLoginLoading(true)
    try {
      const cred = await signInWithEmailAndPassword(auth!, loginEmail, loginSenha)
      const empresa = await buscarEmpresaPorId(cred.user.uid)
      
      if (!empresa) {
        setLoginErro("Esta conta não é de uma empresa.")
        return
      }

      if (empresa.status === "pendente") {
        router.push("/ativar-empresa")
      } else if (empresa.status === "suspenso") {
        setLoginErro("Sua conta está suspensa. Entre em contato com o suporte.")
      } else {
        router.push("/menu-empresa")
      }
    } catch (err: any) {
      setLoginErro("Credenciais inválidas. Verifique seu e-mail e senha.")
    } finally {
      setLoginLoading(false)
    }
  }

  const handleCadastro = async (e: React.FormEvent) => {
    e.preventDefault()
    setCadastroErro("")

    const cleanNome = nomeEmpresa.trim()
    const alphanumericCount = (cleanNome.match(/[a-zA-Z0-9À-ÿ]/g) || []).length
    if (alphanumericCount < 2) {
      setCadastroErro("O nome da empresa deve conter pelo menos 2 caracteres válidos.")
      return
    }
    if (!/^[a-zA-Z0-9À-ÿ\s\-\.\&\'\,]+$/.test(cleanNome)) {
      setCadastroErro("O nome da empresa contém caracteres inválidos.")
      return
    }

    if (email !== confirmaEmail) {
      setCadastroErro("Os e-mails não conferem.")
      return
    }

    if (senha.length < 6) {
      setCadastroErro("A senha deve ter pelo menos 6 caracteres.")
      return
    }

    if (!isDominioPermitido(email)) {
      setTentativasEmail(prev => prev + 1)
      setCadastroErro("Por favor, utilize o e-mail corporativo da sua empresa. E-mails de serviços gratuitos (Gmail, Hotmail, etc.) não são aceitos.")
      return
    }

    setCadastroLoading(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth!, email, senha)
      const sucessoDb = await criarEmpresa(cred.user.uid, {
        razaoSocial: nomeEmpresa,
        emailCorporativo: email,
        cidade,
        estado,
        telefone,
        segmento
      }, "pendente")
      
      if (!sucessoDb) {
        throw new Error("Erro de permissão no Firestore: As Regras de Segurança não estão permitindo gravar a empresa. Por favor, atualize as rules do Firebase.")
      }

      const codigoAtivacao = gerarCodigoAtivacao()
      const hash = await hashSenha(codigoAtivacao)
      
      await atualizarEmpresa(cred.user.uid, {
        senhaAcessoHash: hash
      })
      
      await enviarEmailAtivacao(email, codigoAtivacao, nomeEmpresa)
      
      setTab("sucesso")
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setCadastroErro("Se este e-mail estiver cadastrado, você receberá instruções de login.")
      } else {
        setCadastroErro("Ocorreu um erro ao criar a conta. Tente novamente.")
      }
    } finally {
      setCadastroLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4 bg-[var(--background)]">
      <div className="absolute top-8 left-4 md:left-8">
        <Link href="/" className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Voltar ao Início</span>
        </Link>
      </div>

      <div className="w-full max-w-xl">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] mx-auto mb-4 flex items-center justify-center">
            <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)]">Acesso para Empresas</h1>
          <p className="text-[var(--color-neutral-base)] mt-2">Explore a vitrine e desbloqueie os melhores talentos.</p>
        </div>

        <AnimatePresence mode="wait">
          {tab === "login" && (
            <motion.div 
              key="login"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-panel p-6 sm:p-8 rounded-3xl border border-[var(--border-color)]"
            >
              <h2 className="text-xl font-bold mb-6">Entrar</h2>
              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                {loginErro && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-medium">
                    {loginErro}
                  </div>
                )}
                <div>
                  <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">E-mail corporativo</label>
                  <input 
                    type="email" 
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Senha</label>
                  <input 
                    type="password" 
                    value={loginSenha}
                    onChange={e => setLoginSenha(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                    required
                  />
                </div>
                <Button type="submit" disabled={loginLoading} className="w-full h-12 mt-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold border-none">
                  {loginLoading ? "Entrando..." : "Entrar no Painel"}
                </Button>
              </form>
              <p className="text-center mt-6 text-sm text-[var(--color-neutral-base)]">
                Não tem uma conta corporativa? <button type="button" onClick={() => setTab("cadastro")} className="text-[var(--color-accent)] font-medium hover:underline">Cadastre sua empresa</button>
              </p>
            </motion.div>
          )}

          {tab === "cadastro" && (
            <motion.div 
              key="cadastro"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-panel p-6 sm:p-8 rounded-3xl border border-[var(--border-color)]"
            >
              <h2 className="text-xl font-bold mb-6">Cadastro de Empresa</h2>
              <form onSubmit={handleCadastro} className="flex flex-col gap-4">
                {cadastroErro && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-medium flex flex-col gap-2">
                    <p>{cadastroErro}</p>
                    {tentativasEmail > 1 && (
                      <p className="text-xs opacity-90 mt-2 border-t border-red-500/20 pt-2">
                        Sua empresa usa um e-mail diferente? Se você é um microempreendedor ou empresa que não possui domínio próprio, entre em contato conosco: 
                        <a href="mailto:suporte@empregaaprendiz.com.br" className="underline ml-1">suporte@empregaaprendiz.com.br</a>
                      </p>
                    )}
                  </div>
                )}
                
                <div>
                  <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Razão Social / Nome da Empresa *</label>
                  <input 
                    type="text" 
                    value={nomeEmpresa}
                    onChange={e => setNomeEmpresa(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">E-mail Corporativo *</label>
                    <input 
                      type="email" 
                      value={email}
                      onBlur={() => {
                        if (email && !isDominioPermitido(email)) {
                          setTentativasEmail(prev => prev + 1)
                          setCadastroErro("Por favor, utilize o e-mail corporativo da sua empresa. E-mails de serviços gratuitos não são aceitos.")
                        }
                      }}
                      onChange={e => {
                        setEmail(e.target.value)
                        setCadastroErro("")
                      }}
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Confirmar E-mail *</label>
                    <input 
                      type="email" 
                      value={confirmaEmail}
                      onChange={e => setConfirmaEmail(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Senha de acesso *</label>
                  <input 
                    type="password" 
                    value={senha}
                    onChange={e => setSenha(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                    required
                    minLength={6}
                  />
                  <p className="text-xs text-[var(--color-neutral-base)] mt-1">
                    Esta será sua senha para entrar na plataforma após a ativação.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Telefone</label>
                    <input 
                      type="tel" 
                      value={telefone}
                      onChange={e => setTelefone(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Segmento</label>
                    <CustomSelect 
                      value={segmento}
                      onChange={setSegmento}
                      options={[
                        { label: "Transporte", value: "Transporte" },
                        { label: "Administração", value: "Administracao" },
                        { label: "Tecnologia / TI", value: "Tecnologia" },
                        { label: "Comércio / Varejo", value: "Comercio" },
                        { label: "Indústria", value: "Industria" },
                        { label: "Serviços", value: "Servicos" },
                        { label: "Saúde", value: "Saude" },
                        { label: "Educação", value: "Educacao" },
                        { label: "Outros", value: "Outros" }
                      ]}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Cidade *</label>
                    <input 
                      type="text" 
                      value={cidade}
                      onChange={e => setCidade(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1 text-[var(--color-neutral-base)]">Estado *</label>
                    <CustomSelect 
                      value={estado}
                      onChange={setEstado}
                      options={[
                        { label: "Acre", value: "AC" },
                        { label: "Alagoas", value: "AL" },
                        { label: "Amapá", value: "AP" },
                        { label: "Amazonas", value: "AM" },
                        { label: "Bahia", value: "BA" },
                        { label: "Ceará", value: "CE" },
                        { label: "Distrito Federal", value: "DF" },
                        { label: "Espírito Santo", value: "ES" },
                        { label: "Goiás", value: "GO" },
                        { label: "Maranhão", value: "MA" },
                        { label: "Mato Grosso", value: "MT" },
                        { label: "Mato Grosso do Sul", value: "MS" },
                        { label: "Minas Gerais", value: "MG" },
                        { label: "Pará", value: "PA" },
                        { label: "Paraíba", value: "PB" },
                        { label: "Paraná", value: "PR" },
                        { label: "Pernambuco", value: "PE" },
                        { label: "Piauí", value: "PI" },
                        { label: "Rio de Janeiro", value: "RJ" },
                        { label: "Rio Grande do Norte", value: "RN" },
                        { label: "Rio Grande do Sul", value: "RS" },
                        { label: "Rondônia", value: "RO" },
                        { label: "Roraima", value: "RR" },
                        { label: "Santa Catarina", value: "SC" },
                        { label: "São Paulo", value: "SP" },
                        { label: "Sergipe", value: "SE" },
                        { label: "Tocantins", value: "TO" }
                      ]}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" disabled={cadastroLoading} className="w-full h-12 mt-4 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold border-none">
                  {cadastroLoading ? "Cadastrando..." : "Confirmar Cadastro"}
                </Button>
              </form>
              <p className="text-center mt-6 text-sm text-[var(--color-neutral-base)]">
                Já tem uma conta? <button type="button" onClick={() => setTab("login")} className="text-[var(--color-accent)] font-medium hover:underline">Entre aqui</button>
              </p>
            </motion.div>
          )}

          {tab === "sucesso" && (
            <motion.div 
              key="sucesso"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel p-8 rounded-3xl border border-green-500/30 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-2">Cadastro recebido!</h2>
              <p className="text-[var(--color-neutral-base)] mb-6">
                Enviamos um e-mail para <strong>{email}</strong> com as instruções e sua senha de ativação.
              </p>
              <div className="bg-[var(--background)] p-4 rounded-xl text-sm text-[var(--color-neutral-base)] text-left mb-6">
                <p className="mb-2"><strong>Próximos passos:</strong></p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Abra o e-mail que acabamos de enviar</li>
                  <li>Copie a senha de ativação temporária</li>
                  <li>Faça login e insira a senha para liberar seu acesso</li>
                </ol>
              </div>
              <Button onClick={() => setTab("login")} className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold border-none">
                Ir para o Login
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
