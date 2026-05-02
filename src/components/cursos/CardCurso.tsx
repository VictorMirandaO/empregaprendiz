import React from "react"
import { motion } from "framer-motion"
import { ExternalLink } from "lucide-react"
import { CursoPlataforma } from "./dados-cursos"

interface CardCursoProps {
  plataforma: CursoPlataforma
  index: number
}

export function CardCurso({ plataforma, index }: CardCursoProps) {
  const Icon = plataforma.icone

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -4, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
      className="glass-panel flex flex-col p-6 rounded-2xl border border-[var(--border-color)] h-full cursor-pointer bg-[var(--surface)] transition-all duration-200"
      onClick={() => window.open(plataforma.url, "_blank", "noopener,noreferrer")}
    >
      <div className="flex items-start justify-between mb-4">
        {plataforma.imageUrl ? (
          <img 
            src={plataforma.imageUrl} 
            alt={`Logo ${plataforma.nome}`}
            className="w-12 h-12 rounded-xl object-contain shadow-sm border border-[var(--border-color)] bg-white p-1"
          />
        ) : (
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${plataforma.cor} shadow-sm`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
        <div className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider rounded-full border border-emerald-500/20">
          Gratuito
        </div>
      </div>
      
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-2 font-display">
        {plataforma.nome}
      </h3>
      
      <p className="text-sm text-[var(--color-neutral-base)] mb-4 flex-grow leading-relaxed">
        {plataforma.descricao}
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {plataforma.categorias.map(cat => (
          <span key={cat} className="text-[10px] font-medium px-2 py-1 bg-black/5 dark:bg-white/5 border border-[var(--border-color)] rounded-md text-[var(--color-neutral-base)]">
            {cat}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-[var(--border-color)]">
        <button className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary)] group w-full">
          Acessar Cursos 
          <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </motion.div>
  )
}
