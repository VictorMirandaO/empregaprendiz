import React from "react"
import { CATEGORIAS_CURSOS } from "./dados-cursos"

interface FiltroCursosProps {
  categoriaAtiva: string
  onSelecionarCategoria: (categoria: string) => void
}

export function FiltroCursos({ categoriaAtiva, onSelecionarCategoria }: FiltroCursosProps) {
  const todasCategorias = ["Todos", ...CATEGORIAS_CURSOS]

  return (
    <div className="w-full overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
      <div className="flex flex-nowrap gap-2 w-max mx-auto sm:mx-0 pr-4 sm:pr-0">
        {todasCategorias.map(cat => (
          <button
            key={cat}
            onClick={() => onSelecionarCategoria(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
              categoriaAtiva === cat
                ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-md"
                : "bg-black/5 dark:bg-white/5 text-[var(--color-neutral-base)] border-[var(--border-color)] hover:border-[var(--color-primary)]/50 hover:text-[var(--foreground)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  )
}
