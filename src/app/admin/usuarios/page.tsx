"use client"

import * as React from "react"
import { Users, Search, MoreVertical, Edit2, Trash2 } from "lucide-react"

export default function AdminUsuarios() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)] mb-2">
            Gestão de Usuários
          </h1>
          <p className="text-[var(--color-neutral-base)]">
            Gerencie os estudantes e parceiros registrados na plataforma.
          </p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl border border-[var(--border-color)] overflow-hidden flex flex-col items-center justify-center p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mb-4">
          <Users className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">Módulo em Desenvolvimento</h2>
        <p className="text-[var(--color-neutral-base)] max-w-md">
          A listagem e edição de perfis de estudantes e parceiros estará disponível nas próximas versões do MVP. 
          Atualmente a autenticação está sendo gerenciada diretamente pelo Firebase Authentication.
        </p>
      </div>
    </div>
  )
}
