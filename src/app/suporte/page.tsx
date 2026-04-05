"use client"

import * as React from "react"
import { HelpCircle, Mail, MessageSquare } from "lucide-react"

export default function SuportePage() {
  return (
    <div className="min-h-screen bg-[var(--background)] pt-8 pb-20 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-display font-bold text-[var(--foreground)] mb-4">
            Como podemos ajudar?
          </h1>
          <p className="text-[var(--color-neutral-base)] text-lg">
            Encontre respostas ou entre em contato com a equipe SEST SENAT.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mb-4">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-xl text-[var(--foreground)] mb-2">Pergunte à Apre</h3>
            <p className="text-[var(--color-neutral-base)] mb-6">
              Nossa inteligência artificial pode te ajudar em segundos com dúvidas sobre a plataforma, estágios e currículos.
            </p>
            <button className="bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-full font-medium w-full mt-auto">
              Abrir Assistente
            </button>
          </div>

          <div className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center mb-4">
              <Mail className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-xl text-[var(--foreground)] mb-2">Contato por E-mail</h3>
            <p className="text-[var(--color-neutral-base)] mb-6">
              Para empresas que desejam publicar vagas, ou suporte técnico mais complexo, fale com nossa equipe.
            </p>
            <a href="mailto:contato@empregaaprendiz.com" className="bg-[var(--foreground)] text-[var(--background)] px-6 py-2.5 rounded-full font-medium w-full mt-auto block text-center">
              contato@empregaaprendiz.com
            </a>
          </div>
        </div>

      </div>
    </div>
  )
}
