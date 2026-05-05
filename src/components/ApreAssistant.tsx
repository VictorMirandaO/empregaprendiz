"use client"

import * as React from "react"
import { Bot, X, Send } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { usePathname } from "next/navigation"
import { useAuth } from "@/contextos/AuthContext"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { carregarCurriculo, CurriculoData } from "@/servicos/curriculo"

type Message = {
  role: "user" | "assistant"
  content: string
}

export function ApreAssistant() {
  const pathname = usePathname()
  const { user, userType } = useAuth()
  
  const [gatewayChoice, setGatewayChoice] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/(^| )gateway_choice=([^;]+)/)
      if (match) setGatewayChoice(match[2])
    }
  }, [pathname])

  // Decide se mostra o modo empresa baseado no tipo de usuário ou na rota
  const isEmpresaRoute = userType === "empresa" || (!user && gatewayChoice === "empresa") || pathname.startsWith("/menu-empresa") || pathname.startsWith("/perfil-empresa")

  const [isOpen, setIsOpen] = React.useState(false)
  const [messages, setMessages] = React.useState<Message[]>([])
  const [curriculo, setCurriculo] = React.useState<any | null>(null)

  React.useEffect(() => {
    if (user && userType === "jovem") {
      carregarCurriculo(user.uid).then(data => {
        if (data) {
          // Simplifica os dados para não sobrecarregar o prompt
          const simplified = {
            nomeCompleto: data.nomeCompleto,
            resumo: data.resumo,
            escolaridade: data.escolaridade,
            habilidades: data.habilidades,
            certificados: data.certificados?.map(c => c.nome),
            experiencias: data.experiencias?.map(e => e.titulo),
            areasInteresse: data.areasInteresse
          }
          setCurriculo(simplified)
        }
      })
    }
  }, [user, userType])

  React.useEffect(() => {
    setMessages([
      { 
        role: "assistant", 
        content: isEmpresaRoute 
          ? "Olá! Eu sou o Apre, o assistente da plataforma. Posso te ajudar a encontrar os melhores talentos na nossa Vitrine, explicar como funciona o desbloqueio de contatos ou a ativação da sua conta. Como posso ser útil hoje?"
          : "Oi! Eu sou o Apre, seu mentor de carreira. Analisei seu perfil e estou pronto para te dar dicas de como brilhar na Vitrine de Talentos e conquistar seu primeiro emprego. Quer saber como melhorar seu currículo ou quais cursos fazer?" 
      }
    ])
  }, [isEmpresaRoute])

  const [input, setInput] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  React.useEffect(() => {
    if (isOpen) scrollToBottom()
  }, [messages, isOpen])

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMsg = text.trim()
    setInput("")

    if (!user) {
      const userMessageCount = messages.filter(m => m.role === "user").length
      if (userMessageCount >= 1) {
        setMessages(prev => [
          ...prev, 
          { role: "user", content: userMsg },
          { 
            role: "assistant", 
            content: "Por segurança, cadastre-se primeiro! 🔒\n\nPara te oferecer uma orientação mais precisa e manter todas as suas informações protegidas, eu preciso que você tenha um perfil. Assim eu consigo analisar suas habilidades e te dar dicas 100% personalizadas, além de garantir a sua privacidade.\n\n[Criar minha conta grátis](/entrar)" 
          }
        ])
        return
      }
    }

    setMessages(prev => [...prev, { role: "user", content: userMsg }])
    setIsLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userMsg, 
          isEmpresa: isEmpresaRoute,
          curriculoData: curriculo 
        })
      })
      const data = await res.json()

      setMessages(prev => [...prev, { role: "assistant", content: data.reply }])
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", content: "Desculpe, tive um probleminha para responder agora." }])
    } finally {
      setIsLoading(false)
    }
  }

  const suggestionsJovem = [
    "O que é Jovem Aprendiz?",
    "Como montar meu currículo?",
    "Direitos do Aprendiz"
  ]
  const suggestionsEmpresa = [
    "Como encontro talentos?",
    "Como desbloquear contatos?",
    "O que é a Vitrine de Talentos?"
  ]

  const suggestions = isEmpresaRoute ? suggestionsEmpresa : suggestionsJovem

  if (pathname === '/selecao') return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-accent)] text-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform z-40 ${isOpen ? 'scale-0' : 'scale-100'}`}
        aria-label="Falar com o Apre"
      >
        <Bot className="w-7 h-7" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 w-[350px] sm:w-[400px] h-[500px] max-h-[calc(100vh-100px)] flex flex-col glass-panel rounded-3xl border border-[var(--border-color)] shadow-2xl z-40 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[var(--color-primary)] p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold font-display leading-tight">Apre</h3>
                  <p className="text-xs text-blue-100">Assistente IA</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsOpen(false)
                  // Limpa as mensagens ao fechar para não "lembrar" na próxima vez, garantindo privacidade
                  setMessages([{ 
                    role: "assistant", 
                    content: isEmpresaRoute 
                      ? "Olá! Eu sou o Apre, o assistente da plataforma. Posso te ajudar a encontrar os melhores talentos na nossa Vitrine, explicar como funciona o desbloqueio de contatos ou a ativação da sua conta. Como posso ser útil hoje?"
                      : "Oi! Eu sou o Apre, seu assistente virtual. Posso tirar suas dúvidas sobre Jovem Aprendiz, entrevistas ou como montar seu currículo. O que você quer saber?" 
                  }])
                }}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                aria-label="Fechar janela"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-[var(--background)]/50">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex max-w-[85%] ${msg.role === 'user' ? 'self-end justify-end' : 'self-start justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex shrink-0 items-center justify-center mr-2 mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[var(--color-primary)] text-white rounded-tr-sm' 
                      : 'bg-black/5 dark:bg-white/10 text-[var(--foreground)] rounded-tl-sm'
                  }`}>
                    <div className="markdown-content">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-2" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal ml-4 mb-2" {...props} />,
                          li: ({node, ...props}) => <li className="mb-1" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold text-[var(--color-primary)] dark:text-blue-400" {...props} />,
                          a: ({node, ...props}) => <a className="text-[var(--color-primary)] underline hover:opacity-80" target="_blank" rel="noopener noreferrer" {...props} />
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="self-start flex items-center gap-2 max-w-[85%] ml-8">
                  <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/10 flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-neutral-base)] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[var(--color-neutral-base)] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[var(--color-neutral-base)] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-2">
                {suggestions.map((sug, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSend(sug)}
                    className="text-xs font-medium text-[var(--color-primary)] bg-[var(--color-primary)]/10 px-3 py-1.5 rounded-full hover:bg-[var(--color-primary)]/20 transition-colors text-left"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-[var(--border-color)] bg-[var(--background)]">
              <form 
                className="flex items-center gap-2 relative"
                onSubmit={e => {
                  e.preventDefault()
                  handleSend(input)
                }}
              >
                <input 
                  type="text" 
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Escreva sua dúvida..." 
                  className="w-full h-12 rounded-full pl-4 pr-12 bg-black/5 dark:bg-white/5 border border-transparent focus:border-[var(--color-primary)] outline-none text-[var(--foreground)] text-sm transition-colors"
                />
                <button 
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Enviar mensagem"
                  className="absolute right-1 w-10 h-10 flex items-center justify-center rounded-full bg-[var(--color-primary)] text-white hover:scale-105 disabled:opacity-50 transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
