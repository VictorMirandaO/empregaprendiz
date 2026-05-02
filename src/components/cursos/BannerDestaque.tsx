import React from "react"
import { motion } from "framer-motion"
import { ExternalLink, Award } from "lucide-react"

export function BannerDestaque() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="w-full rounded-3xl overflow-hidden relative"
    >
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-800 dark:to-indigo-900 z-0"></div>
      
      {/* Decorative patterns */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 z-0 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 z-0 pointer-events-none"></div>

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between p-8 md:p-12 gap-8 text-white">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-white/20 shadow-sm backdrop-blur-sm">
            <Award className="w-4 h-4" /> Destaque
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-display leading-tight mb-4 text-white">
            Escola Virtual Gov — Mais de 600 cursos gratuitos do Governo Federal
          </h2>
          <p className="text-blue-100 text-lg mb-6 leading-relaxed">
            Certificados reconhecidos, 100% online e gratuitos. Perfeitos para iniciar sua qualificação profissional.
          </p>
          <button 
            onClick={() => window.open("https://www.escolavirtual.gov.br", "_blank", "noopener,noreferrer")}
            className="flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-full font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
          >
            Conhecer agora <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        {/* Logo/Illustration Area */}
        <div className="hidden md:flex flex-shrink-0 w-40 h-40 bg-white backdrop-blur-md border border-white/20 rounded-2xl items-center justify-center rotate-3 hover:rotate-6 transition-transform shadow-2xl overflow-hidden p-4">
          <img src="/cursos/escola_virtual.png" alt="Escola Virtual Gov" className="w-full h-full object-contain drop-shadow-sm" />
        </div>                                                       
      </div>
    </motion.div>
  )
}
