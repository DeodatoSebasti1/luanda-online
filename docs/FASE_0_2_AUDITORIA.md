# Luanda Online — Fase 0.2: Auditoria Técnica e Testes de Viabilidade

**Data da auditoria:** 2026-12-31  
**Agente responsável:** Google Antigravity  
**Worktree:** `/Volumes/plugins/LuandaOnline/worktrees/antigravity`  
**Branch:** `feature/antigravity-setup` (base sincronizada com `origin/develop` em `f862bd1`, originada de Bogotown `a9717f8` / `V8.0.103`)  
**Equipamento de referência medido:** MacBook Air Apple M1 (8 núcleos CPU, 8 GiB RAM, macOS 26.0 / Build `25A354`), Node.js `v24.15.0`, npm `11.12.1`, Python `3.15.2`

> **Nota metodológica:** Todas as medições de desempenho, rede, testes e espaço em disco abaixo provêm de execução real neste equipamento. Onde existiu limitação técnica da sandbox do navegador ou escopo parcial do sparse-checkout, o bloqueio está documentado explicitamente e distinguido de qualquer estimativa.

---

## 1. Resultado da Execução do Jogo

### Requisitos e preparação
- **Motor:** JavaScript ES Modules nativo + Three.js `0.178.0`, sem framework nem passo de build (`dist/` é o código-fonte do jogo).
- **Disponibilização via sparse-checkout (modo cone):**
  - `git sparse-checkout add dist servidor servidor-datos` (13.114 ficheiros, ~40 s).
  - `git sparse-checkout add source/probar` (794 ficheiros na raiz de `source/` + `source/probar/registrar.mjs`, apenas 2,20 MiB transferidos, evitando descarregar os ~16.614 ficheiros fotográficos de `source/edificios_foto/` e `source/casas/`).
- **Servidor local:** `python3 -m http.server --directory dist 8000` (HTTP 200 OK em `http://localhost:8000`).

### Verificação funcional no navegador (`http://localhost:8000/?pruebas=1&diagnostico=1`)
- **Arranque:** Carregamento inicial da página em `1.700 ms` (`200 OK`), ecrã de capa `"Loading Bogotown…"` → `"Preparing the view…"` com transição automática para a cidade 3D na Carrera 12 (sem botão intermediário de "Jugar").
- **Erros de consola / exceções não tratadas:** **0 erros** registados durante toda a sessão.
- **Mapa 3D:** Carregou correctamente — asfalto com fissuras, passeios, fachadas comerciais (`Watakushi`, `AMERICAN EAGLE OUTFITTERS`, `BBC CERVECERIA`), árvores, postes/fios, montanhas de fundo e céu.
- **Personagem e NPCs:** Protagonista em 3.ª pessoa visível e responsivo; múltiplos peões a caminhar nos passeios, motoqueiro de entregas (`Koppi`) e condutores nos carros.
- **Veículos e condução:** Desportivo vermelho (`KRY-416`) estacionado à frente do ponto de aparição com aviso `E Get in the car`, além de tráfego variado (sedans, hatchbacks, SUV, táxis amarelos, moto). Premir `E` entrou no veículo, activou velocímetro (`0 KM/H`) e aviso de trabalho (`Rideshare driver · K to work`); condução com `W/A/S/D` funcionou ao longo da Carrera 12 até à Calle 84A.
- **Controlos e interface:** `W/A/S/D` (andar/conduzir), `Shift` (correr), `Space` (saltar), `C` (alternar câmara 3.ª/1.ª pessoa), `G` (mapa interactivo de Bogotá com 48 destinos, busca e alternância Mapa/Foto Chicó), `Esc` (menu de pausa e gráficos), `I` (monitor de desempenho com `?pruebas=1`, requer foco no canvas).

---

## 2. Resultados dos Testes Automatizados

### Instalação de dependências
- Executado `npm ci --cache /Volumes/plugins/LuandaOnline/temp/npm-cache` (12 pacotes instalados em `node_modules/` no volume externo em 16 s; 0 B gravados no cache `~/.npm` do SSD interno).
- Total de ficheiros `source/prueba_*.mjs` no repositório: **564 testes**. Conforme `AGENTS.md`, não se executou `--todo` sobre os 564 testes (que exigiria descarregar subpastas pesadas de `source/` e consumir dezenas de minutos).

### Bateria executada (18 testes centrais do motor)
Comando executado (com cache no volume externo `PROBAR_CACHE=/Volumes/plugins/LuandaOnline/temp/probar-cache`):

```bash
PROBAR_CACHE=/Volumes/plugins/LuandaOnline/temp/probar-cache \
node source/probar.mjs al_dia multijugador nivelGrafico movilidad autos_reales \
  autos_gzip personas_realistas carga_personas control_rides idioma minimapa \
  sedes telefono trabajos reflejo_sereno moviles
```

- **Resultado global:** **17 aprovados / 1 falhado** em **1,8 min** (6 carriles paralelos, Node.js `v24.15.0`).

| Teste (`source/prueba_*.mjs`) | Estado | Tempo parede (ms) | Tempo CPU (ms) | Observações |
| --- | --- | ---: | ---: | --- |
| `al_dia` | **FALHOU** | 30.470 | 8.539 | Ver nota abaixo (efeito do sparse-checkout) |
| `autos_gzip` | Passou | 16.646 | 5.481 | Integridade gzip dos modelos de veículos |
| `autos_reales` | Passou | 32.564 | 9.234 | Geometrias/perfis dos veículos 3D |
| `carga_personas` | Passou | 11.291 | 2.294 | Carregamento de personagens |
| `control_rides` | Passou | 475 | 126 | Controlo de motos/bicicletas |
| `idioma` | Passou | 11.515 | 741 | Traduções `tr()` / `ingles.js` |
| `laminasTelefono` | Passou | 5.649 | 635 | Texturas leves para telemóvel |
| `minimapa` | Passou | 3.566 | 191 | Projecção e render do minimapa |
| `moviles` | Passou | 3.306 | 224 | Entidades móveis |
| `movilidad` | Passou | 21.930 | 7.212 | Interacção veículos/trânsito |
| `multijugador` | Passou | 5.929 | 1.247 | Protocolo cliente + `servidor/src/plaza.js` |
| `nivelGrafico` | Passou | 809 | 177 | Degraus de qualidade e escalonamento |
| `personas_realistas` | Passou | 5.165 | 852 | Modelos realistas Rocketbox em `dist/calle/gente/` |
| `reflejo_sereno` | Passou | 3.453 | 662 | Controlo de reflexos por distância |
| `rutas_moviles` | Passou | 55.133 | 16.430 | Aviso do corredor: CPU > 10 s (16 s) |
| `sedes` | Passou | 16.919 | 6.146 | Registo de módulos de lugares por célula |
| `telefono` | Passou | 34.370 | 2.602 | Detecção móvel / pouca memória |
| `trabajos` | Passou | 1.756 | 289 | Sistema de empregos (táxi, app, entregas, ambulância) |

- **Causa exacta da falha em `prueba_al_dia.mjs`:** O verificador calcula hashes de subpastas de dados em `source/` (rejas/muros, vias/zonas, siluetas, cerros, mariposa, copas lejanas) que não foram descarregadas pelo sparse-checkout (`source/predios/`, `source/urbana/`, etc.), reportando *"cambiaron sus datos"*. Nenhuma funcionalidade nem teste foi alterado.
- **Testes não executados (documentação de escopo):** Não foi executado `source/revisar_velocidad.mjs` (compara `HEAD` contra `origin/main` durante ~5 min, sendo `dist/` idêntico à base nesta fase) nem os restantes ~546 testes específicos de bairros/edifícios de Bogotá.

---

## 3. Métricas Reais de Desempenho

Todas as métricas abaixo são **medições reais** obtidas no Apple M1 (8 GiB RAM, WebGL 2 sobre Metal, viewport `796×812`, canvas Retina `1592×1624` com `dpr = 2`) através do monitor interno `dist/monitor.js` (`Tecla I`) e do relatório descarregado por `?diagnostico=1` (`bogotown-diagnostico.json`, **2.449 quadros** registados).

### 3.1 Resumo global da sessão (`bogotown-diagnostico.json` — medição real)

| Métrica | Valor real medido | Origem |
| --- | --- | --- |
| Quadros totais medidos | **2.449 quadros** | `bogotown-diagnostico.json` |
| Tempo de quadro P50 / P95 / P99 | **59,4 ms** (~16,8 FPS) / **94,9 ms** / **206,6 ms** | `bogotown-diagnostico.json` |
| Picos de quadro ≥ 50 ms | **1.764 picos** (72% dos quadros) | `bogotown-diagnostico.json` |
| Hilo principal (`bucleMs`) P50 / P95 / P99 | **40,4 ms** / **70,4 ms** / **104,5 ms** | `bogotown-diagnostico.json` |
| Tempo de navegação inicial (`page.goto`) | **1.700 ms** (capa pronta) | Navegador |
| Dados transferidos (primeiros 15 s) | **20,68 MiB** (`20,57 MiB` encoded, **367 pedidos**) | `PerformanceResourceTiming` em `diagnostico.json` |
| Dados transferidos (sessão completa ~4,3 min) | **56,33 MiB** (`56,94 MiB` encoded, **825 pedidos**) | `PerformanceResourceTiming` em `diagnostico.json` |
| Repartição de rede por tipo (sessão completa) | `.bin` **28,07 MiB** (385), `.webp` **18,34 MiB** (50), `.js` **9,70 MiB** (345), `.mp3` **0,48 MiB** (2), `.json` **0,35 MiB** (43) | `bogotown-diagnostico.json` |
| Heap JS (`performance.memory.usedJSHeapSize`) | **586 – 670 MiB** (`649 MiB` no final) | `dist/monitor.js` |
| Recursos WebGL carregados (fim de sessão) | **1.673 geometrias**, **479 texturas**, **239 programas shader** | `bogotown-diagnostico.json` |

### 3.2 Leituras por estado de jogo e por nível gráfico (`dist/monitor.js` — medições reais)

| Cenário / Nível gráfico | FPS | P50 / P95 (ms) | Cortes ≥100 ms / Máx. | Hilo principal | JS Heap | Draw calls | Triângulos (Vista + Rayos) | Reflexos |
| --- | ---: | --- | --- | ---: | ---: | ---: | --- | --- |
| **Automática (padrão, parado a pé)** | **15–16** | 67 / 68–84 ms | 4 / 116 ms | 35,6–41,1 ms | 606–616 MiB | 571–580 | 1,72–1,74 M + 63,1 k | 18–20 |
| **Automática (a andar / câmara `C`)** | **13** | 83 / 84 ms (P99 151) | 10 / 417 ms | 54,9 ms | 624 MiB | 582 | 1,87 M + 63,1 k | 16/16 |
| **Entrar no carro (`E`)** | **9** | 100 / 233 ms | 9 / 499 ms | 89,5 ms | 586 MiB | 686 | 2,13 M + 63,1 k | 11/11 |
| **Condução (~5 s, Carrera 12 → Cl. 84A)** | **9–11** | 83–99 / 117–400 ms | **29–35** / **784 ms** | **74,8–102,0 ms** | 597 MiB | 484–507 | 1,45–1,72 M + 62,7–65,2 k | 11–14 |
| **Alta (`alta`, parado)** | **17** | 66 / 68 ms | 2 / 233 ms | 21,5 ms | 629 MiB | 513 | 1,70 M + 65,2 k | 21/21 |
| **Equilibrada (`equilibrada`, parado)** | **18** | 50 / 68 ms | 6 / 7.301 ms* | 28,9 ms | 652 MiB | 525 | 1,82 M + 65,1 k | 22/22 |
| **Fluida (`fluida`, parado)** | **16** | 33 / 301 ms | 4 / 301 ms | 19,1 ms | 616 MiB | 581 | 1,96 M + 65,1 k | 17/19 |

*\*Nota: O pico `7.301 ms` em `Equilibrada` ocorreu na retoma após pausa/troca de qualidade. Nos testes em janela final (`final_step_34.png`), com a câmara orientada para o trânsito da Carrera 12, a vista atingiu `741 draw calls` e `2.365.893 triângulos` (`18 FPS`, `JS ≈ 649 MiB`).*

### 3.3 Limitações de medição (transparência)
- **Utilização total de CPU do sistema (%) e RAM total do processo Chromium/GPU:** Não foi possível medir a memória VRAM/GPU nativa nem `performance.memory.totalJSHeapSize` / `UNMASKED_RENDERER_WEBGL` via JS arbitrário porque a sandbox do navegador bloqueia `page.evaluate`. As métricas reais de CPU da thread principal (`bucleMs` e `Long Animation Frames`) e de heap JS (`usedJSHeapSize`) foram obtidas directamente através dos instrumentos nativos do jogo (`monitor.js` e `diagnostico.json`).
- **Estimativa de memória GPU (não medida directamente):** Segundo comentários de medição em `dist/nivelGrafico.js` e `dist/modelosPersonas.js`, cada quarteirão completo ocupa ~15 MiB e cada textura de pessoa realista ~5,6 MiB (~145 MiB para 26 modelos), pelo que com 1.673 geometrias, 479 texturas e framebuffer Retina `1592×1624`, estima-se que o consumo total do processo do navegador + GPU (memória unificada no M1 de 8 GiB) se situe entre **1,2 e 2,0 GiB** (**estimativa**, não medição directa).

### 3.4 Principais causas de lentidão (com evidência de `bogotown-diagnostico.json`)
1. **Desenho principal (`Dibujo`) domina 473 de 500 quadros lentos (94,6%):** `Vista` consome até `53,9 ms` e `Lista y atributos` até `10,1 ms`, impulsionados por **1,45–2,37 milhões de triângulos**, **484–741 draw calls**, **raytracing por píxel (`Per-pixel rays · 65k triângulos`)** e resolução Retina `dpr = 2` (`1592×1624`).
2. **Reflexos planares e cubemap (`Reflejos`) dominam 20 de 500 quadros lentos:** Chegam a consumir **51,1 ms num único quadro** (`Cubo` 11,1–14,6 ms + `Fachadas` até 34 ms), mantendo até **22 reflexos activos**.
3. **Interrupções durante a condução (`Cuadras` + `entreCuadros`):** Ao conduzir, os cortes ≥100 ms saltaram de `10` para `29–35`, `P95` subiu para `400 ms`, o máximo atingiu **`784 ms`** e o fio principal chegou a **`102,0 ms`**. O registo de sectores mostra `143 pedido`, `135 archivo`, `27 construcción` e **`8 tiempo agotado`** (timeouts de construção de células), acompanhados por esperas GPU `entreCuadros` de `56–80 ms`. Nos `Long Animation Frames` (250 amostras), `/juego.js` acumulou `9.750,6 ms`.
4. **Os perfis gráficos (`Equilibrada` / `Fluida`) quase não aumentam o FPS no M1 de 8 GiB:** Em `dist/nivelGrafico.js`, `corto` só activa quando `deviceMemory < 8` ou móvel. Como o Mac M1 tem 8 GiB, mantém `R.cargar = 1500 m`, `R.medio = 1500 m`, `R.fino = 400 m` em **todos** os níveis fixos; `Fluida` apenas reduz espelhos e escala `vista` (0,75), mantendo ~1,96 M triângulos e os 65 k triângulos de raios activos.

---

## 4. Problemas Encontrados

1. **Desempenho insuficiente no hardware-alvo (M1 8 GiB):** 15–18 FPS parado e 9–11 FPS a conduzir com 72% dos quadros acima de 50 ms — inviável para multijogador fluido sem redução agressiva de distâncias de visão, reflexos, raytracing por píxel e DPR.
2. **Transferência de rede pesada para carregamento inicial:** `20,68 MiB` nos primeiros 15 s e `56,33 MiB` numa sessão curta (com activos individuais acima de 1–2 MiB, como `ciudad/lejos/suelo.webp` 2,26 MiB, `casas/pieles.webp` 2,26 MiB, `ciudad/urbana/atlas.bin` 1,69 MiB e `cerramientosDatos.js` 1,03 MiB).
3. **Acoplamento profundo a Bogotá no arranque e na lógica:** Coordenadas, altitude base `2.550 m`, `barrio.json` / `barrio.js` (núcleo Chicó), 48 paradas em `urbana.js`, lojas/oficinas/missões com coordenadas fixas de Bogotá e `wss://salas.bogo.town` hardcoded em `dist/multijugador.js`.
4. **Acoplamento de `prueba_al_dia.mjs` ao checkout completo de `source/`:** Em sparse-checkout parcial, `al_dia` falha por ausência de pastas de dados-fonte.
5. **Dependência do serviço de salas de produção:** `dist/multijugador.js` liga directamente a `wss://salas.bogo.town` e `servidor/src/plaza.js` restringe `Origin` a `bogo.town` / `localhost` / LAN (`deCasa`).

---

## 5. Inventário de Funcionalidades

| Funcionalidade | Ficheiros responsáveis (`dist/` e `servidor/`) | Dependências principais | Estado funcional (verificado) | Decisão proposta | Complexidade adaptação | Impacto no desempenho |
| --- | --- | --- | --- | --- | --- | --- |
| **Movimento das personagens** | `control.js`, `protagonista.js`, `personajes.js`, `salto.js`, `espacio.js`, `mirada.js` | `relieve.js`, `impactos.js`, `modelosPersonas.js` | **Funcional** (andar, correr, saltar, câmara `C`) | **Manter** (remover apoios fixos de Bogotá em `control.js`) | Baixa | Baixo |
| **Condução** | `control.js`, `cars.js`, `autosReales.js`, `rides.js`, `choques.js`, `interiorAuto.js` | `relieve.js`, `espacio.js`, `sonidos.js`, `dist/autos/*.bin` | **Funcional** (entrada `E`, condução `WASD`, velocímetro) | **Adaptar** (ajustar frota típica de Luanda; optimizar streaming) | Média | **Alto** (condução dispara streaming de células e picos de 784 ms) |
| **Passageiros** | `trabajos.js` (passageiros NPC em táxi/app/ambulância), `pasajerosTM.js`, `viajeTM.js` | `vida.js`, `cars.js`, `flotaTM.js` | **Parcial** (só NPCs em empregos/TM; **não existe** passageiro multijogador no mesmo carro) | **Acrescentar** (suporte a passageiro multijogador em fase posterior; manter NPCs para candongueiro/táxi) | Média–Alta | Baixo–Médio |
| **Física e colisões** | `choques.js`, `impactos.js`, `espacio.js`, `calzadaCerrada.js`, `bvh.js`, `restosChoque.js` | `barrio.js`, `ciudad.js`, `relieve.js` | **Funcional** (física cinemática leve/arcade, colisões AABB/cilindro/BVH, sem motor físico externo) | **Manter** (limpar excepções geométricas de Bogotá) | Baixa | Baixo–Médio |
| **Trânsito** | `transito.js`, `cars.js`, `movilidad.js`, `semaforos.js`, `parqueados.js`, `parqueaderos.js`, `rodantes.js` | `ciudad.js`, `vias.json`, `autosReales.js`, `pilotosTrafico.js` | **Funcional** (carros, motos, bicicletas, semáforos, estacionados) | **Adaptar** (gerar grafo viário da Marginal; reduzir densidade por perfil) | Média | **Alto** (muitas instâncias/materiais + sombras de carros) |
| **NPCs / Peões** | `vida.js`, `modelosPersonas.js`, `personajes.js`, `deportistas.js`, `vendedores.js`, `perros.js`, `bebes.js` | `dist/calle/gente/*.bin`, `espacio.js`, `relieve.js` | **Funcional** (peões, motoqueiros, vendedores, animais) | **Adaptar** (reutilizar esqueleto/Rocketbox; remover vendedores/rótulos colombianos) | Média | **Médio–Alto** (~5,6 MiB VRAM/textura por modelo; `movil` já limita a 2/classe) |
| **Transportes públicos** | `flotaTM.js`, `operacionTM.js`, `pasajerosTM.js`, `viajeTM.js`, `estacionesTM.js`, `articulado.js`, `esperaSitp.js`, `metro*.js`, `cableBolivar*.js` | Dados GTFS TransMilenio, `dist/calle/tm/*.mp3` | **Funcional** no original (TransMilenio/SITP/Metro/Cable) | **Retirar** (TransMilenio/Cable específicos de Bogotá) e **Acrescentar** futuramente candongueiros/autocarros de Luanda | Alta (substituição) | Médio (retirar liberta módulos e áudio) |
| **Multiplayer (núcleo)** | `dist/multijugador.js`, `dist/figurasSala.js`, `servidor/src/index.js`, `servidor/src/plaza.js`, `servidor/wrangler.jsonc` | Cloudflare Workers + Durable Objects, WebSockets (`10 Hz`, culling `450 m`, 50/sala) | **Funcional** (testado via `prueba_multijugador.mjs`; servidor live em `salas.bogo.town`) | **Adaptar** (endpoint próprio do fork, `deCasa` para domínio do projecto, modo cooperativo/livre além de PvP) | Baixa–Média | Médio (até 28 personagens completos ou `figurasSala` leves; rede ~10 pkt/s) |
| **Salas privadas** | `dist/multijugador.js` (`?sala=`, botão *Copiar invitación*), `servidor/src/plaza.js` | Durable Object por nome de sala (`idFromName`) | **Funcional** (salas nomeadas + link de convite; sem senha/autenticação) | **Adaptar** (manter convite por URL; acrescentar opção de código/privacidade se necessário) | Baixa | Nulo |
| **Chat** | `dist/multijugador.js` (L166–180+, `abrirChat`, frases rápidas, `maxlength=120`), `servidor/src/plaza.js` (`LENTAS: chat`) | WebSocket da sala | **Funcional** no código (chat de texto + mensagens rápidas + rate limit 8 rajada / 1 msg/s) | **Adaptar** (traduzir para português, ajustar frases rápidas) | Baixa | Nulo |
| **Personalização** | `ropero.js`, `ropa.js`, `modelosPersonas.js` (`vestir('cabeza+cuerpo')`), `casas.js`, `casaInterior.js` | `dist/calle/gente/*.bin`, `localStorage` | **Funcional** (troca de roupa por composição cabeça+corpo; lojas e casas compráveis) | **Adaptar** (reposicionar lojas/casas em Luanda; adaptar catálogos e moeda) | Baixa–Média | Baixo |
| **Economia** | `economia.js`, `arsenal.js` (`pesos()`), `vendedores.js`, `casas.js`, `ropa.js` | `localStorage` (`COP`), coordenadas fixas de oficinas/lojas | **Funcional** (comida, oficinas de reparação/pintura, imóveis, roupas, armas) | **Adaptar** (mudar moeda para Kwanzas `Kz`, preços, produtos e locais de Luanda) | Baixa | Nulo |
| **Empregos e Missões** | `trabajos.js`, `misiones.js`, `urgencias.js`, `armeria.js`, `policia.js`, `persecucion.js`, `enemigos.js`, `salud.js` | `urbana.js`, `cobertura.js`, `cars.js`, `arsenal.js` | **Funcional** (`prueba_trabajos.mjs` passou; 4 ofícios repetíveis + 10 missões narrativas) | **Adaptar** (`trabajos.js` é altamente reutilizável com destinos de Luanda; **Retirar/Reescrever** `misiones.js` de Bogotá) | Baixa (`trabajos`) / Média (`misiones`) | Baixo |
| **Interface (HUD e Mapa)** | `index.html`, `accion.css`, `atlas.css`, `juego.js`, `mapa.js`, `cartografia.js`, `idioma.js`, `ingles.js`, `leyendas.js` | `urbana.js`, `cobertura.js`, `barrio.json` | **Funcional** (HUD completo, minimapa, mapa `G`, pausa `Esc`, i18n ES/EN) | **Adaptar** (idioma PT como base, branding Luanda Online, mapa/atlas da Marginal) | Média | Baixo |
| **Controlos móveis e Gamepad** | `telefono.js`, `dedo.js`, `mando.js`, `mandoPerfiles.js`, `mandoTeclado.js`, `accion.js`, `pantallaCompleta.js` | Media queries `(pointer:coarse)`, Gamepad API | **Funcional** (verificado via `prueba_telefono.mjs` e código) | **Manter** | Baixa | Baixo |
| **Carregamento do mapa** | `ciudad.js`, `planificador.js`, `cobertura.js`, `relieve.js`, `sedes.js`, `urbana.js`, `edificios.js`, `edificiosFoto.js`, `barrio.js` | `dist/ciudad/**/*.bin`, `dist/edificios/*`, `dist/casas/*` | **Funcional** (streaming por células 256 m com geradores `yield` e orçamento por quadro) | **Adaptar** (parametrizar origem, altitude 0 m, lista de células e desligar `sedes.js`/`barrio.js` de Bogotá) | Média–Alta | **Crítico** (principal causa de cortes de 100–784 ms na condução) |
| **Níveis de detalhe (LOD) e Render** | `nivelGrafico.js`, `render.js`, `reflejos.js`, `sombras.js`, `atmosfera.js`, `iluminacion.js`, `rayos.js`, `posproceso.js`, `cerros.js`, `lejania.js` | Three.js `r178`, WebGL 2 | **Funcional** (3 níveis de detalhe por célula 0/1/2 + `ritmo()` automático) | **Adaptar** (corrigir perfis `Equilibrada`/`Fluida` para reduzir `cargar`/`medio`/`fino`, limitar `dpr`, desactivar `rayos` por píxel em máquinas de 8 GiB) | Média | **Crítico** (responsável por >90% do tempo de quadro) |
| **Avioneta e Aeroporto El Dorado** | `avioneta.js`, `modeloAvioneta.js`, `motorAvioneta.js`, `elDorado*.js` (29 ficheiros), `guaymaral*.js` | Coordenadas das pistas de Guaymaral e El Dorado | **Funcional** no original | **Retirar** (específicos de Bogotá; fora do escopo inicial de 1 km²) | Baixa (remoção) | Baixo (remove código/activos pesados) |

---

## 6. Inventário de Recursos Gráficos e de Áudio

### 6.1 Resumo quantitativo de `dist/` (medição real em disco)

| Categoria | Caminhos em `dist/` | Formatos | Ficheiros | Tamanho real | Licença | Reutilizável em Luanda? |
| --- | --- | --- | ---: | ---: | --- | --- |
| **Mapa / Células 256 m + MDT + Ortofoto + Luz** | `dist/ciudad/` (`urbana/`, `norte/`, `mdt/`, `luz_v1/`, `orto/`, `casas/`, `arboles/`, `lejos/`, `torres/`, `parqueo/`, `huellas/`) | `.bin` (gzip JSON/Int16), `.webp`, `.json` | 9.841 | **186,11 MiB** | ODbL 1.0 (OSM), CC BY 4.0 (UAECD/IDECA), CC BY-SA 4.0 (Soacha) | **Não** (dados de Bogotá); **Sim** o **formato** e o motor de leitura |
| **Edifícios por foto (Bogotá)** | `dist/edificios/` | `.webp` (956), `.bin` (635) | 1.591 | **112,95 MiB** | Próprio / derivado Catastro | **Não** (fachadas reais de Bogotá) |
| **Fachadas / texturas de casas** | `dist/casas/` (inclui `casas/telefono/`) | `.webp` | 38 | **16,76 MiB** | Próprio / CC0 base | **Parcial** (algumas texturas neutras de reboco/carpintaria; maioria estética andina/tijolo Bogotá) |
| **Veículos (48 modelos)** | `dist/autos/` (`*.bin`, `indice.json`, `creditos.html`) + `dist/calle/coupe.bin` | `.bin` (GLB gzip), `.json`, `.html` | 96 (+1) | **11,60 MiB** (+0,75 MiB cupé) | CC BY 4.0 (`dist/autos/creditos.html`); ambulância MIT (`source/autos/ambulancia.py`) | **Sim (alta reutilização):** sedans, SUVs (`hilux8`, `fortuner`, `prado150`, `duster1`, `tucson`, `ranger`, `corollacross`, `swift`, `polo`), motos, bicicletas, carrinhas (`sprinter`, `ducato`, `h1` — base útil para candongueiro), ambulância |
| **Personagens (Microsoft Rocketbox + vinish.dev)** | `dist/calle/gente/` + `dist/bebes/` | `.bin` (GLB gzip) | 31 (+1) | **7,17 MiB** (+0,05 MiB) | **MIT** (Microsoft Rocketbox, `dist/rocketbox.txt`) e **CC BY 4.0** (4 modelos `vinish.dev`) | **Sim (alta reutilização):** 24 modelos adultos realistas + polícia + vigilante + enfermeira + operário + 4 base. Excluir `rappi01.bin` (marca colombiana) ou retexturizar |
| **Vegetação** | `dist/arbolado.webp`, `dist/cortezas.webp`, `dist/cesped.webp`, `dist/oak.webp`, `dist/ash.webp`, `dist/lebombo.webp`, `dist/ciudad/arboles/` | `.webp`, `.bin` | 6 tex. (+143 `.bin` pos.) | **~1,5 MiB** tex. (+4,14 MiB pos.) | EZ Tree (**MIT**, `dist/greenheck.txt`), CC0 | **Parcial:** folhas/troncos genéricos reutilizáveis; para a Marginal de Luanda faltará vegetação costeira (palmeiras/coqueiros) em fase futura |
| **Estradas e Pavimentos** | `dist/asphalt_02*.webp`, `dist/worn_asphalt.webp`, `dist/granos_asfalto.webp`, `dist/concrete_*.webp`, `dist/red_brick*.webp`, `dist/variacion_suelo.webp`, `dist/calle_viva.webp`, `dist/texturas/celular/` | `.webp`, `.bin` | 25 raiz + 13 cel. | **5,70 MiB** + **3,39 MiB** | **CC0** (Poly Haven / ambientCG) e **MIT** (`calle_viva.webp`) | **Sim (reutilização directa):** asfalto, betão, calçada, buracos/lixo/obras, textura de água/céu |
| **Mobiliário urbano e adereços de rua** | `dist/calle/*.bin` (geometrias de rua, `perro.bin`, etc.) + procedural em `dist/barrio.js`, `dist/calleViva.js`, `dist/semaforos.js` | `.bin`, `.js` | 93 `.bin` | **15,67 MiB** (incl. 25 `.mp3`) | MIT (código/procedural) + CC BY 4.0 (`llama.json`) | **Parcial:** bancos, postes, semáforos, contentores, obras são reutilizáveis; retirar `llama.json` e sinalização de Bogotá |
| **Armas (10 modelos)** | `dist/armas/` (`ak47`, `beretta92`, `deagle`, `galil`, `glock17`, `model10`, `mp5`, `r700`, `r870`, `uzi`) | `.bin`, `.json` | 11 | **1,26 MiB** | CC BY 4.0 (`dist/autos/creditos.html`) | **Opcional** (depende do design de jogo de Luanda Online) |
| **Avioneta** | `dist/avioneta/` | `.bin`, `.webp` | 4 | **0,87 MiB** | CC BY 4.0 | **Não prioritário** para Fase 0.3 |
| **Sons e Vozes** | `dist/calle/sonido815.mp3`, `dist/calle/v8.bin`, `dist/calle/aviso*.mp3` (24), `dist/calle/tm/*.mp3` (207) | `.mp3`, `.bin` | 232 `.mp3` + `v8.bin` | **3,86 MiB** (`.mp3`) + `v8.bin` | **CC0** (`sonido815.mp3`, OpenGameArt — ver `source/audio.md`), **CC BY-SA 4.0** (`v8.bin`), ElevenLabs (avisos/TM) | **Parcial:** `sonido815.mp3` (passos, tráfego, portas, choques, pássaros, tiros — CC0) é **reutilizável**; **retirar** 207 áudios de estações TransMilenio (`calle/tm/`) e avisos em espanhol; atenção à licença Share-Alike de `v8.bin` |

### 6.2 Verificações específicas solicitadas
1. **Existência dos modelos Microsoft Rocketbox:** **CONFIRMADA.**
   - Ficheiro de licença presente em `dist/rocketbox.txt` (**MIT License, Copyright (c) 2020 Microsoft**).
   - 26+ personagens realistas convertidos por `source/personas/convertir.py` residem em `dist/calle/gente/*.bin` (`hombre03..20`, `mujer04..68`, `oficina05..06`, `oficinaf01..04`, `obrero01`, `enfermera01`, `policia01`, `vigilante01`, `repartidor01`, `rappi01`, `nino01`, `nina01`), totalizando **7,17 MiB** (junto com os 4 modelos fallback `casual-*`/`business-*` da `vinish.dev`, CC BY 4.0).
   - Regra de segurança já embutida em `dist/modelosPersonas.js`: `nino01` e `nina01` não aparecem nas ruas com carros/balas.
2. **Existência e funcionamento do sistema de células de 256 metros:** **CONFIRMADA.**
   - `dist/cobertura.js` e `dist/ciudad.js` indexam o mundo em células quadradas de **256 × 256 m** nomeadas `i_j`:
     - `i = Math.round(x / 256)`
     - `j = Math.round((z + 115) / 256)` (deslocamento `Z = -115` do núcleo Chicó).
   - Distribuição actual em disco: **536 células** na raiz `dist/ciudad/` (núcleo 23×23), **198 células** em `dist/ciudad/norte/`, e **6.343 células** em `dist/ciudad/urbana/` (total ~7.077 células `.bin` — cada `.bin` é **JSON comprimido com gzip** contendo coordenadas em **decímetros** `round(m * 10)` de vias, edifícios, lotes, zonas, árvores e etiquetas).
   - O terreno (MDT) usa páginas maiores de **3 × 3 células (768 × 768 m)** em `dist/ciudad/mdt/` (117 ficheiros) e `dist/ciudad/urbana/mdt/` (750 ficheiros), cada uma uma matriz `103 × 103` `Int16` delta-codificada (espaçamento 8 m, escala 1/40 m, margem de 3 amostras para continuidade de spline), complementada por `dist/ciudad/urbana/horizonte.bin` (`701 × 1056` a 48 m).

---

## 7. Licenças e Restrições

| Licença | Escopo no repositório | Implicações e restrições para o Luanda Online |
| --- | --- | --- |
| **MIT** | Código do motor Bogotown (`dist/*.js`, `source/*`, `servidor/*`), Three.js (`dist/three.txt`), **Microsoft Rocketbox** (`dist/rocketbox.txt`), EZ Tree (`dist/greenheck.txt`), ambulância (`source/autos/ambulancia.py`), `calleViva` (`source/calle/lamina.py`) | Totalmente reutilizável com preservação do aviso de copyright e `LICENSE`. |
| **ODbL 1.0** | Dados derivados de OpenStreetMap (vias, polígonos de uso do solo, nomes, células `dist/ciudad/*.bin` geradas a partir de OSM) | **Share-Alike nos dados:** qualquer base de dados derivada de OSM usada em Luanda deve manter atribuição `© OpenStreetMap contributors` e ser partilhada sob ODbL 1.0. **Manter o terreno (MDT) em ficheiros separados dos dados OSM** (como faz `source/soacha/`) para não misturar licenças. |
| **CC BY 4.0** | Veículos/armas de terceiros (`dist/autos/creditos.html`), Ferrari 458, 4 peões `vinish.dev`, dados UAECD/IDECA de Bogotá | Reutilização permitida para veículos/peões mantendo atribuição integral em `CREDITS.md` e `dist/autos/creditos.html`. Dados UAECD/IDECA serão descartados ao migrar para Luanda. |
| **CC BY-SA 4.0** | Terreno de Soacha (`source/soacha/datos/cotas.json.gz` e páginas MDT listadas em `CREDITS.md`) e som de motor desportivo `dist/calle/v8.bin` | **Share-Alike:** não reutilizar dados de Soacha; se mantivermos `v8.bin`, preservar licença CC BY-SA 4.0 ou substituir por áudio CC0/próprio. |
| **CC0** | Texturas Poly Haven / ambientCG e efeitos de `dist/calle/sonido815.mp3` (`source/audio.md`) | Reutilização livre sem restrições de copyleft. |
| **ElevenLabs (vozes sintéticas)** | Avisos do aeroporto e estações TransMilenio (`dist/calle/aviso*.mp3`, `dist/calle/tm/*.mp3`) | Específicos de Bogotá e em espanhol; **remover** na adaptação para Luanda. |
| **Marcas registadas / logos** | `dist/marca*.svg`, fachadas comerciais em `dist/edificios/`, `rappi01.bin` | Não transferir marcas comerciais reais de Bogotá (nem usar marcas reais de Luanda sem autorização). |

---

## 8. Dependências Geográficas Identificadas (Bogotá)

1. **Sistema de coordenadas e rotação (`AGENTS.md`, `source/osm.py`, `source/relieve.py`, `source/terreno.py`, `source/paginas_mdt.mjs`):**
   - Origem hardcoded na **Carrera 16 com Calle 93** (`lat0 = 4.6771797`, `lon0 = -74.0526848`).
   - Factores métricos locais: `110585 m/grau lat`, `110954 m/grau lon` (equador/4,68° N; em Luanda a `-8.81° S`, `cos(-8.81°) ≈ 0.9882`, logo `~109.990 m/grau lon` e `~110.597 m/grau lat`).
   - **Rotação hardcoded de ~27°** (`0.889` / `0.4579`) para alinhar com a malha de Chicó:
     - `x = -0.4579 * n + 0.889 * e`
     - `z = -0.889 * n - 0.4579 * e`
   - **Deslocamento de grelha `Z = -115`** presente em `cobertura.js`, `relieve.js`, `ciudad.js`, `cerros.js`, `source/ciudad.py`, `source/paginas_mdt.mjs`.
2. **Referência de altitude (`dist/relieve.js`, `dist/juego.js`, `source/terreno.py`, `source/paginas_mdt.mjs`):**
   - **Origem vertical hardcoded em `2.550 m s. n. m.`** (`y = altitude_real - 2550`).
   - Filtro de sanidade em `source/terreno.py` (`sano(a): (a > 2300) & (a < 4000)`) rejeitaria integralmente a topografia costeira de Luanda (0 a ~80 m acima do nível do mar).
3. **Núcleo manual e módulos específicos de Bogotá:**
   - `dist/barrio.js` + `dist/barrio.json` + `dist/vias.json` + `dist/ciudad/nucleo.json`: carregados incondicionalmente no arranque de `dist/juego.js` (L100–130).
   - `dist/sedes.js` (685 linhas): regista centenas de módulos artesanais de lugares de Bogotá (`salmona.js`, `campin.js`, `elDorado*.js`, `monserrate*.js`, etc.).
   - `dist/urbana.js`: contém a tabela de células urbanas/rurais e as `paradasUrbanas` (48 destinos em Bogotá).
   - `dist/aparicion.js`: 3 polígonos fixos de spawn (`Parque de la 93`, `Andino`, `Zona T`).
   - `dist/cerros.js`: renderiza a cordilheira oriental, `ciudad/lejos/suelo.webp` e ortofoto de Bogotá; para Luanda terá de contemplar a **Baía de Luanda / Oceano Atlântico** a oeste/noroeste.
   - `dist/economia.js`, `dist/ropero.js`, `dist/misiones.js`, `dist/casas.js`, `dist/juego.js` (`paradasNorte`, `inicios`, `PISTA`, `HANGAR`): listas de coordenadas fixas de Bogotá.

---

## 9. Recomendações Prioritárias

1. **Orçamento gráfico específico para Apple M1 (8 GiB) e browsers integrados (P0):**
   - Ajustar `dist/nivelGrafico.js` (quando avançarmos para a implementação) para que `Fluida` e `Equilibrada` reduzam efectivamente `R.cargar`, `R.medio`, `R.fino`, `R.copas`, limitem `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25))` (em vez de `dpr = 2`) e permitam desligar `rayos` por píxel (`Per-pixel rays`) e reduzir `espejos` para `0–4`.
2. **Arquitectura de cidade parametrizada antes de expandir o mapa (P0):**
   - Criar um manifesto de cidade (`cidadeConfig.js`) com `lat0`, `lon0`, rotação (0° para Luanda ou ângulo da Marginal), `altitudeBase = 0`, `offsetZ = 0`, limites de células e ponto de spawn — evitando replicar a dívida geográfica de Bogotá.
3. **Protótipo enxuto de 1 km² sem `barrio.json` / `sedes.js` de Bogotá (P0):**
   - Para a Fase 0.3, arrancar apenas com 4 a 16 células de 256 m (ex.: 4×4 = 1,024 × 1,024 m ≈ 1,05 km²), terreno SRTM/Copernicus com base `0 m` + plano de água da Baía de Luanda, e edifícios gerados a partir de **OSM + Overture Maps** (reaproveitando o padrão já existente em `source/soacha/overture.py`).
4. **Servidor de salas próprio e leve (P1):**
   - O `servidor/src/plaza.js` (Cloudflare Workers + Durable Objects, 112 linhas, 50 jogadores/sala, sem disco, dorme quando vazio) é excelente e barato; só precisa de novo `wrangler.jsonc`, domínio/endpoint próprio e actualização de `deCasa()`.
5. **Reutilização selectiva de activos com higiene de licenças (P1):**
   - Manter: Rocketbox (`dist/calle/gente/`), texturas CC0 (`asphalt`, `concrete`, `cesped`), `sonido815.mp3` (CC0) e um subconjunto curado de veículos CC BY 4.0 de `dist/autos/` (ex.: 10–15 modelos relevantes para Angola, em vez de 48, para poupar rede e RAM).
   - Remover: `dist/edificios/` (113 MiB), `dist/ciudad/` de Bogotá (186 MiB), `dist/calle/tm/` (207 MP3), `elDorado*`, `monserrate*`, `rappi01.bin`, `llama.json`.

---

## 10. Critérios de Viabilidade (Go / No-Go para Protótipo Fase 0.3)

O motor Bogotown é **TECNICAMENTE VIÁVEL** como base para o Luanda Online — a arquitectura sem build, o streaming por células de 256 m, o protocolo multijogador de 10 Hz em Durable Objects e os activos Rocketbox/veículos reduzem drasticamente o tempo de desenvolvimento. Contudo, a execução crua no MacBook Air M1 (8 GiB) **falha os requisitos de fluidez** (9–18 FPS), tornando obrigatório cumprir os seguintes critérios mensuráveis no protótipo de ~1 km² da Marginal de Luanda:

| Critério | Base medida em Bogotown (M1 8 GiB) | Meta obrigatória Fase 0.3 (Marginal ~1 km²) |
| --- | --- | --- |
| **FPS médio (a pé / a conduzir)** | 15–18 / 9–11 FPS | **≥ 45 FPS a pé / ≥ 30 FPS a conduzir** |
| **Tempo de quadro P95** | 94,9 ms (até 400 ms a conduzir) | **≤ 33 ms** (≤ 50 ms em transição de célula) |
| **Cortes ≥ 100 ms durante condução (30 s)** | 29–35 cortes (máx. 784 ms) | **≤ 3 cortes** (máx. < 150 ms) |
| **Triângulos na vista / Draw calls** | 1,45–2,37 M / 484–741 calls | **≤ 400 k triângulos / ≤ 200 draw calls** |
| **Transferência inicial (primeiros 15 s)** | 20,68 MiB (367 pedidos) | **≤ 12 MiB** (≤ 120 pedidos) |
| **Heap JS (`usedJSHeapSize`)** | 586–670 MiB | **≤ 350 MiB** |
| **Erros de consola / testes base** | 0 erros / 17 de 18 aprovados | **0 erros** / 100% testes do núcleo aprovados |

---

## 11. Espaço Ocupado no Disco (Medição Real)

| Caminho | Tamanho real medido | Observações |
| --- | ---: | --- |
| `/Volumes/plugins/LuandaOnline/repository` | **385 MiB** | Base estável + object store git partilhado (partial clone `blob:none`) |
| `/Volumes/plugins/LuandaOnline/worktrees/antigravity` (total) | **469 MiB** | Inclui `dist/`, `source/` (parcial), `node_modules/`, `servidor/` |
| ├── `dist/` | **425 MiB** | `ciudad/` 207 MiB*, `edificios/` 116 MiB*, `calle/` 25 MiB, `casas/` 17 MiB, `autos/` 12 MiB, `texturas/` 3,4 MiB, `armas/` 1,3 MiB, `avioneta/` 0,9 MiB, restante JS/assets ~42 MiB |
| ├── `node_modules/` | **36 MiB** | Apenas `three`, `acorn`, `terser` (não rastreado pelo Git) |
| ├── `source/` (sparse raiz + `probar/`) | **7,1 MiB** | 794 ficheiros; evitou ~16,6 mil ficheiros de fotos |
| ├── `servidor/` + `servidor-datos/` | **48 KiB** | 9 ficheiros leves |
| `/Volumes/plugins/LuandaOnline/temp` | **9,6 MiB** | Caches `npm-cache` e `probar-cache` concentrados no volume externo |
| **Total no volume `/Volumes/plugins`** | **~864 MiB** (~0,85 GiB) | **107 GiB livres** de 119 GiB (11% utilizado) |
| **Disco interno `/` (macOS)** | **0 B de dados do projecto** | **7,4 GiB livres** de 228 GiB (alerta: manter espaço interno intacto!) |

*\*Nota: `du -sh` reporta blocos em disco (425 MiB em `dist/`), ligeiramente acima da soma de bytes lógicos de ficheiros.*

---

## 12. Instruções para o Codex Continuar (Preparação da Fase 0.3 — ~1 km² da Marginal de Luanda)

### 12.1 Pipeline cartográfico já existente em `source/`
O Codex deve basear-se nos fluxos já provados para extensões externas de Bogotá (`source/urbana/` e `source/soacha/`), em vez do gerador legado de Chicó (`source/ciudad.py`):

1. **Extracção OSM (ODbL):**
   - `source/osm.py` (lê `.osm.pbf` via `osmium`, projecta `lon/lat → (x, z)` e filtra tags `highway`, `building`, `landuse`, `leisure`, `waterway`, `natural`, `name`, etc.).
   - `source/urbana/bajarBorde.py` (consulta Overpass por lista de células de 256 m — ideal para uma área pequena de ~1 km² sem baixar um `.osm.pbf` de Angola inteira).
2. **Edifícios (sem cadastro municipal aberto em Luanda):**
   - `source/soacha/overture.py` demonstra como substituir/complementar huellas de edifícios com **Overture Maps** (`edificios.json.gz`: pisos + contorno por célula), combinável com OSM `building` / `building:levels`.
3. **Terreno (MDT):**
   - `source/urbana/README.md` usa baldosas **SRTM / Mapzen Skadi** (`.hgt.gz` de `s3.amazonaws.com/elevation-tiles-prod/skadi/` — para Luanda: baldosa **`S09E013.hgt.gz`**, ~`-8.81°, 13.23°`).
   - `source/paginas_mdt.mjs` documenta o formato binário exacto das páginas MDT consumidas por `dist/relieve.js`:
     - Página `u_v.bin` cobre `3 × 3` células (`768 × 768 m`), grelha `103 × 103` (96 amostras + 3 de margem de cada lado, passo de `8 m`).
     - Valores inteiros `Int16` delta-codificados em 2D (`q[k] - q[k-1] - q[k-w] + q[k-w-1]`), escala `ESCALA = 40` (`1/40 m`), comprimidos com `gzip` nível 9.
     - `dist/ciudad/urbana/horizonte.bin`: grelha de fundo (`701 × 1056`, passo `48 m`, escala `2`).
4. **Células de 256 m (formato exacto verificado em `dist/ciudad/urbana/*.bin`):**
   - Ficheiro `i_j.bin`: JSON comprimido em `gzip` (`1f 8b 08 00`), com 6 listas por célula (ver `source/ciudad.py` e `source/soacha/celdas.py`): vias (`[ancho_dm, clase, nombre, [[x_dm, z_dm], ...], sentido]`), edifícios/lotes, zonas/cobertura do solo, água/sendas, árvores, etiquetas — coordenadas em **decímetros inteiros** (`round(m * 10)`).
5. **Versionamento e integridade:**
   - `source/versionar_celdas.mjs` actualiza hashes em `dist/relieve.js` e `dist/ciudad.js`.
   - `source/al_dia.mjs` reconstrói o `importmap` em `dist/index.html` e gera `dist/en.html` (nunca editar à mão).

### 12.2 Mecanismos para delimitar a área jogável (~1 km² da Marginal de Luanda)
Para limitar o protótipo da Marginal de Luanda (sugestão de origem: **Av. 4 de Fevereiro / Baía de Luanda**, ~`-8.8090, 13.2340`, cobrindo ~1 km × 1 km = **4 × 4 células de 256 m**, `i ∈ [-2..1]`, `j ∈ [-2..1]`):
1. **Fronteira jogável:** `dist/cobertura.js` (`enMapa(x, z)` e `interiorMapa(x, z, r)`) controla exactamente quais células `i_j` são válidas; basta substituir a condição `Math.abs(i)<=11 && ...` por um conjunto explícito de 16 células (ou tabela em `urbana.js`).
2. **Acesso a dados sem Bogotá:**
   - Em `dist/juego.js`, desacoplar o carregamento obrigatório de `barrio.json` / `vias.json` / `ciudad/nucleo.json` (ou fornecer versão mínima vazia/Luanda).
   - Em `dist/sedes.js`, usar lista vazia de `conjuntos` para a zona de Luanda (evita carregar módulos de Bogotá).
   - Em `dist/relieve.js` e `dist/juego.js`, alterar a constante `2550` para `0` m (nível do mar) e fornecer 1–4 páginas MDT de 768 m + plano de água da Baía (`y = 0`).
   - Em `dist/aparicion.js`, definir um polígono de spawn sobre o passeio da Marginal de Luanda.
3. **Projeção recomendada para Luanda (sem rotação de 27° de Bogotá):**
   - `n = (lat - lat0) * 110597`, `e = (lon - lon0) * 109990` (com `lat0 = -8.8090`, `lon0 = 13.2340`), `x = e`, `z = -n` (norte real em `-z`, leste em `+x`), e `offsetZ = 0` (`j = Math.round(z / 256)`).

### 12.3 Comandos sugeridos para o Codex (no worktree `worktrees/codex`)
Antes de iniciar a Tarefa 04 / Fase 0.3, o Codex pode obter apenas os scripts cartográficos relevantes sem descarregar fotos:

```bash
git fetch origin
git status -sb
git sparse-checkout add source/urbana source/soacha source/probar servidor
```

E manter todos os dados brutos cartográficos (OSM, Overture, SRTM `S09E013.hgt.gz`) fora do Git em `/Volumes/plugins/LuandaOnline/map-data/`, e caches/temporários em `/Volumes/plugins/LuandaOnline/temp/`.
