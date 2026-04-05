"use client"

import * as React from "react"
import { Users, Briefcase, MousePointerClick, MessageSquare } from "lucide-react"
import { motion } from "framer-motion"

export default function AdminDashboard() {
  const kpis = [
    { title: "Total de Usuários", value: "0", icon: Users, trend: "Aguardando novos" },
    { title: "Vagas Ativas", value: "0", icon: Briefcase, trend: "Nenhuma hoje" },
    { title: "Candidaturas", value: "0", icon: MousePointerClick, trend: "Aguardando" },
    { title: "Dúvidas IA (Apre)", value: "0", icon: MessageSquare, trend: "Aguardando logs" },
  ]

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
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{kpi.title}</h3>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{kpi.value}</p>
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{kpi.trend}</p>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Atividade Recente (Mock) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Candidaturas Recentes</h2>
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <p className="text-slate-500 dark:text-slate-400">Nenhuma candidatura registrada ainda.</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Ações Rápidas</h2>
          <div className="space-y-3">
            <button className="w-full text-left bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-4 py-3 rounded-xl font-medium text-sm hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
              + Publicar Nova Vaga
            </button>
            <button className="w-full text-left bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 px-4 py-3 rounded-xl font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              Gerar Relatório em PDF
            </button>
            <button className="w-full text-left bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 px-4 py-3 rounded-xl font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              Acessar logs do Assistente IA
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
