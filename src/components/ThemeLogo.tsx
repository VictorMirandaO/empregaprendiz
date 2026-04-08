"use client"

import * as React from "react"
import { useTheme } from "next-themes"

export function NavbarLogo({ className = "h-8 w-auto" }) {
  const { theme, systemTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [isColorblind, setIsColorblind] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    
    const checkColorblind = () => {
      setIsColorblind(document.documentElement.getAttribute("data-colorblind") === "true")
    }
    
    checkColorblind()
    
    // Observers to instantly switch if the user clicks the setting
    const observer = new MutationObserver(checkColorblind)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-colorblind"] })
    
    return () => observer.disconnect()
  }, [])

  // To avoid hydration mismatch and jumping, we can pre-render multiple imgs with CSS
  // but since we read data-colorblind from DOM we rely on JS anyway.
  if (!mounted) {
    return (
      <div className={`w-32 h-8 bg-black/5 dark:bg-white/5 animate-pulse rounded-lg`} />
    )
  }

  const currentTheme = theme === "system" ? systemTheme : theme

  if (isColorblind) {
    return <img src="/logos/log_daltonico.png" alt="Emprega Aprendiz" className={`object-contain ${className}`} />
  }

  if (currentTheme === "dark") {
    return <img src="/logos/log_black-bg.png" alt="Emprega Aprendiz" className={`object-contain ${className}`} />
  }

  return <img src="/logos/log_white-bg.png" alt="Emprega Aprendiz" className={`object-contain ${className}`} />
}

export function FooterLogo({ className = "h-12 w-auto" }) {
  // A logo do footer original provavelmente é branca.
  // Usamos 'brightness-0 dark:brightness-100 dark:invert-0' ou semelhante para garantir
  // que ela fique preta no modo claro (onde o fundo é branco) e reverta pro original no modo escuro.
  return <img src="/logos/log_mc-footer.png" alt="Emprega Aprendiz - Footer" className={`object-contain transition-all ${className} brightness-0 dark:brightness-100 dark:invert-0`} />
}
