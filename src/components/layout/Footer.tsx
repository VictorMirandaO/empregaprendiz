"use client"

import * as React from "react"
import Link from "next/link"
import { FooterLogo } from "@/components/ThemeLogo"
import { usePathname } from "next/navigation"
import { Instagram, Linkedin, Mail, MessageCircle } from "lucide-react"
import { useAuth } from "@/contextos/AuthContext"

export function Footer() {
  const { user, userType } = useAuth()
  const pathname = usePathname()
  
  const [gatewayChoice, setGatewayChoice] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/(^| )gateway_choice=([^;]+)/)
      if (match) setGatewayChoice(match[2])
    }
  }, [pathname])

  if (pathname === '/selecao') return null

  const isEmpresaContext = userType === "empresa" || (!user && gatewayChoice === "empresa")

  return (
    <footer className="w-full bg-[var(--surface)] border-t border-[var(--border-color)] pt-16 pb-8 px-4 mt-auto">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-[var(--border-color)] pb-12 mb-8">
        
        <div className="col-span-1 md:col-span-2 flex flex-col items-start text-left">
          <Link href="/" className="flex items-center gap-3 mb-4 group">
            <FooterLogo className="w-8 h-8 object-contain shadow-md" />
            <span className="font-display font-bold text-xl text-[var(--foreground)] tracking-tight">
              EmpregAprendiz
            </span>
          </Link>
          <p className="text-base text-[var(--color-neutral-base)] max-w-sm mb-6 leading-relaxed">
            Uma iniciativa independente do SEST SENAT Serra Verde para democratizar o acesso transparente ao mercado de trabalho jovem.
          </p>
          <div className="flex gap-4 mb-6">
            <div className="text-xs font-semibold px-3 py-1 bg-black/5 dark:bg-white/5 rounded-full border border-[var(--border-color)]">
              Inovação 2026
            </div>
            <div className="text-xs font-semibold px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20">
              100% Gratuito
            </div>
          </div>
          <div className="flex gap-4">
            <a href="https://wa.me/553182922596?text=Olá,%20gostaria%20de%20tirar%20uma%20dúvida%20sobre%20o%20Emprega%20Aprendiz" target="_blank" rel="noopener noreferrer" className="p-2 bg-[var(--background)] border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)] hover:text-emerald-500 hover:border-emerald-500 transition-colors">
              <MessageCircle className="w-5 h-5" />
            </a>
            <a href="https://instagram.com/empregaprendiz" target="_blank" rel="noopener noreferrer" className="p-2 bg-[var(--background)] border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)] hover:text-pink-500 hover:border-pink-500 transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="https://linkedin.com/company/empregaprendiz" target="_blank" rel="noopener noreferrer" className="p-2 bg-[var(--background)] border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)] hover:text-blue-500 hover:border-blue-500 transition-colors">
              <Linkedin className="w-5 h-5" />
            </a>
            <a href="mailto:suporte@empregaprendiz.com.br" target="_blank" rel="noopener noreferrer" className="p-2 bg-[var(--background)] border border-[var(--border-color)] rounded-full text-[var(--color-neutral-base)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors">
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-[var(--foreground)] mb-4 uppercase tracking-wider text-sm">Plataforma</h4>
          <nav className="flex flex-col gap-3 text-sm font-medium text-[var(--color-neutral-base)]">
            <Link href="/vitrine" className="hover:text-[var(--color-primary)] transition-colors w-fit">Vitrine de Talentos</Link>
            {isEmpresaContext ? (
              <>
                <Link href="/menu-empresa" className="hover:text-[var(--color-primary)] transition-colors w-fit">Painel Administrativo</Link>
                <Link href="/perfil-empresa" className="hover:text-[var(--color-primary)] transition-colors w-fit">Meu Perfil da Empresa</Link>
                <Link href="/como-funciona" className="hover:text-[var(--color-primary)] transition-colors w-fit">Como Funciona</Link>
              </>
            ) : (
              <>
                <Link href="/cursos" className="hover:text-[var(--color-primary)] transition-colors w-fit">Cursos Gratuitos</Link>
                <Link href="/como-funciona" className="hover:text-[var(--color-primary)] transition-colors w-fit">Como Funciona</Link>
                <Link href="/assistente" className="hover:text-[var(--color-primary)] transition-colors w-fit">Apre IA</Link>
              </>
            )}
          </nav>
        </div>

        <div>
          <h4 className="font-bold text-[var(--foreground)] mb-4 uppercase tracking-wider text-sm">Institucional</h4>
          <nav className="flex flex-col gap-3 text-sm font-medium text-[var(--color-neutral-base)]">
            <Link href="/sobre" className="hover:text-[var(--color-primary)] transition-colors w-fit">Sobre o Projeto</Link>
            <Link href="/equipe" className="hover:text-[var(--color-primary)] transition-colors w-fit">Nossa Equipe</Link>
            <Link href="/suporte" className="hover:text-[var(--color-primary)] transition-colors w-fit">Fale Conosco</Link>
            <Link href="/termos" className="hover:text-[var(--color-primary)] transition-colors w-fit">Termos & Privacidade</Link>
          </nav>
        </div>
      </div>

      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-[var(--color-neutral-base)] font-medium mt-12 border-t border-[var(--border-color)] pt-8">
        <p>© {new Date().getFullYear()} EmpregAprendiz. Todos os direitos reservados.</p>
        <p>Criado em Minas Gerais - Serra Verde.</p>
      </div>
    </footer>
  )
}
