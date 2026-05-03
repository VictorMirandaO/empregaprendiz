"use client"

import * as React from "react"
import Link from "next/link"
import { HelpCircle, Mail, MessageSquare, Phone, Instagram, Linkedin } from "lucide-react"

export default function SuportePage() {
  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-[var(--foreground)] mb-4">
            Como podemos ajudar?
          </h1>
          <p className="text-[var(--color-neutral-base)] text-lg">
            Encontre respostas, fale com a equipe SEST SENAT ou acesse nossas redes.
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
            <Link href="/assistente" className="bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-full font-medium w-full mt-auto block text-center hover:bg-[var(--color-primary-hover)] transition-colors">
              Abrir Assistente
            </Link>
          </div>

          <div className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center mb-4">
              <Mail className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-xl text-[var(--foreground)] mb-2">Contato por E-mail</h3>
            <p className="text-[var(--color-neutral-base)] mb-6">
              Para empresas que desejam publicar vagas, ou suporte técnico mais complexo, fale com nossa equipe.
            </p>
            <a href="mailto:suporte@empregaprendiz.com.br" className="bg-[var(--foreground)] hover:opacity-90 text-[var(--background)] px-6 py-2.5 rounded-full font-medium w-full mt-auto block text-center transition-opacity">
              suporte@empregaprendiz.com.br
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <a href="https://wa.me/553182922596?text=Olá,%20gostaria%20de%20tirar%20uma%20dúvida%20sobre%20o%20Emprega%20Aprendiz" target="_blank" rel="noopener noreferrer" className="glass-panel p-6 rounded-2xl border border-[var(--border-color)] flex items-center gap-4 hover:border-green-500/50 transition-colors group cursor-pointer no-underline">
            <div className="w-12 h-12 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center shrink-0">
               <Phone className="w-6 h-6" />
            </div>
            <div>
               <p className="font-bold text-[var(--foreground)] group-hover:text-green-500 transition-colors">WhatsApp</p>
               <span className="flex text-sm text-[var(--color-neutral-base)]">(31) 8292-2596</span>
            </div>
          </a>
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color)] flex items-center gap-4 hover:border-pink-500/50 transition-colors group cursor-pointer">
            <div className="w-12 h-12 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center shrink-0">
               <Instagram className="w-6 h-6" />
            </div>
            <div>
               <p className="font-bold text-[var(--foreground)] group-hover:text-pink-500 transition-colors">Instagram</p>
               <span className="flex text-sm text-[var(--color-neutral-base)]">@emprega.aprendiz</span>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color)] flex items-center gap-4 hover:border-blue-500/50 transition-colors group cursor-pointer">
            <div className="w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
               <Linkedin className="w-6 h-6" />
            </div>
            <div>
               <p className="font-bold text-[var(--foreground)] group-hover:text-blue-500 transition-colors">LinkedIn</p>
               <span className="flex text-sm text-[var(--color-neutral-base)]">Emprega Aprendiz</span>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  )
}
