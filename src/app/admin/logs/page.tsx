"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, Bot, MessageSquare, AlertCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { buscarLogsIa, IaLog, formatarDataRelativa } from "@/servicos/vagas"

export default function LogsIaPage() {
  const [logs, setLogs] = React.useState<IaLog[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function load() {
      const resp = await buscarLogsIa()
      setLogs(resp)
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div className="max-w-4xl">
      <Link href="/admin" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors mb-6 text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Voltar ao Início
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">Logs do Assistente Apre</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Visualize em tempo real as perguntas dos candidatos e como o robô tem direcionado o público.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p>Carregando as memórias da IA...</p>
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Nada por aqui (Ainda)</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Nenhum candidato mandou mensagem para o Apre ou os logs ainda não foram preenchidos.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {logs.map((log, i) => (
            <motion.div 
              key={log.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-6 relative overflow-hidden"
            >
               {/* Decorative Side Bar */}
               <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500" />
               
               <div className="min-w-[150px] shrink-0 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 pb-4 md:pb-0 md:pr-6">
                 <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Registro de Sessão</p>
                 <p className="font-semibold text-slate-900 dark:text-white text-sm">
                   {formatarDataRelativa(log.criadoEm)}
                 </p>
                 <span className="inline-flex mt-2 items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Arquivado
                 </span>
               </div>
               
               <div className="flex-1 space-y-4">
                  {/* Pergunta Usuario */}
                  <div>
                    <div className="flex items-center gap-2 mb-1.5 opacity-60">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="text-xs font-bold uppercase tracking-wider">Candidato Anônimo</span>
                    </div>
                    <p className="text-slate-900 dark:text-white font-medium text-sm md:text-base leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl rounded-tl-none border border-slate-100 dark:border-slate-700/50">
                      "{log.mensagemUsuario}"
                    </p>
                  </div>

                  {/* Resposta Apre */}
                  <div>
                    <div className="flex items-center gap-2 mb-1.5 text-blue-600 dark:text-blue-400">
                      <Bot className="w-3.5 h-3.5" />
                      <span className="text-xs font-bold uppercase tracking-wider">Apre (IA)</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm md:text-base leading-relaxed bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl rounded-tl-none border border-blue-100 dark:border-blue-900/30 whitespace-pre-wrap">
                      {log.respostaIa}
                    </p>
                  </div>
               </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
