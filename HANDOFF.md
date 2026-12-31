# Passagem de trabalho — Fase 0.2 (Auditoria técnica e viabilidade)

## Resumo da fase 0.1 (histórico)

Codex preparou o fork [Luanda Online](https://github.com/DeodatoSebasti1/luanda-online) a partir de [Bogotown](https://github.com/juliannunezbarrero/bogotown) (`a9717f8c9bbb611c8793b37cdd2dc238a3fb2f50`), estabelecendo a documentação inicial em `develop` e os worktrees separados em `/Volumes/plugins/LuandaOnline/worktrees/codex` (`feature/codex-setup`) e `/Volumes/plugins/LuandaOnline/worktrees/antigravity` (`feature/antigravity-setup`).

## Entrega da fase 0.2 (Antigravity — Tarefa 05)

- **Tarefa:** 05 (Auditoria técnica, execução real, métricas de desempenho, inventário de funcionalidades e recursos, e preparação cartográfica para o Codex).
- **Branch:** `feature/antigravity-setup` (sincronizada com `origin/develop` em `f862bd1`).
- **Alterações efectuadas (apenas documentação; zero alterações no motor, mapa ou código do jogo):**
  - Criado `docs/FASE_0_2_AUDITORIA.md` com as 12 secções exigidas.
  - Actualizados `TASKS.md` (tarefa `03` e `05` concluídas; reserva libertada) e `HANDOFF.md`.
- **Sparse-checkout activo no worktree `antigravity`:** `dist`, `servidor`, `servidor-datos`, `source/probar` (evitou ~16,6 mil ficheiros fotográficos de `source/edificios_foto/` e `source/casas/`). Caches npm e `probar` concentrados em `/Volumes/plugins/LuandaOnline/temp/`.

## Verificações e resultados reais

- **Execução no navegador (`http://localhost:8000/?pruebas=1&diagnostico=1`):**
  - Arranque em `1.700 ms`, **0 erros de consola**, mapa 3D, protagonista, NPCs, veículos, condução (`E` + `WASD`), câmara (`C`), mapa (`G`) e menu de pausa/gráficos (`Esc`) validados.
  - **Desempenho real no MacBook Air M1 (8 GiB RAM, WebGL 2 · Metal, `1592×1624` DPR 2):**
    - `15–18 FPS` parado (`Alta` 17 FPS, `Equilibrada` 18 FPS, `Fluida` 16 FPS) e **`9–11 FPS` a conduzir** (cortes ≥100 ms subiram para 29–35, pico máximo `784 ms`, fio principal até `102,0 ms`).
    - `bogotown-diagnostico.json` (2.449 quadros): `P50 59,4 ms`, `P95 94,9 ms`, `P99 206,6 ms`, `1.764` picos ≥50 ms; `473/500` quadros lentos em `Dibujo` (`1,45–2,37 M` triângulos + `65k` raios por píxel + até 22 reflexos); JS Heap `586–670 MiB`; rede `20,68 MiB` nos primeiros 15 s e `56,33 MiB` na sessão completa (825 pedidos).
- **Testes automatizados (`source/probar.mjs` em Node `v24.15.0`):**
  - **17/18 testes centrais aprovados** em 1,8 min (`multijugador`, `nivelGrafico`, `movilidad`, `autos_reales`, `autos_gzip`, `personas_realistas`, `carga_personas`, `control_rides`, `idioma`, `minimapa`, `sedes`, `telefono`, `trabajos`, `reflejo_sereno`, `moviles`, `rutas_moviles`, `laminasTelefono`).
  - **1 falha esperada:** `prueba_al_dia.mjs` falhou porque o sparse-checkout omitiu subpastas de dados em `source/` cujos hashes `al_dia.mjs` valida. Nenhum teste foi alterado.
- **Espaço em disco medido:** `repository` 385 MiB + `worktrees/antigravity` 469 MiB (`dist/` 425 MiB, `node_modules/` 36 MiB, `source/` 7,1 MiB) + `temp/` 9,6 MiB em `/Volumes/plugins` (**107 GiB livres**); SSD interno `/` intacto (7,4 GiB livres — atenção ao pouco espaço interno).

## Decisões, bloqueios e próximos passos

- **Viabilidade:** Motor viável para Luanda Online (células 256 m, Rocketbox MIT confirmado em `dist/calle/gente/`, servidor Durable Objects leve em `servidor/src/plaza.js` para 50 jogadores/sala), **condicionada** a corrigir os perfis gráficos em `nivelGrafico.js` (reduzir `cargar`/`medio`/`fino`, DPR, reflexos e raios por píxel) e parametrizar origem/altitude (`2.550 m → 0 m`).
- **Bloqueios documentados:** A sandbox do navegador não permitiu `page.evaluate` (impedindo leitura directa de `UNMASKED_RENDERER_WEBGL` e `totalJSHeapSize`); memória GPU nativa estimada (não medida).
- **Próximo passo (Codex — Tarefa 04 / preparação Fase 0.3):** Ler `docs/FASE_0_2_AUDITORIA.md` (especialmente secções 8 e 12), validar requisitos do servidor e pipeline de geração de ~1 km² da Marginal de Luanda (OSM + Overture Maps + SRTM `S09E013.hgt.gz`), e consolidar a Tarefa 06 antes de solicitar autorização para a Fase 0.3.

## Fase 0.3 — Codex → Antigravity

Entrega em `origin/feature/codex-setup`, com a auditoria 934eafbd integrada. Consultar [relatório e capturas](docs/FASE_0_3_GEOGRAFIA.md). Depois de coordenar a integração no worktree próprio, incluir docs, dist e source/luanda no sparse checkout. Executar `/usr/bin/python3 source/luanda/verificar.py` e `/usr/bin/python3 source/luanda/servir.py`. Abrir http://127.0.0.1:8033/ e premir E antes de caminhar para testar o carro. Não é necessário regenerar dados nem instalar bibliotecas.

As 16 células carregaram e houve deslocamento a pé e de carro. O ensaio de colisões foi pontual. A baía ainda apresenta estruturas de Bogotá, o terreno é plano e o servidor local depende da versão do código original. Prioridade recomendada após autorização — isolar camadas por cidade e validar relevo. A optimização fica separada com o Antigravity. Nenhuma alteração em main ou dist. Construção definitiva suspensa.
