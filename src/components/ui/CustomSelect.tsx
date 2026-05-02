"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"

interface CustomSelectProps {
  value: string
  onChange: (value: string) => void
  options: { label: string; value: string }[]
  placeholder?: string
  className?: string
  required?: boolean
}

export function CustomSelect({ value, onChange, options, placeholder = "Selecione...", className = "", required }: CustomSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const selectedOption = options.find(opt => opt.value === value)

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-12 px-4 rounded-xl border flex items-center justify-between transition-colors ${
          isOpen ? "border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]" : "border-[var(--border-color)]"
        } bg-transparent focus:border-[var(--color-accent)] outline-none text-[var(--foreground)] ${className}`}
      >
        <span className={!value ? "text-[var(--color-neutral-base)]" : ""}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform text-[var(--color-neutral-base)] ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-[var(--surface)] border border-[var(--border-color)] rounded-xl shadow-xl overflow-hidden">
          <ul className="max-h-[240px] overflow-y-auto">
            <li
              onClick={() => {
                onChange("")
                setIsOpen(false)
              }}
              className={`px-4 py-3 cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
                value === "" ? "bg-slate-50 dark:bg-slate-800/50 font-medium text-[var(--color-primary)]" : "text-[var(--foreground)]"
              }`}
            >
              {placeholder}
            </li>
            {options.map((option) => (
              <li
                key={option.value}
                onClick={() => {
                  onChange(option.value)
                  setIsOpen(false)
                }}
                className={`px-4 py-3 cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
                  value === option.value ? "bg-slate-50 dark:bg-slate-800/50 font-medium text-[var(--color-primary)]" : "text-[var(--foreground)]"
                }`}
              >
                {option.label}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {required && (
        <input 
          tabIndex={-1}
          autoComplete="off"
          style={{ opacity: 0, height: 0, position: 'absolute', pointerEvents: 'none', bottom: 0, left: '50%' }}
          value={value}
          onChange={() => {}}
          required={required}
        />
      )}
    </div>
  )
}
