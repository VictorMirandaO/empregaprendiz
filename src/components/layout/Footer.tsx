import * as React from "react"
import Link from "next/link"

export function Footer() {
  return (
    <footer className="w-full bg-[var(--surface)] border-t border-[var(--border-color)] pt-16 pb-8 px-4 mt-auto">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-[var(--border-color)] pb-12 mb-8">
        
        <div className="col-span-1 md:col-span-2 flex flex-col items-start text-left">
          <Link href="/" className="flex items-center gap-3 mb-4 group">
            <div className="w-8 h-8 rounded-xl bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm shadow-md">
              EA
            </div>
            <span className="font-display font-bold text-xl text-[var(--foreground)] tracking-tight">
              Emprega Aprendiz
            </span>
          </Link>
          <p className="text-base text-[var(--color-neutral-base)] max-w-sm mb-6 leading-relaxed">
            Uma iniciativa independente do SEST SENAT Serra Verde para democratizar o acesso transparente ao mercado de trabalho jovem.
          </p>
          <div className="flex gap-4">
            {/* Social or institutional badges placeholder */}
            <div className="text-xs font-semibold px-3 py-1 bg-black/5 dark:bg-white/5 rounded-full border border-[var(--border-color)]">
              Inovação 2026
            </div>
            <div className="text-xs font-semibold px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20">
              100% Gratuito
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-[var(--foreground)] mb-4 uppercase tracking-wider text-sm">Plataforma</h4>
          <nav className="flex flex-col gap-3 text-sm font-medium text-[var(--color-neutral-base)]">
            <Link href="/vagas" className="hover:text-[var(--color-primary)] transition-colors w-fit">Encontrar Vagas</Link>
            <Link href="/como-funciona" className="hover:text-[var(--color-primary)] transition-colors w-fit">Como Funciona</Link>
            <Link href="/assistente" className="hover:text-[var(--color-primary)] transition-colors w-fit">Apre IA</Link>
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

      {/* Seção de FAQ Rápido do Footer */}
      <div className="max-w-6xl mx-auto border-b border-[var(--border-color)] pb-12 mb-8">
        <h4 className="font-bold text-[var(--foreground)] mb-6 uppercase tracking-wider text-sm text-center">Perguntas Frequentes (FAQ)</h4>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-[var(--color-neutral-base)]">
          <div className="bg-black/5 dark:bg-white/5 p-5 rounded-2xl">
            <strong className="block text-[var(--foreground)] mb-2">Precisa ter vaga aberta para eu ser chamado?</strong>
            Não! Seu perfil funciona como um banco de talentos. As empresas parceiras podem te encontrar e te convidar mesmo que não haja uma publicação de vaga ativa.
          </div>
          <div className="bg-black/5 dark:bg-white/5 p-5 rounded-2xl">
            <strong className="block text-[var(--foreground)] mb-2">A plataforma cobra alguma taxa?</strong>
            Não. O Emprega Aprendiz é um sistema mantido com propósito educativo e social (Inovação 2026), 100% gratuito para o jovem.
          </div>
          <div className="bg-black/5 dark:bg-white/5 p-5 rounded-2xl">
            <strong className="block text-[var(--foreground)] mb-2">Nunca trabalhei, posso me candidatar?</strong>
            Sim! A Lei da Aprendizagem existe justamente para quem não tem experiência. O currículo mágico ajuda a destacar suas habilidades escolares.
          </div>
          <div className="bg-black/5 dark:bg-white/5 p-5 rounded-2xl">
            <strong className="block text-[var(--foreground)] mb-2">A Apre IA responde sozinha?</strong>
            A Apre orienta sobre currículo e mercado, mas as entrevistas e aprovações vêm diretamente de recrutadores humanos das empresas!
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-[var(--color-neutral-base)] font-medium">
        <p>© 2026 Emprega Aprendiz. Todos os direitos reservados.</p>
        <p>Criado em Minas Gerais - Serra Verde.</p>
      </div>
    </footer>
  )
}
