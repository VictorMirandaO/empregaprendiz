"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { motion, AnimatePresence } from "framer-motion"
import { FileText, MapPin, Briefcase, Edit3, HeartHandshake, CheckCircle2, ShieldAlert, Bot, MailWarning, Heart, Clock, Download, Loader2 } from "lucide-react"
import { db, storage } from "@/servicos/firebase"
import imageCompression from 'browser-image-compression'
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { doc, getDoc } from "firebase/firestore"
import { deleteUser, sendEmailVerification } from "firebase/auth"
import { buscarInteressesPorUsuario, formatarDataRelativa, InteresseComVaga } from "@/servicos/vagas"
import { CurriculoEditor } from "@/components/curriculo/CurriculoEditor"
import { CurriculoPreview } from "@/components/curriculo/CurriculoPreview"
import { CurriculoData, CURRICULO_VAZIO, carregarCurriculo, calcularProgresso } from "@/servicos/curriculo"

export default function Perfil() {
  const router = useRouter()
  const { user, logOut, updateUserPhotoUrl, userType } = useAuth()
  
  const [showLogoutMsg, setShowLogoutMsg] = React.useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState("geral")
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [isUploadingFoto, setIsUploadingFoto] = React.useState(false)
  
  const [cvData, setCvData] = React.useState<CurriculoData>(CURRICULO_VAZIO)
  const [interesses, setInteresses] = React.useState<InteresseComVaga[]>([])
  const [showPreview, setShowPreview] = React.useState(false)

  React.useEffect(() => {
    if (user === null && !showLogoutMsg) {
      router.push("/")
    } else if (userType === "empresa") {
      router.push("/menu-empresa")
    }
  }, [user, userType, router, showLogoutMsg])

  React.useEffect(() => {
    if (user && db) {
      carregarCurriculo(user.uid).then(data => {
        if (data) {
          setCvData({
            ...data,
            nomeCompleto: data.nomeCompleto || user.displayName || "",
            email: data.email || user.email || "",
          })
        } else {
          setCvData(prev => ({
            ...prev,
            nomeCompleto: user.displayName || "",
            email: user.email || "",
          }))
        }
      })

      // Buscar interesses
      buscarInteressesPorUsuario(user.uid).then(setInteresses).catch(console.error)
    }
  }, [user])

  const TABS = [
    { id: "geral", label: "Visão Geral", icon: UserIcon },
    { id: "curriculo", label: "Meu Currículo", icon: FileText },
    { id: "interesses", label: "Meus Interesses", icon: Heart },
  ]

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user || !storage) return

    try {
      setIsUploadingFoto(true)

      const options = {
        maxSizeMB: 0.1, // Max 100 KB
        maxWidthOrHeight: 800,
        useWebWorker: true,
        initialQuality: 0.8
      }
      
      const compressedFile = await imageCompression(file, options)
      
      const storageRef = ref(storage, `fotos_perfil/${user.uid}.jpg`)
      await uploadBytes(storageRef, compressedFile)
      
      const downloadURL = await getDownloadURL(storageRef)
      
      if (updateUserPhotoUrl) {
         await updateUserPhotoUrl(downloadURL)
      }
    } catch (error) {
      console.error("Erro ao fazer upload da imagem", error)
      alert("Houve um erro ao atualizar sua foto de perfil. Tente novamente.")
    } finally {
      setIsUploadingFoto(false)
    }
  }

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

  const profileCompletion = calcularProgresso(cvData)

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

  return (
    <div className="min-h-screen bg-[var(--background)] pt-8 pb-20 px-4">
      <div className="max-w-5xl mx-auto space-y-8 mt-20">
        
        {/* Header Hero */}
        <div className="relative overflow-hidden p-8 md:p-10 glass-panel rounded-[2.5rem] border border-[var(--border-color)] shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-900">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[var(--color-primary)]/10 to-transparent rounded-full blur-3xl"></div>
          
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/png, image/jpeg, image/jpg" 
                onChange={handleImageUpload} 
              />
              <div className="w-28 h-28 rounded-[2rem] bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-accent)] p-1 shadow-xl">
                <div className="w-full h-full rounded-[1.8rem] bg-[var(--background)] flex items-center justify-center text-4xl font-display font-black text-[var(--foreground)] relative overflow-hidden">
                  {isUploadingFoto ? (
                    <Loader2 className="w-8 h-8 text-[var(--color-primary)] animate-spin" />
                  ) : user?.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <>{user?.displayName ? user.displayName.charAt(0).toUpperCase() : "A"}</>
                  )}
                  {!isUploadingFoto && (
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Edit3 className="w-6 h-6 text-white mb-1" />
                      <span className="text-[10px] text-white font-bold uppercase tracking-wider">Mudar</span>
                    </div>
                  )}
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
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
              {/* Mobile toggle */}
              <div className="flex gap-2 mb-4 lg:hidden">
                <button onClick={() => setShowPreview(false)} className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors ${!showPreview ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--surface)] text-[var(--color-neutral-base)] border border-[var(--border-color)]'}`}>
                  ✏️ Editar
                </button>
                <button onClick={() => setShowPreview(true)} className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors ${showPreview ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--surface)] text-[var(--color-neutral-base)] border border-[var(--border-color)]'}`}>
                  👁️ Preview
                </button>
              </div>

              <div className="flex gap-6">
                {/* Editor */}
                <div className={`flex-1 min-w-0 glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)] ${showPreview ? 'hidden lg:block' : ''}`}>
                  <div className="mb-6">
                    <h2 className="text-xl font-display font-bold text-[var(--foreground)] mb-1">Dados do Currículo</h2>
                    <p className="text-sm text-[var(--color-neutral-base)] font-medium">Preencha seus dados. O PDF é gerado automaticamente com o que você digitar.</p>
                  </div>
                  {user && <CurriculoEditor dados={cvData} onChange={setCvData} userId={user.uid} />}
                </div>

                {/* Preview lateral (desktop) */}
                <div className={`w-[320px] shrink-0 sticky top-28 self-start space-y-4 hidden lg:block`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)]">Preview do PDF</h3>
                    <Link href="/curriculo">
                      <Button size="sm" className="gap-1.5 text-xs font-bold bg-[var(--color-primary)] text-white border-none h-8 px-3">
                        <Download className="w-3 h-3" /> Baixar PDF
                      </Button>
                    </Link>
                  </div>
                  <CurriculoPreview dados={cvData} />
                </div>

                {/* Preview (mobile) */}
                {showPreview && (
                  <div className="flex-1 space-y-4 lg:hidden">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)]">Preview do PDF</h3>
                      <Link href="/curriculo">
                        <Button size="sm" className="gap-1.5 text-xs font-bold bg-[var(--color-primary)] text-white border-none h-8 px-3">
                          <Download className="w-3 h-3" /> Baixar PDF
                        </Button>
                      </Link>
                    </div>
                    <CurriculoPreview dados={cvData} />
                  </div>
                )}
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
