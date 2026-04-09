"use client"

import * as React from "react"
import type { CurriculoData } from "@/servicos/curriculo"
import { Globe, Link2, Mail, MapPin, Phone, Github, Linkedin } from "lucide-react"
import { TEMPLATES } from "./templates"

interface CurriculoPreviewProps {
  dados: CurriculoData
}

export function CurriculoPreview({ dados }: CurriculoPreviewProps) {
  const nome = dados.nomeCompleto || "Seu Nome"
  const temResumo = dados.resumo && dados.resumo.length > 5
  const temFormacao = dados.escolaridade.instituicao || dados.escolaridade.curso
  const temCerts = dados.certificados.length > 0
  const temExp = dados.experiencias.length > 0
  const temHab = dados.habilidades.length > 0
  const temComp = dados.competencias.length > 0
  const temIdiomas = dados.idiomas.length > 0
  const temLinks = dados.links.length > 0
  const temAreas = dados.areasInteresse.length > 0

  // Obter a configuração do template atual
  const templateConfig = TEMPLATES.find((t) => t.id === dados.templateId) || TEMPLATES[0]
  const { cores, layout, fonte } = templateConfig

  const isSidebarLeft = layout === "sidebar-esquerda"
  const isSidebarRight = layout === "sidebar-direita"
  const isHeaderTopo = layout === "header-topo"
  const isDuasColunas = layout === "duas-colunas"
  const isColunaUnica = layout === "coluna-unica"

  const hasSidebar = isSidebarLeft || isSidebarRight

  // Estrutura de Contato e Resumos Menores 
  const DadosGerais = () => (
    <>
      {/* Contato */}
      <div className="mb-3">
        <p className="text-[0.6em] uppercase tracking-widest opacity-60 font-bold mb-1 border-b pb-1" style={{ borderColor: hasSidebar ? 'rgba(255,255,255,0.1)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>Contato</p>
        {dados.email && <p className="text-[0.72em] opacity-80 flex items-center gap-1 mb-0.5 break-all" style={{ color: hasSidebar ? cores.sidebarText : cores.text }}><Mail className="w-2 h-2 shrink-0" /> {dados.email}</p>}
        {dados.telefone && dados.mostrarTelefoneNoPdf && <p className="text-[0.72em] opacity-80 flex items-center gap-1 mb-0.5" style={{ color: hasSidebar ? cores.sidebarText : cores.text }}><Phone className="w-2 h-2 shrink-0" /> {dados.telefone}</p>}
        {dados.cidade && <p className="text-[0.72em] opacity-80 flex items-center gap-1" style={{ color: hasSidebar ? cores.sidebarText : cores.text }}><MapPin className="w-2 h-2 shrink-0" /> {dados.cidade}</p>}
      </div>

      {/* Links */}
      {temLinks && (
        <div className="mb-3">
          <p className="text-[0.6em] uppercase tracking-widest opacity-60 font-bold mb-1 border-b pb-1" style={{ borderColor: hasSidebar ? 'rgba(255,255,255,0.1)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>Links</p>
          {dados.links.map((l, i) => {
            const urlLow = l.url.toLowerCase();
            const IconRender = urlLow.includes("github.com") ? Github : urlLow.includes("linkedin.com") ? Linkedin : Link2;
            return (
              <p key={i} className="text-[0.68em] opacity-80 flex items-center gap-1 mb-0.5 break-all" style={{ color: hasSidebar ? cores.sidebarText : cores.text }}>
                <IconRender className="w-2 h-2 shrink-0" /> {l.label || l.url}
              </p>
            );
          })}
        </div>
      )}

      {/* Competências */}
      {temComp && (
        <div className="mb-3">
          <p className="text-[0.6em] uppercase tracking-widest opacity-60 font-bold mb-1 border-b pb-1" style={{ borderColor: hasSidebar ? 'rgba(255,255,255,0.1)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>Competências</p>
          {dados.competencias.map((c, i) => (
            <div key={i} className="flex justify-between items-center mb-0.5">
              <span className="text-[0.72em]" style={{ color: hasSidebar ? cores.sidebarText : cores.text }}>{c.nome}</span>
              <span className="text-[0.55em] opacity-60" style={{ color: hasSidebar ? cores.sidebarText : cores.textLight }}>{c.nivel}</span>
            </div>
          ))}
        </div>
      )}

      {/* Habilidades */}
      {temHab && (
        <div className="mb-3">
          <p className="text-[0.6em] uppercase tracking-widest opacity-60 font-bold mb-1 border-b pb-1" style={{ borderColor: hasSidebar ? 'rgba(255,255,255,0.1)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>Habilidades</p>
          <div className="flex flex-wrap gap-0.5">
            {dados.habilidades.map((h, i) => (
              <span key={i} className="text-[0.6em] px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: hasSidebar ? 'rgba(255,255,255,0.15)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>{h}</span>
            ))}
          </div>
        </div>
      )}

      {/* Idiomas */}
      {temIdiomas && (
        <div className="mb-3">
          <p className="text-[0.6em] uppercase tracking-widest opacity-60 font-bold mb-1 border-b pb-1" style={{ borderColor: hasSidebar ? 'rgba(255,255,255,0.1)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>Idiomas</p>
          {dados.idiomas.map((id, i) => (
            <div key={i} className="flex justify-between items-center mb-0.5">
              <span className="text-[0.72em]" style={{ color: hasSidebar ? cores.sidebarText : cores.text }}>
                {id.nome}{id.dominios && id.dominios.length > 0 && id.nivel !== "Nativo" ? ` — (${id.dominios.join(', ')})` : ""}
              </span>
              <span className="text-[0.55em] opacity-60" style={{ color: hasSidebar ? cores.sidebarText : cores.textLight }}>{id.nivel}</span>
            </div>
          ))}
        </div>
      )}

      {/* Áreas de Interesse */}
      {temAreas && (
        <div className="mb-3">
          <p className="text-[0.6em] uppercase tracking-widest opacity-60 font-bold mb-1 border-b pb-1" style={{ borderColor: hasSidebar ? 'rgba(255,255,255,0.1)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>Interesses</p>
          <div className="flex flex-wrap gap-0.5">
            {dados.areasInteresse.map((a, i) => (
              <span key={i} className="text-[0.6em] px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: hasSidebar ? 'rgba(255,255,255,0.15)' : cores.accent, color: hasSidebar ? cores.sidebarText : cores.primary }}>{a}</span>
            ))}
          </div>
        </div>
      )}
    </>
  )

  const DadosPrincipais = () => (
    <>
      {/* Objetivo */}
      {temResumo && (
        <div className="mb-3">
          <h2 className="text-[0.75em] font-bold uppercase tracking-widest mb-1.5 border-b pb-1" style={{ color: cores.primary, borderColor: cores.accent }}>Objetivo / Sobre Mim</h2>
          <p className="text-[0.72em] leading-snug line-clamp-4" style={{ color: cores.text }}>{dados.resumo}</p>
        </div>
      )}

      {/* Formação */}
      {temFormacao && (
        <div className="mb-3">
          <h2 className="text-[0.75em] font-bold uppercase tracking-widest mb-1.5 border-b pb-1" style={{ color: cores.primary, borderColor: cores.accent }}>Formação Acadêmica</h2>
          <p className="text-[0.78em] font-bold" style={{ color: cores.text }}>
            {dados.escolaridade.curso}{dados.escolaridade.status ? ` — ${dados.escolaridade.status}` : ""}
          </p>
          {dados.escolaridade.instituicao && <p className="text-[0.68em]" style={{ color: cores.textLight }}>{dados.escolaridade.instituicao}</p>}
          {dados.escolaridade.conclusao && <p className="text-[0.6em] opacity-80" style={{ color: cores.textLight }}>Conclusão: {dados.escolaridade.conclusao}</p>}
        </div>
      )}

      {/* Certificados */}
      {temCerts && (
        <div className="mb-3">
          <h2 className="text-[0.75em] font-bold uppercase tracking-widest mb-1.5 border-b pb-1" style={{ color: cores.primary, borderColor: cores.accent }}>Cursos & Certificados</h2>
          {dados.certificados.map((c, i) => (
            <div key={i} className="flex justify-between mb-0.5">
              <div>
                <p className="text-[0.72em] font-semibold" style={{ color: cores.text }}>{c.nome}</p>
                <p className="text-[0.6em]" style={{ color: cores.textLight }}>{c.instituicao}</p>
              </div>
              <span className="text-[0.6em] shrink-0" style={{ color: cores.textLight }}>{c.ano}</span>
            </div>
          ))}
        </div>
      )}

      {/* Experiência */}
      <div className="mb-3">
        <h2 className="text-[0.75em] font-bold uppercase tracking-widest mb-1.5 border-b pb-1" style={{ color: cores.primary, borderColor: cores.accent }}>Experiência / Vivência</h2>
        {temExp ? dados.experiencias.map((exp, i) => (
          <div key={i} className="mb-1.5">
            <p className="text-[0.78em] font-bold" style={{ color: cores.text }}>{exp.titulo}</p>
            <p className="text-[0.6em]" style={{ color: cores.textLight }}>{exp.local}{exp.periodo ? ` • ${exp.periodo}` : ""}</p>
            {exp.descricao && <p className="text-[0.65em] opacity-90 leading-snug mt-0.5 line-clamp-2" style={{ color: cores.text }}>{exp.descricao}</p>}
          </div>
        )) : (
          <p className="text-[0.68em] italic" style={{ color: cores.textLight }}>Em busca da primeira experiência profissional.</p>
        )}
      </div>
    </>
  )

  const NomeRole = ({ inHeader = false }) => (
    <div className={inHeader ? "text-center mb-4" : "mb-4"}>
       <h1 className="font-bold text-[1.4em] leading-tight mb-0.5 break-words" style={{ color: paramsForName(inHeader) }}>{nome}</h1>
       <p className="text-[0.7em] opacity-80" style={{ color: paramsForRole(inHeader) }}>
         {dados.escolaridade.curso || "Jovem Aprendiz"}
       </p>
    </div>
  )

  const paramsForName = (inHeader: boolean) => {
      if (inHeader && isHeaderTopo) return cores.sidebarText;
      if (hasSidebar && !inHeader) return cores.sidebarText;
      return cores.primary;
  }
  
  const paramsForRole = (inHeader: boolean) => {
      if (inHeader && isHeaderTopo) return cores.sidebarText;
      if (hasSidebar && !inHeader) return cores.sidebarText;
      return cores.textLight;
  }

  return (
    <div className={`w-full shadow-2xl rounded-sm border border-slate-200 overflow-hidden font-${fonte.toLowerCase()}`} style={{ aspectRatio: "210/297", fontSize: "0.55em", backgroundColor: cores.background }}>
      
      {/* HEADER TOPO (Se aplicável) */}
      {isHeaderTopo && (
         <div className="w-full p-4 flex flex-col items-center justify-center text-center" style={{ backgroundColor: cores.sidebar }}>
             <NomeRole inHeader={true} />
             
             {/* Contatos em linha no Header */}
             <div className="flex flex-wrap items-center justify-center gap-3 text-[0.68em]" style={{ color: cores.sidebarText }}>
                 {dados.email && <span className="flex items-center gap-1 opacity-80"><Mail className="w-2 h-2" /> {dados.email}</span>}
                 {dados.telefone && dados.mostrarTelefoneNoPdf && <span className="flex items-center gap-1 opacity-80"><Phone className="w-2 h-2" /> {dados.telefone}</span>}
                 {dados.cidade && <span className="flex items-center gap-1 opacity-80"><MapPin className="w-2 h-2" /> {dados.cidade}</span>}
             </div>
         </div>
      )}

      {/* CONTEÚDO */}
      <div className={`flex w-full ${isHeaderTopo ? 'h-[calc(100%-80px)]' : 'h-full'} ${isSidebarRight ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* SIDEBAR */}
        {hasSidebar && (
          <div className="w-[32%] p-4 flex flex-col" style={{ fontSize: "1em", backgroundColor: cores.sidebar }}>
            {!isHeaderTopo && <NomeRole />}
            <DadosGerais />
          </div>
        )}

        {/* MAIN (Single Column, Header Topo, or Duas Colunas sem Sidebar visual) */}
        <div className={`${hasSidebar ? 'w-[68%]' : 'w-full'} p-4 flex flex-col`} style={{ fontSize: "1em" }}>
            
            {/* Se for Single Column ou Duas Colunas, o Nome vem no corpo principal caso não tenha HeaderTopo */}
            {(!hasSidebar && !isHeaderTopo) && <NomeRole />}

            {/* Layout de Duas Colunas ou Coluna Única */}
            {isDuasColunas ? (
              <div className="flex w-full gap-4">
                 <div className="w-[35%] flex flex-col pr-4 border-r" style={{ borderColor: cores.accent }}>
                    <DadosGerais />
                 </div>
                 <div className="w-[65%] flex flex-col">
                    <DadosPrincipais />
                 </div>
              </div>
            ) : isColunaUnica || isHeaderTopo ? (
              <div className="w-full max-w-[80%] mx-auto">
                 {/* No modo single, unimos as seções. */}
                 {/* Primeiro contatos abaixo do nome se não estiver no header */}
                 {!isHeaderTopo && (
                    <div className="flex flex-wrap gap-4 mb-4 pb-2 border-b" style={{ borderColor: cores.accent, color: cores.textLight, fontSize: "0.72em" }}>
                        {dados.email && <span className="flex items-center gap-1"><Mail className="w-2 h-2" /> {dados.email}</span>}
                        {dados.telefone && dados.mostrarTelefoneNoPdf && <span className="flex items-center gap-1"><Phone className="w-2 h-2" /> {dados.telefone}</span>}
                        {dados.cidade && <span className="flex items-center gap-1"><MapPin className="w-2 h-2" /> {dados.cidade}</span>}
                    </div>
                 )}
                 <DadosPrincipais />
                 {/* No single column as habilidades e idiomas vão pro fim */}
                 <div className="mt-2 pt-2 border-t" style={{ borderColor: cores.accent }}>
                     <DadosGerais />
                 </div>
              </div>
            ) : (
               <DadosPrincipais />
            )}

        </div>
      </div>
    </div>
  )
}
