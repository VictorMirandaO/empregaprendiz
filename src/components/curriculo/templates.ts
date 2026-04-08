export type LayoutType =
  | "sidebar-esquerda"
  | "sidebar-direita"
  | "coluna-unica"
  | "header-topo"
  | "duas-colunas";

export interface TemplateConfig {
  id: string;
  nome: string;
  layout: LayoutType;
  cores: {
    primary: string;       // Textos principais, headers
    background: string;    // Fundo da área principal
    sidebar: string;       // Fundo da sidebar ou header
    sidebarText: string;   // Texto dentro da sidebar/header
    text: string;          // Texto padrão (main)
    textLight: string;     // Textos de subtítulo e dicas
    accent: string;        // Detalhes, ícones, linhas
  };
  fonte: string; // Ex: "Inter", "Roboto"
}

export const TEMPLATES: TemplateConfig[] = [
  {
    id: "classico-azul",
    nome: "Clássico Azul",
    layout: "sidebar-esquerda",
    cores: {
      primary: "#3B5BDB",
      background: "#FFFFFF",
      sidebar: "#3B5BDB",
      sidebarText: "#FFFFFF",
      text: "#374151",
      textLight: "#6B7280",
      accent: "#E5E7EB",
    },
    fonte: "Inter",
  },
  {
    id: "minimalista",
    nome: "Minimalista",
    layout: "coluna-unica",
    cores: {
      primary: "#111827",
      background: "#FFFFFF",
      sidebar: "#FFFFFF",
      sidebarText: "#111827",
      text: "#374151",
      textLight: "#6B7280",
      accent: "#E5E7EB",
    },
    fonte: "Inter",
  },
  {
    id: "executivo-senior",
    nome: "Executivo",
    layout: "header-topo",
    cores: {
      primary: "#2D3748",
      background: "#FFFFFF",
      sidebar: "#2D3748",
      sidebarText: "#FFFFFF",
      text: "#4A5568",
      textLight: "#718096",
      accent: "#CBD5E0",
    },
    fonte: "Inter",
  },
  {
    id: "criativo-roxo",
    nome: "Criativo Roxo",
    layout: "sidebar-esquerda",
    cores: {
      primary: "#8B5CF6",
      background: "#FFFFFF",
      sidebar: "#8B5CF6",
      sidebarText: "#FFFFFF",
      text: "#4B5563",
      textLight: "#9CA3AF",
      accent: "#F59E0B",
    },
    fonte: "Inter",
  },
  {
    id: "moderno-verde",
    nome: "Moderno Verde",
    layout: "sidebar-direita",
    cores: {
      primary: "#10B981",
      background: "#FAFAFA",
      sidebar: "#10B981",
      sidebarText: "#FFFFFF",
      text: "#374151",
      textLight: "#6B7280",
      accent: "#D1D5DB",
    },
    fonte: "Inter",
  },
  {
    id: "tech-ciano",
    nome: "Tech Ciano",
    layout: "header-topo",
    cores: {
      primary: "#06B6D4",
      background: "#FFFFFF",
      sidebar: "#1E293B",
      sidebarText: "#F8FAFC",
      text: "#334155",
      textLight: "#64748B",
      accent: "#06B6D4",
    },
    fonte: "Inter",
  },
  {
    id: "elegante-bordo",
    nome: "Elegante Bordô",
    layout: "sidebar-esquerda",
    cores: {
      primary: "#831843",
      background: "#FFFFFF",
      sidebar: "#831843",
      sidebarText: "#FCE7F3",
      text: "#374151",
      textLight: "#6B7280",
      accent: "#E5E7EB",
    },
    fonte: "Inter",
  },
  {
    id: "fresh-jovem",
    nome: "Fresh Jovem",
    layout: "header-topo",
    cores: {
      primary: "#F97316",
      background: "#FFFFFF",
      sidebar: "#F97316",
      sidebarText: "#FFF7ED",
      text: "#4B5563",
      textLight: "#9CA3AF",
      accent: "#FFEDD5",
    },
    fonte: "Inter",
  },
  {
    id: "corporate-clean",
    nome: "Corporate",
    layout: "duas-colunas",
    cores: {
      primary: "#1E3A8A",
      background: "#FFFFFF",
      sidebar: "#FFFFFF", // Fundo igual ao bg (separação em grid, não cores blocadas)
      sidebarText: "#1E3A8A",
      text: "#374151",
      textLight: "#6B7280",
      accent: "#1E3A8A",
    },
    fonte: "Inter", // Manter Inter para ATS friendly
  },
  {
    id: "impacto-dark",
    nome: "Impacto Dark",
    layout: "sidebar-esquerda",
    cores: {
      primary: "#000000",
      background: "#FFFFFF",
      sidebar: "#000000",
      sidebarText: "#FFFFFF",
      text: "#1F2937",
      textLight: "#6B7280",
      accent: "#FBBF24", // Amarelo
    },
    fonte: "Inter",
  },
];
