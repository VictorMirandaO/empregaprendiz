"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Settings, Eye, ZoomIn, Contrast, Bell, Shield, Type } from "lucide-react"
import { ThemeToggle } from "@/components/ThemeToggle"

export default function ConfiguracoesPage() {
  const [fontSize, setFontSize] = React.useState("Médio")
  const [animations, setAnimations] = React.useState(true)

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-32 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
           <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold mb-6">
             <Settings className="w-5 h-5" />
             <span>Preferências da Plataforma</span>
           </div>
           <h1 className="text-4xl md:text-5xl font-display font-black text-[var(--foreground)] tracking-tight">
             Configurações e <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Acessibilidade</span>
           </h1>
           <p className="text-xl text-[var(--color-neutral-base)] mt-4 font-medium">
             Personalize como você vê e utiliza o Emprega Aprendiz.
           </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Visual e Contraste */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] relative">
            <h2 className="text-2xl font-bold font-display text-[var(--foreground)] flex items-center gap-3 mb-6">
              <Eye className="w-6 h-6 text-[var(--color-primary)]" /> Visual e Cores
            </h2>
            
            <div className="space-y-6">
               <div className="flex items-center justify-between">
                 <div>
                   <strong className="text-[var(--foreground)] block">Tema Principal</strong>
                   <span className="text-sm text-[var(--color-neutral-base)]">Alternar entre claro, escuro ou sistema</span>
                 </div>
                 <ThemeToggle />
               </div>

               <div className="flex items-center justify-between pt-6 border-t border-[var(--border-color)]">
                 <div>
                   <strong className="text-[var(--foreground)] block">Animações de Interface</strong>
                   <span className="text-sm text-[var(--color-neutral-base)]">Desative para evitar dores de cabeça</span>
                 </div>
                 <button 
                   onClick={() => setAnimations(!animations)}
                   className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 ${animations ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                 >
                   <div className={`w-6 h-6 rounded-full bg-white transition-transform ${animations ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
               </div>
            </div>
          </motion.div>

          {/* Tipografia */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] relative">
            <h2 className="text-2xl font-bold font-display text-[var(--foreground)] flex items-center gap-3 mb-6">
              <Type className="w-6 h-6 text-[var(--color-accent)]" /> Leitura e Textos
            </h2>
            
            <div className="space-y-6">
               <div>
                 <strong className="text-[var(--foreground)] block mb-4">Tamanho da Fonte Global</strong>
                 <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-xl">
                    {["Pequeno", "Médio", "Grande"].map(size => (
                      <button 
                        key={size}
                        onClick={() => setFontSize(size)}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all ${fontSize === size ? 'bg-[var(--surface)] shadow text-[var(--color-primary)]' : 'text-[var(--color-neutral-base)] hover:text-[var(--foreground)]'}`}
                      >
                        {size}
                      </button>
                    ))}
                 </div>
               </div>
            </div>
          </motion.div>

        </div>

      </div>
    </div>
  )
}
