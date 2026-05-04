import { Monitor, BookOpen, HeartPulse, Lightbulb, Globe, UserCheck, GraduationCap, Briefcase, LucideIcon } from "lucide-react"

export type CategoriaCurso = "Tecnologia" | "Administração" | "Saúde e Segurança" | "Empreendedorismo" | "Idiomas" | "Desenvolvimento Pessoal"

export interface CursoPlataforma {
  id: string
  nome: string
  url: string
  categorias: CategoriaCurso[]
  descricao: string
  icone: LucideIcon
  cor: string
  imageUrl?: string
}

export const CATEGORIAS_CURSOS: CategoriaCurso[] = [
  "Tecnologia",
  "Administração",
  "Saúde e Segurança",
  "Empreendedorismo",
  "Idiomas",
  "Desenvolvimento Pessoal"
]

export const PLATAFORMAS_CURSOS: CursoPlataforma[] = [
  {
    id: "escola-virtual-gov",
    nome: "Escola Virtual Gov",
    url: "https://www.escolavirtual.gov.br",
    categorias: ["Administração", "Desenvolvimento Pessoal"],
    descricao: "Cursos gratuitos do governo federal em diversas áreas.",
    icone: GraduationCap,
    cor: "bg-blue-500",
    imageUrl: "/cursos/escola_virtual.png"
  },
  {
    id: "sest-senat",
    nome: "SEST SENAT Digital",
    url: "https://digital.sestsenat.org.br",
    categorias: ["Saúde e Segurança", "Administração"],
    descricao: "Cursos profissionalizantes gratuitos do SEST SENAT.",
    icone: HeartPulse,
    cor: "bg-blue-500",
    imageUrl: "/cursos/senat_cursos.jpg"
  },
  {
    id: "sebrae-cursos",
    nome: "Sebrae Cursos",
    url: "https://www.sebrae.com.br/sites/PortalSebrae/cursosonline",
    categorias: ["Empreendedorismo", "Administração"],
    descricao: "Cursos gratuitos de negócios e empreendedorismo.",
    icone: Lightbulb,
    cor: "bg-blue-600",
    imageUrl: "/cursos/sebrae_cursos1.png"
  },
  {
    id: "senai-play",
    nome: "SENAI Play",
    url: "https://www.senaiplay.com.br",
    categorias: ["Tecnologia", "Administração"],
    descricao: "Cursos técnicos e profissionalizantes gratuitos.",
    icone: Briefcase,
    cor: "bg-red-600",
    imageUrl: "/cursos/senai_play.png"
  },
  {
    id: "coursera",
    nome: "Coursera (gratuito)",
    url: "https://www.coursera.org/courses?query=free",
    categorias: ["Tecnologia", "Idiomas"],
    descricao: "Cursos gratuitos de universidades internacionais.",
    icone: Globe,
    cor: "bg-blue-700",
    imageUrl: "/cursos/coursera.png"
  },
  {
    id: "fgv-online",
    nome: "FGV Online",
    url: "https://educacao-executiva.fgv.br/cursos/gratuitos",
    categorias: ["Administração", "Desenvolvimento Pessoal"],
    descricao: "Cursos gratuitos da Fundação Getúlio Vargas.",
    icone: BookOpen,
    cor: "bg-yellow-600",
    imageUrl: "/cursos/fvg_cursos.png"
  },
  {
    id: "rh-academy-ciee",
    nome: "Saber Virtual - CIEE",
    url: "https://portal.ciee.org.br/quero-me-preparar/saber-virtual/",
    categorias: ["Desenvolvimento Pessoal", "Administração"],
    descricao: "Cursos gratuitos focados em jovens aprendizes.",
    icone: UserCheck,
    cor: "bg-purple-600",
    imageUrl: "/cursos/ciee_cursos1.jpg"
  },
  {
    id: "fundacao-bradesco",
    nome: "Fundação Bradesco",
    url: "https://www.ev.org.br",
    categorias: ["Tecnologia", "Administração", "Idiomas"],
    descricao: "Escola Virtual com centenas de cursos gratuitos.",
    icone: GraduationCap,
    cor: "bg-red-500",
    imageUrl: "/cursos/fund_bras.jpeg"
  },
  {
    id: "dio",
    nome: "Eu Capacito",
    url: "https://www.eucapacito.com.br/",
    categorias: ["Tecnologia"],
    descricao: "Cursos de programação e tecnologia gratuitos.",
    icone: Monitor,
    cor: "bg-indigo-600",
    imageUrl: "/cursos/eu_capacito.jpg"
  }
]
