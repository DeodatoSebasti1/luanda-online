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
