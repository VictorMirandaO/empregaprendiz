# PROMPT TÉCNICO — EMPREGA APRENDIZ
## Correções Prioritárias: Painel Empresa + Currículo + Compatibilidade + Bug Firebase

---

## 🎯 OBJETIVO

Cinco correções em ordem de prioridade. Implemente nesta ordem exata — não pule etapas.

---

## ⚠️ REGRAS ABSOLUTAS

```
❌ NÃO altere nada fora do escopo descrito
❌ NÃO redesenhe nada
❌ NÃO toque em partes não mencionadas

✅ Ajustes cirúrgicos apenas
✅ Feedback obrigatório ao concluir cada fase
✅ Se precisar tocar em algo não mencionado, explique e peça permissão
✅ Mobile first em tudo
```

---

## 🗂️ FASES (em ordem de prioridade)

```
FASE 1 → Bug Firebase: auth/email-already-in-use sem feedback ao usuário
FASE 2 → Painel empresa: paridade com admin (campos, contato, faixa etária estágio)
FASE 3 → Currículo não aparece ao clicar "Baixar Currículo" na aba de candidatos
FASE 4 → Card de compatibilidade: visual bugado na área do jovem
FASE 5 → FAQ no /perfil-empresa (pendente de implementação anterior)
```

---

---

# FASE 1 — BUG FIREBASE: auth/email-already-in-use

## O problema

Ao tentar cadastrar um e-mail que já existe no Firebase Auth, o sistema lança:
```
Firebase: Error (auth/email-already-in-use)
```
O erro está sendo jogado no console mas **não está sendo tratado para o usuário** —
a tela provavelmente trava, mostra spinner infinito ou não dá nenhum feedback.

## Arquivo envolvido
```
src/contextos/AuthContext.tsx — função signUp (linha 90)
src/app/cadastro/page.tsx — função handleRegister (linha 49)
```

## O que fazer

### 1. Tratar o erro no AuthContext.tsx

```typescript
// Na função signUp, capturar o erro específico e relançar com mensagem amigável:
try {
  const cred = await createUserWithEmailAndPassword(auth, email, pass)
  // ...resto do código
} catch (error: any) {
  if (error.code === 'auth/email-already-in-use') {
    throw new Error('Este e-mail já está cadastrado. Tente fazer login ou use outro e-mail.')
  }
  if (error.code === 'auth/weak-password') {
    throw new Error('A senha deve ter pelo menos 6 caracteres.')
  }
  if (error.code === 'auth/invalid-email') {
    throw new Error('E-mail inválido. Verifique e tente novamente.')
  }
  // erro genérico
  throw new Error('Erro ao criar conta. Tente novamente.')
}
```

### 2. Tratar o erro no cadastro/page.tsx

```typescript
// Na função handleRegister, exibir a mensagem de erro na tela:
try {
  await signUp(email, password, nome)
  // redirecionar após sucesso
} catch (error: any) {
  // Exibir error.message na interface — NÃO apenas no console
  setErro(error.message) // ou equivalente no estado local
}
```

### 3. Exibir o erro na tela

O erro deve aparecer:
```
✅ Como texto vermelho abaixo do formulário (não alert() do browser)
✅ Mensagem em português, clara e amigável
✅ Desaparecer quando o usuário começa a digitar novamente
✅ Não travar o botão de submit indefinidamente após o erro
   (loading state deve voltar para false após qualquer erro)
```

### 4. Verificar o mesmo tratamento para login

Enquanto estiver no AuthContext, verificar se o `signIn` também tem tratamento adequado para:
```
auth/user-not-found     → "E-mail não cadastrado."
auth/wrong-password     → "Senha incorreta."
auth/too-many-requests  → "Muitas tentativas. Aguarde alguns minutos."
auth/user-disabled      → "Esta conta foi desativada. Entre em contato com o suporte."
```

## Entregáveis da Fase 1
- [ ] Erro `auth/email-already-in-use` exibido na tela com mensagem amigável
- [ ] Todos os erros do Firebase Auth mapeados para mensagens em português
- [ ] Loading state corretamente resetado após qualquer erro
- [ ] Mesmo tratamento verificado/aplicado no fluxo de login
- [ ] Feedback: quais erros foram mapeados e como testar cada um

---

---

# FASE 2 — PAINEL EMPRESA: PARIDADE COM ADMIN

## O problema

O formulário de criação/edição de vaga da empresa está incompleto em relação ao do admin. Faltam pelo menos:
- Campo de informações de contato (telefone, e-mail, presencial, etc.)
- Lógica de faixa etária para estágio (permitir mais de 24 anos)
- Possivelmente outros campos — a análise abaixo vai confirmar

## Análise obrigatória antes de qualquer código

Abra os dois formulários (admin e empresa) e me entregue uma tabela:

```
| Campo                     | Admin | Empresa | Ação necessária     |
|---------------------------|-------|---------|---------------------|
| Título                    | ✅    | ✅      | —                   |
| Tipo (Aprendiz/Estágio)   | ✅    | ?       | verificar           |
| Área                      | ✅    | ?       | verificar           |
| Descrição                 | ✅    | ?       | verificar           |
| Cidade/Estado             | ✅    | ?       | verificar           |
| Carga horária             | ✅    | ?       | verificar           |
| Turno                     | ✅    | ?       | verificar           |
| Escolaridade mínima       | ✅    | ?       | verificar           |
| Qtd de vagas              | ✅    | ?       | verificar           |
| Faixa etária              | ✅    | ?       | verificar           |
| Formas de contato         | ✅    | ❌      | adicionar           |
| Requisitos                | ✅    | ?       | verificar           |
| Benefícios                | ✅    | ?       | verificar           |
```

**Me entregue esta tabela preenchida antes de alterar qualquer coisa.**

## Correção 1 — Campo de formas de contato

O admin tem a opção de informar como o candidato deve entrar em contato.
Adicionar o mesmo campo no formulário da empresa:

```
Formas de contato para candidatura: (múltipla escolha)
☐ Telefone     → campo para informar o número
☐ E-mail       → campo para informar o e-mail de RH
☐ Presencial   → campo para informar endereço
☐ Pelo site    → campo para informar URL
```

Regras:
```
✅ Pelo menos uma opção deve ser selecionada
✅ Ao marcar uma opção, o campo correspondente aparece (condicional)
✅ Os dados de contato devem ser salvos no Firestore junto com a vaga
✅ Exibir as formas de contato no card da vaga para o jovem
```

## Correção 2 — Faixa etária dinâmica por tipo de vaga

Esta lógica deve estar presente no formulário da empresa:

```
Tipo "Jovem Aprendiz":
  Mínimo: 14 (fixo, não editável)
  Máximo: editável de 18 a 24
  Nota visível: "Lei do Aprendiz: máximo 24 anos"

Tipo "Estágio":
  Mínimo: 16 (editável)
  Máximo: campo numérico LIVRE — aceita 25, 30, 35, 40+ sem bloquear
  Nota visível: "Estágios não possuem limite legal de idade"
```

Ao trocar o tipo de vaga no formulário:
```
→ Exibir confirmação: "Ao trocar o tipo, os limites de idade serão redefinidos. Continuar?"
→ Se confirmar: resetar os campos de faixa etária para os padrões do novo tipo
→ Se cancelar: manter o tipo anterior
```

## Correção 3 — Paridade geral

Após a tabela comparativa, adicionar ao formulário da empresa todos os campos
que existem no admin e estão faltando, mantendo a mesma ordem e agrupamento visual.

> ⚠️ Se o admin tiver campos que fazem sentido apenas para admins
> (ex: campo interno de aprovação, campo de origem da vaga),
> não os adicione na empresa. Me consulte nesses casos.

## Entregáveis da Fase 2
- [ ] Tabela comparativa entregue antes de qualquer alteração
- [ ] Campo de formas de contato adicionado e funcional
- [ ] Faixa etária dinâmica implementada (estágio sem limite máximo)
- [ ] Todos os campos faltantes adicionados
- [ ] Dados de contato salvos no Firestore e exibidos no card da vaga
- [ ] Feedback: o que foi adicionado e como testar

---

---

# FASE 3 — CURRÍCULO NÃO APARECE AO CLICAR "BAIXAR CURRÍCULO"

## O problema

Na aba de candidatos do painel da empresa, o botão "Baixar Currículo" não está
funcionando — o currículo do candidato não é exibido ou baixado.

## Análise obrigatória antes de qualquer código

Investigue e me responda:
```
1. O que acontece ao clicar? (erro no console? nada? loading infinito?)
2. O currículo do candidato está salvo no Firestore/Storage?
   → Verifique um candidato de teste e veja se o campo curriculo_url existe
3. A query que busca os candidatos está incluindo o campo do currículo?
   → Ou está sendo omitido por segurança/acidente?
4. A empresa tem permissão de leitura no Storage para o currículo do candidato?
   → Verificar as Firebase Storage Rules
```

## Possíveis causas e correções

### Causa A: campo curriculo_url não está sendo retornado na query
```typescript
// Verificar se a query de candidatos inclui os dados do perfil do jovem
// Se estiver fazendo apenas uma query na coleção de candidaturas,
// pode estar faltando o join/lookup com a coleção de perfis do jovem
```

### Causa B: Storage Rules bloqueando acesso da empresa
```javascript
// Regra atual provavelmente permite apenas o próprio usuário ler seu currículo
// Precisa permitir que empresa leia currículo de candidatos das suas vagas

// Firebase Storage Rules — adicionar:
match /curriculos/{userId}/{fileName} {
  allow read: if request.auth != null && (
    request.auth.uid == userId ||  // próprio usuário
    isEmpresaComCandidatura(userId) // empresa que tem candidatura deste usuário
    // implementar função isEmpresaComCandidatura via Firestore lookup
  );
}
```

> ⚠️ Se a regra de Storage não puder fazer lookup no Firestore diretamente,
> a solução alternativa é gerar um **download URL temporário** via Cloud Function
> ou Server Action, validando no servidor se a empresa tem acesso antes de gerar.

### Causa C: curriculo_url está null ou vazio para o candidato
```
→ Neste caso, o botão "Baixar Currículo" não deve aparecer ou deve estar
  desabilitado com tooltip: "Este candidato ainda não gerou seu currículo"
```

## O que implementar

```
✅ Investigar e corrigir a causa raiz (me reportar qual é)
✅ Botão "Baixar Currículo" funciona: abre PDF em nova aba ou faz download
✅ Se currículo não existir: botão desabilitado com mensagem explicativa
✅ Acesso ao currículo apenas para candidatos das vagas da empresa logada
   (não pode baixar currículo de candidatos de outras empresas)
✅ Verificar Storage Rules para garantir que o acesso está correto
```

## Entregáveis da Fase 3
- [ ] Relatório da causa raiz encontrada
- [ ] Botão "Baixar Currículo" funcional
- [ ] Estado desabilitado quando currículo não existe
- [ ] Storage Rules corrigidas/verificadas
- [ ] Feedback: como foi corrigido e como testar

---

---

# FASE 4 — CARD DE COMPATIBILIDADE: VISUAL BUGADO

## O problema

Na área do jovem, o card que exibe a porcentagem de compatibilidade com a vaga
está visualmente inconsistente — badges sobrepostos, layout quebrado, texto cortado.

Vou te enviar uma imagem do problema. Analise antes de corrigir.

## O que corrigir

### Layout dos badges de status
```
Os badges (ex: "Perfil incompleto", "Área compatível", "Localização não informada")
devem:
✅ Quebrar linha naturalmente quando não cabem na mesma linha (flex-wrap)
✅ Não sobrepor uns aos outros
✅ Ter espaçamento consistente entre eles (gap)
✅ Funcionar igual no mobile (empilhar em coluna se necessário)
```

### Cores dos badges
```
Badge verde  → item compatível/completo     ex: "Área compatível"
Badge laranja/amarelo → item neutro/atenção ex: "Perfil incompleto"
Badge vermelho → item incompatível/faltando ex: "Localização não informada"
```

### Seção "Dicas para melhorar"
```
✅ Deve aparecer apenas quando há itens incompletos
✅ Cada dica deve corresponder a um badge laranja/vermelho
✅ Espaçamento adequado entre as dicas
✅ Não deve aparecer se o perfil estiver 100% completo
```

### Porcentagem
```
✅ Número grande, legível, com cor correspondente à faixa:
   0-40%:  vermelho  — "Compatibilidade baixa"
   41-70%: laranja   — "Compatibilidade média"
   71-99%: verde     — "Boa compatibilidade"
   100%:   azul/destaque — "Compatibilidade total"
✅ Subtexto "Baseado no seu perfil" menor e mais discreto
```

### Mobile
```
✅ Em telas pequenas, badges empilham em coluna
✅ Porcentagem e label centralizam no mobile
✅ Dicas com bullet points alinhados corretamente
```

> ⚠️ Não altere a lógica de cálculo da compatibilidade — apenas o visual.
> Se a lógica também estiver errada, me reporte separadamente antes de mexer.

## Entregáveis da Fase 4
- [ ] Badges sem sobreposição, com flex-wrap correto
- [ ] Cores corretas por tipo de badge
- [ ] Porcentagem com cor dinâmica por faixa
- [ ] "Dicas para melhorar" condicionais e alinhadas
- [ ] Testado no mobile
- [ ] Nenhuma alteração na lógica de cálculo
- [ ] Feedback com antes/depois visual

---

---

# FASE 5 — FAQ NO /perfil-empresa (PENDENTE)

## O problema

A seção de FAQ que deveria ter sido adicionada ao final de `/perfil-empresa`
não foi implementada na rodada anterior.

## O que fazer

Adicionar ao **final da página `/perfil-empresa`**, após todas as seções existentes,
uma seção de perguntas frequentes em formato accordion.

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

Comportamento:
- Clica no item → resposta aparece com animação suave
- Clica novamente → fecha
- Apenas um item aberto por vez

### Conteúdo (texto fixo no código — não vem do banco)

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
   Isso significa que você aprovou o currículo e quer dar
   continuidade — como uma conversa inicial antes da entrevista
   presencial.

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

## Entregáveis da Fase 5
- [ ] Seção FAQ adicionada ao final de /perfil-empresa
- [ ] Accordion funcional com as 8 perguntas
- [ ] Apenas um item aberto por vez
- [ ] Animação suave de abrir/fechar
- [ ] Nenhuma outra parte da página alterada
- [ ] Feedback confirmando que está visível e funcionando

---

---

# ⚡ INSTRUÇÃO FINAL

**Ordem obrigatória: Fase 1 → 2 → 3 → 4 → 5**

Ao concluir cada fase, me entregue:
- O que foi encontrado (causa raiz quando aplicável)
- O que foi alterado (arquivos e linhas)
- Como testar
- Qualquer decisão técnica que precisou tomar

Nas fases com análise obrigatória (2 e 3), **entregue o relatório antes de escrever código.**

Sem pressa. Faça certo.
