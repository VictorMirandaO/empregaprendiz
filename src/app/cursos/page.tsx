"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { BookOpen, Star, TrendingUp, CheckCircle } from "lucide-react"

import { PLATAFORMAS_CURSOS } from "@/components/cursos/dados-cursos"
import { CardCurso } from "@/components/cursos/CardCurso"
import { FiltroCursos } from "@/components/cursos/FiltroCursos"
import { BannerDestaque } from "@/components/cursos/BannerDestaque"

export default function CursosPage() {
  const [categoriaAtiva, setCategoriaAtiva] = React.useState("Todos")

  const cursosFiltrados = React.useMemo(() => {
    if (categoriaAtiva === "Todos") return PLATAFORMAS_CURSOS
    return PLATAFORMAS_CURSOS.filter(curso => curso.categorias.includes(categoriaAtiva as any))
  }, [categoriaAtiva])

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-32 pb-24">
        
        {/* HERO SECTION */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-16 h-16 mx-auto bg-blue-500/10 text-blue-500 flex items-center justify-center rounded-2xl mb-6 shadow-sm border border-blue-500/20"
          >
            <BookOpen className="w-8 h-8" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold font-display text-[var(--foreground)] tracking-tight mb-4"
          >
            Se qualifique. <span className="text-[var(--color-primary)]">De graça.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-[var(--color-neutral-base)] max-w-2xl mx-auto leading-relaxed"
          >
            Cursos gratuitos selecionados para você dar o próximo passo na carreira e se destacar nas seleções.
          </motion.p>
        </div>

        {/* POR QUE SE QUALIFICAR */}
        <section className="mb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="flex items-start gap-4 p-6 glass-panel rounded-2xl border border-[var(--border-color)] bg-[var(--surface)]"
            >
              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
                <Star className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-[var(--foreground)] leading-relaxed">
                Currículos com cursos extracurriculares se <strong className="text-[var(--color-primary)]">destacam mais</strong> em processos seletivos.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
              className="flex items-start gap-4 p-6 glass-panel rounded-2xl border border-[var(--border-color)] bg-[var(--surface)]"
            >
              <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-[var(--foreground)] leading-relaxed">
                Jovens Aprendizes com qualificação técnica têm <strong className="text-[var(--color-primary)]">mais chances de efetivação</strong>.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
              className="flex items-start gap-4 p-6 glass-panel rounded-2xl border border-[var(--border-color)] bg-[var(--surface)]"
            >
              <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
                <CheckCircle className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-[var(--foreground)] leading-relaxed">
                Certificados gratuitos valem <strong className="text-[var(--color-primary)]">tanto quanto pagos</strong> para conseguir o primeiro emprego.
              </p>
            </motion.div>
          </div>
        </section>

        {/* FILTROS E CARDS */}
        <section className="mb-20">
          <div className="flex flex-col items-center mb-8 w-full">
            <FiltroCursos 
              categoriaAtiva={categoriaAtiva} 
              onSelecionarCategoria={setCategoriaAtiva} 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cursosFiltrados.map((curso, index) => (
              <CardCurso key={curso.id} plataforma={curso} index={index} />
            ))}
          </div>

          {cursosFiltrados.length === 0 && (
            <div className="text-center py-12 text-[var(--color-neutral-base)]">
              Nenhum curso encontrado para esta categoria.
            </div>
          )}
        </section>

        {/* BANNER DESTAQUE */}
        <section>
          <BannerDestaque />
        </section>

      </main>
    </div>
  )
}
