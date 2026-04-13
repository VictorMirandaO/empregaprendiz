"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Plus, X, Save, Sparkles, Building2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contextos/AuthContext"
import { criarVaga, VagaFormData } from "@/servicos/vagas"
import { buscarEmpresaPorId } from "@/servicos/empresas"

const AREAS = ["Administrativo", "Logística", "Tecnologia", "Vendas", "Atendimento", "Saúde", "Educação", "Outro"]
const TIPOS = ["Jovem Aprendiz", "Estágio"]
const TURNOS = ["Manhã", "Tarde", "Integral", "Noturno"]
const CARGAS = ["4h/dia", "6h/dia", "8h/dia"]
const ESCOLARIDADES = ["Cursando Ensino Fundamental", "Ensino Fundamental Completo", "Cursando Ensino Médio", "Ensino Médio Completo", "Cursando Ensino Superior", "Ensino Superior Completo"]

export default function NovaVagaEmpresa() {
  const router = useRouter()
  const { user } = useAuth()
  const [saving, setSaving] = React.useState(false)
  const [saved, setSaved] = React.useState(false)

  const [form, setForm] = React.useState<VagaFormData>({
    titulo: "",
    empresa: "",
    descricao: "",
    cidade: "",
    estado: "SP",
    tipo: "Jovem Aprendiz",
    area: "Administrativo",
    cargaHoraria: "4h/dia",
    turno: "Manhã",
    salario: "",
    requisitos: [],
    palavrasChave: [],
    beneficios: [],
    contatoWhatsapp: "",
    contatoEmail: "",
    contatoPresencial: "",
    contatoSite: "",
    canalPreferido: "email",
    vagasDisponiveis: 1,
    faixaEtariaMin: 14,
    faixaEtariaMax: 24,
    escolaridadeMinima: "Cursando Ensino Médio",
    ativa: true,
    urgente: false,
    status: "ativa",
    criadoPor: "empresa",
  })

  // Tag inputs
  const [novoRequisito, setNovoRequisito] = React.useState("")
  const [novoBeneficio, setNovoBeneficio] = React.useState("")
  const [novaPalavra, setNovaPalavra] = React.useState("")

  const handleTipoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const novoTipo = e.target.value
    if (novoTipo === form.tipo) return

    if (window.confirm("Ao trocar o tipo, os limites de idade serão redefinidos. Continuar?")) {
      setForm(prev => ({
        ...prev,
        tipo: novoTipo,
        faixaEtariaMin: novoTipo === "Jovem Aprendiz" ? 14 : 16,
        faixaEtariaMax: novoTipo === "Jovem Aprendiz" ? 24 : 99,
      }))
    }
  }

  React.useEffect(() => {
    if (user) {
      buscarEmpresaPorId(user.uid).then(emp => {
        if (emp && emp.status === "ativo") {
          setForm(prev => ({
            ...prev,
            empresa: emp.razaoSocial,
            cidade: emp.cidade,
            estado: emp.estado,
            contatoEmail: emp.emailCorporativo,
            contatoWhatsapp: emp.telefone || "",
            empresaId: user.uid
          }))
        } else {
          router.push("/menu-empresa")
        }
      })
    }
  }, [user, router])

  const addTag = (field: "requisitos" | "beneficios" | "palavrasChave", value: string) => {
    if (!value.trim()) return
    setForm(prev => ({
      ...prev,
      [field]: [...prev[field], value.trim()]
    }))
  }

  const removeTag = (field: "requisitos" | "beneficios" | "palavrasChave", index: number) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.titulo || !form.empresa || !user) return

    setSaving(true)
    const id = await criarVaga({ ...form, empresaId: user.uid, criadoPor: "empresa" })
    setSaving(false)

    if (id) {
      setSaved(true)
      setTimeout(() => router.push("/menu-empresa/vagas"), 1500)
    }
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
          <Sparkles className="w-10 h-10 text-emerald-500" />
        </motion.div>
        <h2 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Vaga publicada!</h2>
        <p className="text-[var(--color-neutral-base)]">Redirecionando para as suas vagas...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/menu-empresa/vagas" className="flex items-center justify-center w-10 h-10 bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Publicar Vaga</h1>
            <p className="text-sm text-[var(--color-neutral-base)]">Os candidatos poderão ver e se candidatar imediatamente.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Informações Básicas */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)]">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            <Building2 className="w-5 h-5 text-[var(--color-accent)]" /> Detalhes da Vaga
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Título da Vaga *</label>
              <input
                type="text"
                value={form.titulo}
                onChange={e => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ex: Jovem Aprendiz Administrativo"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Tipo de Vaga *</label>
              <select
                value={form.tipo}
                onChange={handleTipoChange}
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
              >
                {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Área de Atuação *</label>
              <select
                value={form.area}
                onChange={e => setForm({ ...form, area: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
              >
                {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Cidade e Estado de Atuação *</label>
              <input
                type="text"
                value={form.cidade}
                onChange={e => setForm({ ...form, cidade: e.target.value })}
                placeholder="Ex: Belo Horizonte, MG"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Vagas *</label>
                <input
                  type="number"
                  min="1"
                  value={form.vagasDisponiveis}
                  onChange={e => setForm({ ...form, vagasDisponiveis: parseInt(e.target.value) || 1 })}
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Salário (Opcional)</label>
                <input
                  type="text"
                  value={form.salario}
                  onChange={e => setForm({ ...form, salario: e.target.value })}
                  placeholder="Ex: R$ 800,00"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Carga Horária *</label>
                <select
                  value={form.cargaHoraria}
                  onChange={e => setForm({ ...form, cargaHoraria: e.target.value })}
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
                >
                  {CARGAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Turno *</label>
                <select
                  value={form.turno}
                  onChange={e => setForm({ ...form, turno: e.target.value })}
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
                >
                  {TURNOS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Escolaridade Mínima *</label>
              <select
                value={form.escolaridadeMinima}
                onChange={e => setForm({ ...form, escolaridadeMinima: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors"
              >
                {ESCOLARIDADES.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Idade permitida (Mínima e Máxima) *</label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min={form.tipo === "Jovem Aprendiz" ? "14" : "16"}
                  value={form.faixaEtariaMin}
                  onChange={e => setForm({ ...form, faixaEtariaMin: parseInt(e.target.value) || 14 })}
                  readOnly={form.tipo === "Jovem Aprendiz"}
                  className={`w-24 h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] text-center outline-none focus:border-[var(--color-accent)] transition-colors ${form.tipo === "Jovem Aprendiz" ? "opacity-60 cursor-not-allowed" : ""}`}
                />
                <span className="text-[var(--color-neutral-base)]">até</span>
                <input
                  type="number"
                  min={form.faixaEtariaMin || 14}
                  max={form.tipo === "Jovem Aprendiz" ? "24" : undefined}
                  value={form.faixaEtariaMax}
                  onChange={e => setForm({ ...form, faixaEtariaMax: parseInt(e.target.value) || (form.tipo === "Jovem Aprendiz" ? 24 : 99) })}
                  className="w-24 h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] text-center outline-none focus:border-[var(--color-accent)] transition-colors"
                />
                <span className="text-sm text-[var(--color-neutral-base)] ml-2 whitespace-nowrap hidden sm:block">
                  {form.tipo === "Jovem Aprendiz" ? "anos (Lei do Aprendiz: máximo 24 anos)" : "anos (Estágios não possuem limite legal de idade)"}
                </span>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Descrição completa da Vaga *</label>
              <textarea
                value={form.descricao}
                onChange={e => setForm({ ...form, descricao: e.target.value })}
                placeholder="Descreva as atividades, o ambiente de trabalho e as responsabilidades"
                className="w-full p-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors h-32 resize-none"
                maxLength={2000}
                required
              />
            </div>
          </div>
        </motion.div>

        {/* Requisitos e Benefícios */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)]">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            🏷️ Requisitos e Benefícios
          </h2>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Requisitos */}
            <div>
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Adicionar Requisito</label>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={novoRequisito}
                  onChange={e => setNovoRequisito(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag("requisitos", novoRequisito); setNovoRequisito(""); } }}
                  placeholder="Ex: Conhecimento básico em Excel"
                  className="flex-1 h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors text-sm"
                />
                <button type="button" onClick={() => { addTag("requisitos", novoRequisito); setNovoRequisito(""); }} className="w-12 h-12 bg-[var(--color-accent)]/10 text-[var(--color-accent)] rounded-xl flex items-center justify-center hover:bg-[var(--color-accent)]/20 transition-colors">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.requisitos.map((r, i) => (
                  <span key={i} className="flex items-center gap-2 px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-sm bg-[var(--background)]">
                    {r}
                    <button type="button" onClick={() => removeTag("requisitos", i)} className="text-[var(--color-neutral-base)] hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                  </span>
                ))}
              </div>
            </div>

            {/* Benefícios */}
            <div>
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Adicionar Benefício</label>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={novoBeneficio}
                  onChange={e => setNovoBeneficio(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag("beneficios", novoBeneficio); setNovoBeneficio(""); } }}
                  placeholder="Ex: Vale Transporte, Curso SEST SENAT"
                  className="flex-1 h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors text-sm"
                />
                <button type="button" onClick={() => { addTag("beneficios", novoBeneficio); setNovoBeneficio(""); }} className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-500/20 transition-colors">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.beneficios.map((b, i) => (
                  <span key={i} className="flex items-center gap-2 px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-sm bg-[var(--background)]">
                    {b}
                    <button type="button" onClick={() => removeTag("beneficios", i)} className="text-[var(--color-neutral-base)] hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                  </span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Palavras-chave */}
            <div className="md:col-span-2">
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Palavras-chave (para busca e match)</label>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={novaPalavra}
                  onChange={e => setNovaPalavra(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag("palavrasChave", novaPalavra); setNovaPalavra(""); } }}
                  placeholder="Ex: office, atendimento, comunicação"
                  className="flex-1 md:max-w-md h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-[var(--color-accent)] transition-colors text-sm"
                />
                <button type="button" onClick={() => { addTag("palavrasChave", novaPalavra); setNovaPalavra(""); }} className="w-12 h-12 bg-purple-500/10 text-purple-600 rounded-xl flex items-center justify-center hover:bg-purple-500/20 transition-colors">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.palavrasChave.map((p, i) => (
                  <span key={i} className="flex items-center gap-2 px-3 py-1.5 border border-[var(--border-color)] rounded-lg text-sm bg-[var(--background)]">
                    {p}
                    <button type="button" onClick={() => removeTag("palavrasChave", i)} className="text-[var(--color-neutral-base)] hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Canais de Contato */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)]">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            📞 Formas de contato para candidatura
          </h2>
          <p className="text-sm text-[var(--color-neutral-base)] mb-6">Defina como o candidato pode entrar em contato. Preencha pelo menos um canal.</p>

          <div className="space-y-5">
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-[var(--foreground)] cursor-pointer mb-2">
                <input type="checkbox" checked={form.contatoWhatsapp !== ""} onChange={e => setForm({ ...form, contatoWhatsapp: e.target.checked ? " " : "" })} className="w-4 h-4 rounded border-[var(--border-color)] text-[var(--color-accent)]" />
                Telefone / WhatsApp
              </label>
              {form.contatoWhatsapp !== "" && (
                <input
                  type="text"
                  value={form.contatoWhatsapp === " " ? "" : form.contatoWhatsapp}
                  onChange={e => setForm({ ...form, contatoWhatsapp: e.target.value })}
                  placeholder="(31) 99999-9999"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-green-500 transition-colors"
                />
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-[var(--foreground)] cursor-pointer mb-2">
                <input type="checkbox" checked={form.contatoEmail !== ""} onChange={e => setForm({ ...form, contatoEmail: e.target.checked ? " " : "" })} className="w-4 h-4 rounded border-[var(--border-color)] text-[var(--color-accent)]" />
                E-mail
              </label>
              {form.contatoEmail !== "" && (
                <input
                  type="email"
                  value={form.contatoEmail === " " ? "" : form.contatoEmail}
                  onChange={e => setForm({ ...form, contatoEmail: e.target.value })}
                  placeholder="rh@empresa.com.br"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
                />
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-[var(--foreground)] cursor-pointer mb-2">
                <input type="checkbox" checked={form.contatoPresencial !== ""} onChange={e => setForm({ ...form, contatoPresencial: e.target.checked ? " " : "" })} className="w-4 h-4 rounded border-[var(--border-color)] text-[var(--color-accent)]" />
                Presencial
              </label>
              {form.contatoPresencial !== "" && (
                <input
                  type="text"
                  value={form.contatoPresencial === " " ? "" : form.contatoPresencial}
                  onChange={e => setForm({ ...form, contatoPresencial: e.target.value })}
                  placeholder="Ex: Av. Principal, 123 - Serra Verde, MG"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-orange-500 transition-colors"
                />
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-[var(--foreground)] cursor-pointer mb-2">
                <input type="checkbox" checked={form.contatoSite !== ""} onChange={e => setForm({ ...form, contatoSite: e.target.checked ? " " : "" })} className="w-4 h-4 rounded border-[var(--border-color)] text-[var(--color-accent)]" />
                Pelo Site
              </label>
              {form.contatoSite !== "" && (
                <input
                  type="url"
                  value={form.contatoSite === " " ? "" : form.contatoSite}
                  onChange={e => setForm({ ...form, contatoSite: e.target.value })}
                  placeholder="https://empresa.com.br/trabalhe-conosco"
                  className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
                />
              )}
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-3 block mt-6">Canal Preferido</label>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: "whatsapp", label: "WhatsApp", color: "emerald" },
                  { value: "email", label: "Email", color: "blue" },
                  { value: "presencial", label: "Presencial", color: "orange" },
                  { value: "site", label: "Site", color: "indigo" },
                ].map(canal => (
                  <label key={canal.value} className={`flex items-center gap-2 px-5 py-3 rounded-xl border-2 cursor-pointer transition-all font-medium text-sm ${
                    form.canalPreferido === canal.value
                      ? `border-${canal.color}-500 bg-${canal.color}-500/10 text-${canal.color}-600 dark:text-${canal.color}-400`
                      : "border-[var(--border-color)] text-[var(--color-neutral-base)] hover:border-[var(--color-primary)]/30"
                  }`}>
                    <input
                      type="radio"
                      name="canalPreferido"
                      value={canal.value}
                      checked={form.canalPreferido === canal.value}
                      onChange={e => setForm({ ...form, canalPreferido: e.target.value })}
                      className="hidden"
                    />
                    {canal.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Configurações */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)]">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            ⚙️ Configurações
          </h2>

          <div className="flex flex-col sm:flex-row gap-6">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-12 h-7 rounded-full transition-colors relative ${form.ativa ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"}`}
                onClick={() => setForm({ ...form, ativa: !form.ativa })}
              >
                <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all ${form.ativa ? "left-6" : "left-1"}`} />
              </div>
              <span className="text-sm font-medium text-[var(--foreground)]">Vaga ativa (visível imediatamente)</span>
            </label>
          </div>
        </motion.div>

        {/* Submit */}
        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4">
          <Link href="/menu-empresa/vagas">
            <button type="button" className="w-full sm:w-auto px-8 h-14 rounded-xl border border-[var(--border-color)] font-bold text-[var(--color-neutral-base)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              Cancelar
            </button>
          </Link>
          <button
            type="submit"
            disabled={saving || !form.titulo || !form.empresa}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 h-14 rounded-xl bg-[var(--color-accent)] text-white font-bold hover:bg-[var(--color-accent)]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            <Save className="w-5 h-5" />
            {saving ? "Publicando..." : "Publicar Vaga"}
          </button>
        </div>
      </form>
    </div>
  )
}
