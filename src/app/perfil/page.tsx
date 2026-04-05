"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { motion, AnimatePresence } from "framer-motion"
import { FileText, MapPin, Briefcase, GraduationCap, Settings, Edit3, HeartHandshake, CheckCircle2, AlertTriangle, ShieldAlert, Bot, MailWarning, Heart, Clock } from "lucide-react"
import { db } from "@/servicos/firebase"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { deleteUser, sendEmailVerification } from "firebase/auth"
import { buscarInteressesPorUsuario, formatarDataRelativa, InteresseComVaga } from "@/servicos/vagas"

export default function Perfil() {
  const router = useRouter()
  const { user, logOut } = useAuth()
  
  const [showLogoutMsg, setShowLogoutMsg] = React.useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState("geral")
  
  const [cvData, setCvData] = React.useState({
    resumo: "",
    instituicao: "",
    curso: "Ensino Médio",
    status: "Cursando",
    conclusao: "",
    habilidades: "",
    cidade: "",
    telefone: "",
    areasInteresse: [] as string[]
  })
  const [interesses, setInteresses] = React.useState<InteresseComVaga[]>([])
  const [isSaving, setIsSaving] = React.useState(false)
  const [saveSuccess, setSaveSuccess] = React.useState(false)

  React.useEffect(() => {
    if (user === null && !showLogoutMsg) {
      router.push("/")
    }
  }, [user, router, showLogoutMsg])

  React.useEffect(() => {
    if (user && db) {
      getDoc(doc(db, "curriculos", user.uid)).then((d) => {
        if (d.exists()) {
          setCvData(prev => ({ ...prev, ...(d.data() as any) }))
        }
      }).catch(e => console.error("Erro ao puxar curriculo:", e))

      // Buscar interesses
      buscarInteressesPorUsuario(user.uid).then(setInteresses).catch(console.error)
    }
  }, [user])

  const TABS = [
    { id: "geral", label: "Visão Geral", icon: UserIcon },
    { id: "curriculo", label: "Meu Currículo", icon: FileText },
    { id: "interesses", label: "Meus Interesses", icon: Heart },
  ]

  const handleLogout = () => {
    setShowLogoutMsg(true)
    setTimeout(() => {
      logOut()
      router.push("/")
    }, 2500)
  }

  const handleDeleteAccount = async () => {
    if (!user) return
    try {
      await deleteUser(user)
      router.push("/")
    } catch (e) {
      alert("Por segurança, o Google exige que você tenha logado recentemente. Por favor, deslogue, faça login novamente e repita a ação.")
    }
  }

  const handleSendVerification = async () => {
    if (!user) return
    try {
      await sendEmailVerification(user)
      alert("Um novo e-mail de verificação foi enviado. Por favor, cheque sua caixa de entrada ou spam.")
    } catch (e) {
      alert("Por favor, aguarde alguns instantes antes de reenviar.")
    }
  }

  const saveCurriculum = async () => {
    if (!user || !db) return
    setIsSaving(true)
    try {
      await setDoc(doc(db, "curriculos", user.uid), cvData, { merge: true })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 4000)
    } catch(e) {
      console.error("Erro ao salvar currículo", e)
    } finally {
      setIsSaving(false)
    }
  }

  if (showLogoutMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <HeartHandshake className="w-10 h-10 text-[var(--color-primary)]" />
          </div>
          <h2 className="text-3xl md:text-5xl font-display font-black text-[var(--color-primary)] mb-4">Vejo você em breve!</h2>
          <p className="text-[var(--color-neutral-base)] text-lg">Desconectando com segurança...</p>
        </motion.div>
      </div>
    )
  }

  if (user === null) return <div className="min-h-screen bg-[var(--background)]"></div>

  const filledFields = Object.entries(cvData).filter(([k, v]) => {
    if (k === 'areasInteresse') return Array.isArray(v) && v.length > 0
    return v !== ""
  }).length
  const profileCompletion = Math.min(100, Math.max(10, Math.round((filledFields / 9) * 100)))

  return (
    <div className="min-h-screen bg-[var(--background)] pt-8 pb-20 px-4">
      <div className="max-w-5xl mx-auto space-y-8 mt-20">
        
        {/* Header Hero */}
        <div className="relative overflow-hidden p-8 md:p-10 glass-panel rounded-[2.5rem] border border-[var(--border-color)] shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-900">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[var(--color-primary)]/10 to-transparent rounded-full blur-3xl"></div>
          
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
            <div className="relative group cursor-pointer">
              <div className="w-28 h-28 rounded-[2rem] bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-accent)] p-1 shadow-xl">
                <div className="w-full h-full rounded-[1.8rem] bg-[var(--background)] flex items-center justify-center text-4xl font-display font-black text-[var(--foreground)] relative overflow-hidden">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <>{user?.displayName ? user.displayName.charAt(0).toUpperCase() : "A"}</>
                  )}
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Edit3 className="w-6 h-6 text-white mb-1" />
                    <span className="text-[10px] text-white font-bold uppercase tracking-wider">Mudar</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-black font-display text-[var(--foreground)] mb-2">
                {user?.displayName || "Jovem Aprendiz"}
              </h1>
              <p
                className="text-[var(--color-neutral-base)] text-lg flex items-center justify-center md:justify-start gap-2 font-medium mb-1 cursor-pointer hover:text-[var(--color-primary)] transition-colors group"
                onClick={() => setActiveTab("curriculo")}
                title="Clique para adicionar sua localização"
              >
                <MapPin className="w-4 h-4 text-[var(--color-primary)] group-hover:scale-110 transition-transform" />
                {cvData.cidade ? cvData.cidade : <span className="underline decoration-dotted text-sm">Clique aqui para adicionar sua localização</span>}
              </p>
              <p className="text-xs text-[var(--color-neutral-base)]/80 inline-block px-3 py-1 bg-black/5 dark:bg-white/5 rounded-full mt-2">
                {user?.email}
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto mt-4 md:mt-0">
              <Button variant="outline" className="w-full sm:w-auto rounded-xl px-6 h-12 font-bold hover:bg-black/5 border-[var(--border-color)]" onClick={handleLogout}>
                Sair da Conta
              </Button>
              <Link href="/curriculo" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto rounded-xl gap-2 px-6 h-12 font-bold bg-[var(--color-primary)] shadow-md hover:shadow-lg transition-all text-white border-none">
                  <FileText className="w-5 h-5" /> Exportar PDF
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Banner de verificação de email */}
        {user?.emailVerified === false && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-500 flex items-center justify-center shrink-0">
                <MailWarning className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-amber-700 dark:text-amber-500 text-sm md:text-base">Mantenha sua conta segura</h4>
                <p className="text-xs md:text-sm text-amber-600/80 dark:text-amber-400 font-medium">Você ainda não confirmou seu e-mail. Não se preocupe, você pode usar tudo normalmente.</p>
              </div>
            </div>
            <Button size="sm" onClick={handleSendVerification} className="w-full sm:w-auto shrink-0 bg-amber-600 hover:bg-amber-700 text-white border-none font-bold">
              Reenviar Confirmação
            </Button>
          </motion.div>
        )}

        {/* Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 p-1.5 glass-panel rounded-2xl border border-[var(--border-color)] shadow-sm">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-colors ${
                  isActive ? "text-[var(--color-primary)]" : "text-[var(--color-neutral-base)] hover:text-[var(--foreground)]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-[var(--color-primary)]/10 dark:bg-[var(--color-primary)]/20 rounded-xl"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Contents */}
        <div className="mt-8">
          {activeTab === "geral" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              
              <div className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] shadow-sm bg-gradient-to-r from-emerald-500/5 to-transparent">
                <div className="flex flex-col sm:flex-row items-center gap-8">
                  <div className="flex-1 w-full">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-bold text-[var(--foreground)] text-lg">Perfil do Aluno</h3>
                      <span className="text-emerald-500 font-black text-xl">{profileCompletion}% Concluído</span>
                    </div>
                    <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        className="h-full bg-emerald-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${profileCompletion}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>
                    <p className="text-[var(--color-neutral-base)] mt-3 font-medium">
                      Complete seus dados de currículo para destacar seu perfil para o RH e aumentar as chances das empresas te notarem.
                    </p>
                  </div>
                  {profileCompletion < 100 && (
                    <Button className="w-full sm:w-auto shrink-0 h-12 px-8 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 border-none" onClick={() => setActiveTab("curriculo")}>
                      Completar Perfil
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] text-center flex flex-col items-center justify-center min-h-[200px]">
                  <Briefcase className="w-12 h-12 text-[var(--color-neutral-base)]/50 mb-4" />
                  <h4 className="text-xl font-bold text-[var(--foreground)] mb-2">0 Candidaturas</h4>
                  <p className="text-[var(--color-neutral-base)] mb-6 font-medium">Você ainda não enviou seu currículo para nenhuma vaga.</p>
                  <Link href="/vagas"><Button variant="outline" className="rounded-full shadow-sm">Procurar Vagas</Button></Link>
                </div>
                <div className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] text-center flex flex-col items-center justify-center min-h-[200px] border-[var(--color-primary)]/20 bg-gradient-to-t from-[var(--color-primary)]/5 to-transparent">
                  <Bot className="w-12 h-12 text-[var(--color-primary)] mb-4" />
                  <h4 className="text-xl font-bold text-[var(--foreground)] mb-2">Apre IA</h4>
                  <p className="text-[var(--color-neutral-base)] mb-6 font-medium">Nossa Inteligência Artificial está pronta para te ajudar com dicas de entrevistas.</p>
                  <Link href="/assistente"><Button className="rounded-full shadow-lg border-none bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90">Iniciar Bate-Papo</Button></Link>
                </div>
              </div>

              {/* Zona de Perigo */}
              <div className="glass-panel p-8 rounded-3xl border border-red-500/30 bg-red-500/5 mt-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">Zona de Perigo: Excluir Conta</h3>
                    <p className="text-[var(--color-neutral-base)] mb-4 font-medium text-sm leading-relaxed">
                      Respeitamos sua privacidade (LGPD). Ao excluir sua conta, todos os seus dados de currículo e informações pessoais serão <strong>permanentemente apagados</strong>. Lembre-se, seu perfil serve como banco de talentos mesmo sem vagas ativas.
                    </p>
                    {!showDeleteConfirm ? (
                      <Button onClick={() => setShowDeleteConfirm(true)} variant="outline" className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors h-10 px-6 font-bold text-sm">
                        Quero excluir minha conta definitivamente
                      </Button>
                    ) : (
                      <div className="flex gap-3">
                        <Button onClick={handleDeleteAccount} className="bg-red-600 hover:bg-red-700 text-white font-bold h-10 px-6 border-none shadow-md">
                          Confirmar Exclusão
                        </Button>
                        <Button onClick={() => setShowDeleteConfirm(false)} variant="outline" className="h-10 px-6">
                          Cancelar
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "curriculo" && (
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              <div className="glass-panel p-8 md:p-10 rounded-3xl border border-[var(--border-color)]">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-[var(--foreground)] mb-2">Dados do Currículo</h2>
                    <p className="text-[var(--color-neutral-base)] md:max-w-xl font-medium">
                      O Emprega Aprendiz preenche automaticamente um PDF formal usando os dados abaixo. Preencha com cuidado.
                    </p>
                  </div>
                  <div className="hidden sm:block">
                    <span className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 border border-[var(--color-primary)]/20 shadow-sm">
                      <MapPin className="w-4 h-4" /> Em Nuvem
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  
                  {/* Resumo */}
                  <div>
                    <label className="text-sm font-bold text-[var(--foreground)] mb-2 block flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-[var(--color-primary)]" /> Objetivo Profissional & Resumo
                    </label>
                    <textarea 
                      className="w-full p-4 rounded-xl border border-[var(--border-color)] bg-black/[0.02] dark:bg-white/[0.02] text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] focus:bg-[var(--surface)] transition-all h-32 resize-none shadow-sm"
                      placeholder="Conte um pouco sobre você e por que você quer essa primeira oportunidade..."
                      value={cvData.resumo}
                      onChange={e => setCvData({...cvData, resumo: e.target.value})}
                    />
                  </div>
                  
                  {/* Grid de Informações Acadêmicas */}
                  <div className="grid md:grid-cols-2 gap-6 bg-black/[0.02] dark:bg-white/[0.02] p-6 rounded-2xl border border-[var(--border-color)]">
                    <div className="md:col-span-2">
                      <h4 className="font-bold text-[var(--foreground)] flex items-center gap-2 border-b border-[var(--border-color)] pb-3 mb-4">
                        <GraduationCap className="w-5 h-5 text-[var(--color-accent)]" /> 
                        Formação Escolar
                      </h4>
                    </div>
                    
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Instituição de Ensino</label>
                      <input 
                        type="text" 
                        className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all shadow-sm"
                        placeholder="Ex: E.E. Professor João"
                        value={cvData.instituicao}
                        onChange={e => setCvData({...cvData, instituicao: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Curso / Escolaridade</label>
                      <input 
                        type="text" 
                        className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all shadow-sm"
                        value={cvData.curso}
                        onChange={e => setCvData({...cvData, curso: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Status Escolar</label>
                      <select 
                        className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:border-[var(--color-primary)] transition-all shadow-sm cursor-pointer"
                        value={cvData.status}
                        onChange={e => setCvData({...cvData, status: e.target.value})}
                      >
                        <option value="Cursando">Cursando</option>
                        <option value="Completo">Completo</option>
                        <option value="Incompleto - Evasão">Incompleto ou Evasão</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Ano de Conclusão</label>
                      <input 
                        type="text" 
                        className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all shadow-sm"
                        placeholder="Ex: 2026"
                        value={cvData.conclusao}
                        onChange={e => setCvData({...cvData, conclusao: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Cidade / Região</label>
                      <input 
                        type="text" 
                        className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all shadow-sm"
                        placeholder="Ex: Serra Verde, MG"
                        value={cvData.cidade}
                        onChange={e => setCvData({...cvData, cidade: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Telefone (opcional)</label>
                      <input 
                        type="text" 
                        className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all shadow-sm"
                        placeholder="(99) 99999-9999"
                        value={cvData.telefone}
                        onChange={e => setCvData({...cvData, telefone: e.target.value})}
                      />
                    </div>
                  </div>

                  {/* Habilidades */}
                  <div>
                    <label className="text-sm font-bold text-[var(--foreground)] mb-2 block flex items-center gap-2">
                      <Settings className="w-4 h-4 text-purple-500" /> Habilidades Complementares
                    </label>
                    <input 
                      type="text" 
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-black/[0.02] dark:bg-white/[0.02] text-[var(--foreground)] outline-none focus:border-purple-500 focus:bg-[var(--surface)] transition-all shadow-sm"
                      placeholder="Separe por vírgulas. Ex: Pacote Office, Redes Sociais, Boa Comunicação"
                      value={cvData.habilidades}
                      onChange={e => setCvData({...cvData, habilidades: e.target.value})}
                    />
                  </div>

                  {/* Áreas de Interesse */}
                  <div>
                    <label className="text-sm font-bold text-[var(--foreground)] mb-3 block flex items-center gap-2">
                      <Heart className="w-4 h-4 text-rose-500" /> Áreas de Interesse
                    </label>
                    <p className="text-xs text-[var(--color-neutral-base)] mb-3">Selecione as áreas que mais combinam com você. Isso melhora seu Match Score nas vagas.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {["Primeiro Emprego", "Administrativo", "Logística", "Tecnologia", "Vendas", "Atendimento", "Outro"].map((area) => {
                        const isSelected = cvData.areasInteresse?.includes(area)
                        return (
                          <label key={area} className={`flex items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all text-sm font-medium ${
                            isSelected
                              ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                              : "border-[var(--border-color)] text-[var(--color-neutral-base)] hover:border-[var(--color-primary)]/30"
                          }`}>
                            <input
                              type="checkbox"
                              className="hidden"
                              checked={isSelected}
                              onChange={() => {
                                setCvData(prev => ({
                                  ...prev,
                                  areasInteresse: isSelected
                                    ? prev.areasInteresse.filter(a => a !== area)
                                    : [...prev.areasInteresse, area]
                                }))
                              }}
                            />
                            {area}
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  <div className="pt-8 border-t border-[var(--border-color)] flex flex-col sm:flex-row justify-between items-center gap-4">
                    <span className="text-sm text-[var(--color-neutral-base)] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Nenhuma experiência prévia não te desclassifica.
                    </span>
                    <div className="flex gap-3 flex-wrap justify-end">
                      <Button onClick={saveCurriculum} disabled={isSaving} className={`gap-2 px-8 h-12 font-bold transition-all shadow-lg border-none text-white ${saveSuccess ? "bg-emerald-500 hover:bg-emerald-600" : "bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90"}`}>
                        {saveSuccess ? <CheckCircle2 className="w-5 h-5"/> : <FileText className="w-5 h-5" />}
                        {isSaving ? "Salvando..." : saveSuccess ? "Salvo com sucesso!" : "Salvar Dados"}
                      </Button>
                      {saveSuccess && (
                        <Button variant="outline" onClick={() => router.push("/curriculo")} className="gap-2 h-12 px-6 font-bold">
                          <FileText className="w-4 h-4" /> Ver Currículo PDF
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "interesses" && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              {interesses.length > 0 ? (
                <>
                  <p className="text-[var(--color-neutral-base)] font-medium">Vagas em que você demonstrou interesse ({interesses.length})</p>
                  {interesses.map((interesse, i) => (
                    <motion.div
                      key={interesse.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="glass-panel p-6 rounded-2xl border border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[var(--color-primary)]/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] font-black text-xl shrink-0">
                          {interesse.vagaEmpresa?.charAt(0) || "?"}
                        </div>
                        <div>
                          <h4 className="font-bold text-[var(--foreground)]">{interesse.vagaTitulo || "Vaga"}</h4>
                          <p className="text-sm text-[var(--color-neutral-base)]">{interesse.vagaEmpresa || "Empresa"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-xs text-[var(--color-neutral-base)]">
                          <Clock className="w-3.5 h-3.5" /> {formatarDataRelativa(interesse.criadoEm)}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          interesse.status === 'contatado' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : interesse.status === 'visualizado' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        }`}>
                          {interesse.status}
                        </span>
                        <Link href={`/vagas/${interesse.vagaId}`}>
                          <Button variant="outline" size="sm" className="rounded-lg">Ver Vaga</Button>
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </>
              ) : (
                <div className="glass-panel p-12 text-center rounded-3xl border border-[var(--border-color)] flex flex-col items-center justify-center min-h-[400px]">
                  <div className="w-24 h-24 bg-[var(--color-accent)]/10 text-[var(--color-accent)] rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <Heart className="w-12 h-12" />
                  </div>
                  <h3 className="text-3xl font-display font-bold text-[var(--foreground)] mb-4">Nenhum interesse ainda</h3>
                  <p className="text-[var(--color-neutral-base)] max-w-md mx-auto mb-8 text-lg font-medium leading-relaxed">
                    Quando você demonstrar interesse em vagas, elas aparecerão aqui para você acompanhar.
                  </p>
                  <Link href="/vagas">
                    <Button size="lg" className="rounded-full px-10 h-14 font-bold bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 shadow-xl border-none text-white">Explorar Oportunidades</Button>
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

function UserIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
