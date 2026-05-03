"use client"

import * as React from "react"
import { Sparkles, Target, Users, BookOpen, ArrowRight, HeartHandshake } from "lucide-react"
import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/Button"

export default function SobreProjeto() {
  const pilares = [
    {
      icon: Target,
      title: "Problema Real",
      desc: "Vagas descentralizadas, processos seletivos burocráticos e plataformas frias que não conversam com a linguagem do jovem de hoje. A falta de experiência vira um muro."
    },
    {
      icon: Users,
      title: "Quem Apoiamos",
      desc: "Jovens alunos da rede pública e privada, estudantes técnicos em busca do seu primeiro contato oficial e registrado com o mercado de trabalho através da Lei da Aprendizagem."
    },
    {
      icon: Sparkles,
      title: "A Nossa Solução",
      desc: "A solução é a Vitrine de Talentos: um espaço onde o jovem monta seu perfil profissional e empresas verificadas o encontram diretamente, sem burocracia. Unido a isso, o Assistente Inteligente Apre orienta cada candidato em tempo real, desde a montagem do currículo até os direitos trabalhistas, tornando o caminho para o primeiro emprego mais claro, humano e acessível."
    },
    {
      icon: BookOpen,
      title: "Nossa Base",
      desc: "O projeto nasce das mentes de jovens do SEST SENAT Serra Verde, unindo inovação em engenharia de software com impacto educacional e social imediato."
    }
  ]

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-32 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-24">
        
        {/* Animated Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center relative max-w-4xl mx-auto mt-8"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-[var(--color-primary)]/10 via-[var(--color-accent)]/5 to-transparent rounded-full blur-3xl -z-10"></div>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 text-[var(--color-primary)] font-bold text-sm mb-8 shadow-sm">
            <Sparkles className="w-4 h-4" />
            <span>Nossa Missão & Identidade</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-black text-[var(--foreground)] mb-8 leading-tight tracking-tight">
            Nós somos a ponte viva entre o jovem e o <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] relative">
                Primeiro Emprego
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-[var(--color-accent)] opacity-50" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="3" fill="none"/></svg>
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-[var(--color-neutral-base)] max-w-3xl mx-auto leading-relaxed font-medium">
            Nascemos de uma inquietação: por que é tão difícil conseguir a primeira oportunidade, mesmo com leis de incentivo ativas? O Emprega Aprendiz nasceu para mudar esse jogo de forma transparente.
          </p>
        </motion.div>

        {/* Pilares Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pilares.map((pilar, i) => {
            const Icon = pilar.icon
            return (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="glass-panel p-8 rounded-[2rem] border border-[var(--border-color)] hover:-translate-y-2 hover:shadow-xl transition-all group bg-white/50 dark:bg-slate-900/50"
              >
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mb-6 border border-[var(--color-primary)]/20 group-hover:bg-[var(--color-primary)] group-hover:text-white transition-colors shadow-inner">
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold font-display text-[var(--foreground)] mb-4 tracking-tight">{pilar.title}</h3>
                <p className="text-[var(--color-neutral-base)] leading-relaxed text-lg font-medium">
                  {pilar.desc}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* Institution Highlight */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-panel p-10 md:p-16 rounded-[3rem] border border-[var(--color-primary)]/20 bg-gradient-to-br from-[var(--color-primary)]/10 via-[var(--surface)] to-[var(--color-accent)]/10 relative overflow-hidden"
        >
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-[var(--color-primary)] rounded-full mix-blend-multiply filter blur-[80px] opacity-20 animate-pulse"></div>
          <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-[var(--color-accent)] rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
             <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-white dark:bg-slate-800 shadow-2xl flex items-center justify-center shrink-0 border-8 border-white dark:border-slate-800 relative z-20">
                <HeartHandshake className="w-16 h-16 md:w-24 md:h-24 text-[var(--color-primary)] drop-shadow-md" />
             </div>
             <div className="text-center md:text-left">
                <h2 className="text-3xl md:text-5xl font-bold font-display text-[var(--foreground)] mb-6 tracking-tight">
                  Projeto de Inovação 2026
                </h2>
                <p className="text-[var(--color-neutral-base)] leading-relaxed text-xl max-w-3xl font-medium mb-8">
                  Somos jovens desenvolvendo soluções de alto impacto. Nossa arquitetura, design e código refletem a ambição de entregar um software nível Vale do Silício para resolver um problema profundo no Brasil: <strong className="text-[var(--foreground)]">A falta de padronização nas contratações de menores aprendizes.</strong>
                </p>
                <Link href="/equipe">
                   <Button size="lg" className="rounded-full font-bold px-8 h-14 bg-blue-950 text-white border-none hover:bg-blue-800 transition-colors shadow-lg">
                      Conheça quem faz acontecer <ArrowRight className="w-5 h-5 ml-2" />
                   </Button>
                </Link>
             </div>
          </div>
        </motion.div>

      </div>
    </div>
  )
}
