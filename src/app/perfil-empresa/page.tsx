"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { motion, AnimatePresence } from "framer-motion"
import { Building2, Edit3, Loader2, ArrowRight, Save, MapPin, Mail, Phone, FileText, CheckCircle2, LayoutDashboard, ChevronDown, Briefcase } from "lucide-react"
import { db, storage } from "@/servicos/firebase"
import imageCompression from 'browser-image-compression'
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { buscarEmpresaPorId, atualizarEmpresa, Empresa } from "@/servicos/empresas"
import { buscarVagasPorEmpresa, buscarInteressesPorVaga } from "@/servicos/vagas"

// Extrai Magic Bytes para validação real do arquivo no frontend (antes de enviar ao storage)
async function validateImageMagicBytes(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = function(e) {
      if (e.target?.readyState === FileReader.DONE) {
        const arr = new Uint8Array(e.target.result as ArrayBuffer).subarray(0, 4);
        let header = "";
        for(let i = 0; i < arr.length; i++) {
           header += arr[i].toString(16);
        }
        
        // JPEG: ffd8ffe0, ffd8ffe1, ffd8ffe2, ffd8ffe3, ffd8ffe8
        // PNG: 89504e47
        // WEBP: 52494646 (starts with RIFF, then WEBP)
        if (header.startsWith("ffd8")) resolve(true);
        else if (header.startsWith("89504e47")) resolve(true);
        else if (header.startsWith("52494646")) resolve(true);
        else resolve(false);
      }
    };
    reader.readAsArrayBuffer(file.slice(0, 4));
  });
}

const FAQ_EMPRESA = [
  { p: "Qual a diferença de carga horária entre Jovem Aprendiz e Estágio?", r: "O Jovem Aprendiz atua de 4 a 6 horas diárias (8h se já concluiu o ensino médio). O Estágio tem carga de 4 ou 6 horas diárias (máximo 30h semanais)." },
  { p: "Posso exigir experiência para Jovem Aprendiz?", r: "Por ser focado normalmente no primeiro emprego, não se pode exigir experiência profissional prévia para aprendizes segundo a lei." },
  { p: "Há limitação de idade?", r: "Sim. O Jovem Aprendiz precisa ter de 14 a 24 anos incompletos. Para Estágio, é necessário no mínimo 16 anos (sem teto máximo de idade)." },
  { p: "O que significa \"Pré-selecionado\"?", r: "Quando você marca um candidato como \"Pré-selecionado\", os dados de contato dele (e-mail e telefone) são desbloqueados para você. Isso significa que você aprovou o currículo e quer entrar em contato para dar continuidade ao processo — como uma conversa inicial ou chamada para entrevista presencial." },
  { p: "Como publico uma vaga?", r: "No painel da empresa, clique em \"Minhas Vagas\" e depois em \"+ Nova Vaga\". Preencha os campos obrigatórios e clique em \"Publicar\". A vaga fica imediatamente visível para os jovens." },
  { p: "Como funciona o processo de candidatura?", r: "Os jovens encontram sua vaga na plataforma e se candidatam com um clique. Você recebe uma notificação e pode visualizar o perfil e currículo de cada candidato no painel." },
  { p: "Como entro em contato com um candidato?", r: "Após marcar o candidato como \"Pré-selecionado\", o e-mail e telefone dele ficam visíveis no card. O contato acontece fora da plataforma — por telefone, WhatsApp ou e-mail." },
  { p: "Posso editar uma vaga após publicar?", r: "Sim! Acesse \"Minhas Vagas\", clique em \"Editar\" na vaga desejada e faça as alterações necessárias. Vagas encerradas não podem ser editadas." },
  { p: "Como funciona a ativação da minha conta?", r: "Após o cadastro, enviamos uma senha de ativação para o seu e-mail corporativo. Insira essa senha na tela de ativação para liberar o acesso completo ao painel." },
  { p: "O que acontece se eu excluir uma vaga?", r: "A vaga é encerrada e fica no histórico. Os candidatos que já se inscreveram são notificados que a vaga foi encerrada. Esta ação não pode ser desfeita." },
  { p: "Como atualizo o perfil da minha empresa?", r: "Acesse \"Meu Perfil Empresa\" pelo menu lateral. Você pode atualizar logo, telefone e descrição da empresa. O e-mail corporativo não pode ser alterado após o cadastro." }
];

function FaqAccordion({ pergunta, resposta }: { pergunta: string, resposta: string }) {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <div className="border border-[var(--border-color)] rounded-2xl bg-[var(--background)] overflow-hidden">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full text-left p-4 md:p-5 flex items-center justify-between font-bold text-[var(--foreground)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      >
        <span>{pergunta}</span>
        <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? "rotate-180 text-[var(--color-accent)]" : "text-[var(--color-neutral-base)]"}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
             <div className="p-4 md:p-5 pt-0 text-[var(--color-neutral-base)] text-sm md:text-base leading-relaxed border-t border-[var(--border-color)] mt-2 bg-black/5 dark:bg-white/5">
                {resposta}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function PerfilEmpresa() {
  const router = useRouter()
  const { user, userType, loading: authLoading } = useAuth()
  
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  
  const [empresa, setEmpresa] = React.useState<Empresa | null>(null)
  const [loading, setLoading] = React.useState(true)
  
  // Forms state
  const [telefone, setTelefone] = React.useState("")
  const [descricao, setDescricao] = React.useState("")
  
  const [isUploadingFoto, setIsUploadingFoto] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState("")
  
  // Stats
  const [metricas, setMetricas] = React.useState({
    vagasAtivas: 0,
    totalCandidaturas: 0,
    candidatosPreSelecionados: 0
  })

  // Has changes
  const hasChanges = empresa && (telefone !== (empresa.telefone || "") || descricao !== (empresa.descricao || ""));

  React.useEffect(() => {
    if (authLoading) return

    if (!user) {
      router.push("/entrar")
      return
    }

    if (userType === "jovem") {
      router.push("/perfil")
      return
    }

    const loadData = async () => {
      try {
        const emp = await buscarEmpresaPorId(user.uid)
        
        if (!emp) {
            router.push("/entrar/empresa")
            return
        }

        if (emp.status === "pendente") {
            router.push("/ativar-empresa")
            return
        }
        
        if (emp.status === "suspenso") {
            alert("A conta da sua empresa está suspensa. Entre em contato com o suporte.")
            router.push("/")
            return
        }

        setEmpresa(emp)
        setTelefone(emp.telefone || "")
        setDescricao(emp.descricao || "")

        // Carregar stats
        const vagas = await buscarVagasPorEmpresa(user.uid)
        let totalCand = 0
        let preCand = 0
        for (const v of vagas) {
          const interesses = await buscarInteressesPorVaga(v.id)
          totalCand += interesses.length
          preCand += interesses.filter(i => i.status === "pre_selecionado").length
        }
        setMetricas({
          vagasAtivas: vagas.filter(v => v.status === "ativa").length,
          totalCandidaturas: totalCand,
          candidatosPreSelecionados: preCand
        })

      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user, userType, authLoading, router])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user || !storage) return

    // Limit to 2MB
    if (file.size > 2 * 1024 * 1024) {
      alert("A imagem deve ter no máximo 2MB.")
      return
    }

    try {
      setIsUploadingFoto(true)
      
      const isValid = await validateImageMagicBytes(file)
      if (!isValid) {
        alert("O formato de arquivo é inválido ou está corrompido.")
        setIsUploadingFoto(false)
        return
      }

      // Redimensionar para 400x400
      const options = {
        maxSizeMB: 0.2, // ~200kb
        maxWidthOrHeight: 400,
        useWebWorker: true,
        fileType: "image/webp"
      }
      
      const compressedFile = await imageCompression(file, options)
      
      const storageRef = ref(storage, `empresas/${user.uid}/logo.webp`)
      await uploadBytes(storageRef, compressedFile)
      
      const downloadURL = await getDownloadURL(storageRef)
      
      await atualizarEmpresa(user.uid, { logoUrl: downloadURL })
      
      setEmpresa(prev => prev ? { ...prev, logoUrl: downloadURL } : prev)
      
    } catch (error) {
      console.error("Erro ao fazer upload da imagem", error)
      alert("Houve um erro ao atualizar a logo. Tente novamente.")
    } finally {
      setIsUploadingFoto(false)
    }
  }

  const handleSave = async () => {
    if (!user || !hasChanges) return
    
    // Validate phone (simple local regex length check)
    const justNumbers = telefone.replace(/\D/g, "")
    if (telefone && justNumbers.length < 10) {
      alert("Por favor, informe um telefone válido com DDD.")
      return
    }

    setSaving(true)
    try {
      await atualizarEmpresa(user.uid, {
        telefone,
        descricao
      })
      setEmpresa(prev => prev ? { ...prev, telefone, descricao } : prev)
      setFeedback("Dados atualizados com sucesso!")
      setTimeout(() => setFeedback(""), 3000)
    } catch (e) {
      alert("Erro ao salvar os dados.")
    } finally {
      setSaving(false)
    }
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
         <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-20 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Banner Identidade */}
        <div className="relative overflow-hidden p-8 md:p-10 glass-panel rounded-[2.5rem] border border-[var(--border-color)] shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-900">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[var(--color-accent)]/10 to-transparent rounded-full blur-3xl"></div>
          
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
            <div className="relative group cursor-pointer shrink-0" onClick={() => fileInputRef.current?.click()}>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/png, image/jpeg, image/jpg, image/webp" 
                onChange={handleImageUpload} 
              />
              <div className="w-28 h-28 md:w-32 md:h-32 rounded-[2rem] bg-gradient-to-tr from-[var(--color-accent)] to-[#f97316] p-1 shadow-xl">
                <div className="w-full h-full rounded-[1.8rem] bg-[var(--background)] flex items-center justify-center text-4xl font-display font-black text-[var(--foreground)] relative overflow-hidden">
                  {isUploadingFoto ? (
                    <Loader2 className="w-8 h-8 text-[var(--color-accent)] animate-spin" />
                  ) : empresa?.logoUrl ? (
                    <img src={empresa.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-12 h-12 text-[var(--color-accent)] opacity-50" />
                  )}
                  {!isUploadingFoto && (
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Edit3 className="w-6 h-6 text-white mb-1" />
                      <span className="text-[10px] text-white font-bold uppercase tracking-wider text-center px-2">Trocar Logo</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex-1 text-center md:text-left pt-2">
              <h1 className="text-3xl md:text-4xl font-black font-display text-[var(--foreground)] mb-2">
                {empresa?.razaoSocial}
              </h1>
              <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-[var(--color-neutral-base)] text-sm md:text-base font-medium">
                {empresa?.segmento && (
                   <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {empresa.segmento}</span>
                )}
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {empresa?.cidade} · {empresa?.estado}</span>
              </div>
              
              {empresa?.website && (
                 <a href={empresa.website.startsWith('http') ? empresa.website : `https://${empresa.website}`} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm font-bold text-[var(--color-accent)] hover:underline">
                   Acessar Site Institucional
                 </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* Contato & Descrição */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)]">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-6 border-b border-[var(--border-color)] pb-4">
                <FileText className="w-5 h-5 text-[var(--color-accent)]" /> 
                Informações da Conta
              </h2>

              <div className="space-y-6">
                 <div>
                   <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] block mb-2">E-mail Corporativo</label>
                   <div className="relative">
                      <Mail className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-neutral-base)]" />
                      <input 
                        type="email" 
                        value={empresa?.emailCorporativo} 
                        readOnly 
                        className="w-full h-12 pl-12 pr-4 rounded-xl border border-[var(--border-color)] bg-black/5 dark:bg-white/5 text-[var(--color-neutral-base)] cursor-not-allowed outline-none"
                      />
                   </div>
                   <p className="text-xs text-[var(--color-neutral-base)] opacity-80 mt-1.5">
                     O e-mail é o identificador único da sua empresa e não pode ser alterado por aqui. Em caso de mudança de CNPJ ou reestruturação, procure nosso suporte.
                   </p>
                 </div>

                 <div>
                   <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] block mb-2">Telefone de Contato</label>
                   <div className="relative">
                      <Phone className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-neutral-base)]" />
                      <input 
                        type="tel" 
                        value={telefone} 
                        onChange={(e) => setTelefone(e.target.value)}
                        className="w-full h-12 pl-12 pr-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] focus:border-[var(--color-accent)] transition-colors outline-none"
                        placeholder="(00) 00000-0000"
                      />
                   </div>
                 </div>

                 <div>
                   <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] block mb-2">Sobre a Empresa (Apresentação)</label>
                   <textarea 
                     value={descricao}
                     onChange={(e) => setDescricao(e.target.value)}
                     maxLength={500}
                     placeholder="Apresente sua empresa para os Jovens Aprendizes. Fale sobre a cultura, ambiente e propósito."
                     className="w-full p-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] focus:border-[var(--color-accent)] transition-colors outline-none h-32 resize-none"
                   />
                   <div className="text-xs font-medium text-right mt-1 text-[var(--color-neutral-base)]">
                     {descricao.length} / 500
                   </div>
                 </div>

                 {(hasChanges || feedback) && (
                   <div className="flex items-center justify-between pt-2">
                     <span className="text-sm font-bold text-emerald-500 animate-pulse">{feedback}</span>
                     <Button onClick={handleSave} disabled={saving} className="bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white border-none gap-2 px-6">
                       <Save className="w-4 h-4" /> {saving ? "Salvando..." : "Salvar Alterações"}
                     </Button>
                   </div>
                 )}
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            {/* MAIN CTA */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel p-6 rounded-3xl border border-[var(--color-accent)]/30 bg-gradient-to-b from-[var(--color-accent)]/10 to-transparent shadow-lg text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center mb-4 shadow-xl shadow-[var(--color-accent)]/20">
                <LayoutDashboard className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-bold text-[var(--foreground)] mb-2">Painel da Empresa</h3>
              <p className="text-[var(--color-neutral-base)] text-sm mb-6 leading-relaxed font-medium">
                Gerencie suas vagas ativas, visualize currículos recebidos e gerencie o acompanhamento dos jovens pré-selecionados para entrevista.
              </p>
              <Link href="/menu-empresa" className="w-full">
                <Button className="w-full h-14 bg-[var(--color-accent)] hover:bg-[var(--color-accent)]/90 text-white font-bold gap-2 text-base">
                  Acessar Painel <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </motion.div>

            {/* Stats Rápicos (Readonly) */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 rounded-3xl border border-[var(--border-color)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-5">Engajamento Atual</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                     <Briefcase className="w-4 h-4 text-blue-500" /> Vagas Ativas
                   </div>
                   <span className="font-bold">{metricas.vagasAtivas}</span>
                </div>
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                     <Mail className="w-4 h-4 text-purple-500" /> Candidaturas Recebidas
                   </div>
                   <span className="font-bold">{metricas.totalCandidaturas}</span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4 mt-2">
                   <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                     <CheckCircle2 className="w-4 h-4" /> Pré-selecionados
                   </div>
                   <span className="font-bold text-emerald-600 dark:text-emerald-400">{metricas.candidatosPreSelecionados}</span>
                </div>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Seção FAQ */}
        <div className="mt-16 pt-8 border-t border-[var(--border-color)]">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Perguntas Frequentes</h2>
            <p className="text-[var(--color-neutral-base)] mt-2">Dúvidas sobre como gerenciar as vagas e processos.</p>
          </div>
          <div className="max-w-3xl mx-auto space-y-3">
             {FAQ_EMPRESA.map((faq, i) => (
                <FaqAccordion key={i} pergunta={faq.p} resposta={faq.r} />
             ))}
          </div>
        </div>

      </div>
    </div>
  )
}
