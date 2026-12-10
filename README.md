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

## Duas formas de rodar

Os dados do 3D (relevo, nuvem de pontos, construções e sombreados) podem vir
de dois lugares. O código é o mesmo; muda só o arquivo de configuração do front.

| | A. Dados na nuvem (AWS) | B. Tudo local |
|---|---|---|
| O que roda na máquina | Só o frontend | Frontend + backend no Docker |
| Precisa de | Node.js + Yarn e os **endereços da AWS** (pedir à equipe) | Node.js + Yarn, Docker Desktop e a pasta `tiles-data/` (~8 GB, pedir à equipe) |
| Envio de camadas 3D pelo Catálogo | Não funciona (precisa do backend) | Funciona |

**Chaves:** o CesiumJS não precisa de chave — o projeto não usa o Cesium ion, então
`VITE_CESIUM_KEY` pode ficar vazia. A chave do Google (`VITE_GOOGLE_API_KEY`) é
**opcional**: serve só para a busca por endereço; sem ela, o resto do mapa funciona
normalmente. Ela não fica no git: pedir à equipe.

## Como rodar

### A. Só o frontend, com os dados na AWS

1. Na pasta do front, copie `env.example` para `.env.development.local` e
   preencha os endereços da AWS que a equipe passar (e, se quiser a busca por
   endereço, a chave do Google):
   ```
   VITE_TERRAIN_URL=...        # relevo MDS
   VITE_TERRAIN_MDT_URL=...    # relevo MDT
   VITE_NUVEM_URL=...          # nuvem de pontos (termina em tileset.json)
   VITE_EDIFICACOES_URL=...    # construções (termina em .geojson)
   VITE_SOMBREADO_MDS_URL=...  # MDS sombreado ({z}/{x}/{y}.png)
   VITE_SOMBREADO_MDT_URL=...  # MDT sombreado ({z}/{x}/{y}.png)
   ```
   Os endereços têm um trecho de acesso: **nunca** colocar no código nem no git.
2. Rode o front (porta 5183):
   ```
   yarn install
   yarn dev --port 5183 --strictPort
   ```

### B. Tudo local, com backend no Docker

1. **Variáveis de ambiente**
   - Backend: copie `env.example` para `.env` e ajuste `TILES_HOST_PATH`
     (caminho da pasta `tiles-data`, com barra `/`) e a senha do banco.
   - Frontend: copie `env.example` para `.env.development.local` e use
     `VITE_CONTEXT_URL=http://localhost:8096` (chave do Google opcional). Deixe **sem** as
     variáveis da AWS: sem elas, os dados vêm do backend.
2. **Backend, banco e TiTiler** (portas 8096 e 8097), na pasta do backend:
   ```
   docker compose up -d
   ```
3. **Frontend** (porta 5183), na pasta do front:
   ```
   yarn install
   yarn dev --port 5183 --strictPort
   ```

Mudou código Java? Gere o jar antes de reconstruir a imagem
(`mvnw -DskipTests package` e depois `docker compose up -d --build`):
a imagem só copia o jar pronto.

### Depois de abrir

Abra `http://localhost:5183/mapas3d/` e clique no **globo** da barra lateral.
No painel **Camadas**:

- **Relevo** → menu **Parâmetros de Relevo**: 2D (Sem Relevo), MDT, MDS ou
  Nuvem de Pontos + MDT;
- pasta **"3D — Jundiaí"**: construções, potencial construtivo, ortofoto e
  relevo sombreado (MDS e MDT).

## O que não vai para o repositório

- **Dados** (`tiles-data/`, rasters, LAZ, tiles): grandes demais para o git.
- **`.env`** de qualquer parte: têm senhas, chaves e os endereços da AWS. Use os `env.example`.
- `node_modules/`, `dist/`, `target/`: gerados no build.
