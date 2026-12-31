# Fase 0.5 — Arquitectura híbrida da Marginal

## Resultado e decisão

Luanda tem agora um arranque próprio no navegador. Na amostra de 1,048576 km² junto ao Banco Nacional de Angola, o motor carregou a costa, as vias e os edifícios sem pedir o mapa de Bogotá. Foi possível andar, entrar no Picanto, conduzir, travar e observar a baía de dia e de noite. A sobreposição de viadutos, árvores e edifícios da fase 0.3 desapareceu das vistas ensaiadas.

**Recomendação.** Manter as 16 células para validação de estabilidade e fidelidade na fase 0.6, após autorização. A amostra ainda não justifica expandir ou publicar a cidade.

![Marginal e baía vistas de cima](fase_0_5/mar.jpg)

## Como executar

No Mac, com o volume plugins montado, abrir o Terminal. Se a porta 8000 já responder com Luanda Online, basta abrir [o protótipo local](http://127.0.0.1:8000/). Para iniciar novamente, executar

```sh
cd /Volumes/plugins/LuandaOnline/worktrees/codex
/usr/bin/python3 source/luanda/servidor.py
```

O servidor escuta apenas em 127.0.0.1. Ctrl+C termina o processo no terminal que o lançou. Pode passar uma porta alternativa como argumento. O comando antigo com --directory dist abre a referência de Bogotá. Não utilizar servir.py da experiência 0.3 para esta versão. O arranque local dispensa npm e acesso aos fornecedores de mapas.

Usar W/S para avançar e recuar, A/D para virar, Shift para correr, E para entrar ou sair do carro parado, espaço para travar e V para a vista aérea. Arrastar no cenário permite orientar a personagem. O botão de hora avança quatro horas e o selector de perfil recarrega a sessão. O carro encontra-se à esquerda do ponto inicial.

## Integração e arquitectura

O avanço de 0.3 a partir de 8e5cb1d5 e as alterações 2ee5e09b, aaa8e5e8 e b86de9df do Antigravity foram reunidos em feature/codex-setup. Os conflitos em TASKS e HANDOFF foram resolvidos preservando as entregas das duas branches. Os binários geográficos da fase 0.3 são idênticos aos originais. A main continua em a9717f8c. Ver [auditoria](FASE_0_2_AUDITORIA.md), [experiência](FASE_0_3_GEOGRAFIA.md) e [optimizações](FASE_0_4_DESEMPENHO.md).

| Camada | Implementação |
| --- | --- |
| Motor partilhado | Three.js, render, film, nivelGrafico, sombras, reflejos, rayos, Batch, sectores, espacio, control, choques, cars e protagonista. O fornecedor regional é opcional. O arranque original continua disponível em dist. |
| Recursos | Edifícios, janelas, coberturas, asfalto, passeios, marcas, vegetação, postes e unidades móveis usam os geradores, materiais e instâncias existentes. O modo Luanda tem a sua própria lista de implantação. |
| Cidade | [region.js](../source/luanda/region.js) contém projecção, limites, costa, altitude, ponto de interesse, aparecimento e frota. [inicio.js](../source/luanda/inicio.js) liga a região ao ciclo de desenho e controlo. O servidor só acrescenta os ficheiros locais de Luanda aos recursos partilhados e bloqueia os mapas originais. |

A separação é funcional. O motor ainda importa módulos JavaScript com regras e tabelas de Bogotá. Luanda não inicia juego.js, o núcleo manual, sedes, fachadas fotográficas, catálogo de obras, montanhas, silhuetas distantes, iluminação pré-calculada, circuitos ou destinos colombianos. Não houve pedidos a /ciudad/, barrio.json ou vias.json nos testes finais. O modo não substitui texto de módulos em respostas HTTP. A lógica de multiplayer, animações e restantes sistemas originais continua no repositório. O protótipo é individual e não se liga ao servidor de Bogotá. A circulação de NPCs, tráfego autónomo, sons de ambiente, interface táctil e salas próprias não foram validados nesta entrada.

## Dados e recursos

- **Grelha.** Centro em 8,8115° S e 13,2345° E. Mantêm-se o eixo +X a leste, −Z a norte e os deslocamentos da fase 0.3. As células de 256 m vão de −8 a −5 e de 4 a 7. A origem solar usa a latitude local. A referência vertical é o mar a 0 m. O aparecimento no passeio, em (−1650, 1136), tem cota calculada de 1,85 m.
- **Costa e terreno.** [terreno.py](../source/luanda/terreno.py) lê por intervalos HTTP o cabeçalho e um bloco de 180 076 bytes do GeoTIFF S09 E013. Do [Copernicus GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) retém 37 × 37 amostras. É um modelo de superfície com influência de telhados e árvores. O percentil 20 local, duas médias móveis, interpolação bilinear e rampa costeira com limite de altura proporcional à distância à margem são aproximações. A função é comum às células, aos apoios dos edifícios e às rodas. Os pontos terrestres amostrados nas geometrias ficaram entre 0,36 e 48,50 m. Não há levantamento topográfico nem garantia de inclinações exactas. O mar é uma superfície simplificada com pequeno afastamento visual do piso e sete polígonos de colisão. A curva desta baía pode ser descrita por uma linha em função de X. Para outras costas será necessária uma máscara que aceite ilhas e reentrâncias.
- **Edifícios.** A categoria A usa a planta, orientação, pisos e semente OSM para construir 150 volumes com o gerador comum. A categoria B admite ajustes por ID nos campos pisos e perfil de adaptaciones. A categoria C aceita um gerador por ID em modelos. Ao receber o lote, o Batch e o nível de detalhe, devolve true para substituir o volume e mantém o contorno físico. O teste usa o BNA 37013316 sem instalar um monumento. Assembleia, Fortaleza, Hotel Presidente, Museu da Moeda e Torres Kianda aguardam identificação de lotes e autorização. Apenas 12 contagens de pisos foram fornecidas pelo OSM. As 138 restantes são estimadas. Não foi feita validação lote a lote.
- **Vias.** 370 troços, 232 nós candidatos, 297 bordaduras e 50 caminhos. Conservam-se geometrias, sentidos e as estimativas de largura da fase 0.3. As rotundas seguem as vias mapeadas. [puntos.py](../source/luanda/puntos.py) separa 49 nós de sinalização e 27 árvores do XML local. A posição final dos postes e os 7 m das árvores são aproximações. Os 49 nós não representam 49 cruzamentos verificados. Não se validaram fases semafóricas nem regras de trânsito angolanas.
- **Frota.** Picanto activo. Prado e Hilux disponíveis como candidatos por chave de modelo. A lista flota define posição, ângulo, cor e matrícula. Confirmar modelos e direitos na fase 0.7 antes de acrescentar Hiace, candongueiros, i10 ou outros. Nenhum modelo novo descarregado.
- **Licenças.** Ver [CREDITS](../CREDITS.md) e [catálogo original](../dist/autos/creditos.html). Picanto de niev sob CC BY 4.0, Microsoft Rocketbox, EZ Tree e Three.js sob MIT, texturas e céu indicados sob CC0. Geometria © [contribuidores OSM](https://www.openstreetmap.org/copyright), ODbL 1.0, com derivados publicados. A matriz de altitude tem atribuição Copernicus própria. A identificação dos materiais segue o inventário original. Rever recursos adicionais antes de distribuição.

## Capturas e desempenho

![Ponto de aparecimento na Avenida 4 de Fevereiro](fase_0_5/rua.jpg)

![Condução do Picanto](fase_0_5/auto.jpg)

![Iluminação às 20 horas](fase_0_5/noite.jpg)

Chrome instalado, execução headless com Playwright Core 1.66.1, MacBook Air M1, 1024 × 640, DPR observado 1. Uma amostra de 2,5 s por perfil após 30 quadros. O contador soma as passagens de desenho de um quadro. A memória é uma leitura aproximada do heap JavaScript, sem memória GPU. [Medições](fase_0_5/medicoes.json).

| Perfil | FPS parado | Heap MiB | Triângulos no quadro | Células activas |
| --- | ---: | ---: | ---: | ---: |
| Económico | 60,2 | 116 | 149 495 | 14 |
| Equilibrado | 60,1 | 123 | 242 152 | 16 |
| Alto | 58,5 | 137 | 247 297 | 16 |
| Ultra | 60,2 | 161 | 550 986 | 16 |
| Automático → Equilibrado | 60,2 | 134 | 242 152 | 16 |

No Equilibrado foram medidos 1,45 m a pé e 15,94 m em 3 s de condução, com 60,2 FPS. A curta janela de amostragem permite valores ligeiramente acima de 60. A cena tem uma só viatura e menos sistemas activos do que o percurso de Bogotá. Estes números não permitem comparar directamente as duas cidades, classificar os perfis por velocidade ou estimar FPS em 10 km².

O Económico apresentou inicialmente GL_INVALID_OPERATION no pós-processamento e um aviso de carregamento do automóvel. O shader lia mapaLejano sem uma textura de comparação válida. A correcção remove a leitura quando as sombras distantes estão desactivadas. A tabela usa a repetição do Económico após a correcção. Os quatro restantes modos foram medidos com a leitura activa. As cinco amostras aceites terminaram sem erros ou avisos. Não ocorreu perda espontânea de contexto no Chrome. O teste sol_motor provoca perdas e recuperações deliberadas.

## Aceitação

| Critério | Classificação | Evidência ou limite |
| --- | --- | --- |
| Integração 0.4 | Aprovado | Três commits integrados, perfis, DPR, LOD, resolução dinâmica, sombras e reflexos preservados. |
| Geografia independente | Aprovado | Arranque com a rota de dados de Bogotá bloqueada. |
| Ausência de estruturas herdadas | Aprovado | Nas vistas e nos pedidos inspeccionados não se repetiu a sobreposição de 0.3. |
| Edifícios posicionados | Parcialmente aprovado | 150 plantas sem intersecção com o mar. Alturas, soleiras e fachadas sem validação integral. |
| Baía livre | Aprovado | Intersecções geométricas nulas com edifícios, eixos, caminhos e bordaduras. Conferência aérea. |
| Circulação pedonal | Aprovado | Teclado, animação e paragem na costa. |
| Condução | Aprovado | Entrada, aceleração e travagem no troço amostrado. |
| Colisões | Parcialmente aprovado | Passeio livre, BNA e água bloqueados para personagem e carro. Faltam impactos rápidos e validação de todas as junções. |
| Células | Aprovado | No Económico, deslocamento de teste para oeste e regresso mostraram 14 → 10 → 14 células, com recuperação do conjunto inicial. |
| Perfis | Aprovado | Quatro perfis e selecção automática no Chrome, com os limites acima. |
| Consola | Aprovado | Zero erros críticos nas amostras finais do Chrome. |
| Licenças | Aprovado | Atribuições das fontes activas registadas. Auditoria de candidatos reservada para 0.7. |
| Preservação dos sistemas | Parcialmente aprovado | Base mantida, módulos partilhados exercitados. Integração de salas e tráfego autónomo em Luanda pendente. |

## Regressão, problemas e reprodução

Passaram os testes direccionados de perfiles_graficos (ficheiro prueba_perfiles_graficos.mjs), nivelGrafico, control_rides, sol_gradual, sol_motor, posproceso e relieveCentro. Este último precisou de dois ficheiros originais omitidos pelo checkout parcial, base_centro.json.gz e relieve_centro.json.gz. Os selos de módulos foram regenerados e verificados. A verificação global node source/al_dia.mjs --revisar continua a sinalizar oito grupos de dados derivados de Bogotá neste checkout parcial. Também foram modificados módulos usados nos cálculos. Não se atribuiu toda a divergência à ausência de ficheiros nem se regenerou Bogotá. Resolver num checkout completo antes de propor integração na versão estável.

A porta 8000 estava inicialmente sem serviço. O novo servidor respondeu HTTP 200 em localhost e 127.0.0.1. A perda de contexto relatada no Safari não foi reproduzida nem excluída. Existem aviso e recarregamento ao restaurar o contexto. Investigar separadamente na fase 0.6.

Na raiz do worktree com o servidor activo, executar

```sh
/usr/bin/python3 source/luanda/verificar.py
node source/luanda/prueba_region.mjs
mkdir -p .geo
export TMPDIR="$PWD/.geo"
# Apenas se faltar a ferramenta de teste local
test -d .geo/node_modules/playwright-core || npm install --prefix .geo --cache .geo/cache --no-audit --no-fund playwright-core@1.66.1
node source/luanda/probar.mjs
node source/luanda/probar_limites.mjs
```

Os dados publicados são suficientes. Regenerar costa, pontos ou células apenas com uma revisão identificada do XML conforme a [fase 0.3](FASE_0_3_GEOGRAFIA.md). Os scripts terreno.py e puntos.py recebem o XML como argumento. O leitor TIFF é específico do mosaico indicado. A expansão exige rever os limites, a origem, os índices de terrenos e a máscara de costa. Manter a descarga por distância e testar primeiro 10 km², depois 25 e só condicionalmente 50. Nenhuma expansão executada.

**Espaço.** Cerca de 501 MiB no worktree, incluindo 425 MiB de dist e cerca de 68 MiB em .geo. Cerca de 136 KiB de scripts e dados em source/luanda e 600 KiB de evidências. Volume externo com cerca de 106 GiB livres. O histórico partilhado fica fora desta conta.

## Continuidade

Commits publicados em feature/codex-setup — [47f72559](https://github.com/DeodatoSebasti1/luanda-online/commit/47f72559) integração, [7c6d91be](https://github.com/DeodatoSebasti1/luanda-online/commit/7c6d91be) arranque e terreno, [cca8cf10](https://github.com/DeodatoSebasti1/luanda-online/commit/cca8cf10) implantação e testes, [8503c3c4](https://github.com/DeodatoSebasti1/luanda-online/commit/8503c3c4) correcção WebGL e [3d1d0f08](https://github.com/DeodatoSebasti1/luanda-online/commit/3d1d0f08) evidências.

Antigravity deve consultar HANDOFF e TASKS no fork, confirmar o estado do seu worktree e aguardar autorização. Após autorização, obter origin e verificar se a sua branch continua em b86de9df. Com árvore limpa e sem divergência, integrar por git merge --ff-only origin/feature/codex-setup na sua branch. Se houver divergência, coordenar sem forçar. Incluir docs, dist e source/luanda no sparse checkout. Reservar a porta ou escolher outra antes de iniciar uma segunda instância.
