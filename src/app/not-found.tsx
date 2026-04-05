"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Compass, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/Button"

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center pt-24 px-4 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[var(--color-primary)] mb-8"
      >
        <Compass className="w-12 h-12" />
      </motion.div>
      
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-6xl font-display font-bold text-[var(--foreground)] mb-4"
      >
        Página não encontrada
      </motion.h1>
      
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-lg text-[var(--color-neutral-base)] max-w-md mx-auto mb-8"
      >
        Parece que você tentou acessar um link que não existe mais ou foi movido.
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Link href="/">
          <Button size="lg" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Voltar para a Home
          </Button>
        </Link>
      </motion.div>
    </div>
  )
}
