"use client"

import * as React from "react"
import { Bot, MessageSquare, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/Button"
import Link from "next/link"

import { useAuth } from "@/contextos/AuthContext"
import { useRouter } from "next/navigation"

export default function AssistentePage() {
  const { userType } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (userType === "empresa") {
      router.push("/menu-empresa")
    }
  }, [userType, router])

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col items-center px-4 pt-32 pb-20">
      <div className="glass-panel p-8 md:p-12 rounded-3xl border border-[var(--border-color)] max-w-2xl w-full text-center">
        <div className="w-24 h-24 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mx-auto mb-6">
          <Bot className="w-12 h-12" />
        </div>
        
        <h1 className="text-3xl md:text-4xl font-display font-bold text-[var(--foreground)] mb-4">
          Conheça a Apre
        </h1>
        <p className="text-[var(--color-neutral-base)] text-lg mb-8 leading-relaxed">
          Nossa inteligência artificial foi treinada exclusivamente para te ajudar a dar os primeiros passos. Ela pode tirar dúvidas sobre direitos trabalhistas, dar dicas de entrevista e ajudar a melhorar seu currículo.
        </p>

        <div className="bg-black/5 dark:bg-white/5 p-6 rounded-2xl mb-8 flex flex-col items-start text-left border border-[var(--border-color)]">
          <div className="flex items-center gap-3 mb-3">
            <MessageSquare className="w-5 h-5 text-[var(--color-primary)]" />
            <span className="font-bold text-[var(--foreground)]">Experimente perguntar:</span>
          </div>
          <ul className="space-y-2 w-full text-[var(--color-neutral-base)] text-sm">
            <li className="bg-[var(--background)] px-4 py-2 rounded-lg border border-[var(--border-color)]">"Quais as perguntas mais comuns em entrevistas para Jovem Aprendiz?"</li>
            <li className="bg-[var(--background)] px-4 py-2 rounded-lg border border-[var(--border-color)]">"Quais são os meus direitos como Jovem Aprendiz?"</li>
            <li className="bg-[var(--background)] px-4 py-2 rounded-lg border border-[var(--border-color)]">"Como fazer um bom currículo se nunca trabalhei antes?"</li>
          </ul>
        </div>

        <Link href="/">
          <Button size="lg" className="w-full sm:w-auto gap-2">
            Voltar ao Início e testar a Apre <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <p className="text-xs text-[var(--color-neutral-base)] mt-4">
          A Apre já está disponível no botão flutuante no canto inferior direito de todas as telas.
        </p>
      </div>
    </div>
  )
}
