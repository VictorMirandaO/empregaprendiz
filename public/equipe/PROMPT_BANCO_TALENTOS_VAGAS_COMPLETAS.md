# PROMPT TÉCNICO — EMPREGA APRENDIZ
## Novas Funcionalidades: Banco de Talentos + Endereço BR + Vagas Completas

---

## 🎯 OBJETIVO

Três grandes adições ao sistema, todas independentes entre si:

1. **Banco de Talentos** — painel onde empresas exploram perfis de jovens cadastrados, com filtros avançados e dados de contato bloqueados até o login
2. **Endereço completo brasileiro** — estados e cidades reais do Brasil em todos os formulários de cadastro e perfil
3. **Formulário de vaga completo** — paridade total com o admin, incluindo vaga urgente, PCD e todos os campos existentes

---

## ⚠️ REGRAS ABSOLUTAS

```
❌ NÃO altere funcionalidades existentes
❌ NÃO redesenhe identidade visual
❌ NÃO modifique páginas não mencionadas
❌ NÃO saia do escopo descrito

✅ Apenas adicione o que está descrito aqui
✅ Feedback obrigatório ao concluir cada fase
✅ Se precisar tocar em algo fora do escopo, explique e peça permissão
✅ Mobile first em absolutamente tudo
✅ Tudo funcional — nada apenas visual
```

---

## 🗂️ FASES

```
FASE 1 → Endereço completo brasileiro (base para as outras fases)
FASE 2 → Banco de Talentos: estrutura e acesso público (pré-login)
FASE 3 → Banco de Talentos: filtros avançados
FASE 4 → Banco de Talentos: dados de contato bloqueados até login
FASE 5 → Formulário de vaga: campos completos, urgente e PCD
FASE 6 → Análise e revisão geral
```

---

---

# FASE 1 — ENDEREÇO COMPLETO BRASILEIRO

## O que fazer

Em todos os formulários que pedem cidade/estado (cadastro de jovem, cadastro de
empresa, onboarding, perfil, criação de vaga), substituir campos de texto livre
por **selects com todos os estados e cidades do Brasil**.

## Análise obrigatória antes de qualquer código

Mapeie todos os formulários que atualmente têm campos de cidade/estado:
```
□ /cadastro (jovem)
□ /cadastro empresa
□ /onboarding
□ /perfil
□ /perfil-empresa
□ /menu-empresa/vagas/nova
□ /menu-empresa/vagas/[id]/editar
□ /admin (criação de vaga)
□ Outros? — verificar e listar
```
Me entregue a lista completa antes de alterar qualquer coisa.

## Implementação

### Fonte dos dados

Usar a biblioteca **`@brazilian-utils/br-states-cities`** ou equivalente.
Alternativa: usar a API do IBGE (gratuita):
```
Estados: https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome
Cidades por estado: https://servicodados.ibge.gov.br/api/v1/localidades/estados/{UF}/municipios
```

Usar a API do IBGE é preferível — dados sempre atualizados, sem dependência de pacote.

### Comportamento dos selects

```
1. Select de Estado:
   - Placeholder: "Selecione o estado"
   - Opções: todos os 27 estados + DF, ordenados alfabeticamente
   - Ao selecionar: carrega as cidades do estado escolhido

2. Select de Cidade:
   - Desabilitado até um estado ser selecionado
   - Placeholder: "Selecione a cidade"
   - Opções: todas as cidades do estado selecionado, ordenadas alfabeticamente
   - Loading state enquanto carrega as cidades

3. No mobile:
   - Selects nativos do dispositivo (melhor UX no mobile)
   - Ou componente de busca/filtro se a lista for muito longa
```

### Cache das cidades

Para evitar requisições repetidas à API do IBGE:
```typescript
// Cachear as cidades por estado no sessionStorage ou em memória:
const cacheCidades: Record<string, string[]> = {}

async function getCidadesPorEstado(uf: string) {
  if (cacheCidades[uf]) return cacheCidades[uf]
  const res = await fetch(`https://servicodados.ibge.gov.br/.../${uf}/municipios`)
  const data = await res.json()
  cacheCidades[uf] = data.map((c: any) => c.nome)
  return cacheCidades[uf]
}
```

### Persistência no Firestore

Salvar os dois campos separadamente:
```
estado: "MG"          // sigla do estado
cidade: "Belo Horizonte"  // nome completo da cidade
```

### Compatibilidade com dados existentes

```
⚠️ Usuários já cadastrados podem ter cidade/estado como texto livre.
Ao carregar o perfil para edição:
- Tentar fazer match do texto existente com os dados do IBGE
- Se não encontrar match: deixar o campo vazio com placeholder
  "Atualize sua localização"
- NÃO apagar o valor antigo automaticamente — só substituir quando
  o usuário salvar com o novo select
```

## Entregáveis da Fase 1
- [ ] Lista de todos os formulários mapeados
- [ ] Componente reutilizável `SelectEstadoCidade` criado
- [ ] Integração com API do IBGE com cache
- [ ] Aplicado em todos os formulários mapeados
- [ ] Compatibilidade com dados existentes tratada
- [ ] Testado no mobile (selects nativos)
- [ ] Feedback: quais arquivos foram alterados

---

---

# FASE 2 — BANCO DE TALENTOS: ESTRUTURA E ACESSO

## O que fazer

Criar um painel de exploração de perfis de jovens, acessível pela área da empresa.
A empresa consegue ver os jovens cadastrados na plataforma, filtrar por perfil
e visualizar informações básicas. **Dados de contato ficam bloqueados até login.**

## Rota

```
/banco-de-talentos          → acesso público (pré-login) — versão limitada
/menu-empresa/talentos      → acesso da empresa logada — versão completa
```

## Análise obrigatória antes de qualquer código

```
1. Como os perfis dos jovens estão armazenados no Firestore?
   (coleção users, profiles, aprendizes — qual é?)
2. Quais campos existem no perfil do jovem hoje?
3. O jovem tem opção de tornar o perfil público/privado?
   Se não tiver, implementar (ver abaixo)
4. Existe alguma política de privacidade que limite o que pode ser exibido?
```
Me responda antes de implementar.

## Privacidade do jovem — campo obrigatório

Antes de exibir qualquer jovem no banco de talentos, verificar se ele
**optou por aparecer**. Adicionar ao perfil do jovem:

```
Campo: perfil_publico (boolean, default: true)
```

Na página de configurações ou perfil do jovem, adicionar toggle:
```
[toggle] Aparecer no banco de talentos para empresas
Subtexto: "Quando ativado, empresas parceiras podem encontrar
           seu perfil. Seus dados de contato só são visíveis
           para empresas cadastradas."
```

> ⚠️ Apenas jovens com `perfil_publico = true` aparecem no banco de talentos.
> Esta opção deve ser claramente explicada ao jovem.

## Versão pública (pré-login da empresa)

Acessível em `/banco-de-talentos` sem necessidade de login.

### O que é exibido (versão pública):
```
✅ Foto de perfil (ou avatar com iniciais)
✅ Primeiro nome apenas (não nome completo)
✅ Área de interesse
✅ Cidade / Estado
✅ Escolaridade
✅ Habilidades (lista)
✅ Idade (apenas faixa: "16-18 anos", não a idade exata)

🔒 Bloqueado (com cadeado visual):
- Nome completo
- E-mail
- Telefone
- Currículo completo
```

### CTA para empresa não logada:
```
Banner ou overlay: "Faça login como empresa para ver os dados
                    completos e entrar em contato com candidatos."
Botão: "Entrar como Empresa" → /entrar (fluxo empresa)
```

## Versão completa (empresa logada)

Acessível em `/menu-empresa/talentos`.

### O que é exibido (empresa logada):
```
✅ Tudo da versão pública, mais:
✅ Nome completo
✅ Currículo (botão para visualizar/baixar PDF)
✅ E-mail e telefone (após empresa pré-selecionar o jovem
   via candidatura — não expor contato sem candidatura prévia)
```

> ⚠️ E-mail e telefone do jovem só ficam visíveis se:
> 1. O jovem se candidatou a uma vaga da empresa, E
> 2. A empresa marcou como "Pré-selecionado"
>
> No banco de talentos sem candidatura prévia, o contato permanece bloqueado.
> Isso protege a privacidade do jovem e incentiva o uso correto da plataforma.

## Entregáveis da Fase 2
- [ ] Campo `perfil_publico` adicionado ao perfil do jovem
- [ ] Toggle de visibilidade na página de configurações/perfil do jovem
- [ ] Página `/banco-de-talentos` pública com dados limitados
- [ ] Rota `/menu-empresa/talentos` com dados completos para empresa logada
- [ ] Sidebar do painel empresa atualizada com link "Banco de Talentos"
- [ ] CTA para empresa não logada
- [ ] Regras do Firestore atualizadas para controlar acesso
- [ ] Feedback: estrutura implementada e como testar

---

---

# FASE 3 — BANCO DE TALENTOS: FILTROS AVANÇADOS

## O que fazer

Implementar os filtros de busca no banco de talentos, disponíveis tanto na
versão pública quanto na versão empresa (com filtros adicionais para empresa).

## Filtros disponíveis para todos (versão pública)

```
1. Área de interesse
   Select: TI, Administração, Saúde, Logística, Comunicação,
           Finanças, Educação, Comércio, Indústria, Outros

2. Estado
   Select: todos os estados do Brasil (reutilizar componente da Fase 1)

3. Escolaridade
   Select: Ensino Fundamental (cursando),
           Ensino Fundamental (completo),
           Ensino Médio (cursando),
           Ensino Médio (completo),
           Ensino Superior (cursando),
           Ensino Superior (completo),
           Pós-graduação

4. Faixa etária
   Select: 14-15 anos, 16-17 anos, 18-20 anos, 21-24 anos, 25+ anos
```

## Filtros adicionais para empresa logada

```
5. Cidade
   Select: cidades do estado selecionado (reutilizar componente da Fase 1)

6. Possui currículo gerado
   Toggle: Sim / Não / Indiferente (padrão)

7. Disponibilidade de turno
   Múltipla escolha: Manhã / Tarde / Integral

8. Habilidades específicas
   Campo de busca por texto: ex: "Excel", "Atendimento ao cliente"
   Busca dentro das habilidades cadastradas no perfil

9. PCD (Pessoa com Deficiência)
   Toggle: Sim / Não / Indiferente (padrão)
   ⚠️ Campo sensível — só exibir se o jovem optou por informar
```

## Comportamento dos filtros

```
✅ Filtros aplicados em tempo real (ou com botão "Buscar" — decidir com base
   na performance da query no Firestore)
✅ Contador de resultados: "X perfis encontrados"
✅ Botão "Limpar filtros" visível quando algum filtro está ativo
✅ Filtros persistem durante a sessão (sessionStorage)
✅ URL atualizada com os filtros aplicados (query params) para compartilhamento
```

## Mobile

```
✅ Filtros colapsados em um botão "Filtrar" no mobile
✅ Ao clicar: drawer ou modal com todos os filtros
✅ Badge no botão mostrando quantos filtros estão ativos: "Filtrar (3)"
```

## Performance no Firestore

```
⚠️ Firestore tem limitações em queries compostas.
Estratégia sugerida:
- Fazer query com no máximo 2-3 filtros diretos no Firestore
- Filtros adicionais aplicados no lado do cliente (client-side filtering)
- Se o volume de dados crescer muito, considerar Algolia ou Firebase Extensions
  → Me consulte antes de implementar qualquer solução externa
```

## Entregáveis da Fase 3
- [ ] Filtros básicos funcionais na versão pública
- [ ] Filtros avançados funcionais para empresa logada
- [ ] Contador de resultados
- [ ] Botão limpar filtros
- [ ] Filtros em drawer/modal no mobile
- [ ] URL com query params
- [ ] Feedback: estratégia de query adotada e limitações identificadas

---

---

# FASE 4 — BANCO DE TALENTOS: DADOS DE CONTATO E AÇÕES

## O que fazer

Implementar as ações que a empresa pode tomar ao visualizar um perfil no
banco de talentos — sempre respeitando as regras de privacidade.

## Card de perfil do jovem (empresa logada)

```
┌──────────────────────────────────────────────┐
│ [Foto]  João Silva                           │
│         18 anos · Belo Horizonte, MG         │
│         Ensino Médio (cursando)              │
│         Área: Tecnologia da Informação       │
│                                              │
│ Habilidades: Excel  Atendimento  Organização │
│                                              │
│ [Ver Currículo]  [Convidar para Vaga]        │
└──────────────────────────────────────────────┘
```

## Ação: Ver Currículo

```
→ Abre o PDF do currículo do jovem em nova aba
→ Disponível para empresa logada se o jovem tem currículo gerado
→ Se não tem currículo: botão desabilitado com tooltip
  "Este candidato ainda não gerou seu currículo"
```

## Ação: Convidar para Vaga

```
→ Empresa clica em "Convidar para Vaga"
→ Modal abre com lista das vagas ativas da empresa
→ Empresa seleciona qual vaga quer convidar o jovem
→ Sistema cria uma candidatura do tipo 'convite' no Firestore:
  {
    tipo: 'convite',          // diferente de 'candidatura' normal
    status: 'convidado',
    vaga_id: '...',
    aprendiz_id: '...',
    empresa_id: '...',
    created_at: ...
  }
→ Jovem recebe notificação na plataforma:
  "A empresa [Nome] te convidou para a vaga [Título]!"
→ Jovem pode aceitar ou recusar o convite
```

## Dados de contato no banco de talentos

```
⚠️ No banco de talentos, e-mail e telefone NUNCA são exibidos diretamente,
mesmo para empresa logada.

O contato só é liberado pelo fluxo normal:
1. Empresa convida jovem para vaga (ou jovem se candidata)
2. Empresa marca como "Pré-selecionado"
3. Dados de contato são desbloqueados na aba de candidatos da vaga

Isso garante rastreabilidade e protege o jovem.
```

## Entregáveis da Fase 4
- [ ] Card completo do jovem com todas as informações permitidas
- [ ] Botão "Ver Currículo" funcional
- [ ] Modal "Convidar para Vaga" com lista de vagas da empresa
- [ ] Criação de candidatura do tipo 'convite' no Firestore
- [ ] Notificação para o jovem ao receber convite
- [ ] Fluxo de aceitar/recusar convite para o jovem
- [ ] Dados de contato nunca expostos diretamente no banco de talentos
- [ ] Feedback: implementação e como testar

---

---

# FASE 5 — FORMULÁRIO DE VAGA: CAMPOS COMPLETOS

## O que fazer

Garantir que o formulário de criação/edição de vaga da empresa tenha
**todos os campos que o admin tem**, incluindo os novos descritos abaixo.

## Análise obrigatória antes de qualquer código

Comparar os dois formulários e me entregar tabela:
```
| Campo                     | Admin | Empresa | Ação         |
|---------------------------|-------|---------|--------------|
| Título                    | ?     | ?       | verificar    |
| Tipo (Aprendiz/Estágio)   | ?     | ?       | verificar    |
| Vaga urgente              | ?     | ?       | verificar    |
| Vaga PCD                  | ?     | ?       | verificar    |
| Formas de contato         | ?     | ?       | verificar    |
| ... (completar tudo)      |       |         |              |
```

## Novos campos a adicionar (se não existirem)

### Campo: Vaga Urgente
```
Toggle ou checkbox: "Marcar como urgente"
Subtexto: "Vagas urgentes aparecem com destaque na listagem"

Comportamento:
- Vaga urgente exibe badge "URGENTE 🔴" no card da vaga
- Ordenação: vagas urgentes aparecem no topo da listagem do jovem
- Não tem prazo automático — empresa desativa manualmente quando quiser
```

### Campo: Vaga PCD
```
Toggle ou checkbox: "Vaga para Pessoa com Deficiência (PCD)"
Subtexto: "Marque se esta vaga é exclusiva ou tem preferência para PCD"

Opções (select aparece ao marcar):
- Exclusiva para PCD
- Preferência para PCD (outros candidatos também podem se inscrever)

Tipos de deficiência aceitos (múltipla escolha, opcional):
☐ Física
☐ Visual
☐ Auditiva
☐ Intelectual
☐ Múltipla
☐ Qualquer tipo

Comportamento:
- Vaga PCD exibe badge "PCD ♿" no card da vaga
- Aparece no filtro de vagas do jovem: "Vagas PCD"
- Se exclusiva: candidatura de não-PCD mostra aviso
  "Esta vaga é exclusiva para PCD. Deseja continuar mesmo assim?"
```

### Campo: Formas de contato
```
Como o candidato deve entrar em contato: (múltipla escolha)
☑ Pela plataforma (padrão, sempre marcado)
☐ Telefone         → campo: número de telefone
☐ E-mail           → campo: e-mail de RH
☐ Presencial       → campo: endereço completo
☐ Pelo site        → campo: URL de inscrição

Validações:
✅ Telefone: formato brasileiro válido
✅ E-mail: formato válido
✅ URL: deve começar com http:// ou https://
✅ Ao menos uma forma de contato selecionada
```

### Campo: Faixa etária dinâmica (confirmar implementação)
```
Jovem Aprendiz:
  Mínimo: 14 (fixo)  |  Máximo: 18-24 (editável)

Estágio:
  Mínimo: 16 (editável)  |  Máximo: livre (sem teto — aceita 30, 40, 50+)
  Nota: "Estágios não têm limite legal de idade"
```

## Filtros de vaga no lado do jovem

Com os novos campos, adicionar filtros correspondentes na página `/vagas` do jovem:

```
Filtro existente: Área, Cidade, Carga horária
Novos filtros a adicionar:
- Tipo de vaga: Jovem Aprendiz / Estágio / Todos
- Vagas urgentes: toggle
- Vagas PCD: toggle
- Turno: Manhã / Tarde / Integral
```

> ⚠️ Ao adicionar filtros em /vagas, não altere o layout existente —
> apenas adicione os novos filtros mantendo o padrão visual atual.
> Me consulte se precisar reorganizar os filtros existentes.

## Entregáveis da Fase 5
- [ ] Tabela comparativa entregue antes de qualquer código
- [ ] Campo "Vaga Urgente" adicionado e funcional
- [ ] Campo "Vaga PCD" com tipos de deficiência e comportamento correto
- [ ] Campo "Formas de contato" completo e validado
- [ ] Faixa etária dinâmica confirmada/implementada
- [ ] Badges "URGENTE" e "PCD" exibidos nos cards de vaga
- [ ] Filtros correspondentes adicionados em /vagas para o jovem
- [ ] Dados salvos corretamente no Firestore
- [ ] Feedback: o que foi adicionado e como testar

---

---

# FASE 6 — ANÁLISE E REVISÃO GERAL

## O que fazer

Após implementar as fases anteriores, fazer uma revisão geral do que foi
construído e identificar inconsistências ou pontos de melhoria.

## Checklist de revisão

```
BANCO DE TALENTOS
□ Jovem com perfil_publico = false não aparece em nenhuma listagem
□ Dados de contato nunca expostos sem pré-seleção
□ Filtros funcionam em combinação (ex: área + cidade + escolaridade)
□ Performance aceitável com muitos resultados (testar com 50+ perfis)
□ Mobile: filtros em drawer, cards bem formatados

FORMULÁRIO DE VAGA
□ Vaga urgente aparece destacada para o jovem
□ Vaga PCD filtrável pelo jovem
□ Formas de contato visíveis no card da vaga
□ Faixa etária respeitada: estágio aceita 30+ sem erro

ENDEREÇO
□ Estados e cidades carregam corretamente
□ Select de cidade desabilitado até estado ser escolhido
□ Cache funcionando (não faz requisição repetida pro IBGE)
□ Dados antigos (texto livre) tratados sem apagar

SEGURANÇA
□ Empresa só vê currículos de candidatos das suas vagas
□ Banco de talentos público não expõe dados sensíveis
□ Convites de vaga só podem ser enviados por empresa ativa

MOBILE
□ Todas as novas páginas testadas em tela de 375px
□ Filtros em drawer/modal no mobile
□ Cards sem conteúdo cortado
□ Botões com área de toque mínima de 48px
```

## Entregáveis da Fase 6
- [ ] Checklist preenchido item por item
- [ ] Lista de qualquer ponto que ficou pendente ou precisa de atenção
- [ ] Sugestões para próximas melhorias (sem implementar sem permissão)

---

---

# ⚡ INSTRUÇÃO FINAL

**Ordem obrigatória: 1 → 2 → 3 → 4 → 5 → 6**

Fases 1, 2 e 5 exigem **análise e relatório antes de qualquer código**.
Não pule esta etapa.

Ao concluir cada fase:
- Me diga o que foi implementado
- Me diga o que foi alterado (arquivos)
- Me diga como testar
- Me aponte qualquer decisão técnica tomada

**Sem pressa. Faça certo. Nada apenas visual. Sempre mobile first.**
