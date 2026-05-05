"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GraduationCap, Building2 } from "lucide-react"
import { motion } from "framer-motion"
import { NavbarLogo } from "@/components/ThemeLogo"

export default function Selecao() {
  const router = useRouter()

  const handleSelection = (tipo: "jovem" | "empresa") => {
    // Salva a escolha no cookie para que o RouteGuard permita o acesso ao resto do site
    document.cookie = `gateway_choice=${tipo}; path=/; max-age=${60 * 60 * 24 * 365}` // 1 ano
    
    if (tipo === "jovem") {
      router.push("/")
    } else {
      router.push("/vitrine")
    }
  }

  return (
    <div className="min-h-screen flex flex-col pt-10 px-4 bg-[var(--background)] justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-center pb-10"
      >
        <div className="text-center mb-16">
          <div className="flex justify-center mb-10 mt-4">
            <NavbarLogo className="scale-[2.5] origin-center drop-shadow-xl" />
          </div>
          <h1 className="text-3xl md:text-5xl font-display font-black text-[var(--foreground)] tracking-tight">
            Bem-vindo ao Emprega Aprendiz
          </h1>
          <p className="text-xl md:text-2xl text-[var(--color-neutral-base)] mt-4 max-w-2xl mx-auto">
            Selecione o seu perfil para entrar na plataforma
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto w-full">
          <button 
            onClick={() => handleSelection("jovem")}
            className="glass-panel p-8 md:p-10 rounded-[2rem] border-2 border-[var(--border-color)] hover:border-[var(--color-primary)] hover:shadow-2xl hover:-translate-y-2 transition-all text-left flex flex-col items-center text-center group cursor-pointer bg-[var(--background)]"
          >
            <div className="w-20 h-20 rounded-3xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[var(--color-primary)] group-hover:text-white transition-all duration-300">
              <GraduationCap className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black font-display text-[var(--foreground)] w-full mb-3">
              Sou Aprendiz e quero trabalhar
            </h3>
            <p className="text-base text-[var(--color-neutral-base)]">
              Crie seu currículo, receba dicas de carreira e seja encontrado pelas melhores empresas.
            </p>
          </button>

          <button 
            onClick={() => handleSelection("empresa")}
            className="glass-panel p-8 md:p-10 rounded-[2rem] border-2 border-[var(--border-color)] hover:border-[var(--color-accent)] hover:shadow-2xl hover:-translate-y-2 transition-all text-left flex flex-col items-center text-center group cursor-pointer bg-[var(--background)]"
          >
            <div className="w-20 h-20 rounded-3xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[var(--color-accent)] group-hover:text-white transition-all duration-300">
              <Building2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black font-display text-[var(--foreground)] w-full mb-3">
              Sou Empresa e quero contratar
            </h3>
            <p className="text-base text-[var(--color-neutral-base)]">
              Acesse a vitrine de talentos, filtre pelo perfil ideal e contrate jovens qualificados.
            </p>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
