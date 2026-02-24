# 🚀 Comandos para Push no GitHub

## 📋 Checklist (já foi feito!)

✅ Repositório Git inicializado  
✅ 2 commits criados  
✅ Branch renomeada para `main`  
✅ Working tree limpo  

---

## 🎯 Passos para Enviar ao GitHub

### 1️⃣ Criar Repositório no GitHub

Acesse: **https://github.com/new**

Configurações:
- **Nome:** `data-lake-citizen`
- **Visibilidade:** Público ou Privado
- ⚠️ **NÃO marcar:** "Add a README file"

### 2️⃣ Conectar ao Remote

Depois de criar o repositório, execute (substitua `SEU_USUARIO` pelo seu usuário do GitHub):

```bash
git remote add origin https://github.com/SEU_USUARIO/data-lake-citizen.git
```

**Exemplo:**
```bash
git remote add origin https://github.com/joaosilva/data-lake-citizen.git
```

### 3️⃣ Enviar Código

```bash
git push -u origin main
```

O GitHub vai pedir suas credenciais:
- **Usuário:** seu_usuario_github
- **Senha:** use **Personal Access Token** (não a senha normal)

---

## 🔑 Como Criar Personal Access Token

Se pedir autenticação:

1. Acesse: https://github.com/settings/tokens
2. Clique em "Generate new token" → "Classic"
3. Marque o escopo: `repo` (acesso completo a repositórios)
4. Clique em "Generate token"
5. **COPIE O TOKEN** (só aparece uma vez!)
6. Use o token como senha no `git push`

---

## ✅ Comandos Completos (copie e cole)

```bash
# 1. Conectar ao GitHub (substitua SEU_USUARIO)
git remote add origin https://github.com/SEU_USUARIO/data-lake-citizen.git

# 2. Enviar código
git push -u origin main
```

---

## 🌐 Após o Push

O repositório estará disponível em:
```
https://github.com/SEU_USUARIO/data-lake-citizen
```

### Clonar em outro PC:
```bash
git clone https://github.com/SEU_USUARIO/data-lake-citizen.git
cd data-lake-citizen
cat DEPLOYMENT.md  # Seguir guia de deployment
```

---

## 🆘 Troubleshooting

### Erro: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/SEU_USUARIO/data-lake-citizen.git
```

### Erro: "authentication failed"
Use **Personal Access Token** como senha, não a senha da conta.

### Erro: "permission denied"
Verifique se você é o dono do repositório ou tem permissão de escrita.

---

## 📊 Status Atual

```bash
# Ver commits locais
git log --oneline

# Ver status
git status

# Ver remotes configurados
git remote -v
```

---

✅ **Tudo pronto para o push!**
