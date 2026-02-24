Este é o documento de arquitetura e o roteiro operacional completo para a sua plataforma de dados urbanos. Ele está estruturado para servir tanto como um guia prático de setup de contas quanto um `TODO.md` definitivo para orientar agentes de IA no desenvolvimento.

---

## 1. Guia Operacional: Setup de Contas e Credenciais

Antes de escrever qualquer código, você precisa estabelecer as pontes de dados. Aqui está o passo a passo para obter as chaves necessárias para o MVP.

| Serviço | Objetivo | Passo a Passo |
| --- | --- | --- |
| **Mapbox / MapLibre** | Renderização do mapa base e tiles vetoriais. | Crie uma conta no Mapbox. Acesse o painel de controle, vá na aba "Tokens" e gere um "Default Public Token". Salve esta chave para injetar no frontend. |
| **AQICN** | Dados em tempo real de qualidade do ar. | Acesse `aqicn.org/data-platform/token/`. Preencha o formulário com o escopo do projeto. O token será enviado por e-mail. Salve-o nas variáveis de ambiente do backend. |
| **Portal Datapoa (EPTC)** | Ingestão de feeds GTFS-RT (ônibus) e i3Geo. | Acesse o portal de dados abertos de Porto Alegre (Datapoa). Busque pelos conjuntos de dados da EPTC. Para o GTFS Realtime, geralmente é necessário um cadastro simples de desenvolvedor na prefeitura para obter a URL do feed `.pb` (Protocol Buffers). |
| **Concessionárias (DER/Arteris)** | Streams de vídeo (HLS/m3u8). | Não há conta oficial inicial. O processo exige inspecionar o tráfego de rede (DevTools) nos sites públicos destas vias, mapear as URLs dos arquivos `.m3u8` e anotar os cabeçalhos `Referer` e `Origin` que eles exigem para o bloqueio de CORS. |

---

## 2. Checklist Técnico (O `TODO.md` para o Agente de IA)

Recomendo passar este bloco diretamente para o seu agente no VS Code, instruindo-o a seguir a ordem estrita das fases.

### Fase 1: Infraestrutura Base e Banco de Dados

* [ ] **Setup Docker:** Criar `docker-compose.yml` contendo PostgreSQL (com extensão PostGIS) e Redis.
* [ ] **Schema Spacial:** Criar a tabela `urban_assets` utilizando o tipo `GEOMETRY(Point, 4326)` para coordenadas.
* [ ] **Otimização de Índices:** Implementar índices **GIST** na coluna geométrica para buscas de proximidade (ST_DWithin) e índices **GIN** nos campos JSONB de metadados.
* [ ] **API Boilerplate:** Estruturar o servidor base (recomendo Node.js/TypeScript ou Java) já configurado para lidar com conexões via WebSockets/SSE.

### Fase 2: Engine de Ingestão e Processamento (ETL)

* [ ] **GTFS-RT Subscriber:** Desenvolver um worker para consumir o feed da EPTC, usando bibliotecas de Protocol Buffers para decodificar a posição em tempo real dos ônibus.
* [ ] **Map-Matching Engine:** Criar o script que alinha as coordenadas brutas de GPS dos veículos à geometria das vias cadastradas, evitando desvios visuais no mapa.
* [ ] **Geo-Parser:** Desenvolver o módulo de extração que baixa dados estáticos (XLSX do DER ou FeatureServers) e converte para GeoJSON antes da inserção no banco.
* [ ] **AQICN Worker:** Criar o job de consumo da API de qualidade do ar, mapeando os IDs das estações para a sua tabela.

### Fase 3: Middleware de Vídeo e IA (Compliance LGPD)

* [ ] **HLS Proxy Server:** Desenvolver o microserviço de proxy que intercepta as requisições do frontend, injeta os headers necessários (Referer) nas URLs m3u8 originais e devolve o stream limpo.
* [ ] **Privacy Blurring:** Integrar OpenCV (ou modelo leve similar) no pipeline do proxy para ofuscar automaticamente placas de veículos e rostos detectados nos frames de vídeo.
* [ ] **Health Checker:** Implementar um cron job de 5 em 5 minutos para testar a resposta HTTP dos links de câmeras e atualizar a flag `is_active` no banco de dados.

### Fase 4: Inteligência Semafórica e Sincronização

* [ ] **SPAT Normalizer:** Criar o tradutor que converte os dados do protocolo de semáforos para uma matriz de cores universal (0, 1, 2).
* [ ] **Simulador de Tempo Fixo:** Desenvolver a lógica preditiva para estimar o estado atual de semáforos sem conexão real-time, baseando-se no último timestamp de sincronização.
* [ ] **Estratégia de Cache:** Configurar o Redis com TTL dinâmico (ex: 1 segundo para telemetria de veículos/semáforos, 1 hora para clima/AQICN).
* [ ] **Real-time Push:** Implementar a camada de WebSockets para empurrar as mudanças de estado (ônibus movendo, semáforo abrindo) diretamente para os clientes conectados.

### Fase 5: Frontend (React/TypeScript) e Visualização

* [ ] **Setup Base:** Inicializar o mapa (Mapbox GL JS ou MapLibre) aplicando um tema escuro/tecnológico de alto contraste.
* [ ] **Clusterização de Dados:** Configurar o agrupamento de marcadores diretamente na source do mapa para manter a renderização fluida a 60fps durante o zoom out.
* [ ] **Video Integration:** Incorporar o HLS.js em modais ou popups atrelados aos marcadores das câmeras.
* [ ] **Crowdsourcing Validation:** Adicionar um mecanismo de UI ("Reportar erro") nos cards de ativos para que os usuários validem problemas, gerando alertas no backend.

---

## 3. Checklist Operacional e Go-to-Market (GTM)

Ações estratégicas para garantir que o projeto nasça com viabilidade legal e impacto de mercado.

### Compliance e Sustentabilidade

* [ ] **Auditoria da AQICN:** Revisar os termos de uso para garantir que o modelo de monetização futuro (como relatórios B2B) não fira a cláusula de proibição de venda direta de dados brutos.
* [ ] **Termos de Privacidade:** Redigir e publicar o disclaimer de *Privacy by Design*, deixando claro que as imagens passam por anonimização em tempo real e não são armazenadas em disco.

### O MVP Local

* [ ] **Foco Operacional em Porto Alegre:** Utilizar a integração com a EPTC e o ecossistema local como o "showcase" do sistema. O objetivo é ter a cidade inteira mapeada, fluindo em tempo real na tela, provando a estabilidade da arquitetura antes de plugar outras capitais.

### Parcerias e Expansão

* [ ] **Lançamento do "Fator Uau":** Definir a primeira campanha visual de impacto. A combinação de uma camada de fumaça/qualidade do ar sobreposta aos ônibus movendo-se em tempo real nas grandes avenidas costuma gerar forte engajamento orgânico.
* [ ] **Abordagem Institucional:** Com o MVP funcional gerando valor público, agendar reuniões com órgãos de trânsito e concessionárias para demonstrar a plataforma e tentar negociar acesso oficial a APIs restritas em troca de inteligência de dados.

Gostaria de começar focando na modelagem do banco de dados (esquema SQL do PostGIS) ou prefere estruturar a arquitetura base do docker-compose com o agente primeiro?