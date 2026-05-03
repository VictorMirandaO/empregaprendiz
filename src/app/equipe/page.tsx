"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Code2, PenTool, SearchCheck, Megaphone, Terminal, Cpu, Landmark } from "lucide-react"

export default function NossaEquipe() {
  const alunos = [
    { 
      nome: "Victor Miranda Oliveira", 
      role: "Líder do Projeto & Dev Principal", 
      quote: "Transformando linhas de código na primeira oportunidade real de muita gente.",
      icon: Terminal,
      color: "from-blue-500 to-indigo-600",
      image: "/equipe/vic_miranda.jpeg"
    },
    { 
      nome: "Larissa Neres", 
      role: "Membro da Equipe", 
      quote: "Tecnologia só tem sentido quando resolve um problema real para pessoas reais.",
      icon: Code2,
      color: "from-emerald-500 to-teal-600",
      image: "/equipe/lari_neres.jpeg"
    },
    { 
      nome: "Glenda Costantino", 
      role: "Membro da Equipe", 
      quote: "Cada ideia bem comunicada tem o poder de transformar o futuro de alguém.",
      icon: PenTool,
      color: "from-orange-500 to-red-600",
    },
    { 
      nome: "Luiza Moreira", 
      role: "Membro da Equipe", 
      quote: "Acredito que todo talento merece ser encontrado, nossa missão é fazer isso acontecer.",
      icon: SearchCheck,
      color: "from-purple-500 to-pink-600",
    },
    { 
      nome: "Danyely Rayane", 
      role: "Membro da Equipe", 
      quote: "Dar voz a quem está começando é a maior contribuição que posso oferecer.",
      icon: Megaphone,
      color: "from-[var(--color-primary)] to-[var(--color-accent)]",
    }
  ]

  const instrutor = { 
    nome: "Antonio Fernandes", 
    role: "Orientação e Coordenação", 
    quote: "Educação profissional como porta de entrada para um futuro brilhante.",
    icon: Cpu,
    color: "from-slate-500 to-slate-700",
    image: "/apoio/ant_fernandes.jpg" 
  }

  const apoio = { 
    nome: "SEST SENAT - Serra Verde", 
    role: "Apoio Institucional", 
    quote: <>Menções Honrosas:<br />Vanessa França {"&"} Elizabeth Oliveira.</>,
    icon: Landmark,
    color: "from-blue-700 to-blue-900",
    image: "/apoio/lg_sestsenat.jpg"
  }

  const renderCard = (membro: any, i: number, isLeader: boolean = false) => {
    const Icon = membro.icon;
    return (
      <motion.div 
        key={i}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: i * 0.1, duration: 0.5 }}
        className={`group relative ${isLeader ? "lg:col-span-3 lg:w-2/3 lg:mx-auto" : i === 4 ? "lg:col-start-2" : ""}`}
      >
        <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity duration-500 rounded-[2.5rem] blur-xl" style={{ backgroundImage: `linear-gradient(to right, var(--color-primary), var(--color-accent))` }}></div>
        <div className={`glass-panel overflow-hidden p-8 md:p-10 rounded-[2.5rem] border border-[var(--border-color)] h-full flex flex-col items-center text-center relative z-10 bg-[var(--surface)]/40 backdrop-blur-2xl transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:border-[var(--color-primary)]/30`}>
          <div className={`w-32 h-32 rounded-3xl bg-gradient-to-tr ${membro.color} p-1 mb-6 rotate-3 group-hover:rotate-6 transition-transform shadow-lg`}>
            <div className="w-full h-full rounded-[1.4rem] bg-[var(--background)] flex items-center justify-center relative overflow-hidden">
               {membro.image ? (
                 <img src={membro.image === "/equipe/placeholder.jpg" ? `https://i.pravatar.cc/150?u=${membro.nome}` : membro.image} alt={membro.nome} className="w-full h-full object-cover" />
               ) : (
                 <>
                   <div className={`absolute inset-0 bg-gradient-to-br ${membro.color} opacity-10`}></div>
                   <Icon className={`w-12 h-12 bg-clip-text text-transparent bg-gradient-to-br ${membro.color}`} />
                 </>
               )}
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
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-32 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <motion.div 
           initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
           className="text-center mb-16 relative"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[var(--color-primary)] rounded-full mix-blend-multiply filter blur-[100px] opacity-10"></div>
          <h1 className="text-5xl md:text-7xl font-display font-black text-[var(--foreground)] mb-6 tracking-tight">
            Nossa <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Equipe</span>
          </h1>
          <p className="text-xl md:text-2xl text-[var(--color-neutral-base)] max-w-3xl mx-auto leading-relaxed font-medium mb-8">
            Aqui fica nossa experiência pra encontrar o jovem aprendiz. Uma equipe engajada não só em tecnologia, mas no impacto real.
          </p>
        </motion.div>

        {/* Alunos Responsáveis */}
        <div className="mb-20">
           <h2 className="text-3xl font-bold text-center text-[var(--foreground)] mb-12">Alunos Desenvolvedores</h2>
           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
             {alunos.map((aluno, i) => renderCard(aluno, i, i === 0))}
           </div>
        </div>

        {/* Instrutor e Apoio */}
        <div className="grid md:grid-cols-2 gap-8 mt-24 pt-16 border-t border-[var(--border-color)]">
           <div>
             <h2 className="text-2xl font-bold text-center text-[var(--foreground)] mb-8">Instrutor Responsável</h2>
             {renderCard(instrutor, 5, false)}
           </div>
           <div>
             <h2 className="text-2xl font-bold text-center text-[var(--foreground)] mb-8">Apoio</h2>
             {renderCard(apoio, 6, false)}
           </div>
        </div>

      </div>
    </div>
  )
}
