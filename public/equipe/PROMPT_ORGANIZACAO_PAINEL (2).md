# PROMPT TÉCNICO — EMPREGA APRENDIZ
## Implementação: Organização do Painel Empresa + Navbar + Footer + FAQ

---

## 🎯 OBJETIVO

Quatro ajustes específicos no painel da empresa, todos independentes entre si:

1. Organizar e corrigir bugs visuais/funcionais do painel `/menu-empresa`
2. Navbar do painel mais compacta e inteligente
3. Remover FAQ do footer (área do jovem)
4. Adicionar assistente "Apre" restrito à área da empresa + seção FAQ no perfil empresa

---

## ⚠️ REGRAS ABSOLUTAS

```
❌ NÃO altere nada fora do escopo descrito
❌ NÃO redesenhe identidade visual
❌ NÃO toque no painel do jovem, no footer do jovem além do item mencionado
❌ NÃO remova funcionalidades existentes

✅ Ajustes cirúrgicos apenas
✅ Se precisar tocar em algo não mencionado, explique e peça permissão
✅ Mobile first em tudo
✅ Tudo funcional — nada apenas visual
```

---

## 🗂️ FASES

```
FASE A → Organização e correção de bugs do painel /menu-empresa
FASE B → Navbar do painel: compacta e responsiva
FASE C → Footer: remover link/seção de FAQ
FASE D → Apre restrito à empresa + seção FAQ no /perfil-empresa
```

---

---

# FASE A — ORGANIZAÇÃO DO PAINEL /menu-empresa

## O que fazer

Auditar e corrigir o painel da empresa para que fique visualmente organizado e sem comportamentos quebrados.

## Análise que você deve fazer primeiro

Antes de mexer em qualquer coisa, abra o painel e documente:
- Quais elementos estão desalinhados ou com espaçamento incorreto?
- Algum componente está sobreposto a outro?
- Algum dado não carrega ou fica em estado de loading infinito?
- Algum botão não executa ação ao clicar?
- O layout quebra em algum tamanho de tela específico?

Me reporte o que encontrou antes de corrigir.

## Critérios de organização

### Layout geral
```
✅ Sidebar fixa à esquerda no desktop, sem sobrepor o conteúdo principal
✅ Área de conteúdo com padding consistente (sugerido: 24px lateral, 32px topo)
✅ Cards de métricas alinhados em grid responsivo:
   - Desktop: 4 colunas
   - Tablet: 2 colunas
   - Mobile: 1 coluna
✅ Nenhum elemento cortado nas bordas da tela
✅ Scroll suave e sem pulos bruscos de layout
```

### Cards e componentes
```
✅ Todos os cards com altura consistente entre si
✅ Textos não transbordam para fora dos containers
✅ Imagens/logos com object-fit: cover e sem distorção
✅ Botões com tamanho mínimo de toque (48x48px) no mobile
✅ Estados de hover/focus visíveis em todos os elementos interativos
```

### Dados e estados
```
✅ Loading state (skeleton) em todos os dados que vêm do Firestore
✅ Estado vazio tratado: se não há vagas, exibir mensagem + botão de criar
✅ Estado de erro tratado: se falhar a busca, exibir mensagem amigável com opção de retry
✅ Nenhum dado mostra "undefined", "null" ou "NaN" na tela
```

## Entregáveis da Fase A
- [ ] Relatório do que foi encontrado de errado
- [ ] Layout corrigido e organizado em todas as telas
- [ ] Estados vazios e de erro tratados
- [ ] Nenhum dado inválido visível na interface

---

---

# FASE B — NAVBAR DO PAINEL: COMPACTA E RESPONSIVA

## O que fazer

A navbar/sidebar do painel da empresa deve se adaptar inteligentemente ao espaço disponível, sem poluir a tela.

## Análise que você deve fazer primeiro

- Como a sidebar está implementada hoje? (posição, largura, comportamento)
- Existe algum breakpoint definido para colapsar?
- A bottom nav mobile já existe ou ainda não?

## Comportamento esperado por tamanho de tela

### Desktop largo (≥1280px)
```
Sidebar expandida à esquerda
Largura: ~220px
Exibe: ícone + label de cada item
```

### Desktop médio (≥1024px e <1280px)
```
Sidebar colapsada — apenas ícones
Largura: ~64px
Ao passar o mouse (hover): tooltip com o nome do item
Sem labels visíveis
```

### Tablet (≥768px e <1024px)
```
Sidebar oculta por padrão
Botão hambúrguer no header abre drawer lateral animado
Drawer fecha ao clicar em qualquer item ou fora dele
```

### Mobile (<768px)
```
Sem sidebar
Bottom navigation bar fixa na parte inferior
Itens: Dashboard | Vagas | Candidatos | Perfil
Ícones + labels curtos
Item ativo destacado visualmente
```

## Comportamento do botão de recolher (desktop)

No desktop expandido, adicionar um botão discreto de recolher/expandir a sidebar:
```
[←] no rodapé da sidebar expandida → recolhe para modo ícones
[→] no rodapé da sidebar recolhida → expande novamente
```
A preferência do usuário (expandida/recolhida) deve ser salva no localStorage
e respeitada ao recarregar a página.

## Entregáveis da Fase B
- [ ] Sidebar responsiva com os 4 comportamentos descritos
- [ ] Botão de recolher/expandir no desktop
- [ ] Drawer animado no tablet
- [ ] Bottom nav no mobile
- [ ] Preferência salva no localStorage
- [ ] Tooltips no modo ícones

---

---

# FASE C — FOOTER: REMOVER FAQ

## O que fazer

Remover o link ou seção de FAQ do footer da plataforma (área do jovem).

## Análise que você deve fazer primeiro

- Onde exatamente o FAQ aparece no footer? (link isolado, coluna de links, seção expandida?)
- O FAQ tem uma página própria (`/faq`) ou é apenas um link no footer?

## O que fazer

```
✅ Remover apenas o item de FAQ do footer
✅ Se houver uma página /faq, ela pode continuar existindo (não excluir)
   — apenas remover a referência no footer
✅ Não alterar nenhum outro item do footer
✅ Verificar se a remoção não quebra o layout do footer
   (ajustar espaçamento se necessário)
```

> ⚠️ Se o FAQ estiver dentro de uma coluna de links junto com outros itens,
> remova apenas o item do FAQ, mantendo os demais intactos.

## Entregáveis da Fase C
- [ ] FAQ removido do footer
- [ ] Layout do footer ajustado se necessário
- [ ] Nenhum outro item do footer alterado

---

---

# FASE D — APRE RESTRITO À EMPRESA + FAQ NO PERFIL EMPRESA

## O que fazer

Duas coisas nesta fase:
1. O assistente "Apre" deve aparecer **apenas na área da empresa** com escopo voltado para dúvidas sobre a plataforma
2. Uma seção de FAQ estático deve ser adicionada na página `/perfil-empresa`

---

## Parte D.1 — Apre restrito e reescopo para empresa

### Onde aparece
O botão flutuante do Apre (canto inferior direito) deve aparecer **somente** nas rotas `/menu-empresa/*` e `/perfil-empresa`.

```
✅ Aparece em: /menu-empresa, /menu-empresa/vagas, /menu-empresa/candidatos, /perfil-empresa
❌ NÃO aparece em: /vagas, /curriculo, /perfil, / (home), e qualquer rota do jovem
```

> ⚠️ Se o Apre já aparece em rotas do jovem hoje, **não o remova de lá**.
> Esta instrução é apenas para a área da empresa — o Apre do jovem permanece inalterado.
> Se o Apre ainda não existia na área da empresa, crie apenas o botão flutuante
> com o escopo descrito abaixo.

### Escopo do Apre para empresa

O Apre na área da empresa tem um system prompt diferente, voltado exclusivamente para:

```
✅ Como publicar e gerenciar vagas na plataforma
✅ Como visualizar e filtrar candidatos
✅ O que significa cada status de candidatura
   (Pendente, Em Análise, Pré-selecionado, Não foi desta vez)
✅ Como funciona o desbloqueio de dados de contato após pré-seleção
✅ Como editar o perfil da empresa
✅ Dúvidas sobre o processo de ativação da conta
✅ Perguntas gerais sobre o Emprega Aprendiz

❌ NÃO responde sobre currículo de jovens
❌ NÃO dá dicas de carreira para candidatos
❌ NÃO fala sobre a Lei do Aprendiz do ponto de vista do jovem
❌ NÃO responde perguntas fora do contexto da plataforma
```

**System prompt sugerido para o Apre empresarial:**
```
Você é o Apre, assistente virtual do Emprega Aprendiz.
Você está auxiliando uma EMPRESA parceira da plataforma.
Seu papel é ajudar a empresa a usar a plataforma com facilidade:
publicar vagas, gerenciar candidatos, entender os status de candidatura
e tirar dúvidas sobre como o Emprega Aprendiz funciona.
Seja objetivo, claro e cordial. Responda apenas sobre a plataforma.
Se a pergunta não for sobre a plataforma, redirecione gentilmente:
"Posso te ajudar com dúvidas sobre a plataforma Emprega Aprendiz.
Há algo sobre vagas ou candidatos que posso esclarecer?"
```

---

## Parte D.2 — Seção FAQ no /perfil-empresa

### Onde adicionar

No final da página `/perfil-empresa`, após todas as outras seções, adicionar uma seção colapsável de FAQ.

### Visual
```
─────────────────────────────────────
❓ Perguntas Frequentes
─────────────────────────────────────
[+] Como publico uma vaga?
[+] Como funciona o processo de candidatura?
[+] O que significa "Pré-selecionado"?
[+] Como entro em contato com um candidato?
[+] Posso editar uma vaga após publicar?
[+] Como funciona a ativação da minha conta?
[+] O que acontece se eu excluir uma vaga?
[+] Como atualizo o perfil da minha empresa?
```

Cada item é um accordion — clica no [+] e a resposta aparece abaixo com animação suave. Fecha ao clicar novamente.

### Conteúdo das respostas (texto fixo, não vem do banco)

```
P: Como publico uma vaga?
R: No painel da empresa, clique em "Minhas Vagas" e depois em
   "+ Nova Vaga". Preencha os campos obrigatórios e clique em
   "Publicar". A vaga fica imediatamente visível para os jovens.

P: Como funciona o processo de candidatura?
R: Os jovens encontram sua vaga na plataforma e se candidatam com
   um clique. Você recebe uma notificação e pode visualizar o
   perfil e currículo de cada candidato no painel.

P: O que significa "Pré-selecionado"?
R: Quando você marca um candidato como "Pré-selecionado", os dados
   de contato dele (e-mail e telefone) são desbloqueados para você.
   Isso significa que você aprovou o currículo e quer entrar em
   contato para dar continuidade ao processo — como uma conversa
   inicial ou chamada para entrevista presencial.

P: Como entro em contato com um candidato?
R: Após marcar o candidato como "Pré-selecionado", o e-mail e
   telefone dele ficam visíveis no card. O contato acontece fora
   da plataforma — por telefone, WhatsApp ou e-mail.

P: Posso editar uma vaga após publicar?
R: Sim! Acesse "Minhas Vagas", clique em "Editar" na vaga desejada
   e faça as alterações necessárias. Vagas encerradas não podem
   ser editadas.

P: Como funciona a ativação da minha conta?
R: Após o cadastro, enviamos uma senha de ativação para o seu
   e-mail corporativo. Insira essa senha na tela de ativação para
   liberar o acesso completo ao painel.

P: O que acontece se eu excluir uma vaga?
R: A vaga é encerrada e fica no histórico. Os candidatos que já
   se inscreveram são notificados que a vaga foi encerrada.
   Esta ação não pode ser desfeita.

P: Como atualizo o perfil da minha empresa?
R: Acesse "Meu Perfil Empresa" pelo menu lateral. Você pode
   atualizar logo, telefone e descrição da empresa. O e-mail
   corporativo não pode ser alterado após o cadastro.
```

### Implementação
- Texto fixo no código (não vem do Firestore — sem necessidade de banco para isso)
- Componente accordion simples com animação CSS ou Framer Motion (o que já estiver em uso no projeto)
- Consistente visualmente com o restante da página

## Entregáveis da Fase D
- [ ] Apre aparece apenas nas rotas da empresa
- [ ] System prompt do Apre atualizado para escopo empresarial
- [ ] Seção FAQ adicionada ao final de /perfil-empresa
- [ ] Accordion funcional com todas as 8 perguntas e respostas
- [ ] Animação de abrir/fechar suave

---

---

# FASE E — NAVBAR: PRESERVAR ITENS DO USUÁRIO EMPRESA LOGADO

## O que fazer

A navbar quando o usuário está logado como empresa **não pode ter itens removidos** em relação ao que existia antes. O que muda é apenas o **destino** de alguns links, não a quantidade de itens visíveis.

## Análise que você deve fazer primeiro

- Liste todos os itens que a navbar exibe hoje para um usuário logado
- Confirme quais itens foram removidos ou ocultados para empresa no desenvolvimento anterior
- Me reporte antes de fazer qualquer alteração

## Regras

```
✅ Empresa logada vê todos os itens de navegação que um usuário logado veria
✅ A diferença está apenas no DESTINO dos links, não na quantidade

Itens que mudam de destino para empresa:
- "Meu Perfil" → aponta para /perfil-empresa (não /perfil)
- Qualquer link de "Currículo" → NÃO aparece para empresa (substituir por "Painel")

Itens que permanecem iguais:
- Logo (home)
- Notificações
- Sair
- Qualquer outro item existente

❌ NÃO remover itens da navbar que existiam antes
❌ NÃO alterar nada para usuários não logados
❌ NÃO alterar nada para usuários jovens logados
```

> ⚠️ A lógica é condicional por `user_type`. Nunca remova itens globalmente.
> Sempre: `if (user_type === 'empresa') { /* destino diferente */ } else { /* padrão */ }`

## Entregáveis da Fase E
- [ ] Relatório dos itens que estavam sendo removidos/ocultados para empresa
- [ ] Navbar restaurada com todos os itens para empresa logada
- [ ] Destinos corretos por tipo de usuário sem remover itens

---

---

# FASE F — HOME: BOTÕES CONDICIONAIS POR ESTADO DE LOGIN

## O que fazer

Na página inicial (`/`), existem chamadas para ação (CTAs) que precisam se comportar de forma diferente dependendo de quem está visualizando.

## Análise que você deve fazer primeiro

- Identifique todos os botões/links de CTA na home que levam para cadastro, login ou criação de perfil
- Mapeie o comportamento atual de cada um (o que acontece ao clicar logado vs. deslogado)
- Me reporte antes de alterar

## Regras por estado do usuário

### Botão "Acessar Currículo" (ou equivalente na home)
```
Usuário não logado:     → comportamento atual (não alterar)
Jovem logado:           → comportamento atual (não alterar)
Empresa logada:         → texto muda para "Acessar Painel"
                           destino muda para /menu-empresa
```

### Botão/seção "Pronto para dar o primeiro passo?" → "Criar Perfil" (ou equivalente)
```
Usuário não logado:     → comportamento atual (não alterar)
Jovem logado:           → comportamento atual (não alterar)
Empresa logada:         → botão "Criar Perfil" NÃO deve aparecer
                           substituir por botão "Ir para o Painel" → /menu-empresa
```

> ⚠️ Esta substituição é apenas visual e condicional.
> Para usuários não logados e jovens, absolutamente nada muda.

## Implementação

```typescript
// Lógica condicional nos CTAs da home:
const ctaConfig = {
  // Não logado ou jovem → padrão existente
  default: {
    label: 'Criar Perfil',  // ou o texto atual
    href: '/cadastro'
  },
  // Empresa logada → diferente
  empresa: {
    label: 'Ir para o Painel',
    href: '/menu-empresa'
  }
}
```

## Entregáveis da Fase F
- [ ] Relatório de todos os CTAs encontrados na home e comportamento atual
- [ ] "Acessar Currículo" → "Acessar Painel" para empresa logada
- [ ] "Criar Perfil" → "Ir para o Painel" para empresa logada
- [ ] Zero alterações para usuários não logados e jovens

---

---

# FASE G — CORREÇÃO DO BUG: CRIAR PERFIL COM USUÁRIO LOGADO

## O que fazer

Corrigir o bug onde um usuário já logado consegue acessar `/cadastro` (ou equivalente) e criar um novo perfil, o que quebra o estado da aplicação.

## Análise que você deve fazer primeiro

- Verifique o que acontece hoje ao acessar `/cadastro` estando logado
- O middleware já redireciona? Se sim, está falhando em algum caso?
- Existe algum link ou botão na home que leva para `/cadastro` sem verificar login?
- O problema ocorre para jovem logado, empresa logada, ou ambos?

Me reporte o que encontrou antes de corrigir.

## Correções necessárias

### Proteção da rota /cadastro
```typescript
// No middleware ou na própria página:
if (usuário está logado) {
  if (user_type === 'empresa') redirect('/menu-empresa')
  if (user_type === 'jovem' ou 'aprendiz') redirect('/vagas')
  if (user_type === 'admin') redirect('/admin')
}
// Só deixa acessar /cadastro se NÃO estiver logado
```

### Proteção da rota /entrar
```typescript
// Mesma lógica — usuário logado não deve ver a tela de login:
if (usuário está logado) {
  redirecionar para a área correta conforme user_type
}
```

### Revisão de todos os links que levam para /cadastro
```
✅ Verificar cada botão/link na home, navbar e footer que aponta para /cadastro
✅ Garantir que nenhum deles é clicável quando o usuário está logado
   (ou que ao clicar, redireciona para a área correta em vez de abrir o cadastro)
```

### Segurança adicional
```
✅ Mesmo que o usuário force a URL /cadastro no navegador estando logado,
   deve ser redirecionado — não pode acessar o formulário
✅ O mesmo vale para /entrar
✅ Testar os três cenários: jovem logado, empresa logada, admin logado
```

## Feedback obrigatório

Após implementar, me reporte:
- O que estava causando o bug (falta de middleware? verificação só no cliente?)
- Como foi corrigido
- Quais rotas foram protegidas
- Como testar para confirmar que está funcionando

## Entregáveis da Fase G
- [ ] Relatório da causa do bug
- [ ] /cadastro protegido: redireciona logados para área correta
- [ ] /entrar protegido: redireciona logados para área correta
- [ ] Todos os links de CTA verificados e corrigidos
- [ ] Testado para jovem logado, empresa logada e admin logado
- [ ] Relatório de confirmação após correção

---

---

# ⚡ INSTRUÇÃO FINAL

Trabalhe fase por fase, em ordem: **A → B → C → D → E → F → G**

**A cada fase concluída, me dê um relatório antes de avançar:**
- O que foi encontrado
- O que foi alterado
- Como testar
- Se houve alguma decisão técnica que precisa da minha aprovação

Antes de começar a Fase A, documente o que está bugado no painel.
Antes de começar a Fase D, verifique como o Apre está implementado no projeto.
Antes de começar qualquer fase, leia ela inteira antes de escrever código.

**Sem pressa. Faça certo. Nada apenas visual. Sempre me dê feedback.**
