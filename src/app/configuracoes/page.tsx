"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Settings, Eye, Accessibility, Save, Undo2, CheckCircle2 } from "lucide-react"
import { ThemeToggle } from "@/components/ThemeToggle"

export default function ConfiguracoesPage() {
  const [fontSize, setFontSize] = React.useState("Médio")
  const [animations, setAnimations] = React.useState(true)
  const [highContrast, setHighContrast] = React.useState(false)
  const [colorblind, setColorblind] = React.useState(false)
  const [screenReader, setScreenReader] = React.useState(false)
  const [showSavedMsg, setShowSavedMsg] = React.useState(false)

  // Load from local storage
  React.useEffect(() => {
    const saved = localStorage.getItem("empregaprendiz_config")
    if (saved) {
      try {
        const config = JSON.parse(saved)
        setFontSize(config.fontSize || "Médio")
        setAnimations(config.animations ?? true)
        setHighContrast(config.highContrast ?? false)
        setColorblind(config.colorblind ?? false)
        setScreenReader(config.screenReader ?? false)
      } catch (e) {}
    }
  }, [])

  const isMounted = React.useRef(false)

  // Auto-save when any setting changes
  React.useEffect(() => {
    if (isMounted.current) {
      const config = { fontSize, animations, highContrast, colorblind, screenReader }
      localStorage.setItem("empregaprendiz_config", JSON.stringify(config))
      applySettingsToDOM(config)
      setShowSavedMsg(true)
      
      const timer = setTimeout(() => setShowSavedMsg(false), 2500)
      
      if (screenReader) {
        const msg = new SpeechSynthesisUtterance("Alterado com sucesso.")
        msg.lang = 'pt-BR'
        window.speechSynthesis.speak(msg)
      }
      return () => clearTimeout(timer)
    } else {
      isMounted.current = true
    }
  }, [fontSize, animations, highContrast, colorblind, screenReader])

  const applySettingsToDOM = (settings: any) => {
    const html = document.documentElement
    html.setAttribute("data-font-size", settings.fontSize)
    html.setAttribute("data-reduced-motion", (!settings.animations).toString())
    html.setAttribute("data-contrast", settings.highContrast ? "high" : "normal")
    html.setAttribute("data-colorblind", settings.colorblind.toString())
  }

  const resetSettings = () => {
    setFontSize("Médio")
    setAnimations(true)
    setHighContrast(false)
    setColorblind(false)
    setScreenReader(false)
    localStorage.removeItem("empregaprendiz_config")
    applySettingsToDOM({ fontSize: "Médio", animations: true, highContrast: false, colorblind: false, screenReader: false })
  }

  const detectSystemPref = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setAnimations(!prefersReducedMotion)
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-32 px-4 md:px-8 relative">
      <div className="max-w-4xl mx-auto space-y-12">
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center relative">
           <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold mb-6">
             <Settings className="w-5 h-5" />
             <span>Preferências da Plataforma</span>
           </div>
           
           <h1 className="text-4xl md:text-5xl font-display font-black text-[var(--foreground)] tracking-tight">
             Configurações e <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]">Acessibilidade</span>
           </h1>
           
           <div className="mt-4 mb-2 flex justify-center">
             <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
               <CheckCircle2 className="w-3.5 h-3.5" /> Acessível para Todos
             </div>
           </div>

           <p className="text-lg md:text-xl text-[var(--color-neutral-base)] mt-4 font-medium max-w-2xl mx-auto">
             Personalize como você vê e utiliza o Emprega Aprendiz. Suas alterações são salvas automaticamente.
           </p>

           <div className="flex justify-center gap-2 mt-6">
             <button onClick={resetSettings} className="px-4 py-2 text-sm font-semibold rounded-lg bg-black/5 dark:bg-white/5 text-[var(--foreground)] hover:bg-black/10 transition flex items-center gap-2">
               <Undo2 className="w-4 h-4" /> Resetar
             </button>
             <button onClick={detectSystemPref} className="px-4 py-2 text-sm font-semibold rounded-lg bg-black/5 dark:bg-white/5 text-[var(--foreground)] hover:bg-black/10 transition flex items-center gap-2">
               Padrão do Dispositivo
             </button>
           </div>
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
                   <strong className="text-[var(--foreground)] block">Alto Contraste</strong>
                   <span className="text-sm text-[var(--color-neutral-base)]">Aumenta o contraste das cores</span>
                 </div>
                 <button 
                   onClick={() => setColorblind(!colorblind)}
                   className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shrink-0 ${colorblind ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                 >
                   <div className={`w-6 h-6 rounded-full bg-white transition-transform ${colorblind ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
               </div>

               <div className="flex items-center justify-between pt-6 border-t border-[var(--border-color)]">
                 <div>
                   <strong className="text-[var(--foreground)] block">Modo Daltônico</strong>
                   <span className="text-sm text-[var(--color-neutral-base)]">Ajuste visuais adaptados</span>
                 </div>
                 <button 
                   onClick={() => setHighContrast(!highContrast)}
                   className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shrink-0 ${highContrast ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                 >
                   <div className={`w-6 h-6 rounded-full bg-white transition-transform ${highContrast ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
               </div>
            </div>
          </motion.div>

          {/* Tipografia e Movimento */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-8 rounded-3xl border border-[var(--border-color)] relative">
            <h2 className="text-2xl font-bold font-display text-[var(--foreground)] flex items-center gap-3 mb-6">
              <Accessibility className="w-6 h-6 text-[var(--color-accent)]" /> Leitura e Movimento
            </h2>
            
            <div className="space-y-6">
               <div>
                 <strong className="text-[var(--foreground)] block mb-4">Tamanho da Fonte</strong>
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

               <div className="flex items-center justify-between pt-6 border-t border-[var(--border-color)]">
                 <div>
                   <strong className="text-[var(--foreground)] block">Animações de Interface</strong>
                   <span className="text-sm text-[var(--color-neutral-base)]">Reduz movimentos para mais conforto visual</span>
                 </div>
                 <button 
                   onClick={() => setAnimations(!animations)}
                   className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shrink-0 ${animations ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                 >
                   <div className={`w-6 h-6 rounded-full bg-white transition-transform ${animations ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
               </div>

               <div className="flex items-center justify-between pt-6 border-t border-[var(--border-color)]">
                 <div>
                   <strong className="text-[var(--foreground)] block">Leitor de Tela</strong>
                   <span className="text-sm text-[var(--color-neutral-base)]">Simula a leitura de ações em voz</span>
                 </div>
                 <button 
                   onClick={() => setScreenReader(!screenReader)}
                   className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shrink-0 ${screenReader ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                 >
                   <div className={`w-6 h-6 rounded-full bg-white transition-transform ${screenReader ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
               </div>
            </div>
          </motion.div>

        </div>

        {showSavedMsg && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 shadow-xl z-50"
          >
            <CheckCircle2 className="w-5 h-5" /> Configurações salvas com sucesso
          </motion.div>
        )}

      </div>
    </div>
  )
}
