# Visualizador 3D do IDESP — Visão geral do projeto

> Documento de especificação geral: **o que é** o Visualizador 3D, para quem,
> o que ele faz, de onde vêm os dados e como está construído.
>
> Última revisão: 2026-12-02.

---

## 1. O que é

O **Visualizador 3D** é a extensão tridimensional do visualizador de mapas do
**IDESP** (Infraestrutura de Dados Espaciais do Estado de São Paulo), mantido
pelo **IGC-SP**. Ele acrescenta ao mapa 2D já existente um **globo 3D**
(CesiumJS) com relevo real, fotos aéreas, nuvem de pontos LiDAR e volumes de
edificações, para análise urbana e territorial.

É, ao mesmo tempo:

- **o mesmo visualizador do IDESP**: mesma interface, mesmo painel de camadas;
  o 3D é ligado pelo ícone do globo na barra lateral e abre onde o 2D está;
- **uma ferramenta de análise urbana**: mostra a altura praticada das
  edificações e o **potencial construtivo** até o CA básico e o CA máximo, e
  soma esse potencial numa área desenhada pelo usuário;
- **uma infraestrutura própria de dados 3D**: relevo, nuvem de pontos e
  edificações são gerados e servidos pela equipe, **sem serviços pagos**
  (Cesium ion não é usado).

**Área piloto:** município de **Jundiaí** (estudo em volta da estação, ligado
ao TIC — Transporte Intermunicipal Coletivo). O objetivo final é o **estado de São Paulo inteiro**.

---

## 2. Públicos e papéis

### 2.1 Quem usa

| Público | Uso |
|---|---|
| Cidadão / visitante | Navega no globo, liga camadas públicas, busca endereços |
| Técnico de planejamento urbano | Compara altura atual × potencial construtivo, seleciona áreas e soma o estoque |
| Equipe de dados (IGC) | Gera e publica relevo, nuvem de pontos e edificações |

### 2.2 Permissões no backend

O visualizador herda o controle de acesso do IDESP (Keycloak / OAuth2).
Navegar e ver as camadas públicas não exige login. O **envio de camada 3D**
(`POST /api/upload/layer3d`) exige login com perfil **ADMIN, GESTOR, EDITOR
ou PUBLICADOR**. Autorização real é sempre do backend.

---

## 3. Funcionalidades

### 3.1 Painel "Camadas" — aba **Base 3D**

Escolhe a superfície do globo. Os cards funcionam como interruptores: clicar
no card ativo desliga.

| Card | O que mostra |
|---|---|
| **MDT** | Modelo Digital de Terreno: só o chão (sem prédios nem árvores) |
| **MDS** | Modelo Digital de Superfície: chão + prédios + árvores |
| **MDT sombreado** / **MDS sombreado** | O relevo com sombreamento (*hillshade*) no lugar do mapa, para ler a forma do terreno |
| **Nuvem de pontos** | Pontos LiDAR coloridos pela ortofoto, na área do MDT |

A nuvem é independente do relevo: ao ligar, entra junto com o MDS, que pode
ser trocado ou desligado pelo card dele sem tirar a nuvem.

### 3.2 Pasta **"3D — Jundiaí"** no painel de camadas

| Camada | O que mostra |
|---|---|
| **Construções atuais** (cinza) | Altura praticada de cada edificação (`Alt_Atual`), subindo do chão. Só sobre o MDT, porque o MDS já contém o prédio |
| **Potencial CA básico** (azul) | Quanto o prédio ainda pode crescer até o CA básico, sem contrapartida |
| **Potencial CA máximo** (laranja) | Quanto pode crescer até o CA máximo (com outorga onerosa) |
| **Hidrografia** | Trechos de drenagem (WMS do DataGEO) |
| **Ortofoto** | Mosaico estadual de ortofotos 2023–2024 (WMS do IDESP) |

Regras do potencial (iguais na tela e na soma):

- altura permitida = menor valor entre a altura do CA (`Alt_CA_Bas` ou
  `Alt_CA_Max`) e o gabarito da zona (`Limite_H`);
- estoque = altura permitida − altura atual; **negativo conta como 0**;
- sem o dado de CA, **não há bloco** ("nulo não mexe");
- sobre o MDT os blocos de potencial empilham sobre o cinza; sobre o MDS
  sobem do telhado.

Uma legenda no canto da tela mostra as cores das camadas ligadas.

> Camadas WMS só aparecem na lista quando o servidor delas responde. Se um
> serviço externo sair do ar, a camada some até ele voltar.

### 3.3 Ferramentas da barra lateral no 3D

| Ferramenta | Para quê |
|---|---|
| **Globo** | Liga/desliga o 3D |
| **Relógio** | Controle de tempo do Cesium |
| **Leituras da cena** | Altitude da câmera e do terreno, tile da imagem e nível de detalhe do relevo no centro da tela |
| **Seleção de área** | Desenha um polígono e soma: nº de edificações, m² construídos e estoque em m² |

Cálculos da seleção: m² praticado = `AreaEdif × Num_Pav`; estoque em m² =
`AreaEdif × estoque ÷ 3` (pavimento de 3 m). Cada prédio entra pelo seu
centro.

### 3.4 Busca

Busca por endereço (Google Places) e por coordenadas movem também a câmera 3D,
enquadrando o ponto acima do relevo.

---

## 4. Dados

### 4.1 Fontes

| Dado | Origem | Formato de origem |
|---|---|---|
| MDS e MDT | Levantamento do IGC | GeoTIFF, 1 m |
| Ortofoto | IGC (mosaico estadual 2023–24) | GeoTIFF 25 cm → publicado em WMS |
| Nuvem de pontos | LiDAR do IGC, classificado | LAZ (~17 pontos/m²) |
| Edificações | GlobalBuildingAtlas + lotes e zoneamento municipais | GeoJSON (atributos de altura e CA) |
| Hidrografia | DataGEO (SIMA-SP) | WMS |

### 4.2 Do dado bruto ao globo

```
MDS / MDT (GeoTIFF)
   ├─→ GDAL ─→ COG (guarda e sombreado)
   └─→ mago-3d-terrainer ─→ quantized-mesh + layer.json ─→ CesiumTerrainProvider

Ortofoto (GeoTIFF) ─→ GeoServer do IDESP ─→ WMS ─→ camada de imagem

LAZ (LiDAR)
   └─→ PDAL (tira ruído, rareia, colore pela ortofoto)
         └─→ construir_nuvem.mjs ─→ .pnts + tileset.json ─→ Cesium3DTileset

Edificações (GeoJSON) ─→ lido uma vez no navegador ─→ polígonos extrudados
```

### 4.3 Formatos servidos

| Pasta (em `tiles-data/`) | Conteúdo |
|---|---|
| `terrain/` | Relevo MDS em quantized-mesh (níveis 0–18) |
| `terrain-mdt/` | Relevo MDT em quantized-mesh (recorte em volta da estação) |
| `edificacoes-jundiai/` | GeoJSON das edificações (nome versionado) |
| `nuvem-jundiai/` | Nuvem de pontos em 3D Tiles (`.pnts`) |
| `cog/` | MDS e MDT em COG, usados para o sombreado |

**Os dados não vão para o git** (dezenas de GB e centenas de milhares de
arquivos). Ficam num servidor de arquivos (NFS, bucket ou CDN), e o front
aponta para eles por variáveis de ambiente.

Cuidados ao publicar os tiles de relevo: os `.terrain` são servidos **sem
compressão**; anunciar `Content-Encoding: gzip` para eles faz o relevo sumir
sem erro visível. Liberar CORS para o domínio do site.

---

## 5. Arquitetura técnica

### 5.1 Frontend

| | |
|---|---|
| Stack | React 18 · TypeScript 5 · Vite 4 |
| 3D | CesiumJS 1.125 (sem Cesium ion) |
| 2D | Leaflet 1.9 / react-leaflet |
| Estado | zustand · react-hook-form (contexto do mapa) · TanStack Query |
| UI | Tailwind CSS · Ant Design |
| Endereço | `/mapas3d/` |

Arquivos centrais do 3D:

| Arquivo | Papel |
|---|---|
| `src/components/Map/leaflet.tsx` | Cria o globo, troca relevo, sombreado e nuvem (`trocarRelevo`) |
| `src/components/layer-painel/components/base-layer/board.tsx` | Abas "Mapa Base" e "Base 3D" |
| `src/components/Map/feature-group/edificacoes-jundiai.tsx` | Construções e potencial, legenda |
| `src/service/edificacoes.ts` | Leitura única do GeoJSON e regras do potencial |
| `src/service/mock/context-map.ts` | Camadas da pasta "3D — Jundiaí" |
| `src/components/ui/side-bar/actions/` | Leituras da cena e seleção de área |

### 5.2 Backend

| | |
|---|---|
| Linguagem | Java 17 · Spring Boot 2.7 |
| Banco | PostgreSQL (JPA) — pode estar vazio; nada do 3D vive no banco |
| Auth | Spring Security + OAuth2 Resource Server (Keycloak) |
| Docs | OpenAPI / Swagger (springdoc) |
| Tiles | Pastas de `tiles-data/` servidas em `/tiles/<pasta>/**` (lista `CONJUNTOS_DE_TILES` em `WebConfig.java`) |
| Sombreado | TiTiler (container à parte) lê os COGs e gera o hillshade |

Em produção/homologação, relevo, nuvem e edificações podem ser servidos
direto por Nginx/CDN, sem passar pelo backend.

### 5.3 Variáveis de ambiente do front (só nomes)

| Variável | Para quê |
|---|---|
| `VITE_CONTEXT_URL` | Endereço do backend |
| `VITE_TERRAIN_URL` / `VITE_TERRAIN_MDT_URL` | Pastas do relevo MDS e MDT |
| `VITE_EDIFICACOES_URL` | GeoJSON das edificações |
| `VITE_NUVEM_URL` | `tileset.json` da nuvem de pontos |
| `VITE_TILESETS_URL` | Base de outros 3D Tiles |
| `VITE_ORTOFOTO_WMS_URL` / `VITE_ORTOFOTO_WMS_LAYER` | Serviço e camada da ortofoto |
| `VITE_TITILER_URL` / `VITE_TITILER_SOMBREADO_URL` | TiTiler local (ortofoto COG e sombreado) |
| `VITE_GOOGLE_API_KEY` | Busca de endereços |

Os valores **não são versionados**: cada ambiente tem o seu `.env`, e o
repositório traz só o `env.example`.

---

## 6. Como rodar localmente

1. Docker Desktop aberto.
2. Backend, banco e TiTiler: na pasta do backend, `docker compose up -d`
   (portas 8096 e 8097). Ajustar `TILES_HOST_PATH` no `.env` para a pasta
   `tiles-data` da máquina (barra `/`).
3. Frontend: na pasta do front, `yarn dev --port 5183 --strictPort`.
4. Abrir `http://localhost:5183/mapas3d/`, ligar o globo e o painel Camadas.

Mudou código Java? Compilar o jar (`mvnw -DskipTests package`) **antes** de
`docker compose build`: a imagem só copia o jar pronto.

---

## 7. Limitações conhecidas

- Relevo MDS: os níveis 17 e 18 cobrem só uma faixa oeste de Jundiaí; no
  centro o detalhe para no nível 16.
- Relevo MDT e nuvem de pontos: só o recorte de ~6 × 6 km em volta da estação.
- Emendas entre folhas do MDT podem criar "poços" na malha.
- Edificações: recorte em volta da estação, lido como GeoJSON no navegador.
  Para o município ou o estado, o caminho é 3D Tiles.
- O sombreado depende do TiTiler, que só existe no ambiente local; em
  homologação vai virar camada WMS publicada.
- Camadas WMS externas somem da lista quando o servidor delas não responde.

---

## 8. Próximos passos

- Sombreado MDT/MDS como camadas WMS na pasta "3D — Jundiaí".
- Relevo MDS com cobertura completa nos níveis 17 e 18.
- MDT e nuvem de pontos do município inteiro.
- Edificações em 3D Tiles com atributos, para escalar além do recorte.
- Ferramentas 2D que ainda não existem no 3D (medição, identificação).
