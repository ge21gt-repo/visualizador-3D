/**
 * Caminho em que a aplicação é servida (ex.: "/mapas3d"). Vem do `base` do Vite
 * (vite.config.ts, ou `--base` na linha de comando do Dockerfile), que o expõe em
 * `import.meta.env.BASE_URL` com a barra final; aqui sem ela.
 */
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");
