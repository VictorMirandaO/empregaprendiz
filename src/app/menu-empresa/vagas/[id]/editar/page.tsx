"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Save, Loader2, Building2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contextos/AuthContext"
import { buscarVagaPorId, atualizarVaga, VagaFormData } from "@/servicos/vagas"

const AREAS = ["Administrativo", "Logística", "Tecnologia", "Vendas", "Atendimento", "Saúde", "Educação", "Outro"]
const TIPOS = ["Jovem Aprendiz", "Estágio"]
const TURNOS = ["Manhã", "Tarde", "Integral", "Noturno"]
const CARGAS = ["4h/dia", "6h/dia", "8h/dia"]
const ESCOLARIDADES = ["Cursando Ensino Fundamental", "Ensino Fundamental Completo", "Cursando Ensino Médio", "Ensino Médio Completo", "Cursando Ensino Superior", "Ensino Superior Completo"]

export default function EditarVagaEmpresa() {
  const router = useRouter()
  const params = useParams()
  const vagaId = params.id as string

  const { user } = useAuth()
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  const [form, setForm] = React.useState<VagaFormData>({
    titulo: "", empresa: "", descricao: "", cidade: "", tipo: "Jovem Aprendiz",
    area: "Administrativo", cargaHoraria: "", salario: "", requisitos: [],
    palavrasChave: [], beneficios: [], contatoWhatsapp: "", contatoEmail: "",
    contatoPresencial: "", canalPreferido: "whatsapp", ativa: true, urgente: false,
  })

  React.useEffect(() => {
    async function loadVaga() {
      if (!user) return
      try {
        const vaga = await buscarVagaPorId(vagaId)
        if (!vaga || vaga.empresaId !== user.uid) {
          alert("Vaga não encontrada ou acesso negado.")
          router.push("/menu-empresa/vagas")
          return
        }
        
        if (vaga.status === "encerrada") {
          alert("Não é possível editar uma vaga encerrada.")
          router.push("/menu-empresa/vagas")
          return
        }

        setForm({
          titulo: vaga.titulo || "",
          empresa: vaga.empresa || "",
          descricao: vaga.descricao || "",
          cidade: vaga.cidade || "",
          estado: vaga.estado || "SP",
          tipo: vaga.tipo || "Jovem Aprendiz",
          area: vaga.area || "Administrativo",
          cargaHoraria: vaga.cargaHoraria || "",
          turno: vaga.turno || "Manhã",
          salario: vaga.salario || "",
          requisitos: vaga.requisitos || [],
          palavrasChave: vaga.palavrasChave || [],
          beneficios: vaga.beneficios || [],
          contatoWhatsapp: vaga.contatoWhatsapp || "",
          contatoEmail: vaga.contatoEmail || "",
          contatoPresencial: vaga.contatoPresencial || "",
          canalPreferido: vaga.canalPreferido || "whatsapp",
          vagasDisponiveis: vaga.vagasDisponiveis || 1,
          faixaEtariaMin: vaga.faixaEtariaMin || 14,
          faixaEtariaMax: vaga.faixaEtariaMax || 24,
          escolaridadeMinima: vaga.escolaridadeMinima || "Cursando Ensino Médio",
          ativa: vaga.ativa !== undefined ? vaga.ativa : true,
          urgente: vaga.urgente || false,
          status: vaga.status || "ativa"
        })
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadVaga()
  }, [vagaId, user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await atualizarVaga(vagaId, form)
      router.push("/menu-empresa/vagas")
    } catch (e) {
      alert("Erro ao salvar.")
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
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
            <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--foreground)]">Editar Vaga</h1>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 md:p-8 rounded-3xl border border-[var(--border-color)]">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-6 flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
            <Building2 className="w-5 h-5 text-[var(--color-accent)]" /> Detalhes da Vaga
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Título da Vaga *</label>
              <input type="text" value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} className="w-full h-12 px-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none" required />
            </div>
            
             <div className="md:col-span-2">
              <label className="text-sm font-bold text-[var(--color-neutral-base)] mb-2 block">Descrição completa da Vaga *</label>
              <textarea value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} className="w-full p-4 rounded-xl border border-[var(--border-color)] bg-transparent focus:border-[var(--color-accent)] outline-none h-32 resize-none" required />
            </div>
          </div>
        </motion.div>
        
        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4">
          <Link href="/menu-empresa/vagas">
            <button type="button" className="w-full sm:w-auto px-8 h-14 rounded-xl border border-[var(--border-color)] font-bold text-[var(--color-neutral-base)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              Cancelar
            </button>
          </Link>
          <button type="submit" disabled={saving} className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 h-14 rounded-xl bg-[var(--color-accent)] text-white font-bold hover:bg-[var(--color-accent)]/90 transition-colors shadow-lg">
            <Save className="w-5 h-5" />
            {saving ? "Salvando..." : "Salvar Alterações"}
          </button>
        </div>
      </form>
    </div>
  )
}
