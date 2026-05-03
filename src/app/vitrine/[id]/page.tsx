"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import { buscarTalentoPorId } from "@/servicos/talentos"
import { CurriculoData } from "@/servicos/curriculo"
import { verificarDesbloqueio, desbloquearContato, registrarVisualizacao } from "@/servicos/interacoes"
import { motion } from "framer-motion"
import { ArrowLeft, MapPin, Star, Phone, Mail, FileText, Lock, CheckCircle2, User, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import Link from "next/link"

export default function TalentoDetalhesPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user, userType, loading: loadingAuth } = useAuth()
  
  const [talento, setTalento] = React.useState<CurriculoData | null>(null)
  const [desbloqueado, setDesbloqueado] = React.useState(false)
  const [loadingDados, setLoadingDados] = React.useState(true)
  const [desbloqueando, setDesbloqueando] = React.useState(false)
  const [isGenerating, setIsGenerating] = React.useState(false)

  React.useEffect(() => {
    if (loadingAuth) return;

    // Removido o redirect para 'jovem' para que eles vejam a mensagem de acesso restrito unificada

    const carregarDados = async () => {
      setLoadingDados(true)
      try {
        const data = await buscarTalentoPorId(id as string)
        setTalento(data)
        
        if (data && user && userType === "empresa") {
          // Registra visualização
          await registrarVisualizacao(user.uid, id as string)
          
          // Verifica se já desbloqueou
          const unlockInfo = await verificarDesbloqueio(user.uid, id as string)
          setDesbloqueado(unlockInfo)
        } else {
          // Reset de segurança: Garante que visitantes ou jovens não vejam dados de uma sessão anterior
          setDesbloqueado(false)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoadingDados(false)
      }
    }

    carregarDados()
  }, [id, user, userType, loadingAuth, router])

  const handleDesbloquear = async () => {
    if (!user || userType !== "empresa") {
      router.push("/entrar/empresa")
      return
    }
    
    setDesbloqueando(true)
    try {
      const success = await desbloquearContato(user.uid, id as string)
      if (success) {
        setDesbloqueado(true)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setDesbloqueando(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!talento) return
    
    setIsGenerating(true)
    try {
      const { pdf } = await import("@react-pdf/renderer")
      const { CurriculoPDF } = await import("@/components/curriculo/CurriculoPDF")

      const doc = React.createElement(CurriculoPDF, { dados: talento })
      const blob = await pdf(doc as any).toBlob()

      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `Curriculo_${talento.nomeCompleto?.replace(/\s+/g, "_") || "Emprega_Aprendiz"}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error("Erro ao gerar PDF:", e)
      alert("Erro ao gerar PDF. Tente novamente.")
    } finally {
      setIsGenerating(false)
    }
  }

  if (loadingAuth || loadingDados) {
    return (
      <div className="min-h-screen pt-24 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
      </div>
    )
  }

  if (!talento) {
    return (
      <div className="min-h-screen pt-24 text-center">
        <h1 className="text-2xl font-bold mb-4">Talento não encontrado</h1>
        <Link href="/vitrine">
          <Button variant="outline">Voltar para a Vitrine</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-4xl mx-auto">
      <Link href="/vitrine" className="inline-flex items-center gap-2 text-slate-500 hover:text-[var(--color-primary)] mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar para Vitrine</span>
      </Link>

      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-3xl p-8 shadow-sm mb-8 relative overflow-hidden">
        {/* Banner de fundo sutil */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-[var(--color-primary)]/10 to-[var(--color-accent)]/10" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start pt-8">
          <div className="w-32 h-32 rounded-3xl bg-white dark:bg-slate-800 shadow-lg flex items-center justify-center shrink-0 overflow-hidden border-4 border-white dark:border-slate-800 relative group">
            {talento.fotoPerfil && talento.mostrarFotoNaVitrine ? (
              <img src={talento.fotoPerfil} alt={talento.nomeCompleto} className="w-full h-full object-cover" />
            ) : (
              <User className="w-16 h-16 text-slate-300" />
            )}
          </div>
          
          <div className="flex-1">
            <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">
              {talento.nomeCompleto}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-[var(--color-neutral-base)] mb-4">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4"/> {talento.cidade}</span>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-6">
              {talento.areasInteresse.map((area, i) => (
                <span key={i} className="py-1 px-3 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium text-sm">
                  {area}
                </span>
              ))}
            </div>

            {talento.resumo && (
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-2">Sobre Mim</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{talento.resumo}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Habilidades */}
          {talento.habilidades.length > 0 && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-3xl p-6">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-[var(--color-primary)]" />
                Habilidades
              </h3>
              <div className="flex flex-wrap gap-2">
                {talento.habilidades.map((hab, i) => (
                  <span key={i} className="py-1 px-3 border border-slate-200 dark:border-slate-700 rounded-full text-slate-600 dark:text-slate-300">
                    {hab}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Experiências e Cursos ficariam aqui (se houver) */}
          {talento.experiencias.length > 0 && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-3xl p-6">
              <h3 className="font-bold text-lg mb-4">Experiência</h3>
              <div className="space-y-4">
                {talento.experiencias.map((exp, i) => (
                  <div key={i} className="border-l-2 border-[var(--color-primary)] pl-4 py-1">
                    <h4 className="font-bold">{exp.titulo}</h4>
                    <p className="text-sm text-slate-500">{exp.local} • {exp.periodo}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-1">
          {/* Card de Contato */}
          <div className="bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20 rounded-3xl p-6 sticky top-24">
            <h3 className="font-bold text-lg mb-6">Informações de Contato</h3>
            
            {desbloqueado ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-[var(--color-primary)]" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Telefone</p>
                    <a href={`https://wa.me/55${talento.telefone?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-[var(--color-primary)] hover:underline block">{talento.telefone}</a>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-[var(--color-primary)]" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">E-mail</p>
                    <a href={`mailto:${talento.email}`} className="font-medium break-all hover:text-[var(--color-primary)] hover:underline block" title={talento.email}>{talento.email}</a>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[var(--color-primary)]/10">
                  <Button 
                    className="w-full gap-2" 
                    onClick={handleDownloadPDF}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Gerando...</>
                    ) : (
                      <><FileText className="w-4 h-4" /> Baixar Currículo</>
                    )}
                  </Button>
                </div>
              </div>
            ) : !user ? (
              <div className="text-center py-6">
                <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-orange-500/10 border border-orange-100 dark:border-orange-900/30">
                  <Lock className="w-10 h-10 text-orange-500" />
                </div>
                <h4 className="font-display font-black text-xl text-[var(--foreground)] mb-3">Informações Privadas</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                  Para proteger a privacidade dos nossos jovens, o contato e o currículo completo são visíveis apenas para <strong>Empresas Parceiras</strong>.
                </p>
                <div className="space-y-3">
                  <Link href="/entrar/empresa" className="block w-full">
                    <Button className="w-full h-14 text-base shadow-xl shadow-orange-500/20 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-none rounded-2xl font-bold">
                      Entrar como Empresa
                    </Button>
                  </Link>
                  <p className="text-[10px] text-slate-400 font-medium">Ainda não é parceiro? <Link href="/cadastro" className="text-[var(--color-primary)] hover:underline">Cadastre sua empresa</Link></p>
                </div>
              </div>
            ) : userType !== "empresa" ? (
              <div className="text-center py-6">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                  <User className="w-10 h-10 text-slate-400" />
                </div>
                <h4 className="font-display font-black text-xl text-[var(--foreground)] mb-3">Visão do Candidato</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Como você está logado como <strong>Jovem</strong>, você não pode ver os dados de contato de outros candidatos.
                </p>
                <Link href="/perfil" className="block w-full">
                  <Button variant="outline" className="w-full h-14 rounded-2xl border-slate-200 dark:border-slate-700">
                    Voltar para Meu Perfil
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <Lock className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Desbloqueie este perfil para ter acesso ao telefone, e-mail e currículo completo em PDF.
                </p>
                <Button 
                  onClick={handleDesbloquear} 
                  disabled={desbloqueando}
                  className="w-full py-6 text-base shadow-lg shadow-[var(--color-primary)]/20"
                >
                  {desbloqueando ? "Desbloqueando..." : "Desbloquear Contato"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
