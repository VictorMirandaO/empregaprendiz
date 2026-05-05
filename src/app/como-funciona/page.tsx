"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { ShieldCheck, FileText, CheckCircle2, UserPlus, Eye, Send, ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { useAuth } from "@/contextos/AuthContext"

export default function ComoFunciona() {
  const { user, userType } = useAuth()

  const [gatewayChoice, setGatewayChoice] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/(^| )gateway_choice=([^;]+)/)
      if (match) setGatewayChoice(match[2])
    }
  }, [])

  const isEmpresaContext = userType === "empresa" || (!user && gatewayChoice === "empresa")

  const steps = isEmpresaContext ? [
    {
      icon: UserPlus,
      title: "1. Crie sua Conta de Empresa",
      desc: "Preencha os dados da sua empresa de forma rápida. Nosso processo é focado em te levar rapidamente para a busca de talentos.",
      color: "text-[var(--color-primary)]",
      bgColor: "bg-[var(--color-primary)]/10"
    },
    {
      icon: FileText,
      title: "2. Defina o Perfil de Busca",
      desc: "Diga-nos exatamente o que você procura: habilidades, interesses e região. Nosso algoritmo usará isso para calcular o Match.",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10"
    },
    {
      icon: Eye,
      title: "3. Navegue na Vitrine",
      desc: "Acesse a vitrine de jovens talentos. Os candidatos serão automaticamente ordenados com base na compatibilidade (Match) com o perfil que você definiu.",
      color: "text-[var(--color-accent)]",
      bgColor: "bg-[var(--color-accent)]/10"
    },
    {
      icon: Send,
      title: "4. Desbloqueie Contatos",
      desc: "Encontrou o jovem perfeito? Favorite o perfil ou desbloqueie as informações de contato para chamá-lo diretamente no WhatsApp ou E-mail.",
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10"
    }
  ] : [
    {
      icon: UserPlus,
      title: "1. Crie seu Cadastro Único",
      desc: "Preencha seus dados básicos e crie um perfil profissional em poucos minutos. Você não precisa ter experiência anterior, nós te ajudamos a destacar suas qualidades na escola.",
      color: "text-[var(--color-primary)]",
      bgColor: "bg-[var(--color-primary)]/10"
    },
    {
      icon: FileText,
      title: "2. Monte seu Currículo Mágico",
      desc: "Com as informações do seu perfil, o Emprega Aprendiz formata automaticamente um currículo no padrão exigido pelo RH das empresas.",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10"
    },
    {
      icon: Eye,
      title: "3. Entre na Vitrine de Talentos",
      desc: "Seu perfil é publicado de forma profissional em nossa vitrine exclusiva. Lá, empresas validadas procuram ativamente por jovens com o seu potencial, avaliando suas habilidades reais.",
      color: "text-[var(--color-accent)]",
      bgColor: "bg-[var(--color-accent)]/10"
    },
    {
      icon: Send,
      title: "4. Seja Convidado",
      desc: "Diferente de sistemas comuns de vagas, aqui as empresas vêm até você! Quando o RH se interessar pelo seu perfil, a empresa enviará um convite direto para você realizar uma entrevista.",
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10"
    }
  ]

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-32 px-4 md:px-8 overflow-hidden relative">
      
      {/* Background Ornaments */}
      <div className="absolute top-40 left-0 w-96 h-96 bg-[var(--color-primary)]/5 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-40 right-0 w-96 h-96 bg-[var(--color-accent)]/5 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-5xl mx-auto space-y-24">
        
        <div className="text-center relative">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold mb-6">
              <ShieldCheck className="w-5 h-5" />
              <span>Simples & Direto</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-black text-[var(--foreground)] mb-6 tracking-tight">
              {isEmpresaContext ? (
                <>A jornada do <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Recrutamento Ágil</span></>
              ) : (
                <>A jornada do <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Primeiro Emprego</span></>
              )}
            </h1>
            <p className="text-xl md:text-2xl text-[var(--color-neutral-base)] max-w-2xl mx-auto font-medium">
              {isEmpresaContext 
                ? "Sem burocracia. Desenhamos um processo focado em te conectar rapidamente aos melhores talentos jovens."
                : "Sem dor de cabeça. Desenhamos um processo intuitivo para que você foque no que importa: a entrevista."}
            </p>
          </motion.div>
        </div>

        <div className="relative">
          {/* Central Line for Desktop */}
          <div className="hidden md:block absolute left-1/2 top-10 bottom-10 w-1 bg-gradient-to-b from-[var(--color-primary)]/20 via-[var(--color-accent)]/20 to-transparent -translate-x-1/2 rounded-full"></div>

          <div className="space-y-12 md:space-y-24">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isEven = idx % 2 === 0;

              return (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: 0.1, duration: 0.5 }}
                  className={`flex flex-col md:flex-row items-center gap-8 md:gap-16 ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                >
                  
                  {/* Content Card */}
                  <div className={`flex-1 w-full md:w-1/2 ${isEven ? 'md:text-right' : 'md:text-left'}`}>
                     <div className={`glass-panel p-8 rounded-[2rem] border border-[var(--border-color)] hover:border-[var(--color-primary)]/30 transition-colors shadow-sm bg-white/50 dark:bg-slate-900/50 group`}>
                        <h3 className="text-2xl font-bold font-display text-[var(--foreground)] mb-4">{step.title}</h3>
                        <p className="text-[var(--color-neutral-base)] text-lg leading-relaxed font-medium">
                          {step.desc}
                        </p>
                     </div>
                  </div>

                  {/* Center Node / Icon Wrapper */}
                  <div className="relative shrink-0 hidden md:flex w-24 h-24 items-center justify-center z-10">
                    <div className={`absolute inset-0 rounded-full ${step.bgColor} animate-ping opacity-20`}></div>
                    <div className={`w-16 h-16 rounded-full bg-[var(--background)] shadow-xl border-4 border-white dark:border-slate-800 flex items-center justify-center relative z-20`}>
                       <Icon className={`w-7 h-7 ${step.color}`} />
                    </div>
                  </div>

                  {/* Mobile Icon (Only shows on mobile, takes place of the center node) */}
                  <div className="flex w-full md:hidden mb-4">
                     <div className={`w-16 h-16 rounded-full bg-[var(--background)] shadow-md border-4 border-white dark:border-slate-800 flex items-center justify-center ${step.bgColor}`}>
                        <Icon className={`w-8 h-8 ${step.color}`} />
                     </div>
                  </div>
                  
                  {/* Empty space for alternating layout */}
                  <div className="flex-1 hidden md:block"></div>

                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Final CTA */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="text-center mt-24 glass-panel p-12 rounded-[3rem] border border-[var(--color-primary)]/20 bg-gradient-to-t from-[var(--color-primary)]/5 to-transparent"
        >
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-display text-[var(--foreground)] mb-6">
            {isEmpresaContext ? "Pronto para recrutar?" : "Pronto para começar?"}
          </h2>
          <p className="text-xl text-[var(--color-neutral-base)] mb-8 max-w-2xl mx-auto font-medium">
            {isEmpresaContext
              ? "Não perca tempo com triagens manuais exaustivas. Junte-se às empresas parceiras e encontre o talento ideal."
              : "Não perca tempo com portais confusos. Junte-se a milhares de jovens que já estão traçando seu futuro."}
          </p>
          <Link href={isEmpresaContext ? "/perfil-empresa" : (user ? "/vitrine" : "/cadastro")}>
            <Button size="lg" className="rounded-full px-10 h-14 font-bold text-lg bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white shadow-xl shadow-[var(--color-primary)]/20 transition-all hover:-translate-y-1">
              {isEmpresaContext ? "Acessar Dashboard" : "Comece Agora"} <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </motion.div>

      </div>
    </div>
  )
}
