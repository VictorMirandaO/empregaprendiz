import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { TEMPLATES, TemplateConfig } from "./templates";

interface CurriculoTemplateSelectorProps {
  templateSelecionado: string;
  onSelect: (id: string) => void;
}

export function CurriculoTemplateSelector({
  templateSelecionado,
  onSelect,
}: CurriculoTemplateSelectorProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-[var(--foreground)]">
          Escolha seu Template
        </h3>
        <span className="text-xs text-[var(--color-neutral-base)]">
          {TEMPLATES.length} modelos
        </span>
      </div>

      {/* Carrossel horizontal */}
      <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-4 pt-1 snap-x">
        {TEMPLATES.map((tpl) => {
          const isSelected = templateSelecionado === tpl.id;

          // Desenhar mini-preview para indicar o layout
          const isSidebar = tpl.layout.includes("sidebar");
          const isHeader = tpl.layout === "header-topo";
          const isDuplo = tpl.layout === "duas-colunas";

          return (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              key={tpl.id}
              onClick={() => onSelect(tpl.id)}
              className={`snap-start relative shrink-0 w-32 h-44 rounded-xl border-2 transition-all overflow-hidden flex flex-col bg-white ${
                isSelected
                  ? "border-blue-500 shadow-md shadow-blue-500/20"
                  : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              {/* Miniatura abstrata do layout */}
              <div className="flex-1 flex w-full h-full relative pointer-events-none">
                {/* Header Topo */}
                {isHeader && (
                  <div className="absolute top-0 w-full h-1/4" style={{ backgroundColor: tpl.cores.sidebar }} />
                )}
                
                {/* Sidebar Esquerda */}
                {isSidebar && tpl.layout === "sidebar-esquerda" && (
                  <div className="w-[35%] h-full" style={{ backgroundColor: tpl.cores.sidebar }} />
                )}
                
                {/* Sidebar Direita */}
                {isSidebar && tpl.layout === "sidebar-direita" && (
                  <div className="w-[65%] h-full relative">
                       {/* Elementos fakes */}
                      <div className="absolute top-4 left-3 w-1/2 h-1 rounded" style={{backgroundColor: tpl.cores.primary}}/>
                      <div className="absolute top-8 left-3 w-3/4 h-0.5 rounded opacity-30" style={{backgroundColor: tpl.cores.text}}/>
                  </div>
                )}
                
                {/* Duas colunas sem fundo diferenciado */}
                {isDuplo && (
                   <div className="flex w-full h-full px-2 pt-4 gap-2">
                       <div className="w-1/3 flex flex-col gap-1">
                          <div className="w-full h-1 rounded" style={{backgroundColor: tpl.cores.primary}}/>
                          <div className="w-2/3 h-0.5 rounded opacity-40 mt-2" style={{backgroundColor: tpl.cores.text}}/>
                       </div>
                       <div className="w-2/3 flex flex-col gap-2 border-l pl-2" style={{borderColor: tpl.cores.accent}}>
                          <div className="w-3/4 h-1.5 rounded" style={{backgroundColor: tpl.cores.primary}}/>
                          <div className="w-full h-0.5 rounded opacity-20" style={{backgroundColor: tpl.cores.text}}/>
                       </div>
                   </div>
                )}

                {!isSidebar && !isDuplo && (
                    <div className="flex-1 px-3 pt-8 pb-3 flex flex-col gap-1.5 items-center justify-start relative">
                        {/* Se não for Sidebar nem Duplo, desenha centralizado se única ou topo se header */}
                        <div className={`w-3/4 h-1.5 rounded ${isHeader ? "absolute top-2" : ""}`} style={{backgroundColor: isHeader ? tpl.cores.sidebarText : tpl.cores.primary}}/>
                        <div className={`w-1/2 h-0.5 rounded opacity-50 ${isHeader ? "absolute top-5" : ""}`} style={{backgroundColor: isHeader ? tpl.cores.sidebarText : tpl.cores.text}}/>
                        
                        <div className="mt-4 w-full h-0.5 rounded opacity-20" style={{backgroundColor: tpl.cores.text}}/>
                        <div className="w-full h-0.5 rounded opacity-20" style={{backgroundColor: tpl.cores.text}}/>
                    </div>
                )}

                {/* Conteúdo base na sidebar esquerda para dar "vida" */}
                {tpl.layout === "sidebar-esquerda" && (
                     <div className="flex-1 px-2 pt-6 pb-3 flex flex-col gap-1 relative">
                        <div className="w-full h-1.5 rounded" style={{backgroundColor: tpl.cores.primary}}/>
                        <div className="w-1/2 h-0.5 rounded opacity-30 mb-2" style={{backgroundColor: tpl.cores.text}}/>
                        <div className="w-full h-0.5 rounded opacity-20" style={{backgroundColor: tpl.cores.text}}/>
                        <div className="w-full h-0.5 rounded opacity-20" style={{backgroundColor: tpl.cores.text}}/>
                     </div>
                )}
                 {tpl.layout === "sidebar-direita" && (
                    <div className="w-[35%] h-full" style={{ backgroundColor: tpl.cores.sidebar }} />
                )}

              </div>

              {/* Nome do Template */}
              <div
                className={`h-8 flex items-center justify-center text-[10px] font-bold border-t transition-colors ${
                  isSelected
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {tpl.nome}
              </div>

              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
