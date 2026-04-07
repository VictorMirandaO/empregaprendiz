# CONTEXTO DO PROJETO — EMPREGA APRENDIZ
> Cole este arquivo no início de cada sessão para que a IA entenda o projeto completo.

---

## O QUE É O PROJETO

O **Emprega Aprendiz** é uma plataforma web moderna criada para resolver um problema real: jovens brasileiros têm enorme dificuldade para encontrar vagas de **Jovem Aprendiz, estágio e primeiro emprego** porque essas oportunidades aparecem de forma desorganizada — em grupos de WhatsApp, redes sociais e indicações pessoais.

A plataforma centraliza vagas, perfil profissional, gerador de currículo em PDF e um assistente de IA contextualizado, tudo em uma experiência visual moderna e acessível, feita para o público jovem.

---

## QUEM CRIOU

Projeto inovador desenvolvido por alunos do **SEST SENAT Serra Verde - MG**, como parte de uma competição de inovação.

**Equipe:**
- Victor Miranda Oliveira — Líder do Projeto / Desenvolvedor Principal
- Integrante 1 (a definir)
- Integrante 2 (a definir)
- Integrante 3 (a definir)
- Integrante 4 (a definir)
- Instrutor Responsável — SEST SENAT
- Coordenação Pedagógica — SEST SENAT Serra Verde - MG

---

## PÚBLICO-ALVO

Jovens de **14 a 24 anos** (foco em 16–22), classe C e D, ensino médio em andamento ou concluído, acesso quase exclusivo via smartphone Android. Familiarizados com TikTok, Instagram e WhatsApp — pouca experiência com portais formais de emprego.

---

## PROBLEMA QUE RESOLVE

- Vagas de Jovem Aprendiz são difíceis de achar e aparecem de forma descentralizada
- Portais existentes (CIEE, NUBE) têm UX ruim e linguagem corporativa
- Jovens não sabem montar currículo para quem nunca trabalhou
- Falta orientação acessível sobre direitos, processo seletivo e mercado de trabalho
- Sensação de que precisa de "QI" (quem indica) para conseguir vaga

---

## PROPOSTA DE VALOR

Uma única plataforma com: vagas organizadas + perfil profissional + gerador de currículo PDF + assistente IA restrito e seguro + linguagem acessível + visual moderno. **Não depende de empresas cadastradas para funcionar** — o admin alimenta o sistema diretamente.

---

## IDENTIDADE VISUAL

| Atributo | Valor |
|---|---|
| Cor primária | Azul #003DA5 (institucional SEST SENAT) |
| Cor de destaque | Laranja #F07D00 (institucional SEST SENAT) |
| Fonte principal | Inter |
| Fonte de display | Sora |
| Border-radius | Generoso — 12px a 24px nos componentes |
| Dark mode | Nativo — baseado em prefers-color-scheme |
| Navbar | Estilo Dynamic Island — flutuante, arredondada, translúcida |
| Animações | Framer Motion — suaves, com propósito |
| Estética | Premium, jovem, tecnológica — sem exagero |

**Slogan:** "Sua primeira vaga começa aqui."

---

## STACK TÉCNICA

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 14+ (App Router) + TypeScript + Tailwind CSS |
| Animações | Framer Motion |
| Formulários | React Hook Form + Zod |
| Estado global | Zustand |
| Ícones | Lucide React |
| Autenticação | Firebase Authentication (e-mail + Google OAuth) |
| Banco de dados | Firestore (coleções: usuarios, vagas, candidaturas, configuracoes) |
| Armazenamento | Firebase Storage (fotos de perfil + PDFs de currículo) |
| Backend | Firebase Functions (Cloud Functions) |
| Hospedagem | Firebase Hosting |
| IA | Google Gemini API — modelo gemini-1.5-flash |
| PDF | React-PDF ou Puppeteer via Cloud Function |

---

## ESTRUTURA DE PASTAS (em português)

```
src/
  app/              → Rotas Next.js (App Router)
  componentes/      → Componentes React reutilizáveis
    ui/             → Design system base
    layout/         → Navbar, Footer, Sidebar
  servicos/         → Firebase, Gemini API
  hooks/            → Custom React Hooks
  contextos/        → Context API (auth, tema)
  tipos/            → TypeScript interfaces
  utils/            → Funções utilitárias
  estilos/          → CSS global, tokens de design
public/
  imagens/
  icones/
functions/          → Firebase Cloud Functions
```

---

## TELAS DO SISTEMA

**Públicas:** `/` Home, `/sobre`, `/vagas`, `/vagas/[id]`, `/equipe`, `/depoimentos`, `/suporte`, `/termos`

**Autenticação:** `/entrar`, `/cadastro`, `/onboarding`, `/recuperar-senha`

**Usuário logado:** `/perfil`, `/perfil/editar`, `/candidaturas`, `/favoritos`, `/curriculo`, `/assistente`, `/configuracoes`

**Admin:** `/admin`, `/admin/vagas`, `/admin/usuarios`, `/admin/metricas`

---

## FUNCIONALIDADES DO MVP

- Cadastro e login (e-mail + Google OAuth)
- Perfil profissional com indicador de completude (0–100%)
- Listagem de vagas com filtros (cidade, tipo, área)
- Candidatura em 1 clique
- Gerador de currículo PDF (baseado no perfil — sem IA)
- Assistente IA "Apre" com escopo restrito (Gemini Flash)
- Dark/light mode nativo
- Painel admin: CRUD de vagas, usuários, métricas
- Páginas institucionais: Home, Sobre, Equipe, Depoimentos, Suporte
- Responsividade completa — mobile-first

---

## ASSISTENTE IA — "APRE"

Nome: **Apre** (derivado de Aprendiz)

**Responde apenas sobre:** Lei do Jovem Aprendiz, estágio, primeiro emprego, currículo para iniciantes, direitos trabalhistas básicos, dicas de entrevista, orientação de carreira inicial.

**Nunca:** inventa vagas, pede dados pessoais, age como recrutador, responde fora do escopo, responde em outro idioma.

**Limites:** 10 mensagens por sessão por dia. Modelo: gemini-1.5-flash. Max tokens por resposta: 300.

---

## PAINEL ADMIN

Acesso restrito via Firebase custom claim `{ admin: true }`. Funcionalidades: CRUD de vagas, visualizar usuários, métricas de uso. O admin alimenta as vagas manualmente — empresas não precisam se cadastrar.

---

## SEGURANÇA E LGPD

- Dados mínimos coletados: nome, e-mail, cidade, área de interesse
- Sem CPF, RG ou dados sensíveis obrigatórios no MVP
- Usuário pode excluir conta e dados
- Chaves de API apenas em variáveis de ambiente — nunca no código
- Regras do Firestore: usuário acessa apenas seus próprios dados
- Menores (14–17 anos): checkbox de ciência dos responsáveis no cadastro

---

## DECISÕES JÁ TOMADAS (não alterar)

- Foco principal: o jovem — não a empresa
- Empresas não são obrigadas a criar conta
- Currículo gerado a partir do perfil — sem depender de IA (custo zero)
- IA restrita e segura — só contexto de carreira inicial
- Design segue identidade SEST SENAT adaptada para produto digital moderno
- Estrutura de pastas e comentários do código em português
- Dark mode nativo desde o início
- Navbar no estilo Dynamic Island

---

*Emprega Aprendiz — SEST SENAT Serra Verde - MG — Projeto Inovador 2025*
*"Sua primeira vaga começa aqui."*
