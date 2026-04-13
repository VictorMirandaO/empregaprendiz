# PROMPT TÉCNICO — EMPREGA APRENDIZ
## Implementação: Painel de Empresas + Fluxo de Login por Tipo de Usuário

---

## 🎯 OBJETIVO GERAL

Você irá implementar **duas grandes funcionalidades novas** no projeto Emprega Aprendiz (Next.js), **sem alterar nada que já existe e funciona**. As funcionalidades são:

1. **Tela de seleção de perfil antes do login** ("Sou Jovem" / "Sou Empresa")
2. **Painel completo para empresas** na rota `/menu-empresa`

Antes de escrever **uma única linha de código**, você deve **ler, analisar e entender** tudo que está descrito neste prompt. Pense como um **arquiteto de software sênior**: mapeie as dependências, identifique riscos, planeje a estrutura de dados, e só então comece a implementar — **fase por fase**, sem pressa.

---

## ⚠️ REGRAS ABSOLUTAS — LEIA ANTES DE TUDO

Estas regras **nunca podem ser quebradas**. Se qualquer passo parecer exigir violar uma delas, **pare e me explique o motivo** antes de prosseguir.

```
❌ NÃO redesenhe o site
❌ NÃO altere a identidade visual existente (cores, fontes, componentes já criados)
❌ NÃO modifique páginas, rotas ou componentes que não foram mencionados neste prompt
❌ NÃO remova funcionalidades existentes
❌ NÃO refatore código que já funciona sem motivo técnico justificado
❌ NÃO invente soluções fora do escopo descrito

✅ Apenas implemente o que está descrito aqui
✅ Se precisar tocar em algo fora do escopo, ME EXPLIQUE O MOTIVO e PEÇA PERMISSÃO
✅ Mantenha a consistência visual com o que já existe
✅ Cada fase deve ser testável de forma independente
```

---

## 🧠 COMO VOCÊ DEVE TRABALHAR

Você **não é um gerador de código automático**. Você é um engenheiro de software que:

- **Pensa antes de agir**: analisa o problema, mapeia dependências, identifica riscos
- **Trabalha em fases**: cada fase tem escopo claro, entregáveis definidos e pode ser testada isoladamente
- **Pensa em segurança**: valida no frontend E no backend, nunca confia apenas no cliente
- **Pensa no usuário real**: mobile first, UX clara, mensagens de erro humanas
- **Documenta decisões**: quando fizer uma escolha técnica, me diz o porquê

Ao iniciar **cada fase**, você deve:
1. Declarar o que vai fazer
2. Listar os arquivos que serão criados ou modificados
3. Identificar dependências e riscos
4. Implementar
5. Descrever como testar

---

## 🗂️ ESTRUTURA DE FASES

```
FASE 1 → Banco de dados: novas tabelas, roles e regras de segurança (RLS)
FASE 2 → Tela de seleção de perfil (pré-login): "Sou Jovem" / "Sou Empresa"
FASE 3 → Fluxo de cadastro e login de empresas com validação de e-mail corporativo
FASE 4 → Sistema de acesso por senha liberada (e-mail de ativação)
FASE 5 → Painel da empresa (/menu-empresa): estrutura base + proteção de rota
FASE 6 → Painel da empresa: gestão de vagas (criar, editar, excluir, ativar/desativar)
FASE 7 → Painel da empresa: visualização de candidatos por vaga
FASE 8 → Painel da empresa: visualização de dados de contato do candidato pré-selecionado
FASE 9 → Painel da empresa: dashboard com métricas e visão geral
FASE 10 → Usuário de teste temporário + revisão geral de segurança
```

**Implemente uma fase por vez. Só avance quando a fase atual estiver completa e testável.**

---

---

# FASE 1 — BANCO DE DADOS

## O que fazer

Antes de qualquer linha de código no frontend/backend, o banco de dados precisa suportar as novas entidades. Analise o schema atual e implemente as adições abaixo **sem alterar tabelas ou colunas existentes** (apenas adicionar).

## Análise que você deve fazer primeiro

- Verifique a tabela `users` ou equivalente: como o role do usuário está armazenado hoje?
- Verifique se já existe alguma tabela de vagas e como ela está estruturada
- Identifique o sistema de autenticação em uso (Supabase Auth, NextAuth, outro)
- Mapeie as foreign keys e constraints que já existem

## Novas entidades necessárias

### Tabela: `empresas`
```sql
- id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
- user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE (unique)
- razao_social    TEXT NOT NULL
- nome_fantasia   TEXT
- cnpj            TEXT UNIQUE  -- opcional, mas recomendado para verificação futura
- email_corporativo TEXT NOT NULL UNIQUE
- dominio_email   TEXT NOT NULL  -- ex: "minhaempresa.com.br" (extraído do email)
- telefone        TEXT
- cidade          TEXT
- estado          TEXT
- segmento        TEXT  -- área de atuação da empresa
- website         TEXT
- descricao       TEXT
- logo_url        TEXT
- status          TEXT NOT NULL DEFAULT 'pendente'
                  -- 'pendente': aguardando ativação por senha
                  -- 'ativo': acesso liberado
                  -- 'suspenso': bloqueado pelo admin
- senha_acesso    TEXT  -- hash da senha temporária enviada por email (não a senha de auth)
- senha_usada     BOOLEAN DEFAULT FALSE
- tentativas_login INTEGER DEFAULT 0  -- contador para lógica de "segunda tentativa"
- contato_suporte_exibido BOOLEAN DEFAULT FALSE  -- se já mostrou a opção de contato
- created_at      TIMESTAMPTZ DEFAULT NOW()
- updated_at      TIMESTAMPTZ DEFAULT NOW()
```

### Alteração na tabela de usuários (ou profiles)
Adicione o campo `user_type` se não existir:
```sql
-- Na tabela profiles ou equivalente:
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS user_type TEXT DEFAULT 'aprendiz';
-- Valores possíveis: 'aprendiz', 'empresa', 'admin'
```

### Tabela: `vagas_empresa` (ou verifique se `vagas` já existe e adapte)
Se já existir uma tabela de vagas, **NÃO a substitua**. Verifique se ela tem o campo `empresa_id`. Se não tiver, adicione:
```sql
ALTER TABLE vagas ADD COLUMN IF NOT EXISTS empresa_id UUID REFERENCES empresas(id);
ALTER TABLE vagas ADD COLUMN IF NOT EXISTS criado_por TEXT DEFAULT 'admin';
-- 'admin' = cadastrada pelo admin | 'empresa' = cadastrada pela própria empresa
```

Se **não existir** tabela de vagas, crie:
```sql
CREATE TABLE vagas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID REFERENCES empresas(id) ON DELETE CASCADE,
  titulo          TEXT NOT NULL,
  area            TEXT NOT NULL,
  descricao       TEXT,
  requisitos      TEXT,
  cidade          TEXT NOT NULL,
  estado          TEXT NOT NULL,
  carga_horaria   TEXT,
  turno           TEXT,  -- 'manha', 'tarde', 'integral'
  faixa_etaria_min INTEGER DEFAULT 14,
  faixa_etaria_max INTEGER DEFAULT 24,
  escolaridade_minima TEXT,
  beneficios      TEXT,
  vagas_disponiveis INTEGER DEFAULT 1,
  status          TEXT DEFAULT 'ativa',  -- 'ativa', 'pausada', 'encerrada'
  criado_por      TEXT DEFAULT 'empresa',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabela: `candidaturas`
```sql
CREATE TABLE IF NOT EXISTS candidaturas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vaga_id         UUID REFERENCES vagas(id) ON DELETE CASCADE,
  aprendiz_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status          TEXT DEFAULT 'pendente',
  -- 'pendente', 'visualizado', 'em_analise', 'pre_selecionado', 'nao_avancamos'
  viewed_contact_at TIMESTAMPTZ,  -- quando a empresa acessou os dados de contato (auditoria)
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(vaga_id, aprendiz_id)  -- um jovem só pode se candidatar uma vez por vaga
);
```



## Row Level Security (RLS) — OBRIGATÓRIO

Para cada tabela nova, configure as políticas de segurança no Supabase:

```sql
-- ===== EMPRESAS =====
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;

-- Empresa vê apenas seus próprios dados
CREATE POLICY "empresa_select_own" ON empresas
  FOR SELECT USING (auth.uid() = user_id);

-- Empresa atualiza apenas seus próprios dados
CREATE POLICY "empresa_update_own" ON empresas
  FOR UPDATE USING (auth.uid() = user_id);

-- Inserção: qualquer usuário autenticado pode criar (o user_id será o seu)
CREATE POLICY "empresa_insert_own" ON empresas
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admin vê tudo
CREATE POLICY "admin_all_empresas" ON empresas
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'admin'
    )
  );

-- ===== VAGAS =====
ALTER TABLE vagas ENABLE ROW LEVEL SECURITY;

-- Vagas ativas são públicas (jovens podem ver)
CREATE POLICY "vagas_ativas_publicas" ON vagas
  FOR SELECT USING (status = 'ativa');

-- Empresa gerencia suas próprias vagas
CREATE POLICY "empresa_gerencia_vagas" ON vagas
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM empresas
      WHERE empresas.id = vagas.empresa_id
      AND empresas.user_id = auth.uid()
    )
  );

-- Admin gerencia tudo
CREATE POLICY "admin_all_vagas" ON vagas
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'admin'
    )
  );

-- ===== CANDIDATURAS =====
ALTER TABLE candidaturas ENABLE ROW LEVEL SECURITY;

-- Aprendiz vê suas candidaturas
CREATE POLICY "aprendiz_select_candidaturas" ON candidaturas
  FOR SELECT USING (auth.uid() = aprendiz_id);

-- Aprendiz cria candidatura
CREATE POLICY "aprendiz_insert_candidatura" ON candidaturas
  FOR INSERT WITH CHECK (auth.uid() = aprendiz_id);

-- Empresa vê candidaturas das suas vagas
CREATE POLICY "empresa_select_candidaturas" ON candidaturas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM vagas
      JOIN empresas ON empresas.id = vagas.empresa_id
      WHERE vagas.id = candidaturas.vaga_id
      AND empresas.user_id = auth.uid()
    )
  );

-- Empresa atualiza status da candidatura
CREATE POLICY "empresa_update_candidatura_status" ON candidaturas
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM vagas
      JOIN empresas ON empresas.id = vagas.empresa_id
      WHERE vagas.id = candidaturas.vaga_id
      AND empresas.user_id = auth.uid()
    )
  );


```

## Entregáveis da Fase 1
- [ ] Script SQL completo com todas as criações/alterações de tabela
- [ ] Script SQL com todas as políticas RLS
- [ ] Confirmação de que nenhuma tabela existente foi alterada de forma destrutiva
- [ ] Documentação das decisões tomadas (especialmente se algo já existia e precisou ser adaptado)

---

---

# FASE 2 — TELA DE SELEÇÃO DE PERFIL (PRÉ-LOGIN)

## O que fazer

Modificar a entrada para a tela de login adicionando uma **etapa anterior** onde o usuário escolhe seu tipo: **"Sou Jovem Aprendiz"** ou **"Sou Empresa"**.

## Análise que você deve fazer primeiro

- Verifique a rota atual de login (`/entrar` ou equivalente)
- Veja como o componente de login está estruturado
- Identifique se há algum estado ou contexto global de autenticação que precisa ser informado

## O que implementar

### Comportamento da tela de seleção

Ao acessar `/entrar`, o usuário **não vê mais o formulário de login diretamente**.  
Ele vê uma tela de apresentação com a pergunta e dois cards/botões de escolha.

**Design**: mantenha a identidade visual atual (cores, fontes, estilo do projeto). Apenas adicione esta etapa de forma coesa. Não invente um novo design system.

**Cards de escolha:**

| Card | Ícone sugerido | Título | Subtítulo |
|------|---------------|--------|-----------|
| Sou Jovem Aprendiz | 🎓 ou ícone de estudante | "Sou Jovem Aprendiz" | "Quero encontrar minha primeira oportunidade" |
| Sou Empresa | 🏢 ou ícone de empresa | "Sou Empresa" | "Quero publicar vagas e encontrar talentos" |

**Ao clicar em "Sou Jovem Aprendiz":**
- Avança para o formulário de login padrão já existente (não muda nada nele)
- Pode ser uma transição suave (animate in) para o formulário existente
- Ou simplesmente redireciona para a rota de login que já existe

**Ao clicar em "Sou Empresa":**
- Avança para um novo fluxo de login/cadastro de empresa (implementado na Fase 3)

### Considerações de UX Mobile
- Cards devem ser grandes o suficiente para toque fácil (min 48px de altura de área clicável)
- Empilhados verticalmente no mobile, lado a lado no desktop
- Texto legível sem zoom

### Considerações de segurança
- Esta tela é apenas UX — a segurança real está nas fases seguintes e no backend
- Não armazene "tipo de usuário escolhido" em localStorage de forma que possa ser manipulado para burlar proteções

## Entregáveis da Fase 2
- [ ] Componente/página da tela de seleção
- [ ] Rota `/entrar` atualizada (ou nova rota se a arquitetura exigir — justifique)
- [ ] Navegação correta para cada fluxo
- [ ] Responsivo e testável no mobile

---

---

# FASE 3 — FLUXO DE CADASTRO E LOGIN DE EMPRESA

## O que fazer

Criar o fluxo completo de **cadastro** e **login** para empresas, com validação de e-mail corporativo.

## Análise que você deve fazer primeiro

- Como funciona o sistema de auth atual? (Supabase Auth, NextAuth, etc.)
- Existe alguma lógica de signup que precisa ser reaproveitada?
- Como está implementado o middleware de proteção de rotas atual?

## Cadastro de empresa

### Rota sugerida: `/entrar/empresa` ou componente no fluxo da Fase 2

### Campos do formulário de cadastro:

```
1. Razão Social / Nome da Empresa  [obrigatório]
2. E-mail Corporativo              [obrigatório] ← campo mais crítico
3. Confirmar E-mail                [obrigatório]
4. Telefone de contato             [opcional, mas recomendado]
5. Cidade / Estado                 [obrigatório]
6. Segmento de atuação             [select com opções comuns]
```

**Não peça CNPJ nem documentos neste momento** — isso seria fricção excessiva. A validação se dá pelo e-mail.

### Validação do e-mail corporativo — LÓGICA CENTRAL

Esta é a parte mais sensível. Implemente assim:

**Lista de domínios bloqueados (gratuitos/pessoais):**
```javascript
const DOMINIOS_BLOQUEADOS = [
  'gmail.com', 'googlemail.com',
  'hotmail.com', 'hotmail.com.br',
  'outlook.com', 'outlook.com.br',
  'live.com', 'live.com.br',
  'yahoo.com', 'yahoo.com.br',
  'bol.com.br', 'uol.com.br',
  'terra.com.br', 'ig.com.br',
  'oi.com.br', 'globo.com',
  'protonmail.com', 'icloud.com',
  'me.com', 'mac.com',
  'msn.com', 'ymail.com'
  // adicione outros conforme necessário
];

function isDominioPermitido(email: string): boolean {
  const dominio = email.split('@')[1]?.toLowerCase();
  if (!dominio) return false;
  return !DOMINIOS_BLOQUEADOS.includes(dominio);
}
```

**Validação deve acontecer:**
1. No frontend: feedback imediato ao sair do campo (onBlur)
2. Na API/server action: validação novamente no servidor (nunca confie só no frontend)
3. Mensagem de erro clara: *"Por favor, utilize o e-mail corporativo da sua empresa. E-mails de serviços gratuitos (Gmail, Hotmail, etc.) não são aceitos."*

### Lógica de "segunda tentativa" para empresas pequenas

Esta lógica deve ser implementada **com cuidado**:

```
- Primeira tentativa com e-mail inválido (domínio bloqueado):
  → Exibe apenas: mensagem de erro padrão sobre e-mail corporativo

- Segunda tentativa (ou clique em "Tentar novamente" após o erro):
  → Exibe a mensagem de erro MAIS um texto discreto abaixo:
    "Sua empresa usa um e-mail diferente? Se você é um microempreendedor
     ou empresa que não possui domínio próprio, entre em contato conosco:
     [email-do-projeto@empregaaprendiz.com.br]"
```

**Como implementar o contador de tentativas:**
- Use estado local React (`useState`) — **NÃO use localStorage** para isso
- O contador reseta ao recarregar a página (comportamento intencional e seguro)
- Não expor o contador via API ou banco de dados neste momento

### Após o cadastro bem-sucedido

1. Cria o usuário no sistema de auth com `user_type = 'empresa'`
2. Insere registro na tabela `empresas` com `status = 'pendente'`
3. **Envia e-mail de ativação** com a senha de acesso temporária (Fase 4)
4. Redireciona para uma página de confirmação: *"Cadastro recebido! Verifique seu e-mail para ativar o acesso."*

### Login de empresa (usuário já cadastrado)

- Formulário simples: e-mail + senha (a senha do sistema de auth)
- Após login, verificar `status` na tabela `empresas`:
  - Se `pendente`: redirecionar para tela de ativação (inserir senha do e-mail)
  - Se `ativo`: redirecionar para `/menu-empresa`
  - Se `suspenso`: exibir mensagem de conta suspensa, contato com suporte

### Segurança

```
✅ Rate limiting no endpoint de cadastro (máximo 5 tentativas por IP por hora)
✅ Sanitização de todos os inputs (remover HTML, scripts, caracteres perigosos)
✅ Validação de formato de e-mail tanto no cliente quanto no servidor
✅ Não retornar mensagens de erro que revelem se um e-mail já existe no sistema
   (use sempre: "Se este e-mail estiver cadastrado, você receberá instruções.")
✅ CSRF protection (já deve estar presente no Next.js, confirme)
```

## Entregáveis da Fase 3
- [ ] Componente de formulário de cadastro de empresa
- [ ] Validação de domínio de e-mail (frontend + backend)
- [ ] Lógica da segunda tentativa com exibição de contato
- [ ] Fluxo de login de empresa com verificação de status
- [ ] Server action ou API route para cadastro seguro
- [ ] Tela de confirmação pós-cadastro

---

---

# FASE 4 — SISTEMA DE ACESSO POR SENHA LIBERADA

## O que fazer

Implementar o sistema onde a empresa recebe uma senha por e-mail para **ativar** seu acesso à plataforma.

## Como funciona

```
Fluxo completo:
1. Empresa se cadastra (Fase 3)
2. Sistema gera uma senha de ativação aleatória e segura
3. Sistema envia e-mail com essa senha
4. Empresa loga com e-mail + senha do auth
5. Sistema detecta status = 'pendente'
6. Empresa é redirecionada para tela de ativação
7. Empresa insere a senha recebida no e-mail
8. Sistema valida a senha, atualiza status = 'ativo'
9. Empresa acessa o painel completo
```

## Implementação técnica

### Geração da senha de ativação
```javascript
// Gere uma senha legível mas segura (evite caracteres ambíguos como 0/O, 1/l)
function gerarSenhaAtivacao(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let senha = '';
  for (let i = 0; i < 8; i++) {
    senha += chars[Math.floor(Math.random() * chars.length)];
  }
  return senha; // ex: "K7MX-NP3Q" (formate com hífen para legibilidade)
}
```

### Armazenamento seguro
- **Nunca** armazene a senha em texto puro no banco
- Use bcrypt ou equivalente para fazer hash antes de salvar em `empresas.senha_acesso`
- A senha original só existe no e-mail enviado — o banco guarda apenas o hash

### Envio de e-mail
Use o serviço de e-mail já configurado no projeto (Resend, SendGrid, Nodemailer, ou o que estiver em uso). Se não houver nenhum configurado, use **Resend** (mais simples para Next.js):

```
Template do e-mail:
- Assunto: "Sua senha de acesso ao Emprega Aprendiz"
- Corpo: saudação com nome da empresa, a senha formatada em destaque,
  instrução clara de onde inserir, link direto para a tela de ativação,
  aviso de que a senha é de uso único
```

**Me informe se nenhum serviço de e-mail estiver configurado** — precisarei te orientar na configuração antes de continuar.

### Tela de ativação

Rota: `/ativar-empresa` ou modal na tela de login

```
- Campo: "Insira a senha recebida no seu e-mail"
- Botão: "Ativar Acesso"
- Link: "Não recebi o e-mail" → reenviar (com rate limit: máximo 3 reenvios por hora)
- Após ativação bem-sucedida: status → 'ativo', senha_usada → true
```

### Segurança da ativação
```
✅ Tempo de expiração da senha (sugerido: 48 horas)
✅ Senha de uso único (senha_usada = true após primeiro uso)
✅ Rate limiting para tentativas de ativação (máximo 10 tentativas)
✅ Após 10 tentativas erradas, bloquear e exigir novo reenvio
```

## Entregáveis da Fase 4
- [ ] Função de geração de senha de ativação
- [ ] Lógica de hash e comparação segura
- [ ] Template e envio de e-mail de ativação
- [ ] Tela de ativação com validação
- [ ] Lógica de reenvio com rate limit
- [ ] Atualização de status após ativação

---

---

# FASE 5 — PAINEL DA EMPRESA: ESTRUTURA BASE E PROTEÇÃO DE ROTA

## O que fazer

Criar a estrutura base do painel da empresa em `/menu-empresa` com proteção de rota robusta.

## Análise que você deve fazer primeiro

- Como está implementada a proteção de rotas atual (middleware.ts, HOC, verificação no componente)?
- Como o admin panel (`/admin`) está protegido? Replique a mesma abordagem.

## Proteção de rota

A rota `/menu-empresa` e todas as sub-rotas devem:

```javascript
// Verificações obrigatórias (nesta ordem):
1. Usuário está autenticado?          → não: redirect para /entrar
2. user_type === 'empresa'?           → não: redirect para /vagas (ou página de acesso negado)
3. Status da empresa === 'ativo'?     → não: redirect para /ativar-empresa
4. Empresa foi suspensa?              → sim: exibir página de suspensão com contato

// NUNCA confie apenas no frontend — valide no middleware ou server-side
```

### Middleware (middleware.ts)
Adicione as regras de proteção sem remover as regras existentes:

```typescript
// Adicionar ao middleware existente:
if (pathname.startsWith('/menu-empresa')) {
  // verificar auth + role empresa
}

// NÃO altere as regras existentes para /admin, /vagas, /curriculo, etc.
```

## Layout do painel

O painel da empresa deve ter um **layout próprio** (`/menu-empresa/layout.tsx`) que inclui:

### Sidebar / Navegação lateral (desktop)
```
Logo Emprega Aprendiz
─────────────────────
📊 Dashboard
📋 Minhas Vagas
👥 Candidatos
─────────────────────
⚙️  Meu Perfil Empresa
🚪 Sair
```

### Bottom navigation (mobile)
Adaptação do menu para mobile: ícones na barra inferior com labels, sem a sidebar.

### Header do painel
- Nome da empresa (vindo do banco)
- Foto/logo da empresa (se cadastrada)
- Notificações (candidaturas novas, candidatos pré-selecionados aguardando contato)

### Identidade visual
- **Mantenha as cores e fontes do projeto**
- O painel pode ter um tom levemente diferente do painel do jovem (mais "corporativo"), mas usando os mesmos tokens de design já existentes
- Não crie um novo design system

## Entregáveis da Fase 5
- [ ] Middleware atualizado com proteção de `/menu-empresa`
- [ ] Layout base do painel (`layout.tsx`)
- [ ] Sidebar/bottom nav responsivos
- [ ] Redirecionamentos corretos para cada estado do usuário empresa

---

---

# FASE 6 — GESTÃO DE VAGAS NO PAINEL DA EMPRESA

## O que fazer

Implementar o CRUD completo de vagas dentro do painel da empresa.

## Rota: `/menu-empresa/vagas`

### Listagem de vagas

```
Cada card/linha de vaga exibe:
- Título da vaga
- Área
- Cidade
- Status (badge colorido: Ativa ✅ | Pausada ⏸️ | Encerrada 🔴)
- Número de candidatos
- Data de publicação
- Ações: [Editar] [Pausar/Ativar] [Excluir] [Ver Candidatos]
```

### Criar vaga — Rota: `/menu-empresa/vagas/nova`

**Campos do formulário:**
```
Obrigatórios:
- Título da vaga
- Área de atuação (select)
- Descrição completa (textarea, mín 100 chars)
- Cidade / Estado
- Carga horária (select: 4h/dia, 6h/dia, 8h/dia)
- Turno (Manhã / Tarde / Integral)
- Escolaridade mínima (select)
- Quantidade de vagas disponíveis (número)

Opcionais:
- Requisitos específicos (textarea)
- Benefícios (textarea)
- Faixa etária (padrão 14-24, ajustável dentro do limite legal)
```

**Validações:**
```
✅ Sanitizar todos os inputs (remover tags HTML, scripts)
✅ Limitar tamanho de campos (título: max 100 chars, descrição: max 2000 chars)
✅ Título não pode conter informações de contato direto (telefone, e-mail, WhatsApp)
   → regex simples para detectar padrões de telefone e e-mail no título/descrição
✅ A empresa só pode criar vagas se status = 'ativo'
✅ Limite de vagas ativas por empresa (sugerido: 10 simultâneas no plano gratuito)
   → se atingir o limite, exibir aviso e não bloquear silenciosamente
```

### Editar vaga — Rota: `/menu-empresa/vagas/[id]/editar`
- Formulário pré-preenchido com dados atuais
- Só permite editar vagas `ativas` ou `pausadas` (não `encerradas`)
- Ao salvar, registra `updated_at`

### Excluir vaga
- Confirmação obrigatória antes de excluir
- Se houver candidatos, avisar: *"Esta vaga possui X candidatos. Ao excluir, eles serão notificados que a vaga foi encerrada."*
- Considere soft delete: `status = 'encerrada'` em vez de DELETE real (preserva histórico)

### Pausar / Reativar vaga
- Botão toggle no card da vaga
- Vagas pausadas não aparecem para jovens, mas preservam candidatos

## Segurança específica
```
✅ Sempre verificar no servidor que a vaga pertence à empresa logada antes de editar/excluir
✅ Nunca aceitar empresa_id vindo do body da requisição — usar sempre o user_id da sessão
✅ Input sanitization em todos os campos de texto livre
```

## Entregáveis da Fase 6
- [ ] Listagem de vagas com filtros e ações
- [ ] Formulário de criação com todas as validações
- [ ] Formulário de edição
- [ ] Lógica de excluir (soft delete) com confirmação
- [ ] Toggle pausar/ativar
- [ ] Server actions/API routes seguras para cada operação

---

---

# FASE 7 — VISUALIZAÇÃO DE CANDIDATOS POR VAGA

## O que fazer

Implementar a área onde a empresa visualiza os candidatos que se inscreveram em cada vaga.

## Rota: `/menu-empresa/vagas/[id]/candidatos`

### O que a empresa vê de cada candidato

```
Informações visíveis:
- Nome completo
- Foto de perfil (se tiver)
- Idade
- Cidade / Bairro
- Escolaridade atual
- Área de interesse
- Data da candidatura
- Status atual (Pendente / Em Análise / Pré-selecionado / Não foi desta vez, continue tentando!)
- Botão: [Ver Currículo] [Iniciar Contato] [Atualizar Status]

Informações NÃO visíveis pela empresa (privacidade):
- E-mail do candidato (só disponível após pré-seleção)
- Telefone (só disponível após pré-seleção)
- Dados sensíveis além do necessário
```

### Atualização de status

A empresa pode mover cada candidatura entre status:

```
Pendente → Em Análise → Pré-selecionado
                      → Não foi desta vez, continue tentando!
```

Ao mudar para `Pré-selecionado`: desbloquear e-mail e telefone do candidato para a empresa.

### Filtros e ordenação
```
- Filtrar por status
- Ordenar por: data (mais recente/mais antigo), nome, cidade
- Busca por nome
```

### Notificação ao candidato
Quando a empresa atualiza o status, o jovem deve receber uma notificação na plataforma (e se possível, por e-mail).

## Segurança
```
✅ Empresa só vê candidatos das SUAS vagas (RLS + verificação server-side)
✅ Dados de contato (e-mail/telefone) só visíveis após status = 'pre_selecionado'
✅ Empresa não pode acessar o currículo completo se o status for 'nao_avancamos'
   (considere esta política — me consulte se discordar)
```

## Entregáveis da Fase 7
- [ ] Página de candidatos por vaga
- [ ] Cards de candidato com informações permitidas
- [ ] Sistema de atualização de status
- [ ] Lógica de desbloqueio de dados de contato
- [ ] Filtros e ordenação

---

---

# FASE 8 — DADOS DE CONTATO DO CANDIDATO APROVADO

## O que fazer

Não há sistema de chat nem troca de mensagens. O contato acontece **fora da plataforma** — a empresa recebe os dados do candidato pré-selecionado e entra em contato diretamente (telefone, e-mail, WhatsApp). A plataforma apenas **exibe e protege** esses dados com critério.

## Conceito

```
Candidato se inscreve na vaga
        ↓
Empresa visualiza o candidato (dados básicos apenas)
        ↓
Empresa move status → "Pré-selecionado"
        ↓
Plataforma DESBLOQUEIA os dados de contato completos do candidato
        ↓
Empresa vê e-mail + telefone e entra em contato externamente
```

## O que a empresa vê — por status

### Antes de aprovar (status: Pendente / Em Análise)
```
✅ Visível:
- Nome completo
- Foto de perfil
- Idade
- Cidade / Bairro
- Escolaridade
- Área de interesse
- Data da candidatura

🔒 Bloqueado (não exibir, nem parcialmente):
- E-mail
- Telefone
```

### Após aprovar (status: Pré-selecionado)
```
✅ Tudo acima, mais:
- E-mail do candidato  → exibido com botão "Copiar" e link mailto:
- Telefone             → exibido com botão "Copiar" e link tel: (abre discador)
- Botão "Abrir currículo completo" (PDF gerado na plataforma)
```

### Se rejeitar (status: Não foi desta vez, continue tentando!)
```
- Dados de contato permanecem bloqueados
- Currículo não acessível
- Card do candidato fica em estado "arquivado" visualmente
```

> ⚠️ **Importante — linguagem para o jovem:**
> Quando o jovem visualizar este status no painel dele, a plataforma **não deve exibir
> o label cru**. Exibir em vez disso:
>
> **Label visual:** "Não foi desta vez 💙"
> **Mensagem de apoio abaixo:** *"Não desanime! Cada candidatura é um aprendizado.
> Continue explorando novas vagas — a certa está por vir."*
>
> O status `nao_avancamos` é interno do banco. O jovem nunca vê esse valor técnico.

> ⚠️ **Importante — o que "Pré-selecionado" significa:**
> Pré-selecionado **não é contratação**. Significa que o currículo passou e a empresa
> quer entrar em contato para perguntas iniciais (disponibilidade, expectativas, etc.)
> antes de chamar para entrevista presencial. Isso deve estar claro na interface:
>
> **Label visual para a empresa:** "Pré-selecionado ✅"
> **Label visual para o jovem:** "Pré-selecionado! 🎉"
> **Mensagem para o jovem:** *"Sua candidatura chamou atenção! A empresa pode entrar
> em contato para uma conversa inicial. Fique atento ao seu e-mail e telefone."*

## Interface — Card do candidato pré-selecionado

```
┌─────────────────────────────────────────┐
│ [Foto]  João Silva                      │
│         17 anos · São Paulo, SP         │
│         Ensino Médio · Área: TI         │
│                                         │
│  ✅ APROVADO                            │
│  ─────────────────────────────────────  │
│  📧 joao.silva@email.com   [Copiar]     │
│  📱 (11) 99999-9999        [Copiar]     │
│                                         │
│  [Ver Currículo PDF]  [Arquivar]        │
└─────────────────────────────────────────┘
```

## Aba "Todos os Candidatos" — Rota: `/menu-empresa/candidatos`

Além de ver candidatos por vaga (Fase 7), a empresa tem uma visão consolidada de **todos os candidatos** de todas as suas vagas, com filtros:

```
Filtros:
- Por vaga
- Por status (Pendente / Em Análise / Pré-selecionado / Não foi desta vez, continue tentando!)
- Por cidade
- Por data de candidatura

Ordenação:
- Mais recentes primeiro
- Por nome (A-Z)
- Por status
```

Cada card na listagem mostra: foto, nome, vaga em questão, cidade, status (badge colorido), data.

## Segurança — CRÍTICO

```
✅ Nunca retornar e-mail/telefone na query de listagem geral
   → Fazer query separada apenas quando status = 'pre_selecionado' E empresa é dona da vaga
✅ Validar server-side antes de retornar dados de contato:
   1. Usuário logado é empresa?
   2. A candidatura pertence a uma vaga desta empresa?
   3. Status da candidatura é 'pre_selecionado'?
   → Se qualquer verificação falhar: retornar 403, sem dados
✅ Não expor ID do aprendiz em URLs públicas ou parâmetros manipuláveis
✅ Log de acesso: registrar quando empresa visualiza dados de contato
   (campo viewed_contact_at TIMESTAMPTZ na tabela candidaturas)
```

### Adicionar campo na tabela candidaturas (Fase 1 — retroativo):
```sql
ALTER TABLE candidaturas
  ADD COLUMN IF NOT EXISTS viewed_contact_at TIMESTAMPTZ;
```
Este campo registra quando a empresa acessou os dados de contato pela primeira vez. Útil para auditoria.

## Entregáveis da Fase 8
- [ ] Lógica de desbloqueio de contato vinculada ao status 'pre_selecionado'
- [ ] Card visual diferenciado para candidatos pré-selecionados com dados de contato
- [ ] Botões de copiar e-mail / abrir discador (tel:)
- [ ] Página consolidada `/menu-empresa/candidatos` com filtros
- [ ] Validação server-side em todos os endpoints que retornam dados de contato
- [ ] Campo `viewed_contact_at` registrado ao primeiro acesso aos dados

---

---

# FASE 9 — DASHBOARD COM MÉTRICAS

## O que fazer

Criar a página inicial do painel da empresa com uma visão geral do desempenho.

## Rota: `/menu-empresa` (rota index do painel)

### Métricas e cards

```
Card 1: Vagas Ativas
        [número grande]
        "X vagas publicadas atualmente"

Card 2: Total de Candidatos
        [número grande]
        "Candidaturas recebidas no total"

Card 3: Candidatos Novos
        [número grande]
        "Novos candidatos nos últimos 7 dias"

Card 4: Candidatos Pré-selecionados
        [número grande]
        "Candidatos aguardando seu contato externo"
```

### Lista rápida
```
- Últimas 5 candidaturas recebidas (com link para ver a vaga)
- Candidatos pré-selecionados aguardando contato (com acesso rápido aos dados)
- Vagas com maior número de candidatos pendentes
```

### Ações rápidas
```
[+ Publicar Nova Vaga]  [Ver Todos os Candidatos]  [Ver Pré-selecionados]
```

## Entregáveis da Fase 9
- [ ] Cards de métricas com dados reais do banco
- [ ] Listas rápidas
- [ ] Botões de ação rápida
- [ ] Loading states para cada seção (não mostrar tela em branco enquanto carrega)

---

---

# FASE 10 — USUÁRIO DE TESTE + REVISÃO DE SEGURANÇA

## O que fazer

Criar um usuário de teste temporário para o desenvolvedor (Victor) e realizar uma revisão final de segurança.

## Usuário de teste

### Configuração necessária no Supabase

Execute no SQL Editor do Supabase:

```sql
-- 1. Criar usuário de teste no auth (substitua a senha por uma sua)
-- Isso deve ser feito pelo painel do Supabase: Authentication > Users > Invite User
-- E-mail sugerido: teste@victor.dev.seguranca
-- Após criar, execute:

-- 2. Atualizar o profile para acesso de desenvolvedor
UPDATE profiles
SET user_type = 'admin'  -- ou crie um tipo 'dev' se preferir separar
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'teste@victor.dev.seguranca'
);

-- 3. Registrar este usuário como empresa de teste também (para testar o painel)
INSERT INTO empresas (user_id, razao_social, email_corporativo, dominio_email, status)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'teste@victor.dev.seguranca'),
  'Empresa de Teste — Victor Dev',
  'teste@victor.dev.seguranca',
  'victor.dev.seguranca',
  'ativo'  -- já ativo, sem precisar do fluxo de ativação
);
```

### No código: domínio de teste na allowlist

```javascript
// No arquivo de validação de domínios, adicionar:
const DOMINIOS_TESTE = process.env.NODE_ENV === 'development'
  ? ['victor.dev.seguranca', 'teste.local']
  : [];

function isDominioPermitido(email: string): boolean {
  const dominio = email.split('@')[1]?.toLowerCase();
  if (!dominio) return false;
  if (DOMINIOS_TESTE.includes(dominio)) return true; // bypass em dev
  return !DOMINIOS_BLOQUEADOS.includes(dominio);
}
```

⚠️ **IMPORTANTE**: Este bypass **só funciona em `NODE_ENV === 'development'`**. Em produção, o domínio `victor.dev.seguranca` passaria pela validação normal — e como não está na lista de bloqueados, seria aceito normalmente (domínio corporativo fictício).

## Revisão de segurança final

Antes de concluir, verifique todos os itens:

```
AUTENTICAÇÃO E AUTORIZAÇÃO
□ Todas as rotas protegidas verificam autenticação server-side
□ Todos os endpoints verificam se o recurso pertence ao usuário logado
□ Nunca aceitar IDs sensíveis (empresa_id, user_id) do body da requisição
□ Usar sempre o ID da sessão para operações de escrita

INPUT VALIDATION
□ Sanitização de HTML/scripts em todos os campos de texto livre
□ Limites de tamanho em todos os inputs
□ Validação de formato em campos específicos (e-mail, telefone)
□ Rate limiting nos endpoints críticos (cadastro, login, ativação)

EXPOSIÇÃO DE DADOS
□ E-mail/telefone do candidato só visível após status = 'pre_selecionado'
□ Empresa só vê seus próprios dados (vagas, candidatos)
□ Mensagens de erro não revelam informações sensíveis do sistema

RLS
□ Todas as tabelas novas têm RLS ativado
□ Todas as políticas foram testadas com usuários diferentes
□ Teste tentativa de acesso cross-empresa (empresa A tentando ver dados da empresa B)

OUTROS
□ Variáveis de ambiente sensíveis não estão no código
□ Não há console.log com dados sensíveis em produção
□ CORS configurado corretamente
```

## Entregáveis da Fase 10
- [ ] Instruções para criar o usuário de teste no Supabase
- [ ] Código de bypass de validação apenas em desenvolvimento
- [ ] Checklist de segurança preenchido
- [ ] Lista de qualquer item que ficou pendente ou que precisaria de uma Fase 11

---

---

# RESUMO EXECUTIVO

## O que este projeto entrega

Ao final das 10 fases, o Emprega Aprendiz terá:

1. **Fluxo de entrada diferenciado** por tipo de usuário (jovem vs. empresa)
2. **Cadastro de empresa** com validação de e-mail corporativo e proteção contra tentativas maliciosas
3. **Sistema de ativação** por senha enviada por e-mail, garantindo que apenas empresas reais tenham acesso
4. **Painel completo para empresas** em `/menu-empresa` com:
   - Gestão de vagas (criar, editar, pausar, excluir)
   - Visualização de candidatos por vaga e visão consolidada
   - Desbloqueio de dados de contato (e-mail e telefone) após pré-seleção
   - Dashboard com métricas
5. **Segurança de ponta a ponta**: RLS no banco, validação server-side, sanitização de inputs, rate limiting
6. **Mobile friendly** em todas as telas novas

## O que este projeto NÃO faz (fora do escopo)

- Não altera nenhuma funcionalidade existente do jovem aprendiz
- Não redesenha a identidade visual
- Não modifica o painel admin existente
- Não implementa sistema de pagamentos ou planos
- Não implementa chat ou sistema de mensagens internas

---

# ⚡ INSTRUÇÃO FINAL

Leia este documento inteiro **antes de começar qualquer implementação**.

Declare explicitamente para mim:
1. O sistema de autenticação que está em uso (Supabase, NextAuth, outro)
2. Se já existe alguma tabela de vagas e como está estruturada
3. Qual serviço de e-mail está configurado (ou se nenhum está)
4. Qualquer ponto deste documento que você identificou como problemático ou que precisa de esclarecimento

Só após este levantamento inicial, comece a **Fase 1**.

**Boa implementação. Sem pressa. Faça certo.**
