"use client"

import * as React from "react"
import Link from "next/link"
import { Users, Briefcase, Heart, MessageSquare, Plus, ExternalLink, Clock } from "lucide-react"
import { motion } from "framer-motion"

import { buscarMetricas, buscarUltimosInteresses, formatarDataRelativa, InteresseComVaga, buscarQuantidadeLogsIa } from "@/servicos/vagas"

export default function AdminDashboard() {
  const [metricas, setMetricas] = React.useState({ totalUsuarios: 0, vagasAtivas: 0, totalInteresses: 0, totalLogs: 0 })
  const [ultimosInteresses, setUltimosInteresses] = React.useState<InteresseComVaga[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetch() {
      const [m, i, l] = await Promise.all([
        buscarMetricas(),
        buscarUltimosInteresses(8),
        buscarQuantidadeLogsIa(),
      ])
      setMetricas({ ...m, totalLogs: l })
      setUltimosInteresses(i)
      setLoading(false)
    }
    fetch()
  }, [])

  const kpis = [
    { title: "Total de Usuários", value: loading ? "..." : String(metricas.totalUsuarios), icon: Users, trend: loading ? "" : metricas.totalUsuarios > 0 ? `${metricas.totalUsuarios} perfil${metricas.totalUsuarios > 1 ? "s" : ""} no Banco de Talentos` : "Aguardando cadastros", color: "blue" },
    { title: "Vagas Ativas", value: loading ? "..." : String(metricas.vagasAtivas), icon: Briefcase, trend: loading ? "" : metricas.vagasAtivas > 0 ? "Publicadas na plataforma" : "Nenhuma vaga publicada", color: "emerald" },
    { title: "Interesses", value: loading ? "..." : String(metricas.totalInteresses), icon: Heart, trend: loading ? "" : metricas.totalInteresses > 0 ? "Candidatos interessados" : "Aguardando interesses", color: "rose" },
    { title: "Dúvidas IA (Apre)", value: loading ? "..." : String(metricas.totalLogs), icon: MessageSquare, trend: loading ? "" : metricas.totalLogs > 0 ? "Logs gravados no banco" : "Aguardando logs", color: "purple" },
  ]

  const colorClasses: Record<string, { bg: string; text: string }> = {
    blue: { bg: "bg-blue-500/10", text: "text-blue-600 dark:text-blue-400" },
    emerald: { bg: "bg-emerald-500/10", text: "text-emerald-600 dark:text-emerald-400" },
    rose: { bg: "bg-rose-500/10", text: "text-rose-600 dark:text-rose-400" },
    purple: { bg: "bg-purple-500/10", text: "text-purple-600 dark:text-purple-400" },
  }

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">
        Visão Geral
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">
        Acompanhe o impacto do Emprega Aprendiz em tempo real.
      </p>

      {/* KPI Display */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon
          const colors = colorClasses[kpi.color]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`w-10 h-10 rounded-lg ${colors.bg} ${colors.text} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{kpi.title}</h3>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{kpi.value}</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.trend}</p>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Últimos Interesses */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Últimos Interesses</h2>
            {ultimosInteresses.length > 0 && (
              <Link href="/admin/vagas" className="text-sm text-blue-500 hover:underline font-medium">Ver todas as vagas</Link>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-40 text-slate-500">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
              Carregando...
            </div>
          ) : ultimosInteresses.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {ultimosInteresses.map((interesse) => (
                <div key={interesse.id} className="flex items-center justify-between py-3 gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {interesse.nomeUsuario?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{interesse.nomeUsuario}</p>
                      <p className="text-xs text-slate-500 truncate">demonstrou interesse em <strong>{interesse.vagaTitulo || "vaga"}</strong></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatarDataRelativa(interesse.criadoEm)}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                      interesse.status === "contatado" ? "bg-emerald-500/10 text-emerald-600" :
                      interesse.status === "visualizado" ? "bg-blue-500/10 text-blue-600" :
                      "bg-amber-500/10 text-amber-600"
                    }`}>
                      {interesse.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <p className="text-slate-500 dark:text-slate-400">Nenhum interesse registrado ainda.</p>
              <p className="text-sm text-slate-400 mt-1">Publique vagas para que candidatos demonstrem interesse.</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Ações Rápidas</h2>
          <div className="space-y-3">
            <Link href="/admin/vagas/nova" className="w-full text-left bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-4 py-3 rounded-xl font-medium text-sm hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center gap-2">
              <Plus className="w-4 h-4" /> Publicar Nova Vaga
            </Link>
            <Link href="/admin/vagas" className="w-full text-left bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 px-4 py-3 rounded-xl font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
              <Briefcase className="w-4 h-4" /> Gerenciar Vagas
            </Link>
            <Link href="/admin/logs" className="w-full text-left bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 px-4 py-3 rounded-xl font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> Acessar logs do Assistente IA
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
