import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Link as PDFLink,
} from "@react-pdf/renderer";
import type { CurriculoData } from "@/servicos/curriculo";
import { TEMPLATES, TemplateConfig } from "./templates";

// Registro da Fonte Inter
Font.register({
  family: "Inter",
  fonts: [
    { src: "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hjQ.ttf", fontWeight: 400 },
    { src: "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fAZ9hjQ.ttf", fontWeight: 600 },
    { src: "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYAZ9hjQ.ttf", fontWeight: 700 },
  ],
});

// Estilos Estruturais Básicos (Cores são todas injetadas pelas props do Template)
const s = StyleSheet.create({
  page: { flexDirection: "row", fontSize: 9 },
  sidebarBase: { padding: 24, paddingTop: 36, display: "flex", flexDirection: "column" as const },
  mainBase: { padding: 28, paddingTop: 36, display: "flex", flexDirection: "column" as const },
  duploCol1: { width: "35%", borderRightWidth: 1, paddingRight: 16 },
  duploCol2: { width: "65%", paddingLeft: 16 },
  tag: {
    fontSize: 7.5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginRight: 4,
    marginBottom: 4,
  },
  rowItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 5 },
  nivelBar: { flexDirection: "row", gap: 2 },
  nivelDot: { width: 6, height: 6, borderRadius: 3, marginLeft: 2 },
  headerTopo: { padding: 24, paddingVertical: 36, alignItems: "center", textAlign: "center", flexDirection: "column" as const },
  contactRow: { flexDirection: "row", gap: 12, justifyContent: "center", flexWrap: "wrap" },
  contactLine: { flexDirection: "row", gap: 12, flexWrap: "wrap", marginBottom: 12, paddingBottom: 8, borderBottomWidth: 1 },
});


// Auxiliares
function NivelIndicador({ nivel, colorLight, colorDark }: { nivel: string, colorLight: string, colorDark: string }) {
  const niveis = ["Básico", "Intermediário", "Avançado", "Nativo"];
  const idx = niveis.indexOf(nivel);
  const filled = idx === -1 ? 1 : idx + 1;
  return (
    <View style={s.nivelBar}>
      {[1, 2, 3, 4].map((n) => (
        <View key={n} style={[s.nivelDot, { backgroundColor: n <= filled ? colorDark : colorLight }]} />
      ))}
    </View>
  );
}

export function CurriculoPDF({ dados }: { dados: CurriculoData }) {
  const nome = dados.nomeCompleto || "Seu Nome";
  const temResumo = dados.resumo && dados.resumo.length > 5;
  const temFormacao = dados.escolaridade.instituicao || dados.escolaridade.curso;
  const temCerts = dados.certificados.length > 0;
  const temExp = dados.experiencias.length > 0;
  const temHab = dados.habilidades.length > 0;
  const temComp = dados.competencias.length > 0;
  const temIdiomas = dados.idiomas.length > 0;
  const temLinks = dados.links.length > 0;
  const temAreas = dados.areasInteresse.length > 0;

  const tpl = TEMPLATES.find((t) => t.id === dados.templateId) || TEMPLATES[0];
  const { cores, layout, fonte } = tpl;

  const isLeft = layout === "sidebar-esquerda";
  const isRight = layout === "sidebar-direita";
  const isTop = layout === "header-topo";
  const isDuplo = layout === "duas-colunas";
  const isUnico = layout === "coluna-unica";

  const hasSidebar = isLeft || isRight;

  const getBorderColor = (inSidebar: boolean) => inSidebar ? "rgba(255,255,255,0.15)" : cores.accent;
  
  // -- BLOCOS REUSÁVEIS --
  
  const ContatosLinks = ({ inSidebar = false }) => (
    <View>
      {/* Contato */}
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 8, fontWeight: 700, color: inSidebar ? "rgba(255,255,255,0.5)" : cores.primary, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: getBorderColor(inSidebar) }}>Contato</Text>
        {dados.email && <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text, marginBottom: 3 }}>📧 {dados.email}</Text>}
        {dados.telefone && dados.mostrarTelefoneNoPdf && <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text, marginBottom: 3 }}>📱 {dados.telefone}</Text>}
        {dados.cidade && <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text, marginBottom: 3 }}>📍 {dados.cidade}</Text>}
      </View>
      {/* Links */}
      {temLinks && (
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 8, fontWeight: 700, color: inSidebar ? "rgba(255,255,255,0.5)" : cores.primary, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: getBorderColor(inSidebar) }}>Links</Text>
          {dados.links.map((link, i) => (
             <PDFLink key={i} src={link.url} style={{ fontSize: 8, color: inSidebar ? "rgba(255,255,255,0.85)" : cores.text, marginBottom: 4, textDecoration: "none" }}>
               🔗 {link.label || link.url}
             </PDFLink>
          ))}
        </View>
      )}
    </View>
  );

  const CompetenciasIdiomasAreas = ({ inSidebar = false }) => (
    <View>
       {temComp && (
         <View style={{ marginBottom: 16 }}>
             <Text style={{ fontSize: 8, fontWeight: 700, color: inSidebar ? "rgba(255,255,255,0.5)" : cores.primary, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: getBorderColor(inSidebar) }}>Competências</Text>
             {dados.competencias.map((comp, i) => (
                <View key={i} style={s.rowItem}>
                   <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text }}>{comp.nome}</Text>
                   <NivelIndicador nivel={comp.nivel} colorLight={inSidebar ? "rgba(255,255,255,0.2)" : cores.accent} colorDark={inSidebar ? "rgba(255,255,255,0.9)" : cores.primary} />
                </View>
             ))}
         </View>
       )}
       {temHab && (
         <View style={{ marginBottom: 16 }}>
             <Text style={{ fontSize: 8, fontWeight: 700, color: inSidebar ? "rgba(255,255,255,0.5)" : cores.primary, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: getBorderColor(inSidebar) }}>Habilidades</Text>
             <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {dados.habilidades.map((hab, i) => (
                   <Text key={i} style={[s.tag, { backgroundColor: inSidebar ? "rgba(255,255,255,0.15)" : cores.accent, color: inSidebar ? cores.sidebarText : cores.primary }]}>{hab}</Text>
                ))}
             </View>
         </View>
       )}
       {temIdiomas && (
         <View style={{ marginBottom: 16 }}>
             <Text style={{ fontSize: 8, fontWeight: 700, color: inSidebar ? "rgba(255,255,255,0.5)" : cores.primary, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: getBorderColor(inSidebar) }}>Idiomas</Text>
             {dados.idiomas.map((idioma, i) => (
                <View key={i} style={s.rowItem}>
                   <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text }}>{idioma.nome}</Text>
                   <NivelIndicador nivel={idioma.nivel} colorLight={inSidebar ? "rgba(255,255,255,0.2)" : cores.accent} colorDark={inSidebar ? "rgba(255,255,255,0.9)" : cores.primary} />
                </View>
             ))}
         </View>
       )}
       {temAreas && (
         <View style={{ marginBottom: 16 }}>
             <Text style={{ fontSize: 8, fontWeight: 700, color: inSidebar ? "rgba(255,255,255,0.5)" : cores.primary, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: getBorderColor(inSidebar) }}>Interesses</Text>
             <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {dados.areasInteresse.map((area, i) => (
                   <Text key={i} style={[s.tag, { backgroundColor: inSidebar ? "rgba(255,255,255,0.15)" : cores.accent, color: inSidebar ? cores.sidebarText : cores.primary }]}>{area}</Text>
                ))}
             </View>
         </View>
       )}
    </View>
  );

  const NomeRoleContent = ({ inHeader = false }) => (
    <View style={{ marginBottom: inHeader ? 12 : 24, alignItems: inHeader ? "center" : "flex-start" }}>
        <Text style={{ fontSize: inHeader ? 28 : 22, fontWeight: 700, color: inHeader && isTop ? cores.sidebarText : (hasSidebar && !inHeader ? cores.sidebarText : cores.primary), lineHeight: 1.1, marginBottom: 6 }}>{nome}</Text>
        <Text style={{ fontSize: inHeader ? 12 : 10, color: inHeader && isTop ? "rgba(255,255,255,0.8)" : (hasSidebar && !inHeader ? "rgba(255,255,255,0.7)" : cores.textLight), letterSpacing: 0.5 }}>{dados.escolaridade.curso || "Jovem Aprendiz"}{dados.escolaridade.status ? ` • ${dados.escolaridade.status}` : ""}</Text>
    </View>
  );

  const InformacoesPrincipais = () => (
     <View>
       {/* Resumo */}
       {temResumo && (
          <View style={{ marginBottom: 18 }}>
             <Text style={{ fontSize: 11, fontWeight: 700, color: cores.primary, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10, paddingBottom: 5, borderBottomWidth: 1.5, borderBottomColor: cores.accent }}>Objetivo / Sobre Mim</Text>
             <Text style={{ fontSize: 9, color: cores.text, lineHeight: 1.6, textAlign: "justify" }}>{dados.resumo}</Text>
          </View>
       )}
       {/* Formacao */}
       {temFormacao && (
          <View style={{ marginBottom: 18 }}>
             <Text style={{ fontSize: 11, fontWeight: 700, color: cores.primary, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10, paddingBottom: 5, borderBottomWidth: 1.5, borderBottomColor: cores.accent }}>Formação Acadêmica</Text>
             <Text style={{ fontSize: 10, fontWeight: 700, color: cores.text, marginBottom: 2 }}>{dados.escolaridade.curso}{dados.escolaridade.status ? ` — ${dados.escolaridade.status}` : ""}</Text>
             {dados.escolaridade.instituicao && <Text style={{ fontSize: 8, color: cores.textLight, marginBottom: 2 }}>{dados.escolaridade.instituicao}</Text>}
             {dados.escolaridade.conclusao && <Text style={{ fontSize: 8, color: cores.textLight }}>Conclusão: {dados.escolaridade.conclusao}</Text>}
          </View>
       )}
       {/* Certificados */}
       {temCerts && (
          <View style={{ marginBottom: 18 }}>
             <Text style={{ fontSize: 11, fontWeight: 700, color: cores.primary, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10, paddingBottom: 5, borderBottomWidth: 1.5, borderBottomColor: cores.accent }}>Cursos & Certificados</Text>
             {dados.certificados.map((cert, i) => (
                <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                   <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 9, fontWeight: 600, color: cores.text }}>{cert.nome}</Text>
                      <Text style={{ fontSize: 8, color: cores.textLight }}>{cert.instituicao}</Text>
                   </View>
                   <Text style={{ fontSize: 8, color: cores.textLight }}>{cert.ano}</Text>
                </View>
             ))}
          </View>
       )}
       {/* Experiencias */}
       <View style={{ marginBottom: 18 }}>
          <Text style={{ fontSize: 11, fontWeight: 700, color: cores.primary, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10, paddingBottom: 5, borderBottomWidth: 1.5, borderBottomColor: cores.accent }}>Experiência / Vivência</Text>
          {temExp ? dados.experiencias.map((exp, i) => (
              <View key={i} style={{ marginBottom: 10 }}>
                 <Text style={{ fontSize: 10, fontWeight: 700, color: cores.text, marginBottom: 2 }}>{exp.titulo}</Text>
                 <Text style={{ fontSize: 8, color: cores.textLight, marginBottom: 3 }}>{exp.local}{exp.periodo ? ` • ${exp.periodo}` : ""}</Text>
                 {exp.descricao && <Text style={{ fontSize: 8.5, color: cores.text, lineHeight: 1.5 }}>{exp.descricao}</Text>}
              </View>
          )) : (
              <Text style={{ fontSize: 8.5, color: cores.textLight, opacity: 0.8 }}>Em busca da primeira experiência profissional.</Text>
          )}
       </View>
     </View>
  );

  return (
    <Document title={`Currículo - ${nome}`} author="Emprega Aprendiz" subject="Currículo Profissional">
      <Page size="A4" style={[s.page, { fontFamily: fonte, backgroundColor: cores.background, flexDirection: isTop ? "column" : "row" }]}>
        
        {/* TOP HEADER */}
        {isTop && (
           <View style={[s.headerTopo, { backgroundColor: cores.sidebar }]}>
              <NomeRoleContent inHeader={true} />
              <View style={s.contactRow}>
                 {dados.email && <Text style={{ fontSize: 9, color: cores.sidebarText }}>📧 {dados.email}</Text>}
                 {dados.telefone && dados.mostrarTelefoneNoPdf && <Text style={{ fontSize: 9, color: cores.sidebarText }}>📱 {dados.telefone}</Text>}
                 {dados.cidade && <Text style={{ fontSize: 9, color: cores.sidebarText }}>📍 {dados.cidade}</Text>}
              </View>
           </View>
        )}

        {/* CONTAINER DO MEIO */}
        <View style={{ flexDirection: isRight ? "row-reverse" : "row", flex: 1, width: "100%" }}>
           
           {/* SIDEBARS (Esquerda ou Direita) */}
           {hasSidebar && (
              <View style={[s.sidebarBase, { width: "32%", backgroundColor: cores.sidebar }]}>
                 <NomeRoleContent inHeader={false} />
                 <ContatosLinks inSidebar={true} />
                 <CompetenciasIdiomasAreas inSidebar={true} />
              </View>
           )}

           {/* MAIN BODY */}
           <View style={[s.mainBase, { width: hasSidebar ? "68%" : "100%", backgroundColor: cores.background }]}>
              
               {/* Nome caso seja coluna unica ou duas colunas sem sidebar e sem top */}
               {(!hasSidebar && !isTop) && (
                  <View style={{ marginBottom: 20 }}>
                     <NomeRoleContent inHeader={false} />
                     <View style={[s.contactLine, { borderBottomColor: cores.accent }]}>
                        {dados.email && <Text style={{ fontSize: 8.5, color: cores.textLight }}>📧 {dados.email}</Text>}
                        {dados.telefone && dados.mostrarTelefoneNoPdf && <Text style={{ fontSize: 8.5, color: cores.textLight }}>📱 {dados.telefone}</Text>}
                        {dados.cidade && <Text style={{ fontSize: 8.5, color: cores.textLight }}>📍 {dados.cidade}</Text>}
                     </View>
                  </View>
               )}

               {isDuplo ? (
                  <View style={{ flexDirection: "row", width: "100%" }}>
                      <View style={[s.duploCol1, { borderRightColor: cores.accent }]}>
                           {isTop && <ContatosLinks inSidebar={false} />}
                           <CompetenciasIdiomasAreas inSidebar={false} />
                      </View>
                      <View style={s.duploCol2}>
                           <InformacoesPrincipais />
                      </View>
                  </View>
               ) : (
                  <View style={{ width: "100%", paddingHorizontal: isUnico || isTop ? 40 : 0 }}>
                      <InformacoesPrincipais />
                      {(!hasSidebar && !isDuplo) && (
                         <View style={{ marginTop: 10, paddingTop: 16, borderTopWidth: 1, borderTopColor: cores.accent, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
                             <View style={{ width: "48%" }}><CompetenciasIdiomasAreas inSidebar={false} /></View>
                             {isTop && <View style={{ width: "48%" }}><ContatosLinks inSidebar={false} /></View>}
                         </View>
                      )}
                  </View>
               )}
           </View>

        </View>
      </Page>
    </Document>
  );
}
