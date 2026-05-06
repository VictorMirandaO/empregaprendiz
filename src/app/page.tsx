"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useScroll, useTransform } from "framer-motion"
import { ArrowRight, Briefcase, GraduationCap, Sparkles, Bot, CheckCircle2, ChevronRight, PlayCircle, Landmark } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { useAuth } from "@/contextos/AuthContext"

const floatingAnimation = {
  y: ["-10px", "10px"],
  transition: {
    duration: 3,
    repeat: Infinity,
    repeatType: "reverse" as const,
    ease: "easeInOut" as const
  }
}

export default function Home() {
  const { user, userType } = useAuth()
  const { scrollYProgress } = useScroll()
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95])

  const [gatewayChoice, setGatewayChoice] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/(^| )gateway_choice=([^;]+)/)
      if (match) setGatewayChoice(match[2])
    }
  }, [])

  const isEmpresaContext = userType === "empresa" || (!user && gatewayChoice === "empresa")

  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)]">
      {/* Hero Section */}
      <motion.section 
        style={{ opacity, scale }}
        className="relative pt-32 pb-20 px-4 md:pt-40 md:pb-32 overflow-hidden flex flex-col items-center justify-center text-center"
      >
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-[var(--color-primary)]/10 to-transparent blur-[100px] -z-10 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-tl from-[var(--color-accent)]/10 to-transparent blur-[80px] -z-10 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 text-[var(--color-primary)] font-medium text-sm mb-8 backdrop-blur-md transition-all duration-500 hover:border-t-pink-500 hover:border-r-purple-500 hover:border-b-[var(--color-primary)] hover:border-l-cyan-500 hover:shadow-[0_0_20px_rgba(200,100,255,0.3)] cursor-default group"
        >
          <Landmark className="w-4 h-4 group-hover:text-purple-500 transition-colors duration-300" />
          <span className="group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-pink-500 group-hover:via-purple-500 group-hover:to-[var(--color-primary)] transition-all duration-500">
            Projeto feito para o InovAprendiz • SEST SENAT
          </span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-[var(--foreground)] max-w-5xl mx-auto leading-[1.1] break-words"
        >
          A plataforma do seu{" "}
          <span className="relative sm:whitespace-nowrap">
            <span className="absolute -inset-1 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] opacity-20 blur-lg rounded-full"></span>
            <span className="relative text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">
              Primeiro Emprego
            </span>
          </span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8 text-lg md:text-2xl text-[var(--color-neutral-base)] max-w-3xl mx-auto font-medium"
        >
          Conectamos você diretamente aos recrutadores através de uma Vitrine de Talentos, com uma linguagem que você entende e um processo que valoriza quem você é.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 flex flex-col sm:flex-row items-center gap-4 justify-center w-full max-w-lg mx-auto"
        >
          <Link href={isEmpresaContext ? "/perfil-empresa" : "/vitrine"} className="w-full sm:w-auto">
            <Button size="lg" className="w-full h-14 px-8 text-lg shadow-lg shadow-[var(--color-primary)]/25 hover:shadow-[var(--color-primary)]/40 transition-shadow">
              {isEmpresaContext ? "Acessar Dashboard" : "Explorar Vitrine"}
            </Button>
          </Link>
          <Link href={isEmpresaContext ? "/menu-empresa" : (user ? "/perfil" : "/entrar")} className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full h-14 px-8 text-lg bg-black/5 dark:bg-white/5 border-transparent hover:border-[var(--color-primary)]/50">
              {isEmpresaContext ? "Acessar Painel" : (user ? "Meu Currículo / Perfil" : "Criar Perfil")}
            </Button>
          </Link>
        </motion.div>

        {/* Elemento flutuante decorativo (Simulação do Assistant) */}
        <motion.div 
          animate={floatingAnimation}
          className="absolute hidden lg:flex items-center gap-3 p-4 glass-panel rounded-2xl top-1/4 left-10 transform -rotate-6 border border-[var(--color-primary)]/20 shadow-xl"
        >
          <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white">
            <Bot className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[var(--foreground)]">Apre IA</p>
            <p className="text-xs text-[var(--color-neutral-base)]">Posso te ajudar com o currículo?</p>
          </div>
        </motion.div>

        <motion.div 
          animate={floatingAnimation}
          transition={{ delay: 1, ...floatingAnimation.transition }}
          className="absolute hidden lg:flex items-center gap-3 p-4 glass-panel rounded-2xl bottom-1/4 right-10 transform rotate-3 border border-[var(--color-accent)]/20 shadow-xl"
        >
          <div className="w-10 h-10 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[var(--foreground)]">Emprega Aprendiz</p>
            <p className="text-xs text-[var(--color-neutral-base)]">Uma oportunidade pra você começar</p>
          </div>
        </motion.div>
      </motion.section>

      {/* Seção Vantagens (Por que usar?) */}
      <section className="py-24 px-4 bg-black/[0.02] dark:bg-white/[0.02] border-y border-[var(--border-color)] overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-[var(--foreground)] mb-6">
              A diferença do Emprega Aprendiz
            </h2>
            <p className="text-xl text-[var(--color-neutral-base)] max-w-2xl mx-auto">
              Projetado do zero para as necessidades de quem está começando, sem as linguagens complexas de plataformas tradicionais.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {(isEmpresaContext ? [
              {
                icon: CheckCircle2,
                title: "Recrutamento Ativo",
                desc: "Encontre os talentos ideais na nossa vitrine. Esqueça a triagem manual infinita: busque diretamente pelo que sua empresa precisa.",
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
                border: "border-emerald-500/20"
              },
              {
                icon: Bot,
                title: "Match Inteligente",
                desc: "Nossa tecnologia analisa o seu Perfil de Busca e destaca os jovens com as características e habilidades exatas que você procura.",
                color: "text-[var(--color-primary)]",
                bg: "bg-[var(--color-primary)]/10",
                border: "border-[var(--color-primary)]/20"
              },
              {
                icon: GraduationCap,
                title: "Análise Descomplicada",
                desc: "Visualize currículos já padronizados e organizados. Sem precisar baixar arquivos pesados ou interpretar formatos diferentes.",
                color: "text-[var(--color-accent)]",
                bg: "bg-[var(--color-accent)]/10",
                border: "border-[var(--color-accent)]/20"
              }
            ] : [
              {
                icon: CheckCircle2,
                title: "Você é a Vitrine",
                desc: "Esqueça a busca infinita por vagas. Aqui você cria seu perfil e as empresas que procuram ativamente pelo seu talento.",
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
                border: "border-emerald-500/20"
              },
              {
                icon: Bot,
                title: "Assistência de IA (Apre)",
                desc: "Uma IA focada em te ajudar com direitos trabalhistas, dicas corporativas e entrevistas reais. Sem julgamentos.",
                color: "text-[var(--color-primary)]",
                bg: "bg-[var(--color-primary)]/10",
                border: "border-[var(--color-primary)]/20"
              },
              {
                icon: GraduationCap,
                title: "Currículo Prático em 1 Clique",
                desc: "Seu perfil gera seu currículo em PDF formatado no padrão que os RHs gostam. Sem precisar usar o Word.",
                color: "text-[var(--color-accent)]",
                bg: "bg-[var(--color-accent)]/10",
                border: "border-[var(--color-accent)]/20"
              }
            ]).map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`p-8 rounded-3xl border ${feature.border} bg-[var(--background)] hover:shadow-xl transition-all duration-300 group`}
              >
                <div className={`w-14 h-14 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-[var(--foreground)] mb-4">{feature.title}</h3>
                <p className="text-[var(--color-neutral-base)] text-lg leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Jornada do Usuário (Baseada no Prompt) */}
      <section className="py-24 px-4 bg-[var(--background)]">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row gap-16 items-center">
            
            <div className="w-full md:w-1/2 space-y-8">
              <div>
                <h2 className="text-3xl md:text-5xl font-display font-bold text-[var(--foreground)] mb-6 leading-tight">
                  Como funciona na prática?
                </h2>
                <p className="text-xl text-[var(--color-neutral-base)]">
                  Uma jornada feita para te levar da curiosidade à contratação da forma mais suave possível.
                </p>
              </div>

              <div className="space-y-6 relative">
                {/* Linha vertical conectora */}
                <div className="absolute left-[23px] top-10 bottom-10 w-0.5 bg-[var(--border-color)]"></div>

                {(isEmpresaContext ? [
                  { title: "Defina o Perfil", desc: "Configure na sua conta quais características, habilidades e interesses você busca em um jovem." },
                  { title: "Navegue na Vitrine", desc: "Explore nossa base de talentos e veja de imediato a porcentagem de Match de cada candidato." },
                  { title: "Análise Detalhada", desc: "Abra o perfil dos jovens com maior compatibilidade e veja exatamente os critérios que eles atendem." },
                  { title: "Desbloqueie o Contato", desc: "Encontrou o talento ideal? Desbloqueie o contato e inicie a contratação direto pelo WhatsApp." }
                ] : [
                  { title: "Descoberta", desc: "Você entende a plataforma, lê dicas e tira dúvidas com a Apre sem precisar se cadastrar." },
                  { title: "Onboarding Simplificado", desc: "Cria seu perfil em 5 passos rápidos. Pergunta seu interesse, não seus defeitos." },
                  { title: "Sua Vitrine", desc: "Seu perfil ganha um nível e fica disponível para empresas que buscam talentos como você." },
                  { title: "Match Ativo", desc: "As empresas acessam a vitrine, encontram seu perfil e desbloqueiam seu contato diretamente." }
                ]).map((step, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex gap-6 relative z-10"
                  >
                    <div className="w-12 h-12 rounded-full bg-[var(--background)] border-2 border-[var(--color-primary)] text-[var(--color-primary)] flex items-center justify-center font-bold text-lg shrink-0">
                      {i + 1}
                    </div>
                    <div className="pt-2">
                      <h4 className="text-xl font-bold text-[var(--foreground)] mb-2">{step.title}</h4>
                      <p className="text-[var(--color-neutral-base)]">{step.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="w-full md:w-1/2">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative rounded-3xl overflow-hidden glass-panel border border-[var(--border-color)] p-4 shadow-2xl"
              >
                <div className="aspect-[4/5] bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden relative group">
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors z-10">
                    <PlayCircle className="w-16 h-16 text-white opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all cursor-pointer" />
                  </div>
                  {/* Placeholder for platform demo video/image */}
                  <div className="w-full h-full bg-gradient-to-br from-[var(--color-primary)]/20 to-transparent flex items-center justify-center">
                     <span className="text-[var(--foreground)]/50 font-medium">Demonstração da Plataforma</span>
                  </div>
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[var(--color-primary)] text-white">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        </div>
        
        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 text-white text-balance">
            {isEmpresaContext ? "Pronto para encontrar o talento ideal?" : "Pronto para dar o primeiro passo?"}
          </h2>
          <p className="text-xl md:text-2xl text-white/80 mb-10 max-w-2xl mx-auto">
            {isEmpresaContext 
              ? "Cadastre sua empresa, defina o que você busca e comece a descobrir jovens promissores hoje mesmo."
              : "Não custa nada e pode mudar o rumo da sua carreira. Cadastre-se e monte seu currículo agora."
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={isEmpresaContext ? "/perfil-empresa" : (user ? "/vitrine" : "/entrar")}>
              <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-black bg-white !text-[var(--color-primary)] border-none hover:bg-zinc-100 transition-colors shadow-xl">
                {isEmpresaContext ? "Acessar Dashboard" : (user ? "Explorar Vitrine" : "Criar Perfil")}
              </Button>
            </Link>
            <Link href="/como-funciona">
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg border-2 border-white !text-white hover:bg-white/10 bg-transparent font-bold">
                Entender mais
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
