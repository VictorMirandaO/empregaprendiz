"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/Button"
import { Check, ArrowRight } from "lucide-react"

const stepsCount = 4

export default function Onboarding() {
  const router = useRouter()
  const [step, setStep] = React.useState(1)

  const progress = (step / stepsCount) * 100

  const handleNext = () => {
    if (step < stepsCount) {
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
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-[var(--foreground)] mb-1 block">Data de Nascimento</label>
                  <input type="date" className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)]" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                     <label className="text-sm font-medium text-[var(--foreground)] block">Telefone (Whatsapp)</label>
                     <button onClick={handleNext} className="text-xs font-bold text-[var(--color-primary)] hover:underline bg-[var(--color-primary)]/10 px-2 py-1 rounded-md transition-colors">Pular (mais tarde)</button>
                  </div>
                  <input type="tel" placeholder="(00) 00000-0000" className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)]" />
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
              <p className="text-[var(--color-neutral-base)] mb-6">Selecione as áreas que mais combinam com você.</p>
              
              <div className="grid grid-cols-2 gap-3">
                {["Primeiro Emprego", "Administrativo", "Tecnologia", "Vendas", "Atendimento", "Logística", "Outro"].map((area, i) => (
                  <label key={i} className="flex items-center justify-center p-3 rounded-xl border border-[var(--border-color)] cursor-pointer hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)]/5 transition-colors group">
                    <input type="checkbox" className="hidden" />
                    <span className="text-sm font-medium text-[var(--foreground)] group-has-[:checked]:text-[var(--color-primary)]">{area}</span>
                  </label>
                ))}
              </div>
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
                  <label key={i} className="flex items-center p-4 rounded-xl border border-[var(--border-color)] cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                    <input type="radio" name="escolaridade" className="mr-3 w-4 h-4 accent-[var(--color-primary)]" />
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
              <p className="text-[var(--color-neutral-base)] mb-6">Seu perfil está configurado. Agora você já pode criar o seu currículo e buscar vagas.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full mt-8 flex justify-end">
          <Button onClick={handleNext} className="gap-2 px-8">
            {step === stepsCount ? "Ir para o Perfil" : "Continuar"}
            {step !== stepsCount && <ArrowRight className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
