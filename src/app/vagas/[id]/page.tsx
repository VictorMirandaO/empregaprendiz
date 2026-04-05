"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { MapPin, Briefcase, Clock, Building, ArrowLeft, CheckCircle2, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { motion } from "framer-motion"

import { db } from "@/servicos/firebase"
import { doc, getDoc } from "firebase/firestore"

interface VagaDetalhe {
  titulo: string
  empresa: string
  cidade: string
  tipo: string
  horas: string
  salario: string
  descricao: string
  requisitos: string[]
}

export default function VagaDetalhe() {
  const { id } = useParams()
  const router = useRouter()
  const [applying, setApplying] = React.useState(false)
  const [applied, setApplied] = React.useState(false)
  
  const [vaga, setVaga] = React.useState<VagaDetalhe | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetchVaga() {
      if (!db || !id) return
      try {
        const docRef = doc(db, "vagas", id as string)
        const docSnap = await getDoc(docRef)
        
        if (docSnap.exists()) {
          const data = docSnap.data()
          setVaga({
            titulo: data.titulo || "Vaga Carregada",
            empresa: data.empresa || "Confidencial",
            cidade: data.cidade || "Localização não informada",
            tipo: data.tipo || "Jovem Aprendiz",
            horas: data.cargaHoraria || "Não informada",
            salario: data.salario || "A combinar",
            descricao: data.descricao || "Descrição indisponível no momento.",
            requisitos: data.requisitos || []
          })
        }
      } catch (error) {
        console.error("Erro ao carregar vaga:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchVaga()
  }, [id])

  const handleApply = () => {
    setApplying(true)
    setTimeout(() => {
      setApplying(false)
      setApplied(true)
    }, 1500)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] pt-20 pb-40 px-4 md:px-8 relative">
        <div className="max-w-4xl mx-auto mt-4">
          <div className="w-40 h-10 bg-black/5 dark:bg-white/5 rounded-xl mb-8 animate-pulse"></div>
          <div className="glass-panel p-8 md:p-12 rounded-[2.5rem] border border-[var(--border-color)] overflow-hidden relative shadow-xl">
             <div className="flex gap-8 items-center pb-10 border-b border-border">
                <div className="w-24 h-24 rounded-[1.5rem] bg-slate-200 dark:bg-slate-800 animate-pulse shrink-0"></div>
                <div className="flex-1 space-y-4">
                   <div className="h-10 w-3/4 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-lg"></div>
                   <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-lg bg-opacity-70"></div>
                </div>
             </div>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-10">
                {[1,2,3,4].map(i => (
                  <div key={i} className="space-y-3">
                    <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 animate-pulse rounded"></div>
                    <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 animate-pulse rounded"></div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    )
  }

  if (!vaga) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center">
        <h1 className="text-2xl font-bold text-[var(--foreground)] mb-4">Vaga não encontrada</h1>
        <Button variant="outline" onClick={() => router.push("/vagas")}>Voltar para vagas</Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-20 pb-40 px-4 md:px-8 relative">
      <div className="max-w-4xl mx-auto mt-4">
        
        {/* Navigation Breadcrumb */}
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--color-primary)] font-medium transition-colors mb-8 group bg-black/5 dark:bg-white/5 px-4 py-2 rounded-xl w-fit"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Voltar para as vagas</span>
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
          className="glass-panel rounded-[2.5rem] border border-[var(--border-color)] overflow-hidden relative shadow-xl"
        >
          {/* Subtle Top Gradient */}
          <div className="h-32 w-full bg-gradient-to-r from-[var(--color-primary)]/20 via-[var(--color-accent)]/10 to-transparent absolute top-0 left-0 z-0"></div>

          <div className="p-8 md:p-12 relative z-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center border-b border-black/5 dark:border-white/5 pb-10">
              <div className="w-24 h-24 rounded-[1.5rem] bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-hover)] shrink-0 flex items-center justify-center font-black text-white text-4xl shadow-lg border-4 border-white dark:border-[var(--color-neutral-dark)] z-10">
                {vaga.empresa.charAt(0)}
              </div>
              
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-4 mb-3">
                  <h1 className="text-3xl md:text-4xl font-display font-black text-[var(--foreground)] tracking-tight">
                    {vaga.titulo}
                  </h1>
                </div>
                <div className="flex items-center gap-2 text-xl text-[var(--color-neutral-base)] font-semibold">
                  <Building className="w-5 h-5 text-[var(--color-primary)]" />
                  {vaga.empresa}
                </div>
              </div>
            </div>

            {/* Quick Info Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-10 border-b border-black/5 dark:border-white/5">
              {[
                { icon: MapPin, label: "Localização", value: vaga.cidade, color: "text-blue-500", bg: "bg-blue-500/10" },
                { icon: Briefcase, label: "Contrato", value: vaga.tipo, color: "text-orange-500", bg: "bg-orange-500/10" },
                { icon: Clock, label: "Jornada", value: vaga.horas, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { icon: Building, label: "Remuneração", value: vaga.salario, color: "text-purple-500", bg: "bg-purple-500/10" },
              ].map((item, i) => {
                const Icon = item.icon
                return (
                  <div key={i} className="flex flex-col gap-2">
                    <p className="text-sm font-semibold text-[var(--color-neutral-base)] uppercase tracking-wider flex items-center gap-2">
                      <span className={`p-1.5 rounded-lg ${item.bg}`}>
                         <Icon className={`w-4 h-4 ${item.color}`} />
                      </span>
                      {item.label}
                    </p>
                    <p className="font-bold text-lg text-[var(--foreground)] leading-tight">{item.value}</p>
                  </div>
                )
              })}
            </div>

            {/* Content Sections */}
            <div className="py-10 space-y-12">
              <section className="space-y-5">
                <h3 className="text-2xl font-bold text-[var(--foreground)] flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-[var(--color-primary)]" />
                  </span>
                  Sobre a vaga
                </h3>
                <p className="text-[var(--color-neutral-base)] leading-relaxed text-lg font-medium whitespace-pre-wrap">
                  {vaga.descricao}
                </p>
              </section>
              
              <section className="space-y-5 bg-black/[0.02] dark:bg-white/[0.02] -mx-8 md:-mx-12 px-8 md:px-12 py-10 rounded-3xl border border-black/5 dark:border-white/5">
                <h3 className="text-2xl font-bold text-[var(--foreground)] flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[var(--color-accent)]/10 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-[var(--color-accent)]" />
                  </span>
                  O que esperamos de você
                </h3>
                <ul className="grid gap-4 mt-6">
                  {vaga.requisitos.map((req, i) => (
                    <li key={i} className="flex items-start gap-4 glass-panel p-4 rounded-xl border border-border/50">
                      <div className="mt-1 shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                      <span className="text-[var(--color-neutral-base)] leading-relaxed font-medium text-lg">{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Fixed Apply Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 border-t border-[var(--border-color)] glass-panel z-40 bg-[var(--background)]/80 backdrop-blur-xl flex justify-center">
        <div className="w-full max-w-4xl flex items-center justify-between">
          <div className="hidden md:block">
            <p className="font-bold text-[var(--foreground)]">{vaga.titulo}</p>
            <p className="text-sm text-[var(--color-neutral-base)]">{vaga.empresa}</p>
          </div>
          
          <div className="w-full md:w-auto flex justify-end gap-3">
            <Button variant="outline" className="hidden md:flex">Salvar vaga</Button>
            
            <Button 
              size="lg" 
              className={`w-full md:w-[280px] transition-all gap-2 ${applied ? "bg-green-500 hover:bg-green-600 border-transparent shadow shadow-green-500/20" : ""}`}
              onClick={handleApply}
              disabled={applying || applied}
            >
              {applying ? (
                "Enviando..."
              ) : applied ? (
                <><CheckCircle2 className="w-5 h-5" /> Candidatura Enviada!</>
              ) : (
                <><Briefcase className="w-5 h-5" /> Candidatar-se em 1 clique</>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
