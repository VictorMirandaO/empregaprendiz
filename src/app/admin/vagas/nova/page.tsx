"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Plus, X, Save, Sparkles } from "lucide-react"
import Link from "next/link"

import { criarVaga, VagaFormData } from "@/servicos/vagas"

const AREAS = ["Administrativo", "Logística", "Tecnologia", "Vendas", "Atendimento", "Outro"]
const TIPOS = ["Jovem Aprendiz", "Estágio"]

export default function NovaVaga() {
  const router = useRouter()
  const [saving, setSaving] = React.useState(false)
  const [saved, setSaved] = React.useState(false)

  const [form, setForm] = React.useState<VagaFormData>({
    titulo: "",
    empresa: "",
    descricao: "",
    cidade: "",
    tipo: "Jovem Aprendiz",
    area: "Administrativo",
    cargaHoraria: "",
    salario: "",
    requisitos: [],
    palavrasChave: [],
    beneficios: [],
    contatoWhatsapp: "",
    contatoEmail: "",
    contatoPresencial: "",
    canalPreferido: "whatsapp",
    ativa: true,
    urgente: false,
  })

  // Tag inputs temporários
  const [novoRequisito, setNovoRequisito] = React.useState("")
  const [novaPalavra, setNovaPalavra] = React.useState("")
  const [novoBeneficio, setNovoBeneficio] = React.useState("")

  const addTag = (field: "requisitos" | "palavrasChave" | "beneficios", value: string) => {
    if (!value.trim()) return
    setForm(prev => ({
      ...prev,
      [field]: [...prev[field], value.trim()]
    }))
  }

  const removeTag = (field: "requisitos" | "palavrasChave" | "beneficios", index: number) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.titulo || !form.empresa) return

    setSaving(true)
    const id = await criarVaga(form)
    setSaving(false)

    if (id) {
      setSaved(true)
      setTimeout(() => router.push("/admin/vagas"), 1500)
    }
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
          <Sparkles className="w-10 h-10 text-emerald-500" />
        </motion.div>
        <h2 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Vaga publicada!</h2>
        <p className="text-[var(--color-neutral-base)]">Redirecionando para a gestão de vagas...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/vagas" className="flex items-center gap-2 text-[var(--color-neutral-base)] hover:text-[var(--foreground)] transition-colors bg-black/5 dark:bg-white/5 px-3 py-2 rounded-xl">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Nova Vaga</h1>
          <p className="text-sm text-[var(--color-neutral-base)]">Preencha os dados da oportunidade para publicar na plataforma.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Informações Básicas */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            📋 Informações da Vaga
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Título da Vaga *</label>
              <input
                type="text"
                value={form.titulo}
                onChange={e => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ex: Jovem Aprendiz Administrativo"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Nome da Empresa *</label>
              <input
                type="text"
                value={form.empresa}
                onChange={e => setForm({ ...form, empresa: e.target.value })}
                placeholder="Ex: Pássaro Azul"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Cidade / Local *</label>
              <input
                type="text"
                value={form.cidade}
                onChange={e => setForm({ ...form, cidade: e.target.value })}
                placeholder="Ex: Serra Verde, MG"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Tipo de Vaga</label>
              <select
                value={form.tipo}
                onChange={e => setForm({ ...form, tipo: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-white dark:bg-slate-800 text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors cursor-pointer"
              >
                {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Área</label>
              <select
                value={form.area}
                onChange={e => setForm({ ...form, area: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-white dark:bg-slate-800 text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors cursor-pointer"
              >
                {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Carga Horária</label>
              <input
                type="text"
                value={form.cargaHoraria}
                onChange={e => setForm({ ...form, cargaHoraria: e.target.value })}
                placeholder="Ex: 4h/dia"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Salário / Remuneração</label>
              <input
                type="text"
                value={form.salario}
                onChange={e => setForm({ ...form, salario: e.target.value })}
                placeholder="Ex: R$ 800,00 ou A combinar"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Descrição da Vaga</label>
              <textarea
                value={form.descricao}
                onChange={e => setForm({ ...form, descricao: e.target.value })}
                placeholder="Descreva as atividades, o ambiente de trabalho, oportunidades de crescimento..."
                className="w-full p-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors h-32 resize-none"
              />
            </div>
          </div>
        </motion.div>

        {/* Tags: Requisitos, Palavras-chave, Benefícios */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            🏷️ Detalhes e Tags
          </h2>

          {/* Requisitos */}
          <div className="mb-6">
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Requisitos</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={novoRequisito}
                onChange={e => setNovoRequisito(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag("requisitos", novoRequisito); setNovoRequisito(""); } }}
                placeholder="Ex: Ensino Médio cursando"
                className="flex-1 h-10 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors text-sm"
              />
              <button type="button" onClick={() => { addTag("requisitos", novoRequisito); setNovoRequisito(""); }} className="px-4 h-10 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl font-medium text-sm hover:bg-blue-500/20 transition-colors flex items-center gap-1">
                <Plus className="w-4 h-4" /> Adicionar
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.requisitos.map((r, i) => (
                <span key={i} className="flex items-center gap-1 px-3 py-1.5 bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium">
                  {r}
                  <button type="button" onClick={() => removeTag("requisitos", i)} className="hover:text-red-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
            </div>
          </div>

          {/* Palavras-chave */}
          <div className="mb-6">
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Palavras-chave (para busca e match)</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={novaPalavra}
                onChange={e => setNovaPalavra(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag("palavrasChave", novaPalavra); setNovaPalavra(""); } }}
                placeholder="Ex: office, atendimento, comunicação"
                className="flex-1 h-10 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors text-sm"
              />
              <button type="button" onClick={() => { addTag("palavrasChave", novaPalavra); setNovaPalavra(""); }} className="px-4 h-10 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl font-medium text-sm hover:bg-purple-500/20 transition-colors flex items-center gap-1">
                <Plus className="w-4 h-4" /> Adicionar
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.palavrasChave.map((p, i) => (
                <span key={i} className="flex items-center gap-1 px-3 py-1.5 bg-purple-500/10 text-purple-700 dark:text-purple-400 rounded-lg text-sm font-medium">
                  {p}
                  <button type="button" onClick={() => removeTag("palavrasChave", i)} className="hover:text-red-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
            </div>
          </div>

          {/* Benefícios */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Benefícios</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={novoBeneficio}
                onChange={e => setNovoBeneficio(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag("beneficios", novoBeneficio); setNovoBeneficio(""); } }}
                placeholder="Ex: Vale Transporte, Curso técnico SEST SENAT"
                className="flex-1 h-10 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors text-sm"
              />
              <button type="button" onClick={() => { addTag("beneficios", novoBeneficio); setNovoBeneficio(""); }} className="px-4 h-10 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl font-medium text-sm hover:bg-emerald-500/20 transition-colors flex items-center gap-1">
                <Plus className="w-4 h-4" /> Adicionar
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.beneficios.map((b, i) => (
                <span key={i} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-lg text-sm font-medium">
                  {b}
                  <button type="button" onClick={() => removeTag("beneficios", i)} className="hover:text-red-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Canais de Contato */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            📞 Canais de Contato
          </h2>
          <p className="text-sm text-[var(--color-neutral-base)] mb-6">Defina como o candidato pode entrar em contato. Preencha pelo menos um canal.</p>

          <div className="space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">WhatsApp</label>
              <input
                type="text"
                value={form.contatoWhatsapp}
                onChange={e => setForm({ ...form, contatoWhatsapp: e.target.value })}
                placeholder="(31) 99999-9999"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-green-500 transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Email</label>
              <input
                type="email"
                value={form.contatoEmail}
                onChange={e => setForm({ ...form, contatoEmail: e.target.value })}
                placeholder="rh@empresa.com.br"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-2 block">Endereço Presencial</label>
              <input
                type="text"
                value={form.contatoPresencial}
                onChange={e => setForm({ ...form, contatoPresencial: e.target.value })}
                placeholder="Ex: Av. Principal, 123 - Serra Verde, MG"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent text-[var(--foreground)] outline-none focus:border-orange-500 transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-neutral-base)] mb-3 block">Canal Preferido</label>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: "whatsapp", label: "WhatsApp", color: "emerald" },
                  { value: "email", label: "Email", color: "blue" },
                  { value: "presencial", label: "Presencial", color: "orange" },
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
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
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
              <span className="text-sm font-medium text-[var(--foreground)]">Vaga ativa (visível para candidatos)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-12 h-7 rounded-full transition-colors relative ${form.urgente ? "bg-red-500" : "bg-slate-300 dark:bg-slate-700"}`}
                onClick={() => setForm({ ...form, urgente: !form.urgente })}
              >
                <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all ${form.urgente ? "left-6" : "left-1"}`} />
              </div>
              <span className="text-sm font-medium text-[var(--foreground)]">Urgente (destaque visual)</span>
            </label>
          </div>
        </motion.div>

        {/* Submit */}
        <div className="flex justify-end gap-4 pt-4">
          <Link href="/admin/vagas">
            <button type="button" className="px-6 h-12 rounded-xl border border-[var(--border-color)] text-[var(--color-neutral-base)] font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              Cancelar
            </button>
          </Link>
          <button
            type="submit"
            disabled={saving || !form.titulo || !form.empresa}
            className="flex items-center gap-2 px-8 h-12 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/20"
          >
            <Save className="w-5 h-5" />
            {saving ? "Publicando..." : "Publicar Vaga"}
          </button>
        </div>
      </form>
    </div>
  )
}
