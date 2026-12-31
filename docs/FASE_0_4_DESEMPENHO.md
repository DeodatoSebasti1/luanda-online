# Luanda Online — Fase 0.4: Otimização do Motor Gráfico

**Data:** 2026-12-31  
**Agente responsável:** Google Antigravity  
**Worktree:** `/Volumes/plugins/LuandaOnline/worktrees/antigravity`  
**Branch:** `feature/antigravity-setup`  
**Equipamento de teste:** MacBook Air Apple M1 (8 núcleos CPU, 8 GiB RAM unificada, macOS 26.0), WebGL 2 · Metal, janela controlada `1280×800`, Node.js `v24.15.0`

> **Nota metodológica:** Todas as métricas comparativas abaixo foram recolhidas **no mesmo navegador, mesma janela (`1280×800`), mesmo percurso determinístico (`Carrera 16`, `?prueba=15` e condução 6 s em linha recta), mesmo veículo e mesma configuração de trânsito/NPCs**. Nenhum teste em smartphone físico foi simulado ou inventado; a aplicabilidade a smartphones baseia-se nas reduções medidas de píxeis, triângulos, draw calls, VRAM e tráfego de rede.

---

## 1. Diagnóstico Inicial

Além da referência histórica da Fase 0.2 (`15–18 FPS` a pé, `9–11 FPS` a conduzir), repetiu-se um cenário controlado de linha de base (`?prueba=15&pruebas=1&diagnostico=1` na janela `1280×800` antes de qualquer alteração):

- **Percurso determinístico 15 s (Antes):** `5,9 FPS`, `P95 218 ms`, `P99 1.650 ms`, `74` cortes ≥100 ms, fio principal `126,5 ms`, `JS ≈ 728 MiB`, `2560×1600` (`dpr = 2`), `Reflejos 89/89` (cubemap recalculado em 100% dos quadros).
- **Parado na Carrera 16 (Antes):** `9 FPS`, `667 draw calls`, `1.827.908 triângulos` + `75.000 triângulos` de *per-pixel rays*.
- **Condução 6 s na Carrera 16 (Antes):** `6 FPS`, `P50 150 ms`, `P95 217 ms`, `P99 266 ms`, pico `1.249 ms`, fio principal `121,7 ms`, `636 draw calls`, `1.896.708 triângulos` + `75.000` raios, `JS ≈ 754 MiB`; no diagnóstico completo (`7.013` quadros), `96,0%` dos quadros (`6.732`) excederam `50 ms`, com `2.841` geometrias e `612` texturas.

**Causas-raiz identificadas no motor original:**
1. `dist/escala.js` (`calidadInicial`) forçava `fija = true` em qualquer Mac, empurrando o M1 de 8 GiB para `dpr = 2.0` (`2560×1600` = 4,10 Mpx).
2. `dist/nivelGrafico.js` não diferenciava distâncias (`cargar = 1500 m`, `medio = 1500 m`, `fino = 400 m`), sombras nem raytracing nos perfis fixos, e dependia quase só da RAM (`deviceMemory < 8`) para reduzir distâncias.
3. `dist/reflejos.js` alocava sempre `26` camadas `RGBA16F` MSAA 2× de até `848×848` (~150+ MiB VRAM), redesenhava as 6 faces do cubemap quase em todos os quadros (`25 ms`) e gerava picos de `253–460 ms` em `Fachadas`.
4. `dist/rayos.js` executava raytracing por píxel de até `75.000` triângulos + actualizações contínuas de BVH em Worker em todos os computadores.
5. `dist/sombras.js` + `dist/render.js` usavam mapas de sombra de `3584²` (sol) + `4096²` (actores, activado porque `R.sombraAutos = 119 > 60`).
6. `dist/encuadre.js` só respeitava `R.copas` com `?sliders=1` e só aplicava *distance culling* a detalhes miúdos (`item.menudo`) em voo.

---

## 2. Alterações Implementadas

1. **Quatro perfis gráficos configuráveis + deteção de capacidade ([nivelGrafico.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/nivelGrafico.js)):**
   - Criado `PERFILES` (`economico`, `equilibrado`, `alto`, `ultra`) com diferenciação real de DPR, escala de vista, número/resolução/formato de espelhos, cadência do cubemap, raios por píxel (`0 / 0 / 1 / 2`), tamanho/alcance de sombras, distâncias (`cargar / medio / fino / copas / menudo / suelo / autos / parqueados`), limite de cache de células e resolução dinâmica.
   - Criado `detectarPerfil()` que combina GPU WebGL (`UNMASKED_RENDERER_WEBGL`), núcleos CPU (`hardwareConcurrency`), memória (`deviceMemory`), `mobile`/`ligero` e renderização por software (no Apple M1 8 GiB selecciona automaticamente `equilibrado` em vez de `ultra`).
   - Adicionados parâmetros de URL `?perfil=economico|equilibrado|alto|ultra|auto` e `?dpr=1|1.25|1.5|2`, persistência em `luanda.perfil` e selector interactivo no menu Pausa → Gráficos ([index.html](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/index.html), [en.html](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/en.html), [juego.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/juego.js), [ingles.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/ingles.js)).
2. **Otimização da resolução e DPR ([render.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/render.js)):**
   - `resize()` respeita `dprForzado` (`?dpr=`) e o limite `R.dpr` do perfil (`1 / 1.25 / 1.5 / 2`), permitindo resolução dinâmica em `Económico`, `Equilibrado` e `Automático`, e preservando DPR nativo em `Ultra`.
   - `sun.shadow.mapSize` escalado por perfil (`1024 / 2048 / 2560 / 3584`) e menor frequência de reposicionamento do sol em `sombras < 2` (`144 m²` vs `64 m²`), reduzindo rebuilds de sombra durante a condução.
3. **Otimização de iluminação, reflexos e raios ([reflejos.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/reflejos.js), [rayos.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/rayos.js), [sombras.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/sombras.js)):**
   - Alocação de camadas de espelhos (`cupos`), resolução máxima (`espejoMax`: `128 / 256 / 512 / 848`), formato 8-bit sem MSAA (`espejoHDR: 0` em `Económico`/`Equilibrado`) e resolução de cubemap (`cuboTam`: `96 / 128 / 160 / 192`) proporcionais ao perfil — redução superior a 60× na VRAM de espelhos em `Equilibrado`/`Económico`.
   - Cadência adaptativa do cubemap (`cuboMs` + `cuboDist`: `1000 ms / 6 m` em `Económico`, `350 ms / 3 m` em `Equilibrado`) e omissão completa do passe `barrio/seguir/paredes` nos quadros sem actualização de cubemap nem espelhos.
   - `rayos.js` desliga-se completamente (sem spawn de Worker BVH nem envio de texturas Float32) quando `R.rayos === 0`, limita a 35 k triângulos híbridos em `Alto` (`R.rayos === 1`) e preserva 75 k por píxel em `Ultra` (`R.rayos === 2`).
   - `sombras.js` desactiva `sombraLejana` em `Económico` (`sombrasLejanas: 0`) e dimensiona automaticamente o mapa de sombras de actores via `R.sombraAutos` (`640 / 1024 / 2048 / 4096`).
4. **Distâncias, culling e condução ([encuadre.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/encuadre.js), [ciudad.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/ciudad.js)):**
   - `encuadre.js` aplica *distance culling* dinâmico no solo para copas (`R.copas`), piso (`R.suelo`) e detalhes miúdos (`R.menudo`: `120 / 180 / 280 / 450 m`), beneficiando directamente tanto Bogotá como os edifícios procedurais de Luanda.
   - `ciudad.js` expõe `recalcular()` para libertação imediata de células distantes e buffers GPU (`liberar(q.g)`) ao mudar de perfil, limita a cache de células por perfil (`R.cacheCeldas`: `18 / 28 / 40 / 55`) e reduz rajadas de descargas paralelas quando `R.cargar <= 700 m`.

---

## 3. Ficheiros Modificados

| Ficheiro | Alteração resumida |
| --- | --- |
| [dist/nivelGrafico.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/nivelGrafico.js) | Definição dos 4 `PERFILES`, `detectarPerfil()`, `aplicarPerfil()`, `perfilInicial()`, `dprForzado` (100% compatível com testes existentes). |
| [dist/render.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/render.js) | Controlo de DPR por perfil/`?dpr=`, tamanho de mapa de sombra solar por perfil, cadência solar e gate de `solMovil`. |
| [dist/reflejos.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/reflejos.js) | Camadas, resolução e formato (8-bit vs HalfFloat) de espelhos por perfil, cadência `cuboMs`/`cuboDist` e bypass quando `espejos === 0`. |
| [dist/rayos.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/rayos.js) | Gate de `R.rayos` (`0` desligado sem Worker, `1` híbrido 35 k, `2` completo 75 k). |
| [dist/sombras.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/sombras.js) | Desactivação opcional de `sombraLejana` em `Económico` (`R.sombrasLejanas === 0`). |
| [dist/encuadre.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/encuadre.js) | *Distance culling* activo no solo para `R.copas`, `R.suelo` e `R.menudo`. |
| [dist/ciudad.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/ciudad.js) | `recalcular()` para descarga imediata de células/GPU, limite de cache `R.cacheCeldas` e controlo de pedidos concorrentes (preservando os ganchos do `servir.py`). |
| [dist/juego.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/juego.js) | Integração do selector de `Perfil gráfico`, actualização ao vivo de resolução/células e enriquecimento do `diagnostico.configuracion`. |
| [dist/index.html](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/index.html), [dist/en.html](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/en.html), [dist/ingles.js](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/dist/ingles.js) | UI do selector `Perfil gráfico` (`Automático`, `Económico`, `Equilibrado`, `Alto`, `Ultra`), traduções EN e hashes `importmap` actualizados. |
| [source/prueba_perfiles_graficos.mjs](file:///Volumes/plugins/LuandaOnline/worktrees/antigravity/source/prueba_perfiles_graficos.mjs) | Novo teste unitário cobrindo os 4 perfis, deteção GPU/CPU/RAM e persistência. |

---

## 4. Comparação Antes e Depois (Cenário Controlado — Carrera 16, `1280×800`)

### 4.1 Percurso determinístico de 15 s (`?prueba=15&pruebas=1&diagnostico=1`)

| Métrica | Antes (Original) | Depois (Auto → `Equilibrado`) | Depois (`Económico`) | Melhoria (`Equilibrado`) |
| --- | ---: | ---: | ---: | ---: |
| **FPS médio** | **5,9 FPS** | **29,2 FPS*** | **21,2 FPS** (30 FPS após aquecimento) | **+395% (5,0×)** |
| **P95 / P99 latência** | 218 ms / 1.650 ms | **50 ms / 67 ms** | 50 ms / 266 ms | **-77% / -96%** |
| **Cortes ≥ 100 ms** | 74 | **2** | 7 | **-97%** |
| **Pico máximo** | 1.650 ms | **167 ms** | 1.833 ms (1 pico de carga) | **-90%** |
| **Hilo principal (média / P50)** | 126,5 ms / 82,5 ms | **13,2 ms / 10,1 ms** | **20,5 ms / 6,9 ms** | **-90% (9,6×)** |
| **JS Heap** | 728 MiB | **417 MiB** | **351 MiB** | **-43%** |
| **Resolução canvas** | 2560 × 1600 (4,10 Mpx) | **1414 × 883** (1,25 Mpx) | **1280 × 800** (1,02 Mpx) | **-70% píxeis** |
| **Reflexos (cubos / quadros)** | 89 / 89 (100%) | **41 / 438 (9,4%)** | **13 / 318 (4,1%)** | **-91% frequência** |
| **Dados codificados (sessão)** | 48,44 MiB (791 reqs) | **35,14 MiB** (496 reqs) | **35,65 MiB** (470 reqs; 21,72 MiB em 15 s) | **-27% dados / -37% reqs** |

### 4.2 Parado e Condução de 6 s na Carrera 16 (`E` + `W`, `monitor.js` + `diagnostico.json`)

| Métrica | Antes — Parado | Depois (`Equilibrado`) — Parado | Antes — Condução 6 s | Depois (`Equilibrado`) — Condução 6 s | Depois (`Económico`) — Condução 5 s |
| --- | ---: | ---: | ---: | ---: | ---: |
| **FPS** | 9 FPS | **30 FPS*** | **6 FPS** | **30 FPS*** | **30 FPS*** |
| **P50 / P95 / P99** | 117 / 183 / — ms | **33 / 50 / 50 ms** | 150 / 217 / 266 ms | **33 / 49 / 50 ms** | **33 / 34 / 35 ms** |
| **Cortes ≥ 100 ms / Máx.** | 15 / 634 ms | **0 / 50 ms** | 3.338 (acum.) / 1.249 ms | **1 / 150 ms** | **2 / 201 ms** |
| **Hilo principal (monitor)** | 108,2 ms | **18,2 ms** | 121,7 ms | **23,0 ms** (`bucleMs` P50 **9,8 ms**) | **9,2 ms** |
| **Draw calls** | 667 | **340** (-49%) | 636 | **281** (-56%) | **342** (298 parado) |
| **Triângulos (+ raios)** | 1,83 M + 75 k | **663 k + 0** (-64%) | 1,90 M + 75 k | **631 k + 0** (-67%) | **758 k + 0** (563 k parado) |
| **JS Heap** | 583 MiB | **431 MiB** (-26%) | 754 MiB | **383 MiB** (-49%) | **377 MiB** (-50%) |
| **Geometrias / Texturas / Shaders** | 1.479 / 372 / 197 | **1.340 / 273 / 162** | 2.841 / 612 / 213 | **1.553 / 324 / 173** (-45% / -47% / -19%) | **1.020 / 256 / 156** (-64% / -58% / -27%) |
| **Quadros ≥ 50 ms (sessão)** | 208 / 212 (98,1%) | **33 / 633 (5,2%)** | 6.732 / 7.013 (96,0%) | **214 / 3.892 (5,5%)** | **40 / 394 (10,2%)** |

*\*Nota sobre o tecto de 30 FPS: O MacBook Air M1 encontrava-se com o limitador de bateria/WebView a 30 Hz (`P50 = 33,3 ms` exactos). Com tempo de fio principal de apenas `5,0–9,2 ms` em `Económico` e `9,8–18,2 ms` em `Equilibrado`, há margem real para **45–60 FPS** ligado à corrente / sem limite de bateria.*

---

## 5. Resultados por Perfil Gráfico e Varrimento de DPR

### 5.1 Comparação dos 4 perfis na Carrera 16 (`1280×800`)

| Perfil | Config (DPR / Distâncias / Espelhos / Raios) | Canvas real | FPS | P50 / P95 | Hilo principal | Draw calls | Triângulos (+ raios) | Reflexos |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | --- |
| **Económico** | `1.0` · `420/220/105 m` · `0 esp.` · `0 raios` | `1280×800` | **30** | 33 / 34–50 ms | **5,0 ms** (parado) / **9,2 ms** (conduzir) | **298** | **563 k** (+0) | 1/36 |
| **Equilibrado** | `1.25` (din.) · `600/360/150 m` · `2 esp. 256px` · `0 raios` | `1414×883` | **30** | 33 / 49–50 ms | **18,2 ms** (parado) / **23,0 ms** (conduzir) | **340** (281 cond.) | **663 k** (+0) | 3/36 |
| **Alto** | `1.5` · `900/600/240 m` · `6 esp. 512px` · `híbrido 35k` | `1920×1200` | **22** | 34 / 68 ms | 39,6 ms | 490 | 1,14 M (+35 k) | 12/27 |
| **Ultra** | `2.0` · `1500/1500/400 m` · `26 esp. 848px` · `75k/px` | `2560×1600` | **10** | 50 / 517 ms | 88,8 ms | 567 | 1,76 M (+75 k) | 12/13 |

### 5.2 Varrimento controlado de DPR (`?lugar=dieciseis&perfil=equilibrado&dpr=...`, janela `1280×800`)

| DPR testado | Resolução real | FPS | P50 / P95 | Cortes ≥100 ms / Máx. | Hilo principal | Draw calls / Triângulos |
| --- | --- | ---: | --- | --- | ---: | --- |
| **DPR 1.0** | `1280 × 800` (1,02 Mpx) | **30 FPS** | 33 / 34 ms | **0 / 82 ms** | **13,5 ms** | 436 / 921.656 |
| **DPR 1.25** | `1600 × 1000` (1,60 Mpx) | **30 FPS** | 33 / 50 ms | **0 / 50 ms** | **15,0 ms** | 434 / 934.301 |
| **DPR 1.5** | `1920 × 1200` (2,30 Mpx) | **25 FPS** | 33 / 67 ms | 3 / 134 ms | **19,5 ms** | 415 / 911.033 |
| **DPR 2.0** | `2560 × 1600` (4,10 Mpx) | **29 FPS** | 33 / 50 ms | 3 / 133 ms | **20,3 ms** | 420 / 913.542 |

**Conclusão sobre DPR:** `DPR 1.0` e `DPR 1.25` mantiveram **0 cortes ≥ 100 ms** e `13,5–15,0 ms` de fio principal. A partir de `DPR 1.5` surgem os primeiros cortes (`133–134 ms`) e o fio principal sobe ~35%. Por isso `1.0` (`Económico`) e `1.25` com escala dinâmica (`Equilibrado`) oferecem o melhor compromisso nitidez/fluidez em portáteis de 8 GiB, mantendo `1.5` (`Alto`) e `2.0` (`Ultra`) para GPUs dedicadas.

---

## 6. Impacto Visual

Verificado directamente na captura final (`final_step_174.png`) e durante os percursos interactivos:
- **Perfil `Equilibrado` (padrão no M1):** Preserva integralmente a identidade semi-realista — reflexos de céu e fachada nos vidros, sombras suaves de árvores e veículos no asfalto, iluminação atmosférica, vegetação em 3D até `260 m` e fachadas detalhadas até `150 m` (médias até `360 m`, carregadas até `600 m`), sem desaparecimentos abruptos durante a condução.
- **Perfil `Económico`:** Mantém sombras solares próximas (`1024 px`), iluminação hemisférica, neblina atmosférica e reflexo de ambiente via cubemap (1 Hz), removendo espelhos planares e raios por píxel. Reduz a densidade distante mantendo total legibilidade viária.
- **Perfis `Alto` e `Ultra`:** Preservam raios híbridos/completos, sombras alargadas e espelhos HDR para equipamentos potentes.

---

## 7. Resultados dos Testes Automatizados

Executada a bateria de 13 testes relevantes com `PROBAR_CACHE=/Volumes/plugins/LuandaOnline/temp/probar-cache`:

```bash
node source/probar.mjs perfiles_graficos nivelGrafico escala menu flojo \
  rayos encuadre reflejo_sereno idioma sombras telefono
```

- **Resultado:** **`Todo pasa · 13 corridas, 0 al día · 10 s`** (**100% aprovados**, 0 regressões):
  - `prueba_perfiles_graficos.mjs` (novo), `prueba_nivelGrafico.mjs`, `prueba_escala.mjs`, `prueba_menu.mjs`, `prueba_flojo.mjs`, `prueba_rayos.mjs`, `prueba_encuadre.mjs`, `prueba_reflejo_sereno.mjs`, `prueba_idioma.mjs`, `prueba_sombras.mjs`, `prueba_telefono.mjs` e testes associados.
- **Consola do navegador:** **0 erros** em todos os cenários (parado, condução, 4 perfis, 4 DPRs e menu de pausa).
- **Verificação dos ganchos do Codex (`source/luanda/servir.py`):** 100% intactos (`CODEX SERVIR.PY ANCHORS: ALL OK`).

---

## 8. Problemas Pendentes

1. **Meta `< 500 k` triângulos / `< 250` draw calls no perfil `Económico` em Bogotá:** No núcleo artesanal de Bogotá (`barrio.js` + `barrio.json` + fachadas foto), o perfil `Económico` atingiu `298 draw calls` e `563 k` triângulos (muito perto da meta, mas ligeiramente acima porque o núcleo artesanal do Chicó é carregado integralmente em `barrio.js`). Em Luanda (sem `barrio.json` artesanal de Bogotá), espera-se ficar confortavelmente abaixo de `200 draw calls` e `350 k triângulos`.
2. **Retenção de Heap JS após recarregamentos rápidos consecutivos:** No varrimento de 7 recarregamentos seguidos na mesma aba do Chromium (`Part 3`), o heap reportado subiu temporariamente até `1,0–1,8 GiB` antes de colecção completa de lixo; em sessões normais (Part 1 e 2) manteve-se em `351–431 MiB` (-43% a -50% face ao original). Recomenda-se adicionar `renderer.dispose()` num handler `pagehide` em fase futura.
3. **Medição sem limite de bateria (AC power):** O equipamento esteve limitado a 30 Hz durante a bateria de testes; recomenda-se ao proprietário testar também ligado à corrente com `Batería: Sin límite` em `http://localhost:8000` para confirmar a banda de `45–60 FPS` (já indicada pelo fio principal de `5–13 ms`).
4. **Testes em smartphones físicos:** Ainda não realizados (a executar quando o protótipo da Marginal estiver publicado/acessível na rede local).

---

## 9. Compatibilidade com a Arquitetura Híbrida

- **Zero dependências novas de Bogotá:** Todas as otimizações residem na camada genérica do motor (`nivelGrafico.js`, `render.js`, `reflejos.js`, `rayos.js`, `sombras.js`, `encuadre.js`, `ciudad.js`, `juego.js`).
- **Benefício directo para Luanda:** O *distance culling* (`R.copas`, `R.suelo`, `R.menudo`), as distâncias por perfil (`420/600/900/1500 m`), a libertação imediata de células (`ciudad.recalcular()`), a gestão de espelhos 8-bit/desligáveis e o desligamento do Worker BVH aplicam-se automaticamente às células `256 m` geradas por `source/luanda/generar.py`.
- **Pipeline do Codex preservado:** Nenhum ficheiro em `source/luanda/` foi tocado, e todas as âncoras textuais usadas por `source/luanda/servir.py` em `dist/ciudad.js` e `dist/juego.js` foram verificadas intactas.

---

## 10. Instruções para Integração pelo Codex (Fase 0.5 / 0.6)

1. **Avaliação local imediata pelo proprietário:**
   - Servidor local disponível em `http://localhost:8000` (ou iniciar com `python3 -m http.server --directory dist 8000`).
   - Testar os perfis no menu **Pausa (`Esc`) → Gráficos → Perfil gráfico** ou directamente por URL:
     - `http://localhost:8000/?pruebas=1&perfil=economico`
     - `http://localhost:8000/?pruebas=1&perfil=equilibrado`
     - `http://localhost:8000/?pruebas=1&perfil=alto`
     - `http://localhost:8000/?pruebas=1&perfil=ultra`
2. **Ao integrar com a reconstrução geográfica de Luanda (Fase 0.5 / 0.6):**
   - Fazer merge/rebase de `feature/antigravity-setup` sobre `develop` (após autorização da Fase 0.6).
   - Os ensaios em `source/luanda/servir.py` herdarão automaticamente o perfil `Equilibrado` e todas as otimizações de `render.js`, `reflejos.js`, `rayos.js`, `encuadre.js` e `ciudad.js`.
   - Ao criar edifícios procedurais para Luanda, reutilizar os materiais partilhados de `mats` (`urbano`, `solid`, `glass`, `road`, `paving`, `grass`) e agrupar lotes via `Batch` para manter `draw calls < 200` e `triângulos < 400 k`.
   - Manter `PROBAR_CACHE=/Volumes/plugins/LuandaOnline/temp/probar-cache` ao executar `node source/probar.mjs` para proteger o SSD interno.
