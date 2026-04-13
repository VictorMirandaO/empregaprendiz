"use client"

import * as React from "react"
import Link from "next/link"
import { useAuth } from "@/contextos/AuthContext"
import { Button } from "@/components/ui/Button"
import { ArrowLeft, Download, Bot, X, Sparkles, Loader2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { CurriculoPreview } from "@/components/curriculo/CurriculoPreview"
import { CurriculoData, CURRICULO_VAZIO, carregarCurriculo } from "@/servicos/curriculo"

export default function Curriculo() {
  const { user, userType } = useAuth()
  const [cvData, setCvData] = React.useState<CurriculoData>(CURRICULO_VAZIO)
  const [showDicas, setShowDicas] = React.useState(false)
  const [dicaText, setDicaText] = React.useState<string[]>([])
  const [loadingDica, setLoadingDica] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  const [isGenerating, setIsGenerating] = React.useState(false)

  React.useEffect(() => {
    if (userType === "empresa") {
      history.pushState(null, "", "/menu-empresa") 
      // Usando window.location para casos onde o hook router não está importado ainda se não quisermos add dependency
      window.location.href = "/menu-empresa"
      return
    }

    if (user) {
      setCvData((prev) => ({
        ...prev,
        nomeCompleto: user.displayName || "",
        email: user.email || "",
      }))

      carregarCurriculo(user.uid).then((data) => {
        if (data) {
          setCvData({
            ...data,
            nomeCompleto: data.nomeCompleto || user.displayName || "",
            email: data.email || user.email || "",
          })
        }
        setLoaded(true)
      })
    }
  }, [user, userType])

  const handleDownloadPDF = async () => {
    setIsGenerating(true)
    try {
      // Dynamic import to avoid SSR issues
      const { pdf } = await import("@react-pdf/renderer")
      const { CurriculoPDF } = await import("@/components/curriculo/CurriculoPDF")

      const doc = React.createElement(CurriculoPDF, { dados: cvData })
      const blob = await pdf(doc as any).toBlob()

      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `Curriculo_${cvData.nomeCompleto?.replace(/\s+/g, "_") || "Emprega_Aprendiz"}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error("Erro ao gerar PDF:", e)
      alert("Erro ao gerar PDF. Tente novamente.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleOpenDicas = async () => {
    setShowDicas(true)
    if (dicaText.length > 0) return
    setLoadingDica(true)
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Sou um jovem em busca do primeiro emprego. Meu currículo tem: Objetivo: "${cvData.resumo || "não preenchido"}", Escola: "${cvData.escolaridade.instituicao || "não informada"}", Habilidades: "${cvData.habilidades.join(", ") || "nenhuma"}". Me dê 3 dicas práticas curtinhas (1-2 linhas cada) para melhorar meu currículo e aumentar minhas chances. Responda em português brasileiro, de forma empática e encorajadora.`,
                  },
                ],
              },
            ],
          }),
        }
      )
      const json = await res.json()
      const text =
        json?.candidates?.[0]?.content?.parts?.[0]?.text || ""
      const lines = text
        .split("\n")
        .filter((l: string) => l.trim().length > 10)
        .slice(0, 4)
      setDicaText(
        lines.length > 0
          ? lines
          : [
              "✅ Preencha seu Objetivo Profissional com entusiasmo — mostre por que você quer essa oportunidade!",
              "📚 Coloque o nome da sua escola e o ano de conclusão. Isso mostra compromisso.",
              "💡 Adicione habilidades como 'Pacote Office', 'Boa Comunicação' ou 'Trabalho em Equipe' — são muito valorizadas!",
            ]
      )
    } catch {
      setDicaText([
        "✅ Preencha seu Objetivo Profissional com entusiasmo — mostre por que você quer essa oportunidade!",
        "📚 Coloque o nome da sua escola e o ano de conclusão. Isso mostra compromisso.",
        "💡 Adicione habilidades como 'Pacote Office', 'Boa Comunicação' ou 'Trabalho em Equipe' — são muito valorizadas!",
      ])
    } finally {
      setLoadingDica(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-8 pb-32 px-4">
      {/* Top Bar */}
      <div className="max-w-4xl mx-auto mb-8 mt-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/perfil">
            <Button
              variant="outline"
              className="gap-2 h-10 px-4 font-bold rounded-xl border-[var(--border-color)]"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar ao Perfil
            </Button>
          </Link>
          <h1 className="text-xl font-display font-bold text-[var(--foreground)]">
            Meu Currículo
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleOpenDicas}
            className="gap-2 h-10 px-4 font-bold rounded-xl border-[var(--color-primary)]/30 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10"
          >
            <Bot className="w-4 h-4" /> Dicas da IA
          </Button>

          <Button
            onClick={handleDownloadPDF}
            disabled={isGenerating || !loaded}
            className="gap-2 h-10 px-6 font-bold bg-[var(--color-primary)] text-white border-none shadow-lg"
          >
            {isGenerating ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Gerando...</>
            ) : (
              <><Download className="w-4 h-4" /> Baixar PDF</>
            )}
          </Button>
        </div>
      </div>

      {/* Dicas da IA Modal */}
      <AnimatePresence>
        {showDicas && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[var(--surface)] p-8 rounded-3xl max-w-lg w-full shadow-2xl border border-[var(--border-color)] relative"
            >
              <button
                onClick={() => setShowDicas(false)}
                className="absolute top-4 right-4 p-2 bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 transition-colors"
              >
                <X className="w-5 h-5 text-[var(--foreground)]" />
              </button>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-[var(--foreground)]">
                    Apre IA - Dicas Personalizadas
                  </h3>
                  <p className="text-sm text-[var(--color-neutral-base)]">
                    Análise do seu currículo atual
                  </p>
                </div>
              </div>
              {loadingDica ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
                  <span className="ml-3 text-[var(--color-neutral-base)] font-medium">
                    Analisando seu currículo...
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  {dicaText.map((dica, i) => (
                    <div
                      key={i}
                      className="p-4 bg-[var(--background)] rounded-2xl border border-[var(--border-color)]"
                    >
                      <p className="text-sm text-[var(--foreground)] leading-relaxed">
                        {dica}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Card */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-6 md:p-10 border border-[var(--border-color)]">
          <div className="max-w-[600px] mx-auto">
            <CurriculoPreview dados={cvData} />
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col items-center gap-4 mt-8">
          <Button
            onClick={handleDownloadPDF}
            disabled={isGenerating || !loaded}
            className="gap-2 h-14 px-8 text-lg font-bold bg-[var(--color-primary)] text-white border-none shadow-xl hover:shadow-2xl transition-all"
          >
            {isGenerating ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Gerando PDF...</>
            ) : (
              <><Download className="w-5 h-5" /> Baixar Currículo PDF</>
            )}
          </Button>
          <p className="text-sm text-[var(--color-neutral-base)] text-center">
            PDF com texto selecionável e compatível com sistemas ATS de empresas.
          </p>
        </div>
      </div>
    </div>
  )
}
