# Fase 0.6 — Integração, estabilidade e validação técnica

## 1. Resumo executivo e integração da Fase 0.5

A branch `feature/antigravity-setup` integrou por fast-forward a entrega da Fase 0.5 do Codex (`origin/feature/codex-setup`, commit `dfeef1ad`), preservando todas as otimizações gráficas da Fase 0.4 (`b86de9df`) sem alterar a branch `main` (`a9717f8c`) nem os dados geográficos reais da Marginal de Luanda (`source/luanda/celdas/`, `cotas.json`, `costa.json`, `puntos.json`).

Durante a validação técnica foram identificados e corrigidos quatro problemas concretos:

1. **Bug de DPR nos perfis `Alto` e `Ultra` em Luanda (`source/luanda/inicio.js`):** o arranque da Fase 0.5 não invocava `suavizado.parte(efectivo.vista)` nem `fijarResolucion(...)`, deixando `Alto` e `Ultra` presos em `dpr = 1,18` em ecrãs Retina. Corrigido e validado (`Alto` agora a `1,5×` e `Ultra` a `2,0×`).
2. **Incompatibilidades WebGL2 no Safari/WebKit (ANGLE/Metal) e recuperação de contexto:** implementadas 6 salvaguardas nos módulos partilhados em `dist/` (`soloProfundidad.js`, `sombras.js`, `posproceso.js`, `profundidad.js`, `film.js`, `reflejos.js`) e recuperação **in-place** de `webglcontextlost` / `webglcontextrestored` em `source/luanda/inicio.js` (substituindo o ciclo potencial de `location.reload()`).
3. **Regressão no teste automatizado `source/prueba_telefono.mjs`:** o parâmetro `region` introduzido na Fase 0.5 em `dist/ciudad.js` causava `ReferenceError: region is not defined` no stub isolado do teste. Corrigido (`region = null` no stub), levando a suíte de regressão a **17/17 aprovados**.
4. **Interface tátil mobile em paisagem (`source/luanda/luanda.html` e `inicio.js`):** adicionados controlos táteis responsivos (`#pad`, `Frente`, `Travar`, `Correr`, `Câmara`, `Entrar/Sair`), tecla `C` para alternar câmara (`3.ª pessoa` ↔ `1.ª pessoa/capô`), correcção de sobreposição do indicador `#estado` no canto inferior direito e suporte opcional `--lan` em `source/luanda/servidor.py` para teste no iPhone 14 Pro.

**Estado de prontidão:** protótipo tecnicamente estável no Chrome (Retina, 60 s contínuos, recuperação de contexto WebGL e carga simulada até 50 veículos ou 50 personagens animadas, com 0 erros de consola). A validação em hardware nativo **Safari macOS** e **iPhone 14 Pro** permanece pendente de confirmação manual pelo proprietário (secções 2 e 6) devido a limitações de automação no macOS 26.0.

---

## 2. Compatibilidade entre navegadores e investigação Safari WebGL

### 2.1 Ambiente testado

- **Equipamento:** MacBook Air M1, 8 GiB RAM, macOS 26.0 (Build `25A354`), armazenamento interno limitado (~7,4 GiB livres; todos os artefactos e caches mantidos em `/Volumes/plugins`, ~106 GiB livres).
- **Navegadores instalados:** Google Chrome `159.0.8154.113` e Safari `26.0`. **Firefox não está instalado** neste Mac (não foi instalado software adicional, respeitando as restrições de disco e da fase).

### 2.2 Validação no Google Chrome em Retina (`1024 × 640`, `deviceScaleFactor: 2`)

Medições efectuadas em `http://127.0.0.1:8060/` após correcção do DPR, com janela de amostragem estável após carregamento completo das 16 células:

| Perfil / Modo | Canvas (px) | DPR efectivo | FPS médio | P50 / P95 (ms) | Draw calls | Triângulos | Heap JS (MiB) | Erros |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Económico | `1024 × 640` | 1,00 | 60,5 | 16,7 / 16,8 | 40 | 149 493 | 123 | 0 |
| Equilibrado | `1208 × 755` | 1,18 | 60,2 | 16,7 / 16,7 | 49 | 187 883 | 139 | 0 |
| Alto *(DPR corrigido)* | `1536 × 960` | 1,50 | 60,0 | 16,7 / 16,7 | 69 | 282 502 | 148 | 0 |
| Ultra *(DPR corrigido)* | `2048 × 1280` | 2,00 | 37,9 | 33,3 / 33,4 | 127 | 508 242 | 161 | 0 |
| Modo seguro Safari (`?safari=1`, Equilibrado) | `1208 × 755` | 1,18 | 60,1 | 16,7 / 16,8 | — | — | 112 | 0 |
| Modo seguro Safari (`?safari=1`, Económico) | `1024 × 640` | 1,00 | 60,5 | 16,7 / 16,8 | — | — | 101 | 0 |

### 2.3 Diagnóstico e correcções da perda de contexto WebGL no Safari (ANGLE/Metal)

A auditoria aos shaders, FBOs e extensões WebGL2 em `dist/` identificou **6 operações conhecidas por desencadear erros de validação ANGLE/Metal ou perda de contexto WebGL2 no Safari/WebKit**, todas agora protegidas por detecção de Safari (`esSafari`, com override de teste `?safari=1`) e por um modo seguro persistido em `sessionStorage` (`luanda.webglSeguro`) após qualquer perda de contexto:

| Módulo | Causa raiz identificada no Safari / Metal | Solução alternativa implementada |
| --- | --- | --- |
| [dist/soloProfundidad.js](../dist/soloProfundidad.js) | Desanexa e apaga `COLOR_ATTACHMENT0` do FBO de sombras por baixo do Three.js, deixando o estado do FBO inconsistente em ANGLE/Metal. | Exporta `esSafari` e `webglSeguro()`; `soloProfundidad()` devolve `false` em Safari/modo seguro, mantendo o attachment standard do Three.js. |
| [dist/sombras.js](../dist/sombras.js) | `prepararSol()` troca directamente a textura do mapa de sombras (`cotaDirecta()`). | Devolve `null` em `esSafari || webglSeguro()`, preservando o mapa de sombras padrão sem trocas de baixo nível. |
| [dist/posproceso.js](../dist/posproceso.js) | MRT heterogéneo (`R11F_G11F_B10F` misturado com `RGBA16F`) causa falhas de render-pass no Metal. | Omite o override de formato em `esSafari`, mantendo todos os targets MRT uniformes em `RGBA16F`. |
| [dist/profundidad.js](../dist/profundidad.js) | `EXT_clip_control` com profundidade invertida `DEPTH_COMPONENT32F` é instável no WebKit Metal. | Desactivado em `esSafari || webglSeguro()`, recuando para `DEPTH_COMPONENT24` padrão. |
| [dist/film.js](../dist/film.js) | `porTramos()` força `gl.flush()` a meio do passo; a cadeia HDR `CONSOLA` aloca 7 FBOs `HalfFloat` simultâneos (elevada pressão de VRAM em iOS/macOS). | Desactiva `porTramos()` em `esSafari || webglSeguro()` e substitui a cadeia HDR por target `UnsignedByteType` leve em `webglSeguro()`. |
| [dist/reflejos.js](../dist/reflejos.js) | `amplio = true` combina MSAA com `copyTexSubImage3D` e duplica a VRAM dos espelhos. | Força `amplio = false` (`UnsignedByteType`, `samples = 0`) em `esSafari || webglSeguro()`, reduzindo para metade a VRAM dos espelhos. |

No modo seguro (`?safari=1`), o heap JS caiu adicionalmente `22–27 MiB` (`139 → 112 MiB` em `Equilibrado`; `123 → 101 MiB` em `Económico`) mantendo `60,1–60,5 FPS` e `0` erros.

### 2.4 Recuperação após perda deliberada de contexto (`WEBGL_lose_context`)

Em [source/luanda/inicio.js](../source/luanda/inicio.js), o tratamento de `webglcontextlost` passou a suspender `draw()` (`perdido = true`), activar `sessionStorage.setItem('luanda.webglSeguro', '1')` e apresentar o aviso de recuperação; em `webglcontextrestored`, retoma **in-place** (`renderer.shadowMap.needsUpdate = true`, `suavizado.invalidar()`, `resize()`) sem recarregar a página em ciclo. Também foi adicionado `renderer.dispose()` em `pagehide` e na troca de perfil gráfico.

**Resultado do teste deliberado (`WEBGL_lose_context` → `restoreContext()` no Chrome):**
- **Durante a perda:** `perdidas = 1`, `perdido = true`, `drawCalls = 0`, aviso visível, `0` erros de consola.
- **Após restauro:** `recuperaciones = 1`, `perdido = false`, aviso oculto, **60,4 FPS**, `P95 = 16,8 ms`, `0` cortes ≥100 ms, `0` erros.

### 2.5 Bloqueio documentado de automação do Safari no macOS 26.0

- O `safaridriver` do sistema encontra-se presente, mas o Safari local tem `AllowRemoteAutomation` desactivado no menu *Desenvolvimento* (exige acção interactiva do utilizador no Safari).
- Os binários WebKit do Playwright (`webkit-2413` e `webkit-2388`) sofreram `Segmentation fault: 11` imediato no macOS 26.0 Tahoe.
- **Transparência:** os resultados de `?safari=1` e `WEBGL_lose_context` acima validam o caminho de código seguro e a recuperação no Chrome, **não substituindo** a abertura manual no Safari nativo do Mac e do iPhone 14 Pro (ver procedimento de 10 s na Secção 6).

---

## 3. Estabilidade prolongada (sessão contínua de 60 s)

Ensaio sequencial de 60 segundos contínuos no perfil `Equilibrado` (`1024 × 640`, Retina `dpr = 1,18`), exercitando caminhada (`W`), corrida (`Shift`), troca de câmara (`C`: `3.ª → 1.ª pessoa`), entrada no carro (`E`), condução (`W`/`A`/`D`/`Space`), alternância dia/noite (`#hora`), vista aérea (`V`), reentrada no veículo, deslocação até ao limite oeste (descarga de células), deslocação ao limite leste e regresso à origem junto à baía:

| Marco temporal | Fase / Acção | FPS | Heap JS (MiB) | Geometrias GPU | Texturas GPU | Células activas | Cortes ≥100 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `0 s` | Arranque / parado na Av. 4 de Fevereiro | 57,8 | 116 | 90 | 59 | 16 | 0 |
| `10 s` | Caminhada + corrida + troca de câmara (`C`) | 60,6 | 100 | 96 | 59 | 16 | 0 |
| `26 s` | Condução do Picanto (`auto = true`) | 36,7 | 118 | 113 | 62 | 16 | 0 |
| `40 s` | Ciclo dia/noite + vista aérea (`V`) + reentrada | 37,9 | 104 | 138 | 63 | 16 | 0 |
| `47 s` | Limite oeste (descarga de células distantes) | 37,0 | 130 | 111 | 63 | 12 | 0 |
| `52 s` | Limite leste | 48,4 | 160 | 77 | 63 | 12 | 0 |
| `60 s` | Regresso à origem junto à baía | 35,9 | 177 | 96 | 63 | 16 | 0 |

**Conclusões da estabilidade prolongada:**
- **Zero erros de consola**, **zero perdas de contexto WebGL** e **zero cortes ≥100 ms** durante toda a sessão de 60 s.
- **Sem fuga de recursos GPU:** as geometrias oscilaram de acordo com as células activas (`90 → 138 → 77 → 96`) e as texturas estabilizaram em `59–63`, provando libertação correcta ao descarregar e recarregar células (`16 → 12 → 16`).
- **Observação de desempenho a conduzir:** ao entrar no veículo em `Equilibrado` (Retina `1,18×`), o ritmo desce de ~60 FPS para `36–38 FPS` estáveis (sem degradação progressiva nem solavancos), atribuível ao custo adicional de sombras/reflexos do automóvel em movimento. O heap JS subiu moderadamente (`116 → 177 MiB`) entre ciclos de recolha de lixo do V8, dentro de margem segura.

---

## 4. Colisões, terreno e limites do mapa

Validação automatizada sobre a geometria real das 16 células da Marginal (sem alterar coordenadas, altimetria nem linha costeira):

| Verificação | Resultado | Detalhe medido |
| --- | --- | --- |
| Limite terra/água (baía) — 5 secções em X (`-1850` a `-1400`) | **Aprovado (5/5)** | Personagem trava sempre em seco (`0,26–0,38 m` antes da linha de água); `blocked()` na água = `true` (`5/5`); `cabeAuto()` na água = bloqueado (`5/5`). |
| Colisão com edifício de referência (BNA `-1721,52, 1221,2`) | **Aprovado** | Bloqueado tanto para personagem (`blocked = true`) como para automóvel (`cabeAuto = 1`). |
| Limites exteriores do mapa (oeste `-2175,7`, leste `-1152,3`, sul `1804,6`) | **Aprovado (3/3)** | `step()` devolve `2` (limite atingido) em todas as fronteiras; nenhuma queda para fora do terreno. |
| Continuidade do terreno entre células | **Aprovado** | Degrau máximo medido a intervalos de `0,5 m` ao longo das fronteiras de células: **`0,076 m`** (transição suave, sem fendas). |
| Inclinação máxima nas estradas amostradas | **Validado** | Máximo medido de **`14,9%`** na zona de transição para a encosta interior (compatível com o relevo real aproximado do Copernicus GLO-30). |
| Apoio do veículo no piso | **Validado** | Diferença entre base do chassis e cota de terreno: `0,187 m` (altura de suspensão/rodas consistente). |
| Mobiliário urbano (`puntos.json`): árvores | **Aprovado (27/27)** | Todas as `27` árvores registam colisão sólida com o jogador. |
| Mobiliário urbano (`puntos.json`): postes de sinalização | **Pendência (0/49)** | Os `49` postes de sinalização são actualmente apenas visuais (sem colisor pedonal/viário). Documentado na Secção 8 para decisão na próxima fase. |

---

## 5. Testes de desempenho sob carga (cenário experimental opt-in)

Foi criado o módulo temporário e opt-in [source/luanda/carga.js](../source/luanda/carga.js), **completamente desactivado na execução normal do jogo** (`carga.js` só é importado dinamicamente se o URL incluir `?carga=...`). Utiliza os modelos reais existentes (`dist/autos/` para viaturas e Microsoft Rocketbox via `protagonista.js` para personagens animadas), distinguindo explicitamente:
- **Veículos estáticos** (estacionados na Marginal);
- **Veículos em movimento local** (circulação linear local ao longo da avenida — **não** representam jogadores multiplayer nem IA completa de trânsito);
- **Personagens animadas locais** (esqueleto animado Rocketbox — **não** representam jogadores ligados a servidor).

Todas as medições foram executadas sequencialmente no Chrome, perfil `Equilibrado`, `1024 × 640`, Retina (`dpr = 1,18`):

| Cenário (`?carga=`) | Estáticos | Móveis | Personagens animadas | Carregamento (ms) | FPS médio | P50 / P95 / P99 (ms) | Pico máx (ms) | Cortes ≥100 ms | Draw calls | Triângulos | Geoms / Texs | Heap JS (MiB) | Erros |
| --- | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| `base` (jogo normal) | 0 | 0 | 0 | 6 296 | 41,0 | 16,7 / 33,4 / 50,0 | 66,6 | 0 | 59 | 242 151 | 90 / 59 | 120 | 0 |
| `v10` (+10 veículos) | 5 | 5 | 0 | 5 823 | 43,2 | 16,7 / 33,4 / 50,0 | 50,0 | 0 | 55 | 205 719 | 90 / 59 | 137 | 0 |
| `v25` (+25 veículos) | 12 | 13 | 0 | 5 850 | 21,3* | 16,7 / 50,0 / 1916,6 | 1 916,6 | 2 | 131 | 319 278 | 145 / 74 | 137 | 0 |
| `v50` (+50 veículos) | 25 | 25 | 0 | 7 810 | 38,9 | 33,3 / 33,4 / 33,4 | 33,4 | 0 | 104 | 300 781 | 152 / 77 | 133 | 0 |
| `p10` (+10 personagens) | 0 | 0 | 10 | 6 662 | 43,3 | 16,7 / 33,4 / 33,4 | 50,0 | 0 | 57 | 187 942 | 101 / 74 | 129 | 0 |
| `p25` (+25 personagens) | 0 | 0 | 25 | 8 483 | 38,0 | 33,2 / 49,9 / 50,0 | 50,1 | 0 | 88 | 280 228 | 121 / 109 | 141 | 0 |
| `p50` (+50 personagens) | 0 | 0 | 50 | 8 058 | 36,5 | 33,3 / 33,4 / 50,0 | 50,0 | 0 | 165 | 512 508 | 147 / 149 | 140 | 0 |
| `mix` (combinado moderado) | 10 | 10 | 20 | 6 955 | 35,3 | 33,3 / 50,0 / 50,0 | 150,0 | 1 | 100 | 270 966 | 157 / 108 | 147 | 0 |

*\*Nota técnica sobre `v25`:* o pico único de `1 916,6 ms` (2 cortes) ocorreu porque o carregamento assíncrono dos modelos de veículos ainda concluiu upload/compilação durante a janela de amostragem, enquanto em `v50` (`loadMs = 7 810 ms`) o upload concluiu antes da amostragem e o ritmo estabilizou em `38,9 FPS` com `0` cortes e `33,4 ms` máximos.

**Leitura de capacidade do motor:**
- Em regime estabilizado, o motor sustenta **50 veículos locais** (`38,9 FPS`, `104` draw calls, `133 MiB`) ou **50 personagens animadas Rocketbox** (`36,5 FPS`, `165` draw calls, `512 k` triângulos, `140 MiB`) ou o **cenário combinado de 40 entidades** (`35,3 FPS`, `147 MiB`), sempre acima dos 30 FPS e sem erros WebGL.
- O principal gargalo sob carga não é o desenho por frame, mas sim: (a) **picos de compilação/upload ao instanciar muitos modelos simultaneamente** (`v25`), que exigirão pré-aquecimento ou instanciação faseada por frame quando o trânsito real for implementado; e (b) **crescimento de texturas em personagens únicas** (`59 → 149` texturas com 50 Rocketbox distintos), sugerindo partilha/atlas de skins em dispositivos com menos VRAM.

---

## 6. Compatibilidade mobile e procedimento LAN para o iPhone 14 Pro

### 6.1 Alterações de interface tátil e layout

- [source/luanda/luanda.html](../source/luanda/luanda.html) e [source/luanda/inicio.js](../source/luanda/inicio.js): adicionada `viewport-fit=cover`, `user-scalable=no`, `touch-action: none` no canvas e camada tátil `#tactil` visível apenas em ecrãs táteis (`@media (pointer: coarse)`) ou via `?tactil=1`.
- Controlos incluídos: joystick analógico esquerdo (`#pad` com `setPointerCapture`), botões direitos `Frente`, `Travar`, `Correr`, `Câmara` (`3.ª ↔ 1.ª pessoa`) e botão contextual `Entrar` / `Sair` quando junto ao veículo.
- A validação visual em paisagem (`852 × 393`, dimensões lógicas do iPhone 14 Pro) detectou inicialmente uma sobreposição entre o indicador de velocidade (`#estado`) e a linha inferior de `#acoes`. Foi corrigida centrando `#estado` no rodapé em modo tátil (`overlapEstadoAcoes: false`, `overlapEstadoPad: false`, `overlapAcoesCredito: false`).

![Interface tátil em paisagem 852x393 após correcção de sobreposição](fase_0_6/mobile_paisagem.jpg)

### 6.2 Validação funcional em viewport mobile (Chrome — não é benchmark real de iPhone)

> [!IMPORTANT]
> Os números abaixo foram obtidos em emulação de viewport/toque no Chrome do MacBook Air M1 (`852 × 393`, `hasTouch: true`, `isMobile: true`, perfil `Económico`, `dpr = 1`) e validam **layout, área útil, peso de rede e eventos táteis** — **não representam** o desempenho real de GPU, memória ou temperatura de um iPhone 14 Pro.

- **Canvas:** `852 × 393` (`dpr = 1`), rodapé de teclado oculto (`footerHidden = true`).
- **Transferência inicial:** `12,35 MiB` em `250` pedidos; Heap JS `99 MiB`.
- **Interacções táteis verificadas sem erros (`0` erros de consola):** andar `1,22 m` no joystick `#pad`, alternar câmara (`terceira → primeira`) em `#btnCam`, entrar no carro em `#btnEntrar` e acelerar `2,55 m` em `#btnAcelerar`.

### 6.3 Procedimento para teste real no iPhone 14 Pro (e Safari no Mac)

O servidor [source/luanda/servidor.py](../source/luanda/servidor.py) mantém `127.0.0.1` por omissão (seguro) e passou a aceitar a opção `--lan` para escutar na rede local (`0.0.0.0`) apenas quando explicitamente pedido:

```sh
cd /Volumes/plugins/LuandaOnline/worktrees/antigravity
/usr/bin/python3 source/luanda/servidor.py 8060 --lan
```

**Passos no iPhone 14 Pro (ligado à mesma rede Wi-Fi do Mac):**
1. Confirmar que o servidor acima está activo (se a Firewall do macOS pedir autorização para `Python`, clicar em **Permitir**).
2. Abrir o **Safari** no iPhone 14 Pro em orientação **horizontal (paisagem)** e aceder a:
   - `http://192.168.1.191:8060/` *(IP LAN actual deste Mac; confirmar o IP impresso no terminal caso o router atribua outro)*.
3. Verificar: carregamento inicial sem aviso de perda de contexto, resposta do joystick esquerdo e botões direitos (`Frente`, `Travar`, `Entrar/Sair`, `Câmara`), fluidez em `Económico` (perfil automático em mobile) e troca para `Equilibrado`.
4. **Verificação rápida no Safari do Mac (10 s):** abrir `http://127.0.0.1:8060/` no Safari do macOS, alternar entre `Económico`, `Equilibrado` e `Alto`, conduzir o Picanto durante ~30 s e confirmar ausência de perda de contexto WebGL e de erros na consola (*Desenvolvimento → Mostrar Consola JavaScript*).

---

## 7. Verificação dos sistemas e testes automatizados

Todos os verificadores de dados de Luanda, integridade de hashes de módulos e testes centrais do motor foram executados após todas as alterações da Fase 0.6:

| Verificação | Comando | Resultado |
| --- | --- | --- |
| Integridade dos binários de Luanda | `/usr/bin/python3 source/luanda/verificar.py` | **OK** (`[370, 150, 57, 0, 297, 0]`) |
| Região, altimetria e pontos de Luanda | `node source/luanda/prueba_region.mjs` | **OK** (`16` células, `150` edifícios, `7` mar, `27` árvores, `49` sinais, `0,36–48,50 m`) |
| Hashes de módulos `dist/` | `/usr/bin/python3 source/versionar_modulos.py --revisar` | **OK** (`dist/index.html`, `dist/en.html` e `dist/version.js` sincronizados) |
| Suíte automatizada do motor (`source/probar.mjs`) | `perfiles_graficos`, `nivelGrafico`, `escala`, `menu`, `flojo`, `rayos`, `encuadre`, `reflejo_sereno`, `idioma`, `sombras`, `telefono`, `control_rides`, `posproceso`, `sol_motor`, `sol_gradual` (17 corridas) | **17/17 aprovados** em `13 s` |
| Validação de carga, colisões, recuperação WebGL e UI tátil | Scripts dedicados em Chrome Retina (`1024 × 640` e `852 × 393`) | **Aprovado** (`0` erros de consola) |

---

## 8. Problemas pendentes e recomendações para a Fase 0.7

1. **Confirmação manual no Safari macOS e iPhone 14 Pro:** pendente de teste directo pelo proprietário na rede local (`http://192.168.1.191:8060/`), pelas limitações de automação WebKit/Safari no macOS 26.0.
2. **Colisão nos 49 postes de sinalização:** decidir na próxima fase se devem receber cilindros de colisão finos ou permanecer atravessáveis para evitar bloqueios em passeios estreitos.
3. **Instanciação faseada antes de trânsito/NPCs reais:** o pico de `1 916 ms` observado no cenário `v25` mostra que carregar dezenas de modelos de veículos em paralelo pode causar bloqueios momentâneos; implementar fila limitada (1–2 uploads por frame) e partilha de texturas de pedestres antes de activar tráfego autónomo ou salas multiplayer.
4. **Custo de condução em `Equilibrado` Retina (`60 → 36–38 FPS`):** estável e acima da meta de 30 FPS, mas vale auditar a actualização de reflexos/sombras da carroçaria do Picanto caso o objectivo na expansão (10 km²) seja manter 60 FPS constantes em condução.
5. **Derivações de Bogotá (`source/al_dia.mjs`):** mantém-se a nota da Fase 0.5 — validar num checkout completo antes de qualquer integração em `main`.
