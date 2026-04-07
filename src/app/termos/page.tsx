"use client"

import * as React from "react"
import { Shield, FileText, Lock, Bot, AlertTriangle, BookOpen } from "lucide-react"
import { motion } from "framer-motion"
import Link from "next/link"

export default function TermosPage() {
  const sections = [
    {
      icon: Lock,
      title: "1. Sua Privacidade em Primeiro Lugar (LGPD)",
      content: (
        <>
          O Emprega Aprendiz coleta apenas informações essenciais para conectar você, jovem, às referidas oportunidades de Primeira Oportunidade. Seus dados ficam criptografados e jamais serão comercializados. Entenda seus direitos consultando a{' '}
          <a href="https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] font-bold hover:underline">
            Lei Geral de Proteção de Dados (LGPD)
          </a>{' '}
          ou leia nossa{' '}
          <Link href="/privacidade" className="text-[var(--color-accent)] font-bold hover:underline">
            Política de Privacidade Detalhada
          </Link>.
        </>
      )
    },
    {
      icon: Bot,
      title: "2. Nossa Inteligência Artificial (Apre)",
      content: (
        <>
          Nossa parceira virtual 'Apre' é alimentada por tecnologias avançadas do Google. O objetivo dela é orientar, encorajar e tirar dúvidas. No entanto, por segurança estrutural, recomendamos: NUNCA compartilhe senhas, dados bancários, números de documentos completos (RG/CPF/CNH) diretamente no chat com a IA.
        </>
      )
    },
    {
      icon: AlertTriangle,
      title: "3. Transparência das Vagas",
      content: (
        <>
          Trabalhamos duro para trazer oportunidades reais. Porém, as publicações de vagas, exigências e o processo de contratação final são de total responsabilidade das empresas parceiras. Nós somos a ponte, mas o sucesso da contratação depende do alinhamento entre você e os requisitos da empresa.
        </>
      )
    },
    {
      icon: BookOpen,
      title: "4. Propósito Sustentável",
      content: (
        <>
          Esta é uma plataforma desenvolvida com fins socioeducativos para a Competição de Inovação 2026. Todo código, arquitetura e inteligência foram desenhados por alunos visando a democratização do acesso digital ao mercado de trabalho formal, com apoio integral do SEST SENAT Serra Verde.
        </>
      )
    }
  ]

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-32 px-4 md:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold mb-6">
            <Shield className="w-5 h-5" />
            <span>Segurança & Confiança</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-black text-[var(--foreground)] mb-6">
            Termos & <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Privacidade</span>
          </h1>
          <p className="text-xl text-[var(--color-neutral-base)] leading-relaxed font-medium">
            Entenda como protegemos seus dados e cuidamos do seu futuro profissional de forma clara e sem letras miúdas.
          </p>
        </div>

        <div className="space-y-6">
           {sections.map((section, idx) => {
              const Icon = section.icon;
              return (
                 <motion.div 
                   key={idx}
                   initial={{ opacity: 0, x: -20 }}
                   whileInView={{ opacity: 1, x: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: idx * 0.1, duration: 0.5 }}
                   className="glass-panel p-8 md:p-10 rounded-[2rem] border border-[var(--border-color)] group hover:border-[var(--color-primary)]/40 transition-colors bg-[var(--surface)]/50"
                 >
                   <div className="flex items-start gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                         <Icon className="w-7 h-7" />
                      </div>
                      <div>
                         <h2 className="text-2xl font-bold font-display text-[var(--foreground)] mb-4">{section.title}</h2>
                         <p className="text-[var(--color-neutral-base)] leading-relaxed text-lg font-medium">
                           {section.content}
                         </p>
                      </div>
                   </div>
                 </motion.div>
              )
           })}
        </div>

        <div className="mt-16 pt-12 border-t border-[var(--border-color)] text-center">
           <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-black/5 dark:bg-white/5 text-[var(--color-neutral-base)] text-sm font-bold tracking-widest uppercase">
              <FileText className="w-4 h-4 text-[var(--color-primary)]" />
              Última Atualização: Março de 2026
           </div>
           <p className="mt-6 text-[var(--color-neutral-base)] font-medium">
             Projeto Emprega Aprendiz • Inovação SEST SENAT
           </p>
        </div>

      </motion.div>
    </div>
  )
}
