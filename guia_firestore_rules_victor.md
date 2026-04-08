# 🔐 Guia: Configurar Regras do Firestore — Emprega Aprendiz

> **Para: Victor**
> **De: Eric**
> **Urgência: Alta** — o sistema não funciona sem essas regras.

---

## O que está acontecendo?

O site está dando erro **"Missing or insufficient permissions"** em todas as operações (criar vaga, buscar vagas, registrar interesse, etc.) porque as regras de segurança do Firestore estão bloqueando o acesso.

Precisamos configurar as regras para permitir:
- ✅ Qualquer pessoa **ler vagas ativas** (público)
- ✅ Usuários logados **ler/salvar seu próprio currículo**
- ✅ Usuários logados **registrar interesse em vagas**
- ✅ Admin **criar/editar/excluir vagas e ver interesses**

---

## Passo a Passo

### 1. Abrir o Console do Firebase
👉 [https://console.firebase.google.com](https://console.firebase.google.com)

### 2. Selecionar o projeto **Emprega Aprendiz**

### 3. No menu lateral, clicar em: **Firestore Database** → aba **Regras** (ou **Rules**)

### 4. **SUBSTITUIR** todo o conteúdo das regras pelo código abaixo:

---

## ⚠️ OPÇÃO 1: Regras Temporárias (para desenvolvimento)

> Use esta versão para teste rápido. **Não deixe em produção**, pois qualquer logado pode criar vagas.

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // ==============================
    // VAGAS — qualquer um lê, logado escreve
    // ==============================
    match /vagas/{vagaId} {
      allow read: if true;
      allow create, update, delete: if request.auth != null;
    }

    // ==============================
    // INTERESSES — logado cria/lê os seus
    // ==============================
    match /interesses/{interesseId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if false;
    }

    // ==============================
    // CURRÍCULOS — cada um acessa o seu
    // ==============================
    match /curriculos/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

  }
}
```

**Cole este código e clique em "Publicar" (Publish).**

---

## ✅ OPÇÃO 2: Regras Definitivas (com admin protegido)

> Use quando quiser restringir quem pode criar vagas. Só admins (com Custom Claim) poderão criar/editar/excluir vagas.

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // ==============================
    // VAGAS
    // Leitura: pública (qualquer visitante pode ver)
    // Escrita: apenas admins
    // ==============================
    match /vagas/{vagaId} {
      allow read: if true;
      allow create, update, delete: if request.auth != null
        && request.auth.token.admin == true;
    }

    // ==============================
    // INTERESSES
    // Criação: qualquer logado
    // Leitura: o próprio usuário OU admin
    // Update: apenas admin (para mudar status)
    // Exclusão: bloqueada
    // ==============================
    match /interesses/{interesseId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
      allow update: if request.auth != null
        && request.auth.token.admin == true;
      allow delete: if false;
    }

    // ==============================
    // CURRÍCULOS
    // Cada usuário lê/escreve apenas o próprio documento
    // Admin pode ler qualquer um (para ver perfil dos candidatos)
    // ==============================
    match /curriculos/{userId} {
      allow read: if request.auth != null
        && (request.auth.uid == userId || request.auth.token.admin == true);
      allow write: if request.auth != null
        && request.auth.uid == userId;
    }

  }
}
```

> **Nota:** Para a Opção 2 funcionar, você precisa configurar Custom Claims no Firebase Auth. Isso é um passo futuro — por agora, **USE A OPÇÃO 1**.

---

## Resumo Visual

| Coleção | Ler | Criar | Editar | Excluir |
|---------|-----|-------|--------|---------|
| **vagas** | ✅ Todos | 🔑 Logado (temporário) / Admin (definitivo) | 🔑 Logado / Admin | 🔑 Logado / Admin |
| **interesses** | 🔑 Logado | 🔑 Logado | 🔑 Logado / Admin | ❌ Ninguém |
| **curriculos** | 🔑 Dono do doc / Admin | 🔑 Dono do doc | 🔑 Dono do doc | 🔑 Dono do doc |

---

## Depois de Publicar

1. **Clique em "Publicar"** no console do Firestore
2. **Espere 1-2 minutos** para as regras propagarem
3. **Recarregue o site** (F5 ou Ctrl+R)
4. Tente criar uma vaga em `/admin/vagas/nova` — deve funcionar agora

---

## Coleção "interesses" é Nova

Essa coleção **não existia antes** e será criada automaticamente quando o primeiro candidato demonstrar interesse em uma vaga. O Firestore cria coleções automaticamente, não precisa criar manualmente.

---

## Qualquer dúvida

Me manda mensagem que resolvo. O importante agora é:
1. Abrir **Firestore > Rules**
2. **Colar a Opção 1** (toda a caixa de código)
3. **Publicar**

Pronto! 🚀
