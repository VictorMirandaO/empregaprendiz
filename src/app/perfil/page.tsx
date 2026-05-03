"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { motion, AnimatePresence } from "framer-motion"
import { FileText, MapPin, Briefcase, Edit3, HeartHandshake, CheckCircle2, ShieldAlert, Bot, MailWarning, Heart, Clock, Download, Loader2, Eye, EyeOff, Sparkles } from "lucide-react"
import { db, storage } from "@/servicos/firebase"
import imageCompression from 'browser-image-compression'
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { doc, getDoc } from "firebase/firestore"
import { deleteUser, sendEmailVerification } from "firebase/auth"

import { CurriculoEditor } from "@/components/curriculo/CurriculoEditor"
import { CurriculoPreview } from "@/components/curriculo/CurriculoPreview"
import { CurriculoData, CURRICULO_VAZIO, carregarCurriculo, calcularProgresso } from "@/servicos/curriculo"

// Gera uma cor consistente baseada no nome (para o gradiente do avatar)
function getAvatarGradient(nome: string) {
  const gradients = [
    "from-blue-400 to-indigo-600",
    "from-emerald-400 to-teal-600",
    "from-orange-400 to-red-500",
    "from-purple-400 to-pink-600",
    "from-cyan-400 to-blue-500",
    "from-rose-400 to-pink-500",
    "from-amber-400 to-orange-500",
    "from-green-400 to-emerald-600",
  ]
  const index = (nome?.charCodeAt(0) || 0) % gradients.length
  return gradients[index]
}

export default function Perfil() {
  const router = useRouter()
  const { user, logOut, updateUserPhotoUrl } = useAuth()
  
  const [showLogoutMsg, setShowLogoutMsg] = React.useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState("geral")
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [isUploadingFoto, setIsUploadingFoto] = React.useState(false)
  
  const [cvData, setCvData] = React.useState<CurriculoData>(CURRICULO_VAZIO)

  const [showPreview, setShowPreview] = React.useState(false)

  React.useEffect(() => {
    if (user === null && !showLogoutMsg) {
      router.push("/")
    }
  }, [user, router, showLogoutMsg])

  React.useEffect(() => {
    if (user && db) {
      carregarCurriculo(user.uid).then(data => {
        if (data) {
          const updatedData = {
            ...data,
            nomeCompleto: data.nomeCompleto || user.displayName || "",
            email: data.email || user.email || "",
          }
          
          // Sincroniza foto se faltar no doc mas tiver no Auth
          if (!data.fotoPerfil && user.photoURL) {
            updatedData.fotoPerfil = user.photoURL
            // Salva silenciosamente
            import("@/servicos/curriculo").then(({ salvarCurriculo }) => {
              salvarCurriculo(user.uid, updatedData)
            })
          }
          
          setCvData(updatedData)
        } else {
          setCvData(prev => ({
            ...prev,
            nomeCompleto: user.displayName || "",
            email: user.email || "",
          }))
        }
      })


    }
  }, [user])

  const updateCv = async (partial: Partial<CurriculoData>) => {
    if (!user) return
    const updated = { ...cvData, ...partial }
    setCvData(updated)
    try {
      const { salvarCurriculo } = await import("@/servicos/curriculo")
      await salvarCurriculo(user.uid, updated)
    } catch (e) {
      console.error("Erro ao salvar currículo:", e)
    }
  }

  const TABS = [
    { id: "geral", label: "Visão Geral", icon: UserIcon },
    { id: "curriculo", label: "Meu Currículo", icon: FileText }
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
      
      // Também salva no documento de currículo
      await updateCv({ fotoPerfil: downloadURL })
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
        <div className="flex overflow-x-auto hide-scrollbar gap-1.5 p-1 glass-panel rounded-xl md:rounded-2xl border border-[var(--border-color)] shadow-sm">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex-1 min-w-[120px] md:min-w-[140px] flex items-center justify-center gap-2 py-2.5 md:py-3 px-3 md:px-4 rounded-lg md:rounded-xl text-xs md:text-sm font-bold transition-colors ${
                  isActive ? "text-[var(--color-primary)]" : "text-[var(--color-neutral-base)] hover:text-[var(--foreground)]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-[var(--color-primary)]/10 dark:bg-[var(--color-primary)]/20 rounded-lg md:rounded-xl"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Contents */}
        <div className="mt-8">
          {activeTab === "geral" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              
              <div className="glass-panel p-5 md:p-8 rounded-2xl md:rounded-[2.5rem] border border-[var(--border-color)] shadow-sm bg-gradient-to-r from-emerald-500/5 to-transparent">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="flex-1 w-full">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-bold text-[var(--foreground)] text-base md:text-lg">Perfil do Aluno</h3>
                      <span className="text-emerald-500 font-black text-lg md:text-xl">{profileCompletion}%</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner mb-4">
                      <motion.div 
                        className="h-full bg-emerald-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${profileCompletion}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>
                    <p className="text-sm md:text-base text-[var(--color-neutral-base)] font-medium leading-tight">
                      Complete seus dados de currículo para destacar seu perfil para o RH.
                    </p>
                  </div>
                  {profileCompletion < 100 && (
                    <Button className="w-full sm:w-auto shrink-0 h-11 md:h-12 px-6 md:px-8 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 border-none" onClick={() => setActiveTab("curriculo")}>
                      Completar Perfil
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">

                {/* Card: Visibilidade + Foto */}
                <div className="glass-panel p-5 md:p-6 rounded-[2rem] border border-[var(--border-color)] flex flex-col gap-4">
                  <h4 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
                    <Eye className="w-4 h-4 text-[var(--color-primary)]" /> Visibilidade na Vitrine
                  </h4>

                  <div className="space-y-3">
                    {/* Toggle visível para empresas */}
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-black/5 dark:bg-white/5 transition-colors hover:bg-black/10 dark:hover:bg-white/10">
                      <div className="flex-1 pr-2">
                        <p className="text-sm font-bold text-[var(--foreground)]">Perfil público</p>
                        <p className="text-[10px] text-[var(--color-neutral-base)] leading-tight">
                          {cvData.visivelParaEmpresas ? "Empresas podem te encontrar" : "Perfil oculto para empresas"}
                        </p>
                      </div>
                      <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-all duration-300 shrink-0 ${cvData.visivelParaEmpresas ? "bg-emerald-500 shadow-lg shadow-emerald-500/20" : "bg-slate-300 dark:bg-slate-700"}`}
                        onClick={() => updateCv({ visivelParaEmpresas: !cvData.visivelParaEmpresas })}>
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-300 ${cvData.visivelParaEmpresas ? "left-6" : "left-1"}`} />
                      </div>
                    </div>

                    {/* Toggle foto */}
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-black/5 dark:bg-white/5 transition-colors hover:bg-black/10 dark:hover:bg-white/10">
                      <div className="flex-1 pr-2">
                        <p className="text-sm font-bold text-[var(--foreground)]">Mostrar Foto</p>
                        <p className="text-[10px] text-[var(--color-neutral-base)] leading-tight">
                          {cvData.mostrarFotoNaVitrine ? "Sua foto aparece no card" : "Avatar genérico exibido"}
                        </p>
                      </div>
                      <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-all duration-300 shrink-0 ${cvData.mostrarFotoNaVitrine ? "bg-blue-500 shadow-lg shadow-blue-500/20" : "bg-slate-300 dark:bg-slate-700"}`}
                        onClick={() => updateCv({ mostrarFotoNaVitrine: !cvData.mostrarFotoNaVitrine })}>
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-300 ${cvData.mostrarFotoNaVitrine ? "left-6" : "left-1"}`} />
                      </div>
                    </div>
                  </div>

                  <p className="text-[10px] text-[var(--color-neutral-base)] text-center font-medium">As alterações são salvas automaticamente</p>
                </div>

                {/* Card: Currículo */}
                <div className="glass-panel p-5 md:p-6 rounded-[2rem] border border-[var(--border-color)] flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-500" /> Meu Currículo
                    </h4>
                    <span className="text-emerald-500 font-black text-xs md:text-sm">{profileCompletion}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                    <motion.div className="h-full bg-emerald-500" initial={{ width: 0 }} animate={{ width: `${profileCompletion}%` }} transition={{ duration: 1, ease: "easeOut" }} />
                  </div>
                  <p className="text-xs text-[var(--color-neutral-base)] mb-4 flex-1 font-medium">
                    {profileCompletion < 100
                      ? "Complete seu perfil para aparecer em destaque para os recrutadores."
                      : "Parabéns! Seu currículo está completo. 🎉"}
                  </p>
                  <div className="flex gap-2">
                    <Button className="flex-1 h-11 text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/10 border-none rounded-xl" onClick={() => setActiveTab("curriculo")}>
                      {profileCompletion < 100 ? "Completar" : "Editar Dados"}
                    </Button>
                    <Link href="/curriculo">
                      <Button variant="outline" className="h-11 text-xs font-bold px-4 border-[var(--border-color)] rounded-xl">
                        <Download className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Card: Apre IA */}
                <div className="glass-panel p-5 md:p-6 rounded-[2rem] border border-[var(--color-primary)]/20 bg-gradient-to-t from-[var(--color-primary)]/5 to-transparent flex flex-col items-center text-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center mb-3">
                    <Bot className="w-7 h-7 text-[var(--color-primary)]" />
                  </div>
                  <h4 className="text-base font-bold text-[var(--foreground)] mb-1">Apre IA</h4>
                  <p className="text-[var(--color-neutral-base)] text-xs mb-4 font-medium leading-relaxed">Dicas de entrevista, direitos trabalhistas e mais — em segundos.</p>
                  <Link href="/assistente" className="w-full">
                    <Button className="w-full h-11 rounded-xl text-xs font-bold border-none bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90 shadow-lg shadow-[var(--color-primary)]/10">
                      Iniciar Bate-Papo
                    </Button>
                  </Link>
                </div>

              </div>

              {/* Profile Preview Section */}
              <div className="mt-8">
                <h3 className="text-xl font-bold text-[var(--foreground)] mb-6 flex items-center gap-2">
                   <Sparkles className="w-5 h-5 text-amber-500" /> Como as empresas te veem
                </h3>
                
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                  {/* Vitrine Card Preview */}
                  <div className="w-full md:w-[320px] shrink-0">
                    <div className="bg-[var(--surface)] border-2 border-[var(--color-primary)]/30 rounded-[2.5rem] p-6 shadow-2xl shadow-[var(--color-primary)]/10 relative overflow-hidden group">
                      <div className="absolute top-4 right-4 px-2 py-1 bg-amber-500 text-white text-[8px] font-black uppercase rounded-full tracking-wider z-10 shadow-sm animate-pulse">
                        Sua Vitrine
                      </div>
                      
                      <div className="flex items-start justify-between mb-4 md:mb-6">
                        <div className="relative">
                          <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br ${getAvatarGradient(cvData.nomeCompleto || "")} p-1 flex items-center justify-center text-white shadow-lg overflow-hidden ring-4 ring-white dark:ring-slate-900`}>
                            <div className="w-full h-full rounded-[12px] bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
                              {cvData.mostrarFotoNaVitrine && cvData.fotoPerfil ? (
                                <img src={cvData.fotoPerfil} alt="Avatar" className="w-full h-full object-cover" />
                              ) : (
                                <span className={`text-xl font-black bg-gradient-to-br ${getAvatarGradient(cvData.nomeCompleto || "")} bg-clip-text text-transparent`}>{(cvData.nomeCompleto || "A").charAt(0).toUpperCase()}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500">
                          <MapPin className="w-3 h-3" />
                          {cvData.cidade || "Sua Cidade"}
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-[var(--foreground)] mb-1 truncate">
                        {cvData.nomeCompleto || "Seu Nome Completo"}
                      </h3>
                      
                      <div className="flex flex-wrap gap-1.5 mb-4 h-6 overflow-hidden">
                        {(cvData.areasInteresse || []).length > 0 ? (
                          cvData.areasInteresse.slice(0, 2).map((area, i) => (
                            <span key={i} className="text-[10px] py-0.5 px-2.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold">
                              {area}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] py-0.5 px-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-medium italic">Suas áreas aparecerão aqui</span>
                        )}
                      </div>

                      <div className="h-12 mb-4 overflow-hidden">
                        <p className="text-xs text-[var(--color-neutral-base)] leading-relaxed line-clamp-3">
                          {cvData.resumo || "O resumo que você escrever no currículo aparecerá aqui para os recrutadores."}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-6 h-12 overflow-hidden items-start">
                        {(cvData.habilidades || []).length > 0 ? (
                          cvData.habilidades.slice(0, 6).map((hab, i) => (
                            <span key={i} className="text-[10px] py-0.5 px-2 border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)]">
                              {hab}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] py-0.5 px-2 border border-dashed border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)]/50">Suas habilidades</span>
                        )}
                      </div>

                      <div className="w-full h-12 rounded-2xl bg-[var(--color-primary)] text-white font-bold flex items-center justify-center shadow-md">
                        Ver Perfil Completo
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-4 pt-4">
                    <div className="glass-panel p-6 rounded-[2rem] border border-amber-500/20 bg-amber-500/5">
                      <h4 className="text-lg font-bold text-[var(--foreground)] mb-2 flex items-center gap-2">
                        💡 Dica de Ouro
                      </h4>
                      <p className="text-[var(--color-neutral-base)] text-sm leading-relaxed font-medium">
                        O card ao lado é exatamente como os recrutadores te veem na vitrine. 
                        <strong> Fotos nítidas</strong> e um <strong>resumo objetivo</strong> aumentam em até 3x as chances de ser notado.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                       <Button variant="outline" className="rounded-xl h-12 border-[var(--border-color)] px-6 font-bold" onClick={() => setActiveTab("curriculo")}>
                          Editar Card
                       </Button>
                       <Link href="/vitrine" className="flex-1 lg:flex-none">
                         <Button className="w-full rounded-xl h-12 px-6 font-bold bg-blue-500 dark:bg-slate-900 text-[var(--foreground)] border border-[var(--border-color)] hover:bg-slate-50 shadow-sm">
                            Ver na Vitrine Real
                         </Button>
                       </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Zona de Perigo */}
              <div className="glass-panel p-5 md:p-8 rounded-2xl md:rounded-[2.5rem] border border-red-500/20 bg-red-500/5 mt-8 transition-all">
                <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6">
                  <div className="w-12 h-12 rounded-xl md:rounded-2xl bg-red-500/10 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg md:text-xl font-bold text-red-600 dark:text-red-400 mb-2">Excluir Conta</h3>
                    <p className="text-[var(--color-neutral-base)] mb-6 font-medium text-xs md:text-sm leading-relaxed">
                      Respeitamos sua privacidade (LGPD). Ao excluir sua conta, todos os seus dados serão <strong>permanentemente apagados</strong>.
                    </p>
                    {!showDeleteConfirm ? (
                      <Button onClick={() => setShowDeleteConfirm(true)} variant="outline" className="w-full md:w-auto border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors h-11 px-6 font-bold text-sm rounded-xl">
                        Solicitar Exclusão Definitiva
                      </Button>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Button onClick={handleDeleteAccount} className="flex-1 md:flex-none bg-red-600 hover:bg-red-700 text-white font-bold h-11 px-6 border-none shadow-md rounded-xl">
                          Confirmar Exclusão
                        </Button>
                        <Button onClick={() => setShowDeleteConfirm(false)} variant="outline" className="flex-1 md:flex-none h-11 px-6 rounded-xl">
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
                <div className={`flex-1 min-w-0 glass-panel p-5 md:p-8 rounded-2xl md:rounded-[2.5rem] border border-[var(--border-color)] ${showPreview ? 'hidden lg:block' : ''}`}>
                  <div className="mb-6">
                    <h2 className="text-lg md:text-xl font-display font-bold text-[var(--foreground)] mb-1">Dados do Currículo</h2>
                    <p className="text-xs md:text-sm text-[var(--color-neutral-base)] font-medium">O PDF é gerado automaticamente com o que você digitar.</p>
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
