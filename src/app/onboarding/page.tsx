"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/Button"
import { Check, ArrowRight, Search, Sparkles } from "lucide-react"
import { useAuth } from "@/contextos/AuthContext"
import { db } from "@/servicos/firebase"
import { doc, setDoc } from "firebase/firestore"

const stepsCount = 4
const AREAS = ["Primeiro Emprego", "Administrativo", "Tecnologia", "Vendas", "Atendimento", "Logística", "Outro"]

export default function Onboarding() {
  const router = useRouter()
  const { user } = useAuth()
  const [step, setStep] = React.useState(1)
  const [selectedAreas, setSelectedAreas] = React.useState<string[]>([])
  const [escolaridade, setEscolaridade] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [dataNascimento, setDataNascimento] = React.useState("")
  const [telefone, setTelefone] = React.useState("")
  const [errorOnboarding, setErrorOnboarding] = React.useState("")

  const progress = (step / stepsCount) * 100

  const toggleArea = (area: string) => {
    setSelectedAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    )
  }

  const saveOnboardingData = async () => {
    if (!user || !db) return
    setSaving(true)
    try {
      await setDoc(doc(db, "curriculos", user.uid), {
        areasInteresse: selectedAreas,
        ...(escolaridade ? { curso: escolaridade } : {}),
        ...(telefone ? { telefone: telefone.replace(/\D/g, "") } : {}),
        ...(dataNascimento ? { dataNascimento } : {}),
        visivelParaEmpresas: true,
      }, { merge: true })
    } catch (e) {
      console.error("Erro ao salvar onboarding:", e)
    }
    setSaving(false)
  }

  const handleNext = async () => {
    if (step === 1) {
      if (dataNascimento) {
        const yearStr = dataNascimento.split("-")[0]
        if (yearStr && yearStr.length > 4) {
           setErrorOnboarding("O ano não pode ter mais de 4 dígitos.")
           return
        }
        const year = parseInt(yearStr)
        if (year < 1900) {
          setErrorOnboarding("O ano de nascimento é inválido.")
          return
        }
        const birthDate = new Date(dataNascimento)
        const today = new Date()
        let age = today.getFullYear() - birthDate.getFullYear()
        const m = today.getMonth() - birthDate.getMonth()
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--
        }
        if (age < 14) {
          setErrorOnboarding("Você deve ter pelo menos 14 anos.")
          return
        }
      }
      setErrorOnboarding("")
    }

    if (step < stepsCount) {
      // Save data when leaving step 2 or 3
      if (step === 2 || step === 3) {
        await saveOnboardingData()
      }
      setStep(step + 1)
    } else {
      router.push("/perfil")
    }
  }

  const handleSkip = () => {
    router.push("/perfil")
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] px-4 pt-8 pb-20">
      {/* Progress Bar */}
      <div className="max-w-md w-full mx-auto mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-[var(--color-neutral-base)]">Etapa {step} de {stepsCount}</span>
          <button onClick={handleSkip} className="text-sm text-[var(--color-primary)] hover:underline font-medium">
            Pular
          </button>
        </div>
        <div className="h-2 w-full bg-[var(--color-neutral-base)]/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[var(--color-primary)]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeInOut" }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center items-center w-full max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full glass-panel p-8 rounded-3xl border border-[var(--border-color)]"
            >
              <h2 className="text-2xl font-bold font-display text-[var(--foreground)] mb-2">Um pouco sobre você</h2>
              <p className="text-[var(--color-neutral-base)] mb-6">Preencha seus dados básicos pra gente se conhecer.</p>

              {errorOnboarding && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
                  {errorOnboarding}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-[var(--foreground)] mb-1 block">Data de Nascimento</label>
                  <input 
                    type="date" 
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)]" 
                    value={dataNascimento}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      const val = e.target.value;
                      const parts = val.split('-');
                      if (parts[0] && parts[0].length > 4) return;
                      setDataNascimento(val);
                    }}
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                     <label className="text-sm font-medium text-[var(--foreground)] block">Telefone (Whatsapp)</label>
                     <button onClick={handleNext} className="text-xs font-bold text-[var(--color-primary)] hover:underline bg-[var(--color-primary)]/10 px-2 py-1 rounded-md transition-colors">Pular (mais tarde)</button>
                  </div>
                  <input 
                    type="tel" 
                    placeholder="(00) 00000-0000" 
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)]" 
                    value={telefone}
                    onChange={(e) => {
                      let raw = e.target.value.replace(/\D/g, "");
                      if (raw.length > 11) raw = raw.slice(0, 11);
                      let formatted = raw;
                      if (raw.length > 0) {
                        if (raw.length <= 2) formatted = `(${raw}`;
                        else if (raw.length <= 6) formatted = `(${raw.slice(0, 2)}) ${raw.slice(2)}`;
                        else if (raw.length <= 10) formatted = `(${raw.slice(0, 2)}) ${raw.slice(2, 6)}-${raw.slice(6)}`;
                        else formatted = `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7)}`;
                      }
                      setTelefone(formatted);
                    }}
                  />
                  <p className="text-xs text-[var(--color-neutral-base)] mt-1 font-medium">Não é obrigatório. Usado só para avisos de entrevistas.</p>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full glass-panel p-8 rounded-3xl border border-[var(--border-color)]"
            >
              <h2 className="text-2xl font-bold font-display text-[var(--foreground)] mb-2">O que você busca?</h2>
              <p className="text-[var(--color-neutral-base)] mb-6">Selecione as áreas que mais combinam com você. Isso ajuda a encontrar vagas ideais.</p>

              <div className="grid grid-cols-2 gap-3">
                {AREAS.map((area, i) => {
                  const isSelected = selectedAreas.includes(area)
                  return (
                    <label
                      key={i}
                      onClick={() => toggleArea(area)}
                      className={`flex items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all text-sm font-medium ${
                        isSelected
                          ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                          : "border-[var(--border-color)] text-[var(--foreground)] hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary)]/5"
                      }`}
                    >
                      {area}
                    </label>
                  )
                })}
              </div>
              {selectedAreas.length > 0 && (
                <p className="text-xs text-[var(--color-primary)] mt-3 font-medium">{selectedAreas.length} área{selectedAreas.length > 1 ? "s" : ""} selecionada{selectedAreas.length > 1 ? "s" : ""}</p>
              )}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full glass-panel p-8 rounded-3xl border border-[var(--border-color)]"
            >
              <h2 className="text-2xl font-bold font-display text-[var(--foreground)] mb-2">Escolaridade</h2>
              <p className="text-[var(--color-neutral-base)] mb-6">Muitas vagas de Aprendiz exigem estar matriculado.</p>

              <div className="space-y-3">
                {["Ensino Médio Incompleto", "Ensino Médio Completo", "Ensino Superior Incompleto"].map((status, i) => (
                  <label
                    key={i}
                    className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      escolaridade === status
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                        : "border-[var(--border-color)] hover:border-[var(--color-primary)]/30"
                    }`}
                  >
                    <input
                      type="radio"
                      name="escolaridade"
                      checked={escolaridade === status}
                      onChange={() => setEscolaridade(status)}
                      className="mr-3 w-4 h-4 accent-[var(--color-primary)]"
                    />
                    <span className="text-sm font-medium text-[var(--foreground)]">{status}</span>
                  </label>
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full glass-panel p-8 rounded-3xl border border-[var(--border-color)] flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center mb-6">
                <Check className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold font-display text-[var(--foreground)] mb-2">Tudo pronto!</h2>
              <p className="text-[var(--color-neutral-base)] mb-4">
                Seu perfil está no <strong>Banco de Talentos</strong>! Empresas parceiras do SEST SENAT podem te encontrar.
              </p>
              <div className="flex items-start gap-3 bg-[var(--color-primary)]/5 p-4 rounded-xl border border-[var(--color-primary)]/10 text-left w-full">
                <Sparkles className="w-5 h-5 text-[var(--color-primary)] shrink-0 mt-0.5" />
                <p className="text-sm text-[var(--color-neutral-base)]">
                  <strong className="text-[var(--foreground)]">Dica:</strong> Complete seu currículo no perfil para aumentar suas chances. Quanto mais completo, melhor o Match Score com as vagas.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full mt-8 flex justify-end gap-3">
          {step === 4 && (
            <Link href="/perfil">
              <Button variant="outline" className="gap-2 px-6">
                <Search className="w-4 h-4" /> Explorar Vagas
              </Button>
            </Link>
          )}
          <Button onClick={handleNext} disabled={saving} className="gap-2 px-8">
            {saving ? "Salvando..." : step === stepsCount ? "Ir para o Perfil" : "Continuar"}
            {step !== stepsCount && !saving && <ArrowRight className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
