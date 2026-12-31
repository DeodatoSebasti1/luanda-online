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

# Passagem de trabalho — Fase 0.4 (Otimização do motor gráfico)

## Histórico recente
- **Fase 0.1 (Codex):** Infraestrutura do fork, remotes e worktrees (`f862bd1`).
- **Fase 0.2 (Antigravity):** Auditoria técnica e viabilidade (`docs/FASE_0_2_AUDITORIA.md`, `934eafbd`).
- **Fase 0.3 (Codex):** Ensaio geográfico da Marginal de Luanda em `origin/feature/codex-setup` (`docs/FASE_0_3_GEOGRAFIA.md`, `8e5cb1d5`).

## Entrega da Fase 0.4 (Antigravity — Tarefa 07)

- **Branch:** `feature/antigravity-setup` (sincronizada em `origin`; zero alterações em `main` ou `source/luanda/`).
- **Relatório completo:** `docs/FASE_0_4_DESEMPENHO.md`.
- **Ficheiros modificados:**
  - Motor genérico: `dist/nivelGrafico.js`, `dist/render.js`, `dist/reflejos.js`, `dist/rayos.js`, `dist/sombras.js`, `dist/encuadre.js`, `dist/ciudad.js`, `dist/juego.js`, `dist/index.html`, `dist/en.html`, `dist/ingles.js`.
  - Testes: novo `source/prueba_perfiles_graficos.mjs`.
  - Documentação: `docs/FASE_0_4_DESEMPENHO.md`, `TASKS.md`, `HANDOFF.md`.

### Resultados reais medidos (MacBook Air M1 8 GiB, janela `1280×800`, Carrera 16)
- **Percurso determinístico 15 s (`?prueba=15`):** `5,9 FPS → 29,2 FPS` (**5,0×**), fio principal `126,5 ms → 13,2 ms`, `P95 218 → 50 ms`, `P99 1.650 → 67 ms`, cortes ≥100 ms `74 → 2`, JS Heap `728 → 417 MiB`, píxeis `-70%` (`2560×1600 → 1414×883`), cubemap `89/89 → 41/438`.
- **Condução 6 s:** `6 FPS → 30 FPS` (tecto de 30 Hz em bateria), fio principal `121,7 → 23,0 ms` (`9,2 ms` em `Económico`), draw calls `636 → 281` (`-56%`), triângulos `1,90 M + 75 k raios → 631 k + 0` (`-67%`), pico máximo `1.249 → 150 ms`, JS Heap `754 → 383 MiB` (`-49%`), quadros ≥50 ms na sessão `96,0% → 5,5%`.
- **4 perfis funcionais (`Económico`, `Equilibrado`, `Alto`, `Ultra` + `Automático`):** seleccionáveis no menu **Pausa → Gráficos → Perfil gráfico** ou por `?perfil=...` e `?dpr=1|1.25|1.5|2`.
- **Testes automatizados:** `13/13` aprovados (`source/probar.mjs` em 10 s), **0 erros de consola** e **100% dos ganchos do `source/luanda/servir.py` preservados**.

### Versão local para avaliação visual
- Servidor HTTP activo em `http://localhost:8000` (a servir `dist/`).
- URLs directas úteis:
  - `http://localhost:8000/?pruebas=1` (Auto → `Equilibrado` no M1)
  - `http://localhost:8000/?pruebas=1&perfil=economico`
  - `http://localhost:8000/?pruebas=1&perfil=alto`
  - `http://localhost:8000/?pruebas=1&perfil=ultra`

### Retoma segura para o Codex (Fase 0.5 / Fase 0.6)
- Nenhuma dependência de Bogotá foi adicionada. Todos os ganhos de culling, perfis, espelhos, raios e `ciudad.recalcular()` funcionam directamente com células `256 m` de Luanda.
- O Codex pode continuar a Fase 0.5 em `worktrees/codex` (`feature/codex-setup`) sem conflitos em `source/luanda/`. Na Fase 0.6 (após autorização), integrar `feature/antigravity-setup` e `feature/codex-setup` em `develop`.
- Atenção ao espaço no SSD interno (7,4 GiB livres): manter sempre `npm_config_cache` e `PROBAR_CACHE` em `/Volumes/plugins/LuandaOnline/temp/`.

## Fase 0.5

Autorizada a integração em feature/codex-setup. As instruções de espera anteriores ficam como histórico.

Integração 47f72559. O novo arranque usa source/luanda/servidor.py na porta 8000, separado do ensaio histórico da fase 0.3. Não servir a raiz do repositório. O modo Luanda usa os módulos partilhados de dist sem o arranque de Bogotá.

## Entrega 0.5 — estado actual

Ler [relatório](docs/FASE_0_5_ARQUITETURA_HIBRIDA.md) e TASKS antes de editar. A branch feature/codex-setup contém a fase 0.4 e a Marginal. A branch do Antigravity não foi alterada. O servidor local usa `/usr/bin/python3 source/luanda/servidor.py` no worktree do Codex. Confirmar a aplicação na porta 8000 antes de iniciar outro servidor. Os dados já estão versionados. O fornecedor regional dispensa os mapas de Bogotá.

Os testes do Chrome passaram nos cinco modos após corrigir o shader do Económico. Os ensaios são individuais e curtos. Não extrapolar para salas, trânsito ou dispositivos móveis. A verificação global de derivados de Bogotá continua pendente. Prioridades propostas para o Antigravity após autorização — Safari e perda de contexto, estabilidade prolongada, perfis em Retina, transições entre células e inclinações. Não iniciar a fase 0.6 nem expandir o mapa sem autorização.

# Passagem de trabalho — Fase 0.6 (Integração, estabilidade e validação técnica)

## Entrega da Fase 0.6 (Antigravity — Tarefa 09)

- **Branch:** `feature/antigravity-setup` (integrou `origin/feature/codex-setup` `dfeef1ad` por fast-forward; zero alterações em `main` nem nos binários geográficos de `source/luanda/celdas/`).
- **Relatório completo:** [docs/FASE_0_6_VALIDACAO.md](docs/FASE_0_6_VALIDACAO.md) e captura tátil [docs/fase_0_6/mobile_paisagem.jpg](docs/fase_0_6/mobile_paisagem.jpg).
- **Ficheiros modificados / adicionados:**
  - Compatibilidade Safari WebGL2 (ANGLE/Metal) e modo seguro: `dist/soloProfundidad.js`, `dist/sombras.js`, `dist/posproceso.js`, `dist/profundidad.js`, `dist/film.js`, `dist/reflejos.js`, mais hashes actualizados em `dist/index.html` e `dist/en.html`.
  - Arranque Luanda, DPR, recuperação WebGL in-place, câmara `C`, UI tátil e LAN: `source/luanda/inicio.js`, `source/luanda/luanda.html`, `source/luanda/servidor.py` (opção `--lan`), `source/luanda/carga.js` (cenário de carga exclusivamente opt-in via `?carga=`, inactivo no jogo normal).
  - Regressão de testes: `source/prueba_telefono.mjs` (`region = null` no stub isolado).
  - Coordenação: `docs/FASE_0_6_VALIDACAO.md`, `TASKS.md`, `HANDOFF.md`.

### Resultados principais validados
- **Chrome Retina (`1024 × 640`, `deviceScaleFactor: 2`):** DPR corrigido em `Alto` (`1,5×`, `60,0 FPS`) e `Ultra` (`2,0×`, `37,9 FPS`); `Económico` `60,5 FPS`; `Equilibrado` `60,2 FPS`; `?safari=1` `60,1–60,5 FPS` com `-22 a -27 MiB` de heap; `0` erros.
- **Recuperação WebGL (`WEBGL_lose_context` → `restoreContext()`):** pausa `draw()` sem erros e recupera in-place a `60,4 FPS` (`0` cortes ≥100 ms).
- **Estabilidade prolongada (60 s em `Equilibrado` Retina):** `0` erros, `0` perdas de contexto, `0` cortes ≥100 ms, geometrias estáveis (`90 → 138 → 77 → 96`) ao descarregar/recarregar células (`16 → 12 → 16`); condução estável em `36–38 FPS`.
- **Colisões e terreno:** baía bloqueada em `5/5` pontos (pedestre e carro), BNA bloqueado, limites exteriores `3/3`, degrau máximo entre células `0,076 m`, inclinação máxima `14,9%`, `27/27` árvores com colisão; `0/49` postes de sinalização com colisão (registado como pendência).
- **Carga simulada local (`?carga=`, inactivo por omissão):** `v50` (`38,9 FPS`, `0` cortes após carga), `p50` (`36,5 FPS`, `0` cortes, `+90` texturas), `mix` 40 entidades (`35,3 FPS`). Pico de `1 916 ms` em `v25` evidencia necessidade de instanciação faseada antes do trânsito real.
- **Testes automatizados:** `verificar.py` OK, `prueba_region.mjs` OK, `versionar_modulos.py --revisar` OK, **`17/17` testes em `source/probar.mjs` aprovados em `13 s`**.

### Servidor LAN para validação manual (Safari macOS e iPhone 14 Pro)
- Servidor do worktree `antigravity` preparado na porta `8060` (para não colidir com a porta `8000` do Codex):
  `/usr/bin/python3 source/luanda/servidor.py 8060 --lan` → `http://192.168.1.191:8060/` (LAN) e `http://127.0.0.1:8060/` (local).
- Limitação documentada: `safaridriver` (remote automation desactivada) e WebKit Playwright (`SIGSEGV` no macOS 26.0) impediram teste automatizado no Safari nativo; aguarda verificação manual rápida pelo proprietário no Safari do Mac e no iPhone 14 Pro.

### Próximos passos (após autorização para a Fase 0.7)
- Sincronizar `feature/codex-setup` com `origin/feature/antigravity-setup` antes de iniciar a Fase 0.7 (inventário e selecção de recursos angolanos / decisão sobre colisão dos postes e instanciação faseada).
- Manter caches pesados em `/Volumes/plugins/LuandaOnline/temp/` (SSD interno `/` com ~7,4 GiB livres).
