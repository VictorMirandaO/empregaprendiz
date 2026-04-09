import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Link as PDFLink,
  Svg,
  Path,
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


// Auxiliares - Ícones
const IconEmail = ({ color }: { color: string }) => (
  <Svg viewBox="0 0 24 24" width={9} height={9}><Path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill={color} /></Svg>
);
const IconPhone = ({ color }: { color: string }) => (
  <Svg viewBox="0 0 24 24" width={9} height={9}><Path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill={color} /></Svg>
);
const IconLocation = ({ color }: { color: string }) => (
  <Svg viewBox="0 0 24 24" width={9} height={9}><Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill={color} /></Svg>
);
const IconLink = ({ color }: { color: string }) => (
  <Svg viewBox="0 0 24 24" width={9} height={9}><Path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z" fill={color} /></Svg>
);
const IconGithub = ({ color }: { color: string }) => (
  <Svg viewBox="0 0 24 24" width={9} height={9}><Path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" fill={color} /></Svg>
);
const IconLinkedin = ({ color }: { color: string }) => (
  <Svg viewBox="0 0 24 24" width={9} height={9}><Path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" fill={color} /></Svg>
);

const DynamicLinkIcon = ({ url, color }: { url: string, color: string }) => {
  const l = url.toLowerCase();
  if (l.includes("github.com")) return <IconGithub color={color} />;
  if (l.includes("linkedin.com")) return <IconLinkedin color={color} />;
  return <IconLink color={color} />;
};

// Auxiliares - Competências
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
        {dados.email && (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
            <IconEmail color={inSidebar ? "rgba(255,255,255,0.8)" : cores.primary} />
            <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text, marginLeft: 4 }}>{dados.email}</Text>
          </View>
        )}
        {dados.telefone && dados.mostrarTelefoneNoPdf && (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
            <IconPhone color={inSidebar ? "rgba(255,255,255,0.8)" : cores.primary} />
            <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text, marginLeft: 4 }}>{dados.telefone}</Text>
          </View>
        )}
        {dados.cidade && (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
            <IconLocation color={inSidebar ? "rgba(255,255,255,0.8)" : cores.primary} />
            <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text, marginLeft: 4 }}>{dados.cidade}</Text>
          </View>
        )}
      </View>
      {/* Links */}
      {temLinks && (
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 8, fontWeight: 700, color: inSidebar ? "rgba(255,255,255,0.5)" : cores.primary, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: getBorderColor(inSidebar) }}>Links</Text>
          {dados.links.map((link, i) => (
             <PDFLink key={i} src={link.url} style={{ color: inSidebar ? "rgba(255,255,255,0.85)" : cores.text, textDecoration: "none", flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
               <DynamicLinkIcon url={link.url} color={inSidebar ? "rgba(255,255,255,0.8)" : cores.primary} />
               <Text style={{ fontSize: 8, marginLeft: 4 }}>{link.label || link.url}</Text>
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
                   <View style={{ flex: 1, paddingRight: 8 }}>
                     <Text style={{ fontSize: 8.5, color: inSidebar ? cores.sidebarText : cores.text }}>
                       {idioma.nome}{idioma.dominios && idioma.dominios.length > 0 && idioma.nivel !== "Nativo" ? ` — (${idioma.dominios.join(', ')})` : ""}
                     </Text>
                   </View>
                   <View style={{ flexShrink: 0 }}>
                     <NivelIndicador nivel={idioma.nivel} colorLight={inSidebar ? "rgba(255,255,255,0.2)" : cores.accent} colorDark={inSidebar ? "rgba(255,255,255,0.9)" : cores.primary} />
                   </View>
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
                 {dados.email && (
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                       <IconEmail color={cores.sidebarText} />
                       <Text style={{ fontSize: 9, color: cores.sidebarText, marginLeft: 4 }}>{dados.email}</Text>
                    </View>
                 )}
                 {dados.telefone && dados.mostrarTelefoneNoPdf && (
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                       <IconPhone color={cores.sidebarText} />
                       <Text style={{ fontSize: 9, color: cores.sidebarText, marginLeft: 4 }}>{dados.telefone}</Text>
                    </View>
                 )}
                 {dados.cidade && (
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                       <IconLocation color={cores.sidebarText} />
                       <Text style={{ fontSize: 9, color: cores.sidebarText, marginLeft: 4 }}>{dados.cidade}</Text>
                    </View>
                 )}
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
                        {dados.email && (
                           <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <IconEmail color={cores.primary} />
                              <Text style={{ fontSize: 8.5, color: cores.textLight, marginLeft: 3 }}>{dados.email}</Text>
                           </View>
                        )}
                        {dados.telefone && dados.mostrarTelefoneNoPdf && (
                           <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <IconPhone color={cores.primary} />
                              <Text style={{ fontSize: 8.5, color: cores.textLight, marginLeft: 3 }}>{dados.telefone}</Text>
                           </View>
                        )}
                        {dados.cidade && (
                           <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <IconLocation color={cores.primary} />
                              <Text style={{ fontSize: 8.5, color: cores.textLight, marginLeft: 3 }}>{dados.cidade}</Text>
                           </View>
                        )}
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
                         <View style={{ marginTop: 10, paddingTop: 16, borderTopWidth: 1, borderTopColor: cores.accent }}>
                             {isTop && <ContatosLinks inSidebar={false} />}
                             <CompetenciasIdiomasAreas inSidebar={false} />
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
