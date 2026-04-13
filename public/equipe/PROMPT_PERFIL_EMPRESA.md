# PROMPT TÉCNICO — EMPREGA APRENDIZ
## Implementação: Página de Perfil para Usuário Empresa

---

## 🎯 OBJETIVO

Criar uma **página de perfil exclusiva para usuários do tipo empresa**, acessível pela rota `/perfil-empresa`, que exiba as informações da empresa cadastrada e contenha um acesso direto ao painel `/menu-empresa`.

Esta página é **separada e independente** da página de perfil já existente do jovem aprendiz (`/perfil`). As duas coexistem sem interferir uma na outra.

---

## ⚠️ REGRAS ABSOLUTAS

```
❌ NÃO altere a página de perfil existente do jovem (/perfil)
❌ NÃO altere a identidade visual existente do projeto
❌ NÃO modifique nenhuma página, rota ou componente já existente
❌ NÃO remova funcionalidades existentes
❌ NÃO invente funcionalidades além do que está descrito aqui

✅ Apenas crie o que está descrito neste prompt
✅ Mantenha consistência visual com o restante do projeto
✅ Se precisar tocar em algo fora do escopo, EXPLIQUE O MOTIVO e PEÇA PERMISSÃO
✅ Mobile first — tudo deve funcionar perfeitamente no celular
```

---

## 🧠 COMO TRABALHAR

Antes de escrever qualquer código:

1. Identifique como o `user_type` está armazenado no projeto (Firestore ou Custom Claims do Firebase Auth)
2. Verifique como a página `/perfil` do jovem está protegida — replique a mesma abordagem para esta
3. Verifique como os dados da empresa estão armazenados no Firestore (coleção `empresas` ou equivalente)
4. Só então implemente

---

## 📄 A PÁGINA — `/perfil-empresa`

### Proteção de rota

Assim como `/menu-empresa`, esta página deve ser acessível **apenas** para usuários com `user_type === 'empresa'` e `status === 'ativo'`.

```
Usuário não logado          → redirect para /entrar
Usuário logado, tipo jovem  → redirect para /perfil
Empresa com status pendente → redirect para /ativar-empresa
Empresa suspensa            → página de suspensão com contato
Empresa ativa               → acessa normalmente ✅
```

---

### O que exibir na página

#### Seção 1 — Identidade da Empresa
```
[Logo da empresa]        ← imagem quadrada/redonda, com botão de troca
Nome fantasia / Razão social  ← em destaque, fonte grande
Segmento de atuação      ← ex: "Tecnologia da Informação"
Cidade · Estado          ← ex: "Belo Horizonte · MG"
Website                  ← link clicável (se cadastrado)
```

**Regras de upload de logo/foto:**
```
✅ Formatos aceitos: jpg, jpeg, png, webp
✅ Tamanho máximo: 2MB
✅ Dimensões mínimas: 100x100px
✅ Validar tipo real do arquivo (não apenas extensão — ler magic bytes)
✅ Validar no servidor também, não apenas no cliente
✅ Redimensionar para no máximo 400x400px antes de salvar (economizar storage)
✅ Armazenar no Firebase Storage com path: empresas/{empresa_id}/logo
✅ Após upload bem-sucedido: atualizar campo logo_url no Firestore
❌ Não aceitar gif, svg, pdf ou qualquer outro formato
❌ Não aceitar arquivos com conteúdo suspeito (validação de magic bytes)
```

> ⚠️ As mesmas regras de upload do usuário normal se aplicam aqui.
> Não criar um sistema diferente — reutilizar ou replicar a mesma lógica já existente.

#### Seção 2 — Dados de Contato
```
E-mail corporativo       ← exibido, não editável nesta tela
Telefone                 ← editável
```

> O e-mail corporativo **não pode ser alterado** pela empresa após o cadastro.
> É o identificador único da conta. Se precisar trocar, deve contatar o suporte.
> Exiba uma nota discreta explicando isso abaixo do campo.

#### Seção 3 — Sobre a Empresa
```
Descrição da empresa     ← textarea editável, máx 500 caracteres
                            contador de caracteres visível
```

#### Seção 4 — Acesso ao Painel ← ELEMENTO PRINCIPAL
```
┌─────────────────────────────────────────────┐
│  🏢  Painel da Empresa                      │
│                                             │
│  Gerencie suas vagas, visualize candidatos  │
│  e acompanhe seus pré-selecionados.         │
│                                             │
│          [ Acessar Painel → ]               │
└─────────────────────────────────────────────┘
```

Este card deve ser visualmente destacado — é o CTA principal da página.
O botão redireciona para `/menu-empresa`.

#### Seção 5 — Estatísticas rápidas (somente leitura)
```
Vagas ativas: X
Total de candidaturas recebidas: X
Candidatos pré-selecionados: X
```
Estes números vêm do Firestore em tempo real. São apenas informativos, sem links.

---

### Edição de dados

- Os campos editáveis são: **logo, telefone, descrição**
- Deve haver um botão **"Salvar alterações"** que só aparece/ativa quando algo foi modificado
- Ao salvar: feedback visual imediato (toast: *"Dados atualizados com sucesso!"*)
- Validações:
  - Telefone: formato brasileiro válido
  - Descrição: máximo 500 caracteres, sem HTML ou scripts
  - Logo: apenas imagens (jpg, png, webp), máximo 2MB

---

### Como acessar esta página

A empresa chega até `/perfil-empresa` de duas formas:

1. **Pela Navbar** — quando o usuário logado é do tipo empresa, o item de menu que normalmente leva para `/perfil` deve levar para `/perfil-empresa` em vez disso. **Não crie um novo item de menu** — apenas troque o destino do link existente com base no `user_type`.

2. **Pelo dropdown de perfil na Navbar** — o mesmo dropdown que exibe nome + foto do usuário logado deve mostrar:
   - Para jovem: link para `/perfil` (comportamento atual, não alterar)
   - Para empresa: link para `/perfil-empresa` + link direto para `/menu-empresa`

> ⚠️ **Atenção**: Ao mexer na Navbar para adicionar o link condicional,
> **não altere nada** no comportamento atual para usuários do tipo jovem.
> A mudança é exclusivamente condicional: `if (user_type === 'empresa')`.

---

## 🚫 PERFIL DIFERENCIADO — O QUE NÃO DEVE APARECER PARA EMPRESA

Quando o usuário logado é do tipo empresa, **os seguintes elementos não devem aparecer em lugar nenhum da plataforma** — nem na navbar, nem em links, nem em redirecionamentos:

```
❌ Link ou acesso para /curriculo
❌ Botão "Criar currículo" ou qualquer variação
❌ Seção de currículo no perfil
❌ Link para /vagas (área do jovem) — empresa tem sua própria área de vagas
❌ Link para /assistente (ApreAssistant é voltado para o jovem)
❌ Qualquer elemento da jornada do jovem aprendiz
```

**O que deve aparecer no lugar:**
```
✅ Link para /menu-empresa (painel)
✅ Link para /perfil-empresa
✅ Opção de sair
```

> ⚠️ Implementar isso de forma condicional — `if (user_type === 'empresa')` —
> sem remover ou alterar os elementos para usuários do tipo jovem.
> A Navbar, o dropdown e qualquer menu de navegação devem renderizar
> conjuntos de links completamente diferentes dependendo do tipo de usuário.

---

## 🔒 SEGURANÇA

```
✅ Validar server-side que o usuário logado é dono dos dados que está editando
✅ Nunca aceitar user_id ou empresa_id vindos do body da requisição
   → usar sempre o uid da sessão Firebase Auth
✅ Sanitizar todos os campos de texto antes de salvar no Firestore
✅ Upload de logo: validar tipo e tamanho no servidor também, não só no cliente
✅ Rate limiting no endpoint de atualização de perfil (máx 10 saves por hora)
```

---

## 📱 MOBILE

- Logo centralizada no topo em mobile, layout em coluna
- Botão "Acessar Painel" ocupa largura total no mobile (botão grande, fácil de tocar)
- Estatísticas em linha de 3 cards compactos
- Campos de edição com teclado apropriado (tel para telefone)

---

## 📦 ENTREGÁVEIS

- [ ] Página `/perfil-empresa` criada com proteção de rota
- [ ] Exibição de todos os dados da empresa descritos acima
- [ ] Edição de logo, telefone e descrição com validação completa (frontend + servidor)
- [ ] Upload de logo com validação de magic bytes, redimensionamento e armazenamento no Firebase Storage
- [ ] Card de acesso ao painel com botão funcional para `/menu-empresa`
- [ ] Estatísticas rápidas em tempo real do Firestore
- [ ] Navbar atualizada condicionalmente — empresa vê links de empresa, jovem vê links de jovem
- [ ] Elementos do jovem (currículo, assistente, vagas do jovem) **ocultos para empresa**
- [ ] Responsivo e testável no mobile

---

## ⚡ INSTRUÇÃO FINAL

Antes de começar, declare:
1. Como o `user_type` está armazenado no projeto atual
2. O nome exato da coleção de empresas no Firestore
3. Como a Navbar está estruturada hoje (componente único ou separado por tipo de usuário)

Só então implemente. **Sem pressa. Faça certo.**
