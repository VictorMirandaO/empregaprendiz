"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/Button"

interface Campo {
  key: string
  label: string
  placeholder: string
  type?: "text" | "select" | "textarea"
  options?: string[]
}

interface SecaoEditavelProps {
  titulo: string
  icone: React.ReactNode
  campos: Campo[]
  items: any[]
  onChange: (items: any[]) => void
  maxItems?: number
  dica?: string
  itemLabel?: string
  renderCustomExtra?: (item: any, index: number, updateItem: (index: number, key: string, value: any) => void) => React.ReactNode
}

export function SecaoEditavel({
  titulo,
  icone,
  campos,
  items,
  onChange,
  maxItems = 10,
  dica,
  itemLabel = "item",
  renderCustomExtra,
}: SecaoEditavelProps) {
  const addItem = () => {
    if (items.length >= maxItems) return
    const novoItem: Record<string, string> = {}
    campos.forEach((c) => (novoItem[c.key] = ""))
    onChange([...items, novoItem])
  }

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, key: string, value: string) => {
    const updated = [...items]
    updated[index] = { ...updated[index], [key]: value }
    onChange(updated)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
          {icone} {titulo}
        </h3>
        {items.length < maxItems && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addItem}
            className="gap-1.5 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10 text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar {itemLabel}
          </Button>
        )}
      </div>

      {dica && (
        <p className="text-xs text-[var(--color-neutral-base)] -mt-2">{dica}</p>
      )}

      <AnimatePresence mode="popLayout">
        {items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="relative group"
          >
            <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] space-y-3 hover:border-[var(--color-primary)]/20 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-[var(--color-neutral-base)] font-medium flex items-center gap-1">
                  <GripVertical className="w-3 h-3" />
                  {itemLabel} {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="p-1.5 rounded-lg text-[var(--color-neutral-base)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100"
                  title="Remover"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className={`grid gap-3 ${campos.length > 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
                {campos.map((campo) => (
                  <div key={campo.key} className={campo.type === "textarea" ? "col-span-full" : ""}>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">
                      {campo.label}
                    </label>
                    {campo.type === "select" ? (
                      <select
                        value={item[campo.key] || ""}
                        onChange={(e) => updateItem(index, campo.key, e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-white dark:bg-slate-800 text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm"
                      >
                        {campo.options?.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : campo.type === "textarea" ? (
                      <textarea
                        value={item[campo.key] || ""}
                        onChange={(e) => updateItem(index, campo.key, e.target.value)}
                        placeholder={campo.placeholder}
                        rows={2}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm resize-none"
                      />
                    ) : (
                      <input
                        type="text"
                        value={item[campo.key] || ""}
                        onChange={(e) => updateItem(index, campo.key, e.target.value)}
                        placeholder={campo.placeholder}
                        className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
              {renderCustomExtra && renderCustomExtra(item, index, updateItem)}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {items.length === 0 && (
        <button
          type="button"
          onClick={addItem}
          className="w-full p-6 rounded-xl border-2 border-dashed border-[var(--border-color)] hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary)]/5 transition-all flex flex-col items-center gap-2 group"
        >
          <Plus className="w-5 h-5 text-[var(--color-neutral-base)] group-hover:text-[var(--color-primary)] transition-colors" />
          <span className="text-sm font-medium text-[var(--color-neutral-base)] group-hover:text-[var(--color-primary)] transition-colors">
            Adicionar {itemLabel}
          </span>
        </button>
      )}
    </div>
  )
}
