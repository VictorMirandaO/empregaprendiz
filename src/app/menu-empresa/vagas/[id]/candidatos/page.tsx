"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Loader2, MapPin, GraduationCap, Briefcase, UserRound, Clock, Download, Phone, Mail } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contextos/AuthContext"
import { buscarInteressesPorVaga, atualizarStatusInteresse, buscarVagaPorId, Interesse, Vaga } from "@/servicos/vagas"
import { carregarCurriculo, CurriculoData } from "@/servicos/curriculo"
import { Button } from "@/components/ui/Button"

// Tipagem local pra incluir o currículo junto com o interesse
type Candidato = Interesse & { curriculo: CurriculoData | null }

const STATUS_OPCOES = [
  { value: "pendente", label: "Pendente" },
  { value: "em_analise", label: "Em Análise" },
  { value: "pre_selecionado", label: "Pré-selecionado ✅" },
  { value: "nao_avancamos", label: "Não foi desta vez" }
]

export default function CandidatosPorVaga() {
  const router = useRouter()
  const params = useParams()
  const vagaId = params.id as string
  const { user } = useAuth()

  const [vaga, setVaga] = React.useState<Vaga | null>(null)
  const [candidatos, setCandidatos] = React.useState<Candidato[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadData() {
      if (!user) return
      try {
        const v = await buscarVagaPorId(vagaId)
        if (!v || v.empresaId !== user.uid) {
          alert("Vaga não encontrada ou sem permissão.")
          router.push("/menu-empresa/vagas")
          return
        }
        setVaga(v)

        const inter = await buscarInteressesPorVaga(vagaId)
        // Fetch currículo de cada candidato para exibir dados básicos
        const dataComCv = await Promise.all(
          inter.map(async (i) => {
            const cv = await carregarCurriculo(i.userId)
            return { ...i, curriculo: cv }
          })
        )
        setCandidatos(dataComCv)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [vagaId, user, router])

    const handleUpdateStatus = async (interesseId: string, novoStatus: string) => {
    try {
      await atualizarStatusInteresse(interesseId, novoStatus)
      setCandidatos(prev => prev.map(c => c.id === interesseId ? { ...c, status: novoStatus } : c))
    } catch (e) {
      alert("Erro ao atualizar status.")
    }
  }

  const [gerandoPdfPara, setGerandoPdfPara] = React.useState<string | null>(null)

  const handleDownloadPDF = async (cand: Candidato) => {
    if (!cand.curriculo) {
      alert("Candidato não possui currículo cadastrado com os dados completos.")
      return
    }

    setGerandoPdfPara(cand.id)
    try {
      // Dynamic import to avoid SSR issues
      const { pdf } = await import("@react-pdf/renderer")
      const { CurriculoPDF } = await import("@/components/curriculo/CurriculoPDF")

      // O PDF do CV na aba da empresa é renderizado sem tarjas independentemente do status atual
      const doc = React.createElement(CurriculoPDF, { dados: cand.curriculo })
      const blob = await pdf(doc as any).toBlob()

      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `Curriculo_${cand.curriculo.nomeCompleto?.replace(/\s+/g, "_") || cand.nomeUsuario.replace(/\s+/g, "_")}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error("Erro ao gerar PDF:", e)
      alert("Erro ao gerar PDF. Tente novamente.")
    } finally {
      setGerandoPdfPara(null)
    }
  }

  // Helpers
  const calcularIdade = (dataNascimento?: string) => {
    if (!dataNascimento) return "Idade n/a"
    const birthDate = new Date(dataNascimento)
    if (isNaN(birthDate.getTime())) return "Idade n/a"
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const m = today.getMonth() - birthDate.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--
    }
    return `${age} anos`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/menu-empresa/vagas" className="flex items-center justify-center w-10 h-10 bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Candidatos</h1>
          <p className="text-[var(--color-neutral-base)] mt-1">Vaga: <strong className="text-[var(--foreground)]">{vaga?.titulo}</strong></p>
        </div>
      </div>

      <div className="grid gap-6">
        {candidatos.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-[var(--border-color)]">
            <UserRound className="w-12 h-12 text-[var(--color-neutral-base)]/50 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Nenhum candidato ainda</h3>
            <p className="text-[var(--color-neutral-base)]">Assim que os jovens demonstrarem interesse nas vagas, eles aparecerão aqui.</p>
          </div>
        ) : (
          candidatos.map(cand => {
            const isPreSelecionado = cand.status === "pre_selecionado"
            const cv = cand.curriculo

            return (
              <motion.div 
                key={cand.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`glass-panel p-6 sm:p-8 rounded-3xl border relative transition-all ${
                  isPreSelecionado 
                    ? "border-[var(--color-accent)] shadow-md shadow-[var(--color-accent)]/10" 
                    : cand.status === "nao_avancamos" 
                      ? "border-[var(--border-color)] opacity-60 hover:opacity-100"
                      : "border-[var(--border-color)] hover:border-[var(--color-accent)]/50"
                 }`}
              >
                {isPreSelecionado && (
                   <div className="absolute top-0 right-8 -translate-y-1/2 bg-[var(--color-accent)] text-white text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full shadow-lg">
                     Aprovado para Contato
                   </div>
                )}
                
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Info Column */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] font-bold text-2xl">
                        {cand.nomeUsuario.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-[var(--foreground)] flex items-center gap-2">
                          {cand.nomeUsuario}
                        </h3>
                        <p className="text-sm text-[var(--color-neutral-base)] font-medium">
                           {cv ? calcularIdade(cv.dataNascimento) : "Idade desconhecida"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-sm text-[var(--color-neutral-base)] mb-6">
                      <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {cv?.cidade || "Cidade n/a"}</div>
                      <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4" /> {cv?.escolaridade?.curso || "Escolaridade não informada"}</div>
                      <div className="flex items-center gap-2 sm:col-span-2"><Briefcase className="w-4 h-4" /> Área: {cv?.areasInteresse?.join(", ") || "n/a"}</div>
                    </div>

                    {/* DADOS SENSÍVEIS (Só aparecem se for pré-selecionado) */}
                    <AnimatePresence>
                      {isPreSelecionado && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-[var(--color-accent)]/5 border border-[var(--color-accent)]/20 rounded-2xl p-4 mt-4 overflow-hidden">
                          <h4 className="text-sm font-bold text-[var(--color-accent)] mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
                            Dados de Contato Liberados
                          </h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-4 py-2.5 rounded-xl border border-[var(--color-accent)]/10">
                              <span className="flex items-center gap-2 text-sm text-[var(--foreground)] font-medium"><Mail className="w-4 h-4 text-[var(--color-neutral-base)]" /> {cand.emailUsuario}</span>
                              <Button variant="outline" size="sm" className="h-8 text-[var(--color-accent)] border-[var(--color-accent)]/20 hover:bg-[var(--color-accent)]/10 px-3" onClick={() => navigator.clipboard.writeText(cand.emailUsuario)}>Copiar</Button>
                            </div>
                            {cv?.telefone && (
                              <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-4 py-2.5 rounded-xl border border-[var(--color-accent)]/10">
                                <span className="flex items-center gap-2 text-sm text-[var(--foreground)] font-medium"><Phone className="w-4 h-4 text-[var(--color-neutral-base)]" /> {cv.telefone}</span>
                                <div className="flex gap-2">
                                  <a href={`tel:${cv.telefone.replace(/\D/g,'')}`}>
                                    <Button variant="outline" size="sm" className="h-8 px-3">Ligar</Button>
                                  </a>
                                  <Button variant="outline" size="sm" className="h-8 text-[var(--color-accent)] border-[var(--color-accent)]/20 hover:bg-[var(--color-accent)]/10 px-3" onClick={() => navigator.clipboard.writeText(cv.telefone!)}>Copiar</Button>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Actions Column */}
                  <div className="w-full md:w-64 shrink-0 flex flex-col gap-4 border-t md:border-t-0 md:border-l border-[var(--border-color)] pt-4 md:pt-0 md:pl-6">
                    <div className="flex flex-col gap-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)]">Status do Candidato</label>
                       <select 
                         value={cand.status}
                         onChange={e => handleUpdateStatus(cand.id, e.target.value)}
                         className={`w-full h-10 px-3 rounded-xl border border-[var(--border-color)] outline-none text-sm font-semibold cursor-pointer ${
                           cand.status === 'pre_selecionado' ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] border-[var(--color-accent)]/30' :
                           cand.status === 'nao_avancamos' ? 'bg-red-500/10 text-red-600' :
                           'bg-white dark:bg-slate-800 text-[var(--foreground)]'
                         }`}
                       >
                         {STATUS_OPCOES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                       </select>
                    </div>

                    <div className="mt-auto space-y-2">
                       <Button 
                         variant="outline" 
                         className="w-full justify-center disabled:opacity-50"
                         disabled={cand.status === "nao_avancamos" || gerandoPdfPara === cand.id || !cand.curriculo}
                         title={cand.status === "nao_avancamos" ? "Currículo indisponível neste status" : !cand.curriculo ? "Este candidato ainda não criou um currículo." : ""}
                         onClick={() => handleDownloadPDF(cand)}
                       >
                         {gerandoPdfPara === cand.id ? (
                           <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Gerando...</>
                         ) : (
                           <><Download className="w-4 h-4 mr-2" /> Gerar PDF do Currículo</>
                         )}
                       </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}
