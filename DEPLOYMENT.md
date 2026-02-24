# 🚀 Guia de Deploy - Servidor com Docker

Este é o guia completo para você (ou outro agente de IA) configurar e rodar o projeto **Urban Platform** em um servidor com Docker.

---

## 📋 Pré-requisitos do Servidor

### Sistema Operacional
- Ubuntu 20.04+ / Debian 11+ (recomendado)
- CentOS 8+ / Rocky Linux 8+
- Windows Server 2019+ com WSL2

### Recursos Mínimos
- **CPU:** 2 cores
- **RAM:** 4GB (8GB recomendado)
- **Disco:** 20GB livres
- **Portas abertas:** 3000, 5173, 5432, 6379

---

## 🐳 Passo 1: Instalar Docker e Docker Compose

### Ubuntu/Debian
```bash
# Atualizar pacotes
sudo apt update && sudo apt upgrade -y

# Instalar dependências
sudo apt install -y ca-certificates curl gnupg lsb-release

# Adicionar chave GPG oficial do Docker
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Adicionar repositório do Docker
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Iniciar Docker
sudo systemctl start docker
sudo systemctl enable docker

# Verificar instalação
sudo docker --version
sudo docker compose version
```

### CentOS/RHEL/Rocky Linux
```bash
# Instalar Docker
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Iniciar Docker
sudo systemctl start docker
sudo systemctl enable docker

# Verificar instalação
sudo docker --version
sudo docker compose version
```

### Adicionar usuário ao grupo Docker (opcional, evita usar sudo)
```bash
sudo usermod -aG docker $USER
newgrp docker
```

---

## 📦 Passo 2: Instalar Node.js 18+

```bash
# Instalar NVM (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recarregar shell
source ~/.bashrc  # ou ~/.zshrc

# Instalar Node.js 18
nvm install 18
nvm use 18
nvm alias default 18

# Verificar instalação
node --version  # deve mostrar v18.x ou v20.x
npm --version
```

**OU instalar via apt (Ubuntu):**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

---

## 📥 Passo 3: Clonar o Repositório

```bash
# Navegar para diretório de projetos
cd /opt  # ou ~/projects ou /var/www

# Clonar o repositório
git clone <URL_DO_SEU_REPOSITORIO> data-lake-citizen
cd data-lake-citizen

# Verificar estrutura
ls -la
```

---

## ⚙️ Passo 4: Configurar Variáveis de Ambiente

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar com nano ou vim
nano .env
```

### Configuração MÍNIMA para funcionar:

```bash
# DATABASE
DB_PASSWORD=sua_senha_segura_aqui_123

# REDIS
REDIS_PASSWORD=outra_senha_segura_456

# API SERVER
NODE_ENV=production
PORT=3000

# OPCIONAL: Se tiver as API keys
AQICN_API_KEY=seu_token_aqicn
MAPBOX_PUBLIC_TOKEN=seu_token_mapbox
```

**Importante:** 
- ⚠️ Troque as senhas padrão!
- 🔐 Use senhas fortes em produção
- 📝 Guarde as credenciais em local seguro

---

## 📦 Passo 5: Instalar Dependências

```bash
# Instalar todas as dependências do monorepo
npm install

# Isso vai instalar pacotes de:
# - apps/backend
# - apps/web
# - packages/shared
```

**Aguarde 2-5 minutos dependendo da conexão.**

---

## 🚀 Passo 6: Subir Infraestrutura (Docker)

```bash
# Subir PostgreSQL + Redis em background
docker compose up -d

# Verificar se os containers estão rodando
docker compose ps

# Deve mostrar algo assim:
# NAME                     STATUS        PORTS
# urban-platform-db        Up 10s        0.0.0.0:5432->5432/tcp
# urban-platform-cache     Up 10s        0.0.0.0:6379->6379/tcp
```

### Verificar logs dos containers
```bash
# Ver logs em tempo real
docker compose logs -f

# Ver logs apenas do PostgreSQL
docker compose logs postgres

# Ver logs apenas do Redis
docker compose logs redis
```

---

## 🏗️ Passo 7: Build do Projeto

```bash
# Build de todos os workspaces
npm run build

# Isso vai compilar:
# - Backend (TypeScript → JavaScript)
# - Frontend (React → HTML/CSS/JS otimizado)
# - Shared (tipos TypeScript)
```

---

## ▶️ Passo 8: Rodar o Projeto

### Modo Desenvolvimento (com hot reload)
```bash
# Rodar backend + frontend simultaneamente
npm run dev

# Acesse:
# - Frontend: http://SEU_SERVIDOR:5173
# - Backend API: http://SEU_SERVIDOR:3000/api/v1
# - Health Check: http://SEU_SERVIDOR:3000/health
```

### Modo Produção (recomendado para servidores)
```bash
# Build do frontend para produção
npm run build:web

# Rodar apenas o backend (serve o frontend via Express)
npm start
# OU
cd apps/backend && npm start

# Acesse:
# - API: http://SEU_SERVIDOR:3000
```

---

## 🔄 Passo 9: Configurar como Serviço (Produção)

Para manter a aplicação rodando permanentemente:

### Criar arquivo de systemd service
```bash
sudo nano /etc/systemd/system/urban-platform.service
```

### Conteúdo do arquivo:
```ini
[Unit]
Description=Urban Platform - Backend Node.js
After=network.target docker.service
Requires=docker.service

[Service]
Type=simple
User=seu_usuario
WorkingDirectory=/opt/data-lake-citizen
Environment="NODE_ENV=production"
ExecStartPre=/usr/bin/docker compose up -d
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

### Ativar o serviço:
```bash
sudo systemctl daemon-reload
sudo systemctl enable urban-platform
sudo systemctl start urban-platform

# Verificar status
sudo systemctl status urban-platform

# Ver logs
sudo journalctl -u urban-platform -f
```

---

## 🌐 Passo 10: Configurar Reverse Proxy (Nginx) - OPCIONAL

Para expor na porta 80/443 com domínio:

```bash
# Instalar Nginx
sudo apt install -y nginx

# Criar configuração
sudo nano /etc/nginx/sites-available/urban-platform
```

### Configuração Nginx:
```nginx
server {
    listen 80;
    server_name seu-dominio.com.br;

    # Frontend (build estático)
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
    }
}
```

```bash
# Ativar site
sudo ln -s /etc/nginx/sites-available/urban-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## ✅ Passo 11: Validar Instalação

```bash
# 1. Verificar containers Docker
docker compose ps

# 2. Verificar health check do backend
curl http://localhost:3000/health

# Resposta esperada:
# {"status":"healthy","timestamp":"...","services":{"database":"up","redis":"up"}}

# 3. Verificar API info
curl http://localhost:3000/api/v1

# 4. Verificar frontend (pelo navegador)
# http://SEU_SERVIDOR:5173
```

---

## 🔧 Troubleshooting

### Problema: Porta 5432 já em uso
```bash
# Verificar processos usando a porta
sudo lsof -i :5432

# Parar PostgreSQL local se existir
sudo systemctl stop postgresql
```

### Problema: Containers não iniciam
```bash
# Ver logs detalhados
docker compose logs

# Recriar containers
docker compose down
docker compose up -d --force-recreate
```

### Problema: Erro de permissão
```bash
# Adicionar usuário ao grupo docker
sudo usermod -aG docker $USER
newgrp docker

# Ajustar permissões das pastas
sudo chown -R $USER:$USER /opt/data-lake-citizen
```

### Problema: npm install falha
```bash
# Limpar cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Problema: Backend não conecta no banco
```bash
# Verificar se PostgreSQL está acessível
docker compose exec postgres psql -U urban_admin -d urban_platform -c "SELECT NOW();"

# Verificar .env
cat .env | grep DB_

# Reiniciar containers
docker compose restart
```

---

## 📊 Comandos Úteis de Manutenção

```bash
# Ver logs em tempo real
docker compose logs -f

# Parar tudo
docker compose down

# Reiniciar containers
docker compose restart

# Ver uso de recursos
docker stats

# Backup do banco de dados
docker compose exec postgres pg_dump -U urban_admin urban_platform > backup.sql

# Restaurar backup
docker compose exec -T postgres psql -U urban_admin urban_platform < backup.sql

# Limpar volumes (CUIDADO: apaga dados!)
docker compose down -v
```

---

## 📁 Estrutura de Arquivos no Servidor

```
/opt/data-lake-citizen/
├── apps/
│   ├── backend/         # API Node.js
│   └── web/             # Frontend React
├── packages/
│   └── shared/          # Tipos compartilhados
├── database/
│   └── init/            # Scripts SQL
├── docker-compose.yml   # Configuração Docker
├── .env                 # ⚠️ Não commitar! (credenciais)
├── package.json         # Dependências NPM
└── README.md            # Documentação
```

---

## 🔐 Segurança em Produção

### Checklist:
- [ ] Trocar senhas padrão do `.env`
- [ ] Configurar firewall (UFW/firewalld)
- [ ] Usar HTTPS com certificado SSL (Let's Encrypt)
- [ ] Limitar acesso SSH (chave pública apenas)
- [ ] Configurar backup automático do banco
- [ ] Habilitar logs de auditoria
- [ ] Atualizar regularmente os containers Docker

```bash
# Configurar firewall básico
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

---

## 📞 Suporte

Se encontrar problemas:

1. Verificar logs: `docker compose logs -f`
2. Verificar status: `docker compose ps`
3. Verificar health: `curl http://localhost:3000/health`
4. Consultar documentação no README.md

---

## 🎯 Resumo dos Comandos (Cola Rápida)

```bash
# Setup inicial
git clone <repo> data-lake-citizen
cd data-lake-citizen
cp .env.example .env
nano .env  # Configurar senhas
npm install

# Subir infraestrutura
docker compose up -d

# Rodar desenvolvimento
npm run dev

# Rodar produção
npm run build
npm start

# Manutenção
docker compose logs -f        # Ver logs
docker compose restart        # Reiniciar
docker compose down           # Parar tudo
```

---

**✅ Deployment completo! O projeto estará rodando em:**
- Frontend: http://SEU_SERVIDOR:5173
- Backend: http://SEU_SERVIDOR:3000
- Health: http://SEU_SERVIDOR:3000/health

🚀 **Bom deployment!**
