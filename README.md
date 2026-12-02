# Visualizador 3D do IDESP

Extensão 3D do visualizador de mapas do **IDESP** (IGC-SP): globo com relevo
(MDS/MDT), nuvem de pontos LiDAR, ortofoto e edificações com potencial
construtivo. Área piloto: **Jundiaí**.

Visão completa do projeto (funcionalidades, dados, arquitetura, limitações):
**[docs/VISAO_GERAL.md](docs/VISAO_GERAL.md)**.

---

## Estrutura

| Pasta | O que é |
|---|---|
| `idesp-visualizador-ui_fonte_feature-visualizador-3d/` | Frontend (React + Vite + CesiumJS) |
| `idesp-visualizador-api_fonte_feature-visualizador-3d/` | Backend (Java 17 + Spring Boot), banco e TiTiler via Docker |
| `ferramentas_nuvem/` | Geração da nuvem de pontos (PDAL + `construir_nuvem.mjs`) |
| `ferramentas_1/` | Scripts de apoio: COG, conferência de relevo, edificações |
| `docs/` | Documentação |

## Pré-requisitos

- Docker Desktop
- Node.js + Yarn
- A pasta de dados `tiles-data/` (não está no git; pedir à equipe)

## Como rodar

1. **Variáveis de ambiente**
   - Backend: copie `env.example` para `.env` e ajuste `TILES_HOST_PATH`
     (caminho da pasta `tiles-data`, com barra `/`) e a senha do banco.
   - Frontend: copie `env.example` para `.env.development.local` e
     preencha o necessário (para rodar local, `VITE_CONTEXT_URL=http://localhost:8096`).
2. **Backend, banco e TiTiler** (portas 8096 e 8097), na pasta do backend:
   ```
   docker compose up -d
   ```
3. **Frontend** (porta 5183), na pasta do front:
   ```
   yarn install
   yarn dev --port 5183 --strictPort
   ```
4. Abra `http://localhost:5183/mapas3d/`, clique no **globo** da barra lateral
   e use o painel **Camadas** (aba **Base 3D** e pasta **"3D — Jundiaí"**).

Mudou código Java? Gere o jar antes de reconstruir a imagem
(`mvnw -DskipTests package` e depois `docker compose up -d --build`):
a imagem só copia o jar pronto.

## O que não vai para o repositório

- **Dados** (`tiles-data/`, rasters, LAZ, tiles): grandes demais para o git.
- **`.env`** de qualquer parte: têm senhas e chaves. Use os `env.example`.
- `node_modules/`, `dist/`, `target/`: gerados no build.
