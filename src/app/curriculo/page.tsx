"use client"

import * as React from "react"
import Link from "next/link"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { ArrowLeft, Download, FileText, Bot, X, MoreHorizontal, Sparkles } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { db } from "@/servicos/firebase"
import { doc, getDoc } from "firebase/firestore"

export default function Curriculo() {
  const { user } = useAuth()
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [showDicas, setShowDicas] = React.useState(false)
  const [navExpanded, setNavExpanded] = React.useState(false)
  const [dicaText, setDicaText] = React.useState<string[]>([])
  const [loadingDica, setLoadingDica] = React.useState(false)

  const handleDownloadPDF = async () => {
    setNavExpanded(false)
    setIsGenerating(true)
    try {
      const html2pdfModule = await import('html2pdf.js');
      const html2pdf = html2pdfModule.default || html2pdfModule;
      const element = document.getElementById('cv-element')
      const opt = {
        margin: 5,
        filename: `Curriculo_Jovem_Aprendiz_${user?.displayName?.replace(/\s+/g, '_') || 'EA'}.pdf`,
        image: { type: 'jpeg' as const, quality: 1 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
      }
      await html2pdf().set(opt).from(element!).save()
    } catch(e) {
      console.error("Erro ao gerar PDF:", e)
      // Fallback em caso de falha da biblioteca:
      window.print()
    } finally {
      setIsGenerating(false)
    }
  }

  const [cvData, setCvData] = React.useState({
    nome: "",
    email: "",
    telefone: "",
    cidade: "",
    resumo: "",
    escolaridade: {
      instituicao: "",
      curso: "",
      status: "",
      conclusao: ""
    },
    habilidades: [] as string[],
    areasInteresse: [] as string[]
  })

  React.useEffect(() => {
    if (user && db) {
      setCvData(prev => ({ ...prev, nome: user.displayName || "", email: user.email || "" }))
      getDoc(doc(db, "curriculos", user.uid)).then(d => {
        if(d.exists()) {
          const data = d.data()
          setCvData(prev => ({
            ...prev,
            resumo: data.resumo || "",
            cidade: data.cidade || "",
            telefone: data.telefone || "",
            escolaridade: {
              instituicao: data.instituicao || "",
              curso: data.curso || "",
              status: data.status || "",
              conclusao: data.conclusao || ""
            },
            habilidades: data.habilidades ? (Array.isArray(data.habilidades) ? data.habilidades : data.habilidades.split(",").map((s:string) => s.trim()).filter(Boolean)) : [],
            areasInteresse: data.areasInteresse || []
          }))
        }
      })
    }
  }, [user])

  const handleOpenDicas = async () => {
    setShowDicas(true)
    setNavExpanded(false)
    if (dicaText.length > 0) return
    setLoadingDica(true)
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Sou um jovem em busca do primeiro emprego. Meu currículo tem: Objetivo: "${cvData.resumo || 'não preenchido'}", Escola: "${cvData.escolaridade.instituicao || 'não informada'}", Habilidades: "${cvData.habilidades.join(', ') || 'nenhuma'}". Me dê 3 dicas práticas curtinhas (1-2 linhas cada) para melhorar meu currículo e aumentar minhas chances. Responda em português brasileiro, de forma empática e encorajadora.`
            }]
          }]
        })
      })
      const json = await res.json()
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || ""
      const lines = text.split('\n').filter((l: string) => l.trim().length > 10).slice(0, 4)
      setDicaText(lines.length > 0 ? lines : [
        "✅ Preencha seu Objetivo Profissional com entusiasmo — mostre por que você quer essa oportunidade!",
        "📚 Coloque o nome da sua escola e o ano de conclusão. Isso mostra compromisso.",
        "💡 Adicione habilidades como 'Pacote Office', 'Boa Comunicação' ou 'Trabalho em Equipe' — são muito valorizadas!"
      ])
    } catch {
      setDicaText([
        "✅ Preencha seu Objetivo Profissional com entusiasmo — mostre por que você quer essa oportunidade!",
        "📚 Coloque o nome da sua escola e o ano de conclusão. Isso mostra compromisso.",
        "💡 Adicione habilidades como 'Pacote Office', 'Boa Comunicação' ou 'Trabalho em Equipe' — são muito valorizadas!"
      ])
    } finally {
      setLoadingDica(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-8 pb-32 px-4">
      {/* Mini Navbar colapsável - lado esquerdo fixo */}
      <div className="fixed top-1/2 left-4 -translate-y-1/2 z-[200] print:hidden">
        <AnimatePresence>
          {navExpanded && (
            <motion.div
              initial={{ opacity: 0, x: -20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.9 }}
              className="mb-3 flex flex-col gap-2 items-start"
            >
              <Link href="/perfil">
                <button className="flex items-center gap-2 bg-[var(--background)] border border-[var(--border-color)] shadow-lg rounded-2xl px-4 py-3 text-sm font-bold text-[var(--foreground)] hover:border-[var(--color-primary)] transition-all whitespace-nowrap">
                  <ArrowLeft className="w-4 h-4" /> Voltar ao Perfil
                </button>
              </Link>
              <button
                onClick={handleOpenDicas}
                className="flex items-center gap-2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 shadow-lg rounded-2xl px-4 py-3 text-sm font-bold text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 transition-all whitespace-nowrap"
              >
                <Bot className="w-4 h-4" /> Dicas da IA
              </button>
              <button
                onClick={handleDownloadPDF}
                disabled={isGenerating}
                className="flex items-center gap-2 bg-[var(--color-accent)] shadow-lg rounded-2xl px-4 py-3 text-sm font-bold text-white hover:bg-[var(--color-accent)]/90 transition-all whitespace-nowrap disabled:opacity-60"
              >
                <Download className="w-4 h-4" /> {isGenerating ? "Gerando..." : "Baixar PDF"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setNavExpanded(v => !v)}
          className={`w-12 h-12 rounded-2xl shadow-xl flex items-center justify-center transition-all ${navExpanded ? 'bg-[var(--color-primary)] text-white rotate-90' : 'bg-[var(--background)] border border-[var(--border-color)] text-[var(--foreground)] hover:border-[var(--color-primary)]'}`}
        >
          {navExpanded ? <X className="w-5 h-5" /> : <MoreHorizontal className="w-5 h-5" />}
        </button>
      </div>

      {/* Dicas da IA Modal */}
      <AnimatePresence>
        {showDicas && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-[var(--surface)] p-8 rounded-3xl max-w-lg w-full shadow-2xl border border-[var(--border-color)] relative">
              <button onClick={() => setShowDicas(false)} className="absolute top-4 right-4 p-2 bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 transition-colors">
                <X className="w-5 h-5 text-[var(--foreground)]" />
              </button>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-[var(--foreground)]">Apre IA - Dicas Personalizadas</h3>
                  <p className="text-sm text-[var(--color-neutral-base)]">Análise do seu currículo atual</p>
                </div>
              </div>
              {loadingDica ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
                  <span className="ml-3 text-[var(--color-neutral-base)] font-medium">Analisando seu currículo...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {dicaText.map((dica, i) => (
                    <div key={i} className="p-4 bg-[var(--background)] rounded-2xl border border-[var(--border-color)]">
                      <p className="text-sm text-[var(--foreground)] leading-relaxed">{dica}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* A4 Paper */}
      <div id="cv-element" className="max-w-[210mm] min-h-[297mm] mx-auto bg-white text-black p-10 md:p-14 shadow-2xl rounded-sm print:shadow-none print:m-0 print:p-0 print:w-full print:border-0 print:rounded-none box-border border border-[var(--border-color)] relative z-0">

        {/* Header */}
        <div className="border-b-2 border-slate-800 pb-6 mb-6">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight uppercase">{cvData.nome || "Nome do Candidato"}</h1>
          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-slate-700 text-sm">
            {cvData.cidade && <><span>{cvData.cidade}</span><span>•</span></>}
            {cvData.telefone && !cvData.telefone.includes("LGPD") && <><span>{cvData.telefone}</span><span>•</span></>}
            {cvData.email && <span>{cvData.email}</span>}
          </div>
          {!cvData.telefone && !cvData.cidade && (
            <p className="text-slate-500 text-xs mt-2 italic">Contato disponível na plataforma Emprega Aprendiz (LGPD)</p>
          )}
        </div>

        {/* Objetivo */}
        {cvData.resumo && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 uppercase tracking-widest mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-500" /> Objetivo Profissional
            </h2>
            <p className="text-slate-700 leading-relaxed text-sm text-justify">{cvData.resumo}</p>
          </div>
        )}

        {/* Formação */}
        {(cvData.escolaridade.instituicao || cvData.escolaridade.curso) && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">
              Formação Acadêmica
            </h2>
            <div className="pl-4 border-l-2 border-slate-300 relative">
              <div className="absolute w-3 h-3 bg-slate-800 rounded-full -left-[7px] top-1"></div>
              <h3 className="font-bold text-slate-900">{cvData.escolaridade.curso}{cvData.escolaridade.status ? ` — ${cvData.escolaridade.status}` : ""}</h3>
              {cvData.escolaridade.instituicao && <p className="text-slate-700 text-sm font-medium mt-1">{cvData.escolaridade.instituicao}</p>}
              {cvData.escolaridade.conclusao && <p className="text-slate-500 text-xs mt-1">Previsão de conclusão: {cvData.escolaridade.conclusao}</p>}
            </div>
          </div>
        )}

        {/* Experiência */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-800 uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">
            Experiência Jovem Aprendiz / Vivência
          </h2>
          <p className="text-slate-600 text-sm italic mb-2">Em busca da primeira experiência profissional regulamentada.</p>
          <div className="pl-4 border-l-2 border-slate-200 relative">
            <div className="absolute w-3 h-3 bg-slate-400 rounded-full -left-[7px] top-1"></div>
            <h3 className="font-bold text-slate-800 text-sm">Projetos Escolares e Extracurriculares</h3>
            <ul className="list-disc list-inside mt-2 space-y-1 text-slate-700 text-sm">
              <li>Participação ativa em feiras de ciências e projetos acadêmicos da escola.</li>
              <li>Apoio na organização de eventos da comunidade.</li>
            </ul>
          </div>
        </div>

        {/* Habilidades */}
        {cvData.habilidades.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">
              Habilidades e Competências
            </h2>
            <div className="flex flex-wrap gap-2">
              {cvData.habilidades.map((hab, i) => (
                <span key={i} className="px-3 py-1 bg-slate-100 text-slate-800 rounded-sm text-xs font-semibold uppercase tracking-wide border border-slate-200">
                  {hab}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Áreas de Interesse */}
        {cvData.areasInteresse.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">
              Áreas de Interesse
            </h2>
            <div className="flex flex-wrap gap-2">
              {cvData.areasInteresse.map((area, i) => (
                <span key={i} className="px-3 py-1 bg-blue-50 text-blue-800 rounded-sm text-xs font-semibold uppercase tracking-wide border border-blue-200">
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}

      </div>

      <style jsx global>{`
        @media print {
          body { background-color: white !important; }
          @page { size: A4; margin: 0; }
        }
      `}</style>
    </div>
  )
}
