"use client"

import * as React from "react"
import Link from "next/link"
import { X, Sparkles, AlertCircle, Briefcase } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/contextos/AuthContext"
import { db } from "@/servicos/firebase"
import { doc, getDoc } from "firebase/firestore"
import { buscarVagasAtivas, Vaga } from "@/servicos/vagas"

const STORAGE_KEY = "ea_toast_dismissed"

interface ToastData {
  type: "perfil_incompleto" | "nova_vaga"
  message: string
  link: string
  linkText: string
}

export function NotificacaoVagas() {
  const { user } = useAuth()
  const [toast, setToast] = React.useState<ToastData | null>(null)
  const [visible, setVisible] = React.useState(false)

  const userUid = user?.uid

  React.useEffect(() => {
    if (!userUid || !db) return

    // Checar se já foi dispensado recentemente (24h)
    const dismissed = localStorage.getItem(STORAGE_KEY)
    if (dismissed) {
      const ts = parseInt(dismissed)
      if (Date.now() - ts < 24 * 60 * 60 * 1000) return
    }

    let cancelled = false

    async function checkNotifications() {
      try {
        // Checar perfil
        const cvSnap = await getDoc(doc(db!, "curriculos", userUid!))
        if (cancelled) return
        const cvData = cvSnap.exists() ? cvSnap.data() : null

        const camposPreenchidos = cvData
          ? [cvData.resumo, cvData.instituicao, cvData.cidade, cvData.habilidades, cvData.telefone].filter(v => {
              if (Array.isArray(v)) return v.length > 0;
              if (typeof v === 'string') return v.trim() !== "";
              return !!v;
            }).length
          : 0

        if (camposPreenchidos < 3) {
          setToast({
            type: "perfil_incompleto",
            message: "Complete seu perfil para aumentar suas chances de ser encontrado por empresas.",
            link: "/perfil",
            linkText: "Completar Perfil",
          })
          setTimeout(() => { if (!cancelled) setVisible(true) }, 2000)
          return
        }

        // Checar vagas novas compatíveis
        const vagas = await buscarVagasAtivas()
        if (cancelled || vagas.length === 0) return

        const areasUsuario: string[] = cvData?.areasInteresse || []
        const cidadeUsuario = cvData?.cidade?.toLowerCase() || ""

        const vagaCompativel = vagas.find(vaga => {
          if (areasUsuario.length > 0 && areasUsuario.some(a => a.toLowerCase() === vaga.area?.toLowerCase())) return true
          if (cidadeUsuario && vaga.cidade?.toLowerCase().includes(cidadeUsuario.split(",")[0]?.trim())) return true
          return false
        })

        if (vagaCompativel && !cancelled) {
          setToast({
            type: "nova_vaga",
            message: `Nova vaga "${vagaCompativel.titulo}" em ${vagaCompativel.cidade} combina com seu perfil!`,
            link: `/vagas/${vagaCompativel.id}`,
            linkText: "Ver Vaga",
          })
          setTimeout(() => { if (!cancelled) setVisible(true) }, 3000)
        }
      } catch (e) {
        console.error("Erro ao checar notificações:", e)
      }
    }

    checkNotifications()

    return () => { cancelled = true }
  }, [userUid])

  const dismiss = () => {
    setVisible(false)
    localStorage.setItem(STORAGE_KEY, String(Date.now()))
  }

  if (!user || !toast) return null

  const icon = toast.type === "perfil_incompleto"
    ? <AlertCircle className="w-5 h-5 text-amber-500" />
    : <Briefcase className="w-5 h-5 text-[var(--color-primary)]" />

  const borderColor = toast.type === "perfil_incompleto"
    ? "border-amber-500/30"
    : "border-[var(--color-primary)]/30"

  const bgColor = toast.type === "perfil_incompleto"
    ? "bg-amber-500/5"
    : "bg-[var(--color-primary)]/5"

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: 100, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={`fixed bottom-6 right-6 z-50 max-w-sm w-full mx-4 sm:mx-0 glass-panel rounded-2xl p-5 border ${borderColor} ${bgColor} shadow-2xl`}
        >
          <button
            onClick={dismiss}
            className="absolute top-3 right-3 p-1 text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3">
            <div className="shrink-0 mt-0.5">{icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--foreground)] pr-5 leading-relaxed">
                {toast.message}
              </p>
              <Link
                href={toast.link}
                onClick={dismiss}
                className="inline-flex items-center gap-1 mt-3 text-sm font-bold text-[var(--color-primary)] hover:underline"
              >
                {toast.linkText}
                <Sparkles className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
