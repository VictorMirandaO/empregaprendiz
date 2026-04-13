"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { MapPin, Briefcase, Clock, Building, ArrowLeft, CheckCircle2, ChevronRight, MessageSquare, Mail, MapPinned, Gift, Tag, AlertCircle, TrendingUp, XCircle, Heart } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { motion } from "framer-motion"
import { useAuth } from "@/contextos/AuthContext"

import { buscarVagaPorId, registrarInteresse, verificarInteresse, calcularMatchScore, formatarDataRelativa, Vaga } from "@/servicos/vagas"
import { db } from "@/servicos/firebase"
import { doc, getDoc } from "firebase/firestore"

interface CurriculoData {
  resumo?: string
  instituicao?: string
  curso?: string
  status?: string
  conclusao?: string
  habilidades?: string[]
  cidade?: string
  telefone?: string
  areasInteresse?: string[]
}

export default function VagaDetalhePage() {
  const { id } = useParams()
  const router = useRouter()
  const { user } = useAuth()

  const [vaga, setVaga] = React.useState<Vaga | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [curriculo, setCurriculo] = React.useState<CurriculoData | null>(null)
  const [jaTemInteresse, setJaTemInteresse] = React.useState(false)
  const [registrando, setRegistrando] = React.useState(false)
  const [registrado, setRegistrado] = React.useState(false)

  React.useEffect(() => {
    async function fetch() {
      if (!id) return
      const vagaData = await buscarVagaPorId(id as string)
      setVaga(vagaData)
      setLoading(false)
    }
    fetch()
  }, [id])

  // Buscar currículo e verificar interesse do usuário
  React.useEffect(() => {
    async function fetchUserData() {
      if (!user || !db || !id) return
      // Currículo
      try {
        const snap = await getDoc(doc(db, "curriculos", user.uid))
        if (snap.exists()) {
          setCurriculo(snap.data() as CurriculoData)
        }
      } catch (e) { console.error(e) }
      // Interesse
      const existe = await verificarInteresse(id as string, user.uid)
      setJaTemInteresse(existe)
    }
    fetchUserData()
  }, [user, id])

  const handleInteresse = async () => {
    if (!user || !vaga) return
    setRegistrando(true)
    const ok = await registrarInteresse(vaga.id, user.uid, {
      nome: user.displayName || "Candidato",
      email: user.email || "",
    })
    setRegistrando(false)
    if (ok) {
      setRegistrado(true)
      setJaTemInteresse(true)
    }
  }

  const match = React.useMemo(() => {
    if (!curriculo || !vaga) return null
    return calcularMatchScore(curriculo, vaga)
  }, [curriculo, vaga])

  const whatsappLink = React.useMemo(() => {
    if (!vaga?.contatoWhatsapp) return null
    const numero = vaga.contatoWhatsapp.replace(/\D/g, "")
    const numFormatted = numero.startsWith("55") ? numero : `55${numero}`
    const msg = encodeURIComponent(`Olá! Vi a vaga de ${vaga.titulo} no Emprega Aprendiz e tenho interesse. Poderia me dar mais informações?`)
    return `https://wa.me/${numFormatted}?text=${msg}`
  }, [vaga])

  const emailLink = React.useMemo(() => {
    if (!vaga?.contatoEmail) return null
    const subject = encodeURIComponent(`Interesse na vaga: ${vaga.titulo} - Emprega Aprendiz`)
    const body = encodeURIComponent(`Olá!\n\nVi a vaga de ${vaga.titulo} publicada no Emprega Aprendiz e gostaria de demonstrar meu interesse.\n\nAguardo retorno.\n\nAtenciosamente.`)
    return `mailto:${vaga.contatoEmail}?subject=${subject}&body=${body}`
  }, [vaga])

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
                <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-lg"></div>
              </div>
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

  const matchColor = match ? (
    match.porcentagem >= 70 ? "text-emerald-700 dark:text-emerald-400" :
    match.porcentagem >= 40 ? "text-amber-700 dark:text-amber-400" : "text-red-600 dark:text-red-400"
  ) : ""

  const matchBg = match ? (
    match.porcentagem >= 70 ? "glass-panel border-emerald-500/30 bg-emerald-500/5" :
    match.porcentagem >= 40 ? "glass-panel border-amber-500/30 bg-amber-500/5" : "glass-panel border-red-500/30 bg-red-500/5"
  ) : ""

  return (
    <div className="min-h-screen bg-[var(--background)] pt-20 pb-40 px-4 md:px-8 relative">
      <div className="max-w-4xl mx-auto mt-4">

        {/* Back */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--color-primary)] font-medium transition-colors mb-8 group bg-black/5 dark:bg-white/5 px-4 py-2 rounded-xl w-fit"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Voltar para as vagas</span>
        </button>

        {/* Match Score Banner */}
        {user && match && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`mb-8 p-5 sm:p-6 rounded-3xl border ${matchBg}`}>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="flex items-center gap-4 shrink-0">
                <div className={`text-4xl sm:text-5xl font-black ${matchColor}`}>{match.porcentagem}%</div>
                <div>
                  <p className={`font-bold text-lg leading-tight ${matchColor}`}>
                    {match.porcentagem >= 70 ? "Ótima compatibilidade!" : match.porcentagem >= 40 ? "Compatibilidade moderada" : "Compatibilidade baixa"}
                  </p>
                  <p className="text-sm text-[var(--color-neutral-base)]">Baseado no seu perfil</p>
                </div>
              </div>
              <div className="flex-1 flex flex-wrap gap-2">
                {match.detalhes.map((d, i) => (
                  <span key={i} className={`flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold px-3 py-2 h-auto whitespace-normal rounded-xl border ${d.match ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400" : "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400"}`}>
                    {d.match ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                    <span className="leading-tight whitespace-normal break-words">{d.label}</span>
                  </span>
                ))}
              </div>
            </div>
            {match.detalhes.some(d => !d.match && d.dica) && (
              <div className="mt-5 pt-4 border-t border-[var(--border-color)]">
                <p className="text-sm font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                  <span>💡</span> Dicas para melhorar:
                </p>
                <ul className="space-y-2.5">
                  {match.detalhes.filter(d => !d.match && d.dica).map((d, i) => (
                    <li key={i} className="text-sm text-[var(--color-neutral-base)] flex items-start gap-2">
                      <span className="text-[var(--color-accent)] shrink-0 mt-0.5">•</span>
                      <span className="leading-snug">{d.dica}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}

        {!user && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 p-5 sm:p-6 rounded-3xl glass-panel border border-[var(--color-primary)]/20 bg-gradient-to-r from-[var(--color-primary)]/10 to-transparent">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-6 h-6 text-[var(--color-primary)]" />
                </div>
                <div>
                  <p className="font-bold text-lg text-[var(--foreground)] leading-tight mb-1">Crie seu perfil para ver a compatibilidade</p>
                  <p className="text-sm text-[var(--color-neutral-base)]">Descubra se essa vaga combina com você e entre no Banco de Talentos</p>
                </div>
              </div>
              <Link href="/cadastro" className="w-full sm:w-auto shrink-0">
                <Button className="w-full sm:w-auto shadow-md">Criar Perfil Grátis</Button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
          className="glass-panel rounded-[2.5rem] border border-[var(--border-color)] overflow-hidden relative shadow-xl"
        >
          <div className="h-32 w-full bg-gradient-to-r from-[var(--color-primary)]/20 via-[var(--color-accent)]/10 to-transparent absolute top-0 left-0 z-0"></div>

          <div className="p-8 md:p-12 relative z-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center border-b border-black/5 dark:border-white/5 pb-10">
              <div className="w-24 h-24 rounded-[1.5rem] bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-hover)] shrink-0 flex items-center justify-center font-black text-white text-4xl shadow-lg border-4 border-white dark:border-[var(--color-neutral-dark)] z-10">
                {vaga.empresa.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-4 mb-3">
                  <h1 className="text-3xl md:text-4xl font-display font-black text-[var(--foreground)] tracking-tight">{vaga.titulo}</h1>
                  {vaga.urgente && (
                    <span className="bg-red-500/10 text-red-500 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Urgente
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xl text-[var(--color-neutral-base)] font-semibold">
                  <Building className="w-5 h-5 text-[var(--color-primary)]" />
                  {vaga.empresa}
                </div>
                <p className="text-sm text-[var(--color-neutral-base)] mt-2">{formatarDataRelativa(vaga.criadaEm)}</p>
              </div>
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-10 border-b border-black/5 dark:border-white/5">
              {[
                { icon: MapPin, label: "Localização", value: vaga.cidade, color: "text-blue-500", bg: "bg-blue-500/10" },
                { icon: Briefcase, label: "Contrato", value: vaga.tipo, color: "text-orange-500", bg: "bg-orange-500/10" },
                { icon: Clock, label: "Jornada", value: vaga.cargaHoraria || "A definir", color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { icon: Building, label: "Remuneração", value: vaga.salario || "A combinar", color: "text-purple-500", bg: "bg-purple-500/10" },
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

            {/* Content */}
            <div className="py-10 space-y-12">
              {/* Descrição */}
              <section className="space-y-5">
                <h3 className="text-2xl font-bold text-[var(--foreground)] flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-[var(--color-primary)]" />
                  </span>
                  Sobre a vaga
                </h3>
                <p className="text-[var(--color-neutral-base)] leading-relaxed text-lg font-medium whitespace-pre-wrap">
                  {vaga.descricao || "Descrição não fornecida."}
                </p>
              </section>

              {/* Requisitos */}
              {vaga.requisitos && vaga.requisitos.length > 0 && (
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
              )}

              {/* Benefícios */}
              {vaga.beneficios && vaga.beneficios.length > 0 && (
                <section className="space-y-5">
                  <h3 className="text-2xl font-bold text-[var(--foreground)] flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-emerald-500" />
                    </span>
                    Benefícios
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {vaga.beneficios.map((b, i) => (
                      <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <span className="font-medium text-[var(--foreground)]">{b}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Palavras-chave */}
              {vaga.palavrasChave && vaga.palavrasChave.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                    <Tag className="w-5 h-5 text-purple-500" /> Palavras-chave
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {vaga.palavrasChave.map((p, i) => (
                      <span key={i} className="px-3 py-1.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-lg text-sm font-medium">{p}</span>
                    ))}
                  </div>
                </section>
              )}

              {/* Canais de Contato */}
              {(vaga.contatoWhatsapp || vaga.contatoEmail || vaga.contatoPresencial) && (
                <section className="space-y-5 bg-gradient-to-r from-[var(--color-primary)]/5 to-transparent -mx-8 md:-mx-12 px-8 md:px-12 py-10 rounded-3xl border border-[var(--color-primary)]/10">
                  <h3 className="text-2xl font-bold text-[var(--foreground)] flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-[var(--color-primary)]" />
                    </span>
                    Como entrar em contato
                  </h3>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vaga.contatoWhatsapp && whatsappLink && (
                      <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors group cursor-pointer text-center">
                        <div className="w-14 h-14 rounded-full bg-emerald-500 flex items-center justify-center text-white group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/30">
                          <MessageSquare className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="font-bold text-emerald-700 dark:text-emerald-400">WhatsApp</p>
                          <p className="text-sm text-[var(--color-neutral-base)]">{vaga.contatoWhatsapp}</p>
                        </div>
                        {vaga.canalPreferido === "whatsapp" && (
                          <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-600 bg-emerald-500/20 px-2 py-0.5 rounded-full">Canal Preferido</span>
                        )}
                      </a>
                    )}

                    {vaga.contatoEmail && emailLink && (
                      <a href={emailLink} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-colors group cursor-pointer text-center">
                        <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center text-white group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/30">
                          <Mail className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="font-bold text-blue-700 dark:text-blue-400">Email</p>
                          <p className="text-sm text-[var(--color-neutral-base)] break-all">{vaga.contatoEmail}</p>
                        </div>
                        {vaga.canalPreferido === "email" && (
                          <span className="text-[10px] uppercase tracking-wider font-bold text-blue-600 bg-blue-500/20 px-2 py-0.5 rounded-full">Canal Preferido</span>
                        )}
                      </a>
                    )}

                    {vaga.contatoPresencial && (
                      <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-center">
                        <div className="w-14 h-14 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
                          <MapPinned className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="font-bold text-orange-700 dark:text-orange-400">Presencial</p>
                          <p className="text-sm text-[var(--color-neutral-base)]">{vaga.contatoPresencial}</p>
                        </div>
                        {vaga.canalPreferido === "presencial" && (
                          <span className="text-[10px] uppercase tracking-wider font-bold text-orange-600 bg-orange-500/20 px-2 py-0.5 rounded-full">Canal Preferido</span>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 border-t border-[var(--border-color)] glass-panel z-40 bg-[var(--background)]/80 backdrop-blur-xl flex justify-center">
        <div className="w-full max-w-4xl flex items-center justify-between">
          <div className="hidden md:block">
            <p className="font-bold text-[var(--foreground)]">{vaga.titulo}</p>
            <p className="text-sm text-[var(--color-neutral-base)]">{vaga.empresa}</p>
          </div>

          <div className="w-full md:w-auto flex justify-end gap-3">
            {user ? (
              <Button
                size="lg"
                className={`w-full md:w-[280px] transition-all gap-2 ${
                  jaTemInteresse || registrado
                    ? "bg-emerald-500 hover:bg-emerald-600 border-transparent shadow shadow-emerald-500/20"
                    : ""
                }`}
                onClick={handleInteresse}
                disabled={registrando || jaTemInteresse || registrado}
              >
                {registrando ? (
                  "Registrando..."
                ) : jaTemInteresse || registrado ? (
                  <><CheckCircle2 className="w-5 h-5" /> Interesse Registrado!</>
                ) : (
                  <><Heart className="w-5 h-5" /> Tenho Interesse</>
                )}
              </Button>
            ) : (
              <Link href="/cadastro" className="w-full md:w-[280px]">
                <Button size="lg" className="w-full gap-2">
                  <Heart className="w-5 h-5" /> Criar Perfil e Demonstrar Interesse
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
