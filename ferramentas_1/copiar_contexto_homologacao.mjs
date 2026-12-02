// Copia o contexto padrão de homologação para o Postgres LOCAL do Docker, para o
// visualizador local carregar botões e pastas do banco, como em homologação.
// Do site só faz GET (rota pública); só grava no container local abaixo. Pode
// rodar de novo: atualiza a mesma linha.
//
// Uso: node copiar_contexto_homologacao.mjs

import { execFileSync } from "node:child_process";

const ORIGEM = "https://homologa.idesp.sp.gov.br/visualizador/api/contexto/ge21-portal/default";
const CONTAINER_LOCAL = "postgresformulario-v11";

const resposta = await fetch(ORIGEM);
if (!resposta.ok) throw new Error(`Homologação respondeu ${resposta.status}`);
const c = await resposta.json();

const texto = (valor) => (valor === null || valor === undefined ? "NULL" : `'${String(valor).replace(/'/g, "''")}'`);
const logico = (valor) => (valor ? "true" : "false");

const sql = `
insert into context (id, changed_by, changed_by_name, created_by, created_by_name, creation,
  last_modification, application, color, context, def, description, favorite, title)
values (${texto(c.id)}, ${texto(c.changedBy)}, ${texto(c.changedByName)}, ${texto(c.createdBy)},
  ${texto(c.createdByName)}, ${texto(c.creation)}, ${texto(c.lastModification)}, ${texto(c.application)},
  ${texto(c.color)}, ${texto(c.context)}, ${logico(c.def)}, ${texto(c.description)}, ${logico(c.favorite)},
  ${texto(c.title)})
on conflict (id) do update set context = excluded.context, title = excluded.title,
  def = excluded.def, application = excluded.application,
  last_modification = excluded.last_modification;
select id, application, def, title, length(context::text) as tamanho from context;
`;

const saida = execFileSync(
  "docker",
  ["exec", "-i", CONTAINER_LOCAL, "sh", "-c", 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'],
  { input: sql, encoding: "utf8" }
);
console.log(saida);
