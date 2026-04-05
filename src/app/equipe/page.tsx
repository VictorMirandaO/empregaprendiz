"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Code2, PenTool, SearchCheck, Megaphone, Terminal, Cpu } from "lucide-react"

export default function NossaEquipe() {
  const equipe = [
    { 
      nome: "Victor Miranda Oliveira", 
      role: "Líder do Projeto & Desenvolvedor Principal", 
      quote: "Transformando linhas de código na primeira oportunidade real de muita gente.",
      icon: Terminal,
      color: "from-blue-500 to-indigo-600"
    },
    { 
      nome: "A definir", 
      role: "A definir", 
      quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Viverra nascetur tempus tincidunt leo nisl.",
      icon: Code2,
      color: "from-emerald-500 to-teal-600"
    },
    { 
      nome: "A definir", 
      role: "A definir", 
      quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt labore.",
      icon: PenTool,
      color: "from-orange-500 to-red-600"
    },
    { 
      nome: "A definir", 
      role: "A definir", 
      quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis ullam.",
      icon: SearchCheck,
      color: "from-purple-500 to-pink-600"
    },
    { 
      nome: "A definir", 
      role: "A definir", 
      quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quis nostrud exercitation ullamco laboris.",
      icon: Megaphone,
      color: "from-[var(--color-primary)] to-[var(--color-accent)]"
    },
    { 
      nome: "A definir", 
      role: "A definir", 
      quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit.",
      icon: Cpu,
      color: "from-slate-500 to-slate-700" 
    },
    { 
      nome: "A definir", 
      role: "A definir", 
      quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Excepteur sint occaecat cupidatat non.",
      icon: Cpu,
      color: "from-slate-500 to-slate-700" 
    },
  ]

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-32 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <motion.div 
           initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
           className="text-center mb-16 relative"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[var(--color-primary)] rounded-full mix-blend-multiply filter blur-[100px] opacity-10"></div>
          <h1 className="text-5xl md:text-7xl font-display font-black text-[var(--foreground)] mb-6 tracking-tight">
            Quem codifica o <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Futuro</span>
          </h1>
          <p className="text-xl md:text-2xl text-[var(--color-neutral-base)] max-w-3xl mx-auto leading-relaxed font-medium mb-8">
            Aqui fica nossa experiência pra encontrar o jovem aprendiz. Uma equipe engajada não só em tecnologia, mas no impacto real na primeira oportunidade profissional.
          </p>
          
          <div className="inline-block glass-panel p-6 rounded-2xl border border-[var(--color-primary)]/30 bg-gradient-to-r from-[var(--color-primary)]/5 to-[var(--color-accent)]/5">
             <p className="text-[var(--foreground)] font-bold text-lg mb-1">Dica de Ouro! 🎯</p>
             <p className="text-[var(--color-neutral-base)] font-medium">Não é preciso ter vagas no site para as empresas te encontrarem. Seu cadastro no nosso banco de talentos já te coloca no radar das maiores empresas da região.</p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {equipe.map((membro, i) => {
             const Icon = membro.icon;
             const isLeader = i === 0;

             return (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className={`group relative ${isLeader ? "lg:col-span-3 lg:w-2/3 lg:mx-auto" : ""}`}
              >
                {/* Holographic glowing background effect */}
                <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity duration-500 rounded-[2.5rem] blur-xl" style={{ backgroundImage: `linear-gradient(to right, var(--color-primary), var(--color-accent))` }}></div>
                
                <div className={`glass-panel overflow-hidden p-8 md:p-10 rounded-[2.5rem] border border-[var(--border-color)] h-full flex flex-col items-center text-center relative z-10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:border-[var(--color-primary)]/30`}>
                  
                  {/* Avatar wrapper */}
                  <div className={`w-32 h-32 rounded-3xl bg-gradient-to-tr ${membro.color} p-1 mb-6 rotate-3 group-hover:rotate-6 transition-transform shadow-lg`}>
                    <div className="w-full h-full rounded-[1.4rem] bg-[var(--background)] flex items-center justify-center relative overflow-hidden">
                       <div className={`absolute inset-0 bg-gradient-to-br ${membro.color} opacity-10`}></div>
                       <Icon className={`w-12 h-12 bg-clip-text text-transparent bg-gradient-to-br ${membro.color} drop-shadow-sm`} style={{ color: "initial", stroke: "url(#grad1)" }} /> {/* Minimal workaround for lucide gradient stroke */}
                       {/* SVG defs injection in layout is better, but falling back to pure CSS if needed. Just giving it a generic tone below. */}
                       <div className="absolute inset-0 flex items-center justify-center font-black text-[var(--background)]"></div>
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-bold font-display text-[var(--foreground)] mb-2 tracking-tight group-hover:text-[var(--color-primary)] transition-colors">{membro.nome}</h3>
                  <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 bg-gradient-to-r ${membro.color} text-white shadow-sm`}>
                    {membro.role}
                  </div>
                  
                  <div className="relative mt-auto w-full pt-6">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 rounded-full bg-gradient-to-r from-transparent via-[var(--border-color)] to-transparent"></div>
                    <p className="text-[var(--color-neutral-base)] text-lg italic font-medium leading-relaxed">
                      "{membro.quote}"
                    </p>
                  </div>

                </div>
              </motion.div>
             )
          })}
        </div>

        <div className="mt-24 p-12 text-center bg-black/[0.02] dark:bg-white/[0.02] rounded-[3rem] border border-black/5 dark:border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary)] opacity-5 blur-3xl rounded-full"></div>
          <p className="text-[var(--color-neutral-base)] font-bold text-lg tracking-wider uppercase">
            SEST SENAT Serra Verde - MG <span className="text-[var(--color-primary)] mx-2">•</span> Competição de Inovação 2026
          </p>
        </div>
      </div>
    </div>
  )
}
