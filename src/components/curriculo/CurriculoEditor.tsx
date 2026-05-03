"use client"

import * as React from "react"
import { User, MapPin, FileText, GraduationCap, Award, Briefcase, Settings, Heart, Globe, Link2, Eye, EyeOff, Plus, X, Save, CheckCircle2, AlertCircle, Loader2, BookOpen, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { SecaoEditavel } from "./SecaoEditavel"
import { CurriculoData, CURRICULO_VAZIO, detectarTipoLink, salvarCurriculo, criarAutoSave, calcularProgresso } from "@/servicos/curriculo"
import { CurriculoTemplateSelector } from "./CurriculoTemplateSelector"
import { motion } from "framer-motion"
import { obterLocalizacaoExata } from "@/servicos/localizacao"

interface CurriculoEditorProps {
  dados: CurriculoData
  onChange: (dados: CurriculoData) => void
  userId: string
}

type SaveStatus = "idle" | "saving" | "saved" | "error"

export function CurriculoEditor({ dados, onChange, userId }: CurriculoEditorProps) {
  const [saveStatus, setSaveStatus] = React.useState<SaveStatus>("idle")
  const [errorMsg, setErrorMsg] = React.useState("")
  const [habInput, setHabInput] = React.useState("")
  const [loadingLocation, setLoadingLocation] = React.useState(false)

  // Auto-save
  const autoSaveRef = React.useRef<ReturnType<typeof criarAutoSave> | null>(null)

  React.useEffect(() => {
    autoSaveRef.current = criarAutoSave(
      userId,
      () => setSaveStatus("saving"),
      () => {
        setSaveStatus("saved")
        setTimeout(() => setSaveStatus("idle"), 2500)
      },
      (msg) => {
        setSaveStatus("error")
        setErrorMsg(msg)
        setTimeout(() => setSaveStatus("idle"), 5000)
      }
    )
    return () => autoSaveRef.current?.cancelar()
  }, [userId])

  React.useEffect(() => {
    if (!dados.cidade) {
      handleAutoLocation()
    }
  }, [])

  const handleAutoLocation = async () => {
    setLoadingLocation(true)
    const loc = await obterLocalizacaoExata()
    if (loc && loc.cidade && loc.estado) {
      update({ cidade: `${loc.cidade}, ${loc.estado}` })
    }
    setLoadingLocation(false)
  }

  const update = (partial: Partial<CurriculoData>) => {
    const updated = { ...dados, ...partial }
    onChange(updated)
    autoSaveRef.current?.agendar(updated)
  }

  const handleManualSave = async () => {
    setSaveStatus("saving")
    const result = await salvarCurriculo(userId, dados)
    if (result.sucesso) {
      setSaveStatus("saved")
      setTimeout(() => setSaveStatus("idle"), 3000)
    } else {
      setSaveStatus("error")
      setErrorMsg(result.erro || "Erro ao salvar")
      setTimeout(() => setSaveStatus("idle"), 5000)
    }
  }

  const addHabilidade = () => {
    const trimmed = habInput.trim()
    if (trimmed && !dados.habilidades.includes(trimmed)) {
      update({ habilidades: [...dados.habilidades, trimmed] })
      setHabInput("")
    }
  }

  const removeHabilidade = (hab: string) => {
    update({ habilidades: dados.habilidades.filter(h => h !== hab) })
  }

  const progresso = calcularProgresso(dados)

  return (
    <div className="space-y-8">
      {/* Status Bar */}
      <div className="flex items-center justify-between sticky top-0 z-20 bg-[var(--background)] py-3 -mx-1 px-1 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <div className="text-xs font-bold text-[var(--color-neutral-base)]">
            Perfil {progresso}%
          </div>
          <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-500 rounded-full"
              animate={{ width: `${progresso}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium flex items-center gap-1 transition-colors ${
            saveStatus === "saving" ? "text-blue-500" :
            saveStatus === "saved" ? "text-emerald-500" :
            saveStatus === "error" ? "text-red-500" :
            "text-transparent"
          }`}>
            {saveStatus === "saving" && <><Loader2 className="w-3 h-3 animate-spin" /> Salvando...</>}
            {saveStatus === "saved" && <><CheckCircle2 className="w-3 h-3" /> Salvo</>}
            {saveStatus === "error" && <><AlertCircle className="w-3 h-3" /> {errorMsg}</>}
          </span>
          <Button
            onClick={handleManualSave}
            disabled={saveStatus === "saving"}
            size="sm"
            className="gap-1.5 text-xs font-bold bg-[var(--color-primary)] text-white border-none h-8 px-4"
          >
            <Save className="w-3.5 h-3.5" /> Salvar
          </Button>
        </div>
      </div>

      {/* SELETOR DE TEMPLATES */}
      <CurriculoTemplateSelector 
        templateSelecionado={dados.templateId || "classico-azul"} 
        onSelect={(id) => update({ templateId: id })} 
      />

      {/* 1. DADOS PESSOAIS */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
          <User className="w-4 h-4 text-blue-500" /> Dados Pessoais
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">Nome Completo</label>
            <input type="text" value={dados.nomeCompleto} onChange={e => update({ nomeCompleto: e.target.value })}
              placeholder="João Silva Santos"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">Email</label>
            <input type="email" value={dados.email} readOnly
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-slate-50 dark:bg-slate-800/50 text-[var(--color-neutral-base)] text-sm cursor-not-allowed" />
            <p className="text-[10px] text-[var(--color-neutral-base)] mt-1">Vem da sua conta, não pode ser alterado aqui.</p>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">Telefone / WhatsApp</label>
            <input type="tel" value={dados.telefone} onChange={e => update({ telefone: e.target.value })}
              placeholder="(11) 99999-0000"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] block">Cidade / Região</label>
              <button 
                type="button" 
                onClick={handleAutoLocation} 
                disabled={loadingLocation}
                className="text-[10px] text-[var(--color-primary)] font-bold flex items-center gap-1 hover:underline disabled:opacity-50"
              >
                <MapPin className="w-3 h-3" /> {loadingLocation ? "Buscando..." : "Detectar Local"}
              </button>
            </div>
            <input type="text" value={dados.cidade} onChange={e => update({ cidade: e.target.value })}
              placeholder="São Paulo, SP"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm" />
          </div>
        </div>

        {/* Toggle LGPD Telefone */}
        <label className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-color)] cursor-pointer hover:border-[var(--color-primary)]/30 transition-colors">
          {dados.mostrarTelefoneNoPdf ? <Eye className="w-4 h-4 text-emerald-500" /> : <EyeOff className="w-4 h-4 text-[var(--color-neutral-base)]" />}
          <div className="flex-1">
            <span className="text-sm font-medium text-[var(--foreground)]">Exibir telefone no PDF</span>
            <p className="text-[10px] text-[var(--color-neutral-base)]">Se desativado, o telefone ficará visível apenas na plataforma (LGPD).</p>
          </div>
          <div className={`w-10 h-6 rounded-full transition-colors relative ${dados.mostrarTelefoneNoPdf ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"}`}
            onClick={() => update({ mostrarTelefoneNoPdf: !dados.mostrarTelefoneNoPdf })}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${dados.mostrarTelefoneNoPdf ? "left-5" : "left-1"}`} />
          </div>
        </label>

        {/* Toggle Foto na Vitrine */}
        <label className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-color)] cursor-pointer hover:border-[var(--color-primary)]/30 transition-colors">
          {dados.mostrarFotoNaVitrine ? <Eye className="w-4 h-4 text-blue-500" /> : <EyeOff className="w-4 h-4 text-[var(--color-neutral-base)]" />}
          <div className="flex-1">
            <span className="text-sm font-medium text-[var(--foreground)]">Exibir minha foto na Vitrine</span>
            <p className="text-[10px] text-[var(--color-neutral-base)]">Se desativado, um avatar genérico será exibido no seu card para as empresas.</p>
          </div>
          <div className={`w-10 h-6 rounded-full transition-colors relative ${dados.mostrarFotoNaVitrine ? "bg-blue-500" : "bg-slate-300 dark:bg-slate-700"}`}
            onClick={() => update({ mostrarFotoNaVitrine: !dados.mostrarFotoNaVitrine })}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${dados.mostrarFotoNaVitrine ? "left-5" : "left-1"}`} />
          </div>
        </label>
      </section>

      <hr className="border-[var(--border-color)]" />

      {/* 2. LINKS */}
      <SecaoEditavel
        titulo="Links"
        icone={<Link2 className="w-4 h-4 text-indigo-500" />}
        campos={[
          { key: "url", label: "URL", placeholder: "https://linkedin.com/in/seu-perfil" },
          { key: "label", label: "Nome do link", placeholder: "Meu LinkedIn" },
        ]}
        items={dados.links.map(l => ({ url: l.url, label: l.label, tipo: l.tipo }))}
        onChange={items => update({ links: items.map(i => ({ url: i.url, label: i.label, tipo: detectarTipoLink(i.url) })) })}
        maxItems={5}
        itemLabel="link"
        dica="LinkedIn, GitHub, portfólio, site pessoal. O tipo é detectado automaticamente pela URL."
      />

      <hr className="border-[var(--border-color)]" />

      {/* 3. OBJETIVO / SOBRE MIM */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-500" /> Objetivo / Sobre Mim
        </h3>
        <p className="text-xs text-[var(--color-neutral-base)]">Conte sobre você: quem é, o que busca, por que quer essa oportunidade. Seja autêntico!</p>
        <textarea
          value={dados.resumo}
          onChange={e => update({ resumo: e.target.value })}
          placeholder="Ex: Sou um jovem dedicado e comunicativo, buscando minha primeira experiência profissional como aprendiz. Tenho interesse em aprender e contribuir na área administrativa, e acredito que posso agregar valor ao time com minha disposição e vontade de crescer."
          rows={4}
          maxLength={600}
          className="w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm resize-none leading-relaxed"
        />
        <p className="text-[10px] text-[var(--color-neutral-base)] text-right">{dados.resumo.length}/600 caracteres</p>
      </section>

      <hr className="border-[var(--border-color)]" />

      {/* 4. FORMAÇÃO */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-emerald-500" /> Formação Escolar
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">Instituição de ensino</label>
            <input type="text" value={dados.escolaridade.instituicao}
              onChange={e => update({ escolaridade: { ...dados.escolaridade, instituicao: e.target.value } })}
              placeholder="E.E. Professor João"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">Curso / Escolaridade</label>
            <input type="text" value={dados.escolaridade.curso}
              onChange={e => update({ escolaridade: { ...dados.escolaridade, curso: e.target.value } })}
              placeholder="Ensino Médio"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">Status</label>
            <select value={dados.escolaridade.status}
              onChange={e => update({ escolaridade: { ...dados.escolaridade, status: e.target.value } })}
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-white dark:bg-slate-800 text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm">
              <option value="Cursando">Cursando</option>
              <option value="Completo">Completo</option>
              <option value="Incompleto">Incompleto</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-1 block">Ano de Conclusão</label>
            <input type="text" value={dados.escolaridade.conclusao}
              onChange={e => update({ escolaridade: { ...dados.escolaridade, conclusao: e.target.value } })}
              placeholder="2026"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm" />
          </div>
        </div>
      </section>

      <hr className="border-[var(--border-color)]" />

      {/* 5. CURSOS & CERTIFICADOS */}
      <SecaoEditavel
        titulo="Cursos & Certificados"
        icone={<Award className="w-4 h-4 text-yellow-500" />}
        campos={[
          { key: "nome", label: "Nome do curso", placeholder: "Pacote Office Básico" },
          { key: "instituicao", label: "Instituição", placeholder: "SENAI, SEST SENAT, Coursera..." },
          { key: "ano", label: "Ano", placeholder: "2025" },
        ]}
        items={dados.certificados}
        onChange={items => update({ certificados: items as any })}
        maxItems={10}
        itemLabel="certificado"
        dica="Cursos online, presenciais, workshops. Tudo conta!"
      />

      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mt-4 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center flex-shrink-0 text-blue-600 dark:text-blue-400">
          <BookOpen className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-[var(--foreground)] mb-1">Ainda não tem experiência?</h4>
          <p className="text-xs text-[var(--color-neutral-base)]">
            Complete seu perfil com um curso. Jovem Aprendiz com qualificação tem mais chances.
          </p>
        </div>
        <a 
          href="/cursos" 
          target="_blank" 
          rel="noopener noreferrer"
          className="whitespace-nowrap px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm flex items-center gap-2"
        >
          Ver cursos gratuitos <ArrowRight className="w-3 h-3" />
        </a>
      </div>

      <hr className="border-[var(--border-color)]" />

      {/* 6. EXPERIÊNCIA / VIVÊNCIA */}
      <SecaoEditavel
        titulo="Experiência / Vivência"
        icone={<Briefcase className="w-4 h-4 text-purple-500" />}
        campos={[
          { key: "titulo", label: "Cargo / Atividade", placeholder: "Voluntário, Estagiário, Monitor..." },
          { key: "local", label: "Local / Organização", placeholder: "Escola, ONG, Empresa..." },
          { key: "periodo", label: "Período", placeholder: "Mar 2025 - Jun 2025" },
          { key: "descricao", label: "O que você fez?", placeholder: "Descreva suas atividades e conquistas...", type: "textarea" },
        ]}
        items={dados.experiencias}
        onChange={items => update({ experiencias: items as any })}
        maxItems={5}
        itemLabel="experiência"
        dica="Sem experiência? Sem problema! Adicione voluntariados, projetos escolares, ou atividades da comunidade."
      />

      <hr className="border-[var(--border-color)]" />

      {/* 7. COMPETÊNCIAS */}
      <SecaoEditavel
        titulo="Competências"
        icone={<Settings className="w-4 h-4 text-cyan-500" />}
        campos={[
          { key: "nome", label: "Competência / Ferramenta", placeholder: "Ex: Pacote Office, Design, Comunicação" },
        ]}
        items={dados.competencias}
        onChange={items => update({ competencias: items as any })}
        maxItems={8}
        itemLabel="competência"
        dica="Skills técnicas ou comportamentais com nível de domínio."
      />

      <hr className="border-[var(--border-color)]" />

      {/* 8. HABILIDADES (TAGS) */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
          <Settings className="w-4 h-4 text-pink-500" /> Habilidades
        </h3>
        <p className="text-xs text-[var(--color-neutral-base)]">Tags simples como "Trabalho em Equipe", "Pontualidade", "Pacote Office".</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={habInput}
            onChange={e => setHabInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addHabilidade() } }}
            placeholder="Digite e pressione Enter"
            className="flex-1 h-10 px-3 rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm"
          />
          <Button type="button" onClick={addHabilidade} size="sm" className="h-10 px-4 bg-[var(--color-primary)] text-white border-none">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {dados.habilidades.map((hab, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-semibold">
              {hab}
              <button type="button" onClick={() => removeHabilidade(hab)} className="hover:text-red-500 transition-colors">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </section>

      <hr className="border-[var(--border-color)]" />

      {/* 9. ÁREAS DE INTERESSE */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-500" /> Áreas de Interesse
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {["Primeiro Emprego", "Administrativo", "Logística", "Tecnologia", "Vendas", "Atendimento", "Outro"].map(area => {
            const sel = area === "Outro"
              ? dados.areasInteresse.some(a => a.startsWith("Outro") || (!["Primeiro Emprego","Administrativo","Logística","Tecnologia","Vendas","Atendimento"].includes(a) && a !== ""))
              : dados.areasInteresse.includes(area)
            const isOutro = area === "Outro"
            return (
              <label key={area} className={`flex items-center justify-center p-2.5 rounded-xl border-2 cursor-pointer transition-all text-xs font-medium ${
                sel ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                    : "border-[var(--border-color)] text-[var(--color-neutral-base)] hover:border-[var(--color-primary)]/30"
              }`}>
                <input type="checkbox" className="hidden" checked={sel}
                  onChange={() => {
                    if (isOutro) {
                      if (sel) {
                        update({ areasInteresse: dados.areasInteresse.filter(a => ["Primeiro Emprego","Administrativo","Logística","Tecnologia","Vendas","Atendimento"].includes(a)) })
                      } else {
                        update({ areasInteresse: [...dados.areasInteresse.filter(a => ["Primeiro Emprego","Administrativo","Logística","Tecnologia","Vendas","Atendimento"].includes(a)), "Outro:"] })
                      }
                    } else {
                      update({ areasInteresse: sel ? dados.areasInteresse.filter(a => a !== area) : [...dados.areasInteresse, area] })
                    }
                  }} />
                {area}
              </label>
            )
          })}
        </div>
        {/* Campo livre para "Outro" */}
        {dados.areasInteresse.some(a => !(["Primeiro Emprego","Administrativo","Logística","Tecnologia","Vendas","Atendimento"].includes(a))) && (
          <input
            type="text"
            placeholder="Ex: Saúde, Construção Civil, Moda..."
            value={dados.areasInteresse.find(a => !(["Primeiro Emprego","Administrativo","Logística","Tecnologia","Vendas","Atendimento"].includes(a)))?.replace("Outro:", "") || ""}
            onChange={e => {
              const val = e.target.value
              const outras = dados.areasInteresse.filter(a => ["Primeiro Emprego","Administrativo","Logística","Tecnologia","Vendas","Atendimento"].includes(a))
              update({ areasInteresse: [...outras, val ? val : "Outro:"] })
            }}
            className="w-full h-10 px-3 rounded-lg border border-[var(--color-primary)]/50 bg-[var(--color-primary)]/5 text-[var(--foreground)] outline-none focus:border-[var(--color-primary)] transition-all text-sm mt-1"
          />
        )}
      </section>

      <hr className="border-[var(--border-color)]" />

      {/* 10. IDIOMAS */}
      <SecaoEditavel
        titulo="Idiomas"
        icone={<Globe className="w-4 h-4 text-teal-500" />}
        campos={[
          { key: "nome", label: "Idioma", placeholder: "Ex: Inglês, Espanhol" },
        ]}
        items={dados.idiomas}
        onChange={items => update({ idiomas: items as any })}
        maxItems={5}
        itemLabel="idioma"
        renderCustomExtra={(item, index, updateItem) => {

          const DOMINIOS = ["Leitura", "Escrita", "Conversação", "Compreensão auditiva", "Fala"];
          const current = (item.dominios || []) as string[];
          return (
            <div className="pt-3 mt-1 border-t border-[var(--border-color)]">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-3 block">
                Domínios Linguísticos
              </label>
              <div className="flex flex-wrap gap-4">
                {DOMINIOS.map(dom => {
                  const isChecked = current.includes(dom);
                  return (
                    <label key={dom} className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const newDominios = e.target.checked 
                            ? [...current, dom] 
                            : current.filter(d => d !== dom);
                          updateItem(index, "dominios", newDominios);
                        }}
                        className="w-3.5 h-3.5 rounded border-[var(--border-color)] text-[var(--color-primary)] accent-[var(--color-primary)]"
                      />
                      <span className="text-[11px] font-medium text-[var(--foreground)]">{dom}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        }}
      />
    </div>
  )
}
