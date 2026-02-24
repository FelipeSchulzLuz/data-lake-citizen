# 🚀 Quick Start - Urban Platform

Guia rápido para colocar o projeto rodando em 5 minutos.

## ⚡ Início Rápido (Sem Docker)

Se você **não tem Docker instalado**, pode rodar assim:

```bash
# 1. Instalar dependências
npm install

# 2. Rodar APENAS o frontend (sem backend)
npm run dev:web
```

O frontend vai abrir em `http://localhost:5173` mas sem dados do backend.

---

## 🐳 Início Completo (Com Docker)

### Pré-requisitos

- Node.js >= 18
- Docker Desktop instalado e rodando

### Passo a Passo

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
# Edite o arquivo .env e adicione:
# - DB_PASSWORD (senha do PostgreSQL)
# - REDIS_PASSWORD (senha do Redis)
# - API keys opcionais: AQICN_API_KEY, MAPBOX_PUBLIC_TOKEN

# 3. Subir infraestrutura (PostgreSQL + Redis)
docker compose up -d

# 4. Aguardar containers ficarem prontos (15-30 segundos)
docker compose ps

# 5. Rodar backend E frontend simultaneamente
npm run dev
```

### Acessar

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api/v1
- **Health Check**: http://localhost:3000/health

---

## 📦 Comandos Disponíveis

### Desenvolvimento

```bash
npm run dev              # Backend + Frontend juntos
npm run dev:backend      # Apenas backend (porta 3000)
npm run dev:web          # Apenas frontend (porta 5173)
```

### Docker

```bash
npm run docker:up        # Subir PostgreSQL + Redis
npm run docker:down      # Parar containers
npm run docker:logs      # Ver logs em tempo real
```

### Build

```bash
npm run build            # Build de todos os workspaces
npm run build:backend    # Build só do backend
npm run build:web        # Build só do frontend
```

### Database

```bash
npm run db:init          # Executar schema SQL manualmente
                         # (já roda automaticamente no Docker)
```

---

## 🗂️ Estrutura do Monorepo

```
data-lake-citizen/
├── apps/
│   ├── backend/         # API Node.js + Express
│   │   ├── src/
│   │   │   ├── config/  # Database, Redis, Logger
│   │   │   └── server.ts
│   │   └── package.json
│   │
│   └── web/             # Frontend React + Vite
│       ├── src/
│       │   ├── components/
│       │   │   └── Map.tsx (MapLibre GL)
│       │   ├── App.tsx
│       │   └── main.tsx
│       └── package.json
│
├── packages/
│   └── shared/          # Tipos TypeScript compartilhados
│       └── src/index.ts
│
├── database/
│   └── init/
│       └── 01_schema.sql  # Schema PostGIS completo
│
├── docker-compose.yml   # PostgreSQL + Redis
├── .env                 # Variáveis de ambiente
└── package.json         # Workspace root
```

---

## 🔧 Resolução de Problemas

### Docker não encontrado

**Erro:** `docker: command not found`

**Solução:** 
1. Instalar Docker Desktop: https://www.docker.com/products/docker-desktop
2. Reiniciar terminal após instalação
3. Verificar: `docker --version`

### Porta 3000 já em uso

**Erro:** `EADDRINUSE: address already in use :::3000`

**Solução:**
```bash
# Windows PowerShell
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Ou altere a porta no .env
PORT=3001
```

### Erro ao conectar no PostgreSQL

**Erro:** `connect ECONNREFUSED 127.0.0.1:5432`

**Solução:**
```bash
# Verificar se containers estão rodando
docker compose ps

# Reiniciar containers
docker compose restart

# Ver logs do PostgreSQL
docker compose logs postgres
```

### Dependências não instaladas

**Erro:** `Cannot find module 'express'`

**Solução:**
```bash
# Limpar e reinstalar
npm run clean
npm install
```

---

## 🎯 Próximos Passos

### 1. Configurar API Keys

Edite o `.env` e adicione suas chaves:

```bash
# AQICN - Qualidade do ar
AQICN_API_KEY=seu_token_aqui
# Obter em: https://aqicn.org/data-platform/token/

# Mapbox - Tiles de mapa (opcional, usando OpenStreetMap por padrão)
MAPBOX_PUBLIC_TOKEN=seu_token_aqui
# Obter em: https://account.mapbox.com/
```

### 2. Implementar Workers (Fase 2)

Consulte o [TODO.md](TODO.md) para próximas features:
- [ ] Worker GTFS-RT (ingestão de ônibus)
- [ ] Worker AQICN (qualidade do ar)
- [ ] Health checker de câmeras

### 3. Testar a API

```bash
# Health check
curl http://localhost:3000/health

# API info
curl http://localhost:3000/api/v1

# Buscar ativos próximos (quando tiver dados)
curl http://localhost:3000/api/v1/assets/near?lat=-30.0346&lng=-51.2177&radius=1000
```

---

## 📚 Documentação Completa

- [README.md](README.md) - Documentação detalhada
- [TODO.md](TODO.md) - Roteiro de desenvolvimento completo
- [database/init/01_schema.sql](database/init/01_schema.sql) - Schema do banco

---

## 🆘 Suporte

Problemas? Verifique:
1. Docker está rodando?
2. Porta 3000 e 5173 estão livres?
3. `.env` está configurado?
4. `npm install` foi executado?

**Dica:** Use `npm run docker:logs` para ver logs em tempo real dos containers.
