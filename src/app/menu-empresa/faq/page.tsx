"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { HelpCircle, ChevronDown } from "lucide-react"

const FAQ_EMPRESA = [
  {
    p: "Qual a diferença de carga horária entre Jovem Aprendiz e Estágio?",
    r: "O Jovem Aprendiz atua de 4 a 6 horas diárias (8h se já concluiu o ensino médio). O Estágio tem carga de 4 ou 6 horas diárias (máximo 30h semanais)."
  },
  {
    p: "Posso exigir experiência para Jovem Aprendiz?",
    r: "Por ser focado normalmente no primeiro emprego, não se pode exigir experiência profissional prévia para aprendizes segundo a lei."
  },
  {
    p: "Há limitação de idade?",
    r: "Sim. O Jovem Aprendiz precisa ter de 14 a 24 anos incompletos. Para Estágio, é necessário no mínimo 16 anos (sem teto máximo de idade)."
  },
  {
    p: "O que significa \"Pré-selecionado\"?",
    r: "Quando você desbloqueia um candidato, os dados de contato dele (e-mail e telefone) ficam disponíveis para você. Isso significa que você aprovou o currículo e quer entrar em contato para dar continuidade ao processo — como uma conversa inicial ou chamada para entrevista presencial."
  },
  {
    p: "Como entro em contato com um candidato?",
    r: "Após desbloquear o perfil do candidato na Vitrine de Talentos, o e-mail e o telefone dele ficam visíveis. O contato acontece diretamente fora da plataforma — por telefone, WhatsApp ou e-mail."
  },
  {
    p: "Como funciona a ativação da minha conta?",
    r: "Após o cadastro, enviamos uma senha de ativação para o seu e-mail corporativo. Insira essa senha na tela de ativação para liberar o acesso completo ao painel."
  },
  {
    p: "Como atualizo o perfil da minha empresa?",
    r: "Acesse \"Perfil Empresa\" pelo menu lateral. Você pode atualizar logo, telefone e descrição da empresa. O e-mail corporativo não pode ser alterado após o cadastro."
  },
]

function FaqAccordion({ pergunta, resposta, index }: { pergunta: string, resposta: string, index: number }) {
  const [isOpen, setIsOpen] = React.useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="border border-[var(--border-color)] rounded-2xl bg-[var(--background)] overflow-hidden"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 md:p-5 flex items-center justify-between font-bold text-[var(--foreground)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      >
        <span>{pergunta}</span>
        <ChevronDown className={`w-5 h-5 transition-transform shrink-0 ml-4 ${isOpen ? "rotate-180 text-[var(--color-accent)]" : "text-[var(--color-neutral-base)]"}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 md:p-5 pt-0 text-[var(--color-neutral-base)] text-sm md:text-base leading-relaxed border-t border-[var(--border-color)] mt-2 bg-black/5 dark:bg-white/5">
              {resposta}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function FaqEmpresaPage() {
  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center shrink-0">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Dúvidas Frequentes</h1>
          <p className="text-[var(--color-neutral-base)] text-sm mt-1">Respostas sobre a lei, o processo e como usar a plataforma.</p>
        </div>
      </div>

      <div className="space-y-3">
        {FAQ_EMPRESA.map((faq, i) => (
          <FaqAccordion key={i} index={i} pergunta={faq.p} resposta={faq.r} />
        ))}
      </div>

      <div className="mt-12 p-6 rounded-2xl border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/5 text-center">
        <p className="font-bold text-[var(--foreground)] mb-2">Não encontrou o que precisava?</p>
        <p className="text-sm text-[var(--color-neutral-base)] mb-4">Nossa equipe está disponível para ajudar.</p>
        <a
          href="https://wa.me/553182922596?text=Olá,%20tenho%20uma%20dúvida%20sobre%20o%20Emprega%20Aprendiz"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[var(--color-accent)] text-white font-bold text-sm hover:bg-[var(--color-accent)]/90 transition-colors"
        >
          Falar com o Suporte via WhatsApp
        </a>
      </div>
    </div>
  )
}
