# Fase 0.3 — Viabilidade geográfica da Marginal

**Decisão proposta — continuar com uma adaptação limitada.** O carregador, a representação dos edifícios e o índice espacial aceitam células geradas sem cadastro colombiano. A conversão precisa de uma entrada própria por cidade. A amostra serve para testar o motor. A fidelidade da paisagem e a altimetria continuam em aberto.

## Recorte e proveniência

Quadrado de 1 024 × 1 024 m (1,048576 km²) centrado em 8,8115° S, 13,2345° E, junto ao [BNA, polígono 37013316](https://www.openstreetmap.org/way/37013316). A área inclui 236 244 m² de baía e cerca de 0,812 km² terrestres. O lado norte do recorte contém água. O BNA é apenas uma volumetria genérica.

- [Extracção XML da API OSM](https://api.openstreetmap.org/api/0.6/map?bbox=13.2292,-8.8170,13.2400,-8.8064) com margem para recortar as vias. Obtida em 31/12/2026, 1 450 557 bytes, SHA-256 `7bcb3979d4eafe789f13c757bb0950a022dfca2db0de7081d50a9c78272f7957`. A API é dinâmica. O XML fica local em `.geo/osm.xml`.
- © [Contribuidores do OpenStreetMap](https://www.openstreetmap.org/copyright). A base derivada completa deste ensaio encontra-se em [celdas](../source/luanda/celdas/) sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Código da base sob MIT, restantes recursos conforme [créditos](../CREDITS.md). Não se importaram modelos, ortofotos ou dados cadastrais.
- 370 troços viários após corte, 232 nós candidatos a cruzamento (grau ≥ 3 nas vias seleccionadas, sem distinguir desníveis), 297 linhas de bordadura e 57 registos de zonas, incluindo caminhos e mar. A união das faixas de rodagem define os contornos contínuos nos entroncamentos. Os passeios usam estes bordos, a pavimentação do motor e os percursos OSM. Não há larguras medidas de passeios.
- 150 edifícios de anéis simples inteiramente no recorte. Em 12 usou-se o número de pisos indicado e em 138 uma estimativa determinística de 2 a 5 pisos. Faltam relações multipolígono, pátios, frentes comerciais e edifícios cortados pelo limite. Validar lacunas com levantamento autorizado antes de preencher quarteirões proceduralmente.
- A linha costeira OSM 854388258 divide o quadrado. O conversor escolhe a parte que contém um ponto de controlo a norte. Para outras zonas, unir os segmentos e classificar terra e água antes do corte. Não existe simulação de marés.

## Adaptação técnica

| Componente | Base de Bogotá | Ensaio e alteração futura |
| --- | --- | --- |
| `source/osm.py` | Lê PBF com osmium, filtra coordenadas colombianas e projecta em torno de 4,6771797° N, 74,0526848° O, Carrera 16 com Calle 93. Combina leste e norte pelos coeficientes 0,889 e 0,4579. | XML pequeno, sem rotação. Configurar origem, projecção, orientação, limites e língua dos nomes. |
| `source/relieve.py` | Converte nos dois sentidos e consulta as manzanas do Catastro Bogotá via ArcGIS. | Separar fornecedor cadastral da projecção. OSM basta para o teste de volumes. |
| `source/ciudad.py` | Consome osm.json, exige predios.json e usa barrio.json, exclusões do Chicó, reservas e identificadores de lotes. | [generar.py](../source/luanda/generar.py) reproduz o subconjunto necessário do formato. Substituir reservas fixas por configuração, tornar cadastro opcional e separar directórios de saída. |
| `source/terreno.py`, `source/paginas_mdt.mjs`, `dist/relieve.js` | Filtro de 2 300 a 4 000 m, referência de 2 550 m, páginas de 768 m, amostras de 8 m, 103 × 103 com sobreposição, diferenças Int16 a 1/40 m. | O servidor entrega matrizes nulas para páginas e horizonte, com origem vertical 0 m no indicador. Água desenhada sobre o piso com o material solid em azul, com pequeno deslocamento de renderização. Parametrizar filtro, datum, escalas e origem em conjunto. |
| Arranque e serviços | Núcleo, sedes, silhuetas, destinos, atlas e decoração específicos de Bogotá. O servidor em servidor/src/plaza.js admite 50 lugares e verifica a origem. | Separar manifesto, spawn, limites, horizonte e salas por cidade e versão. Usar serviço próprio antes de testar rede. Este ensaio é local e individual. |

A transformação local é `x = -1664 + (lon - 13.2345) × 110015` e `z = 1293 - (lat + 8.8115) × 110600`. Um aumento de longitude desloca para leste e o norte aponta para −z. Os deslocamentos colocam o recorte longe do núcleo artesanal, mantendo a grelha nativa. Para uma área maior, adoptar uma projecção métrica validada e testar a inversa.

As células têm índices `floor((x+128)/256)` e `floor((z+243)/256)`, com centros em `(256i,256j−115)`. São 4 × 4 células de −8 a −5 e 4 a 7. Cada .bin contém JSON gzip com vias, edifícios, zonas, árvores, bordos e sinais. As duas camadas vegetais e de sinalização ficam vazias. Coordenadas em decímetros absolutos. Cada via guarda meia largura em centímetros, classe, nome, linha e sentido único. Cada edifício pertence à célula do centróide e guarda ID, pisos, perfil, anel e lista de frentes. O ensaio deixa as frentes vazias.

## Reprodução local

Na raiz do worktree com dist, docs e source/luanda disponíveis, executar em dois passos.

```sh
/usr/bin/python3 source/luanda/verificar.py
/usr/bin/python3 source/luanda/servir.py
```

Abrir http://127.0.0.1:8033/ no Chrome. Usar W para caminhar. Para conduzir, recarregar e premir E logo à partida, depois W. Consultar `window.ensayo()` na consola. Encerrar com Ctrl+C. O servidor restringe-se ao loopback e substitui apenas as respostas em memória. As células externas são vazias. Não utilizar destinos, missões ou salas online. Para Bogotá, servir dist normalmente.

Para regenerar, usar Python 3.9 com Shapely 2.0.7 e NumPy 2.0.2. No worktree do ensaio, executar `PYTHONPATH=.geo/lib /usr/bin/python3 source/luanda/generar.py .geo/osm.xml`. O Python 3.15 local apresentou incompatibilidade com libexpat. O teste de leitura e o servidor dispensam estas dependências. A regeneração substitui as células experimentais. Uma revisão OSM posterior pode alterar os totais de controlo.

## Expansão e custos

O conjunto gzip mede 30 317 bytes. A extrapolação abaixo usa 65 536 m² por célula, arredondamento para cima e a densidade média da amostra. Os valores representam mínimos por área e ordens de grandeza para os ficheiros de células. Não incluem alinhamento das margens, relevo, texturas, índices, modelos, memória de execução ou tráfego.

| Área | Células mínimas | Dados estimados | Condição para avançar |
| --- | ---: | ---: | --- |
| 10 km² | 153 | 0,29 MB | Plausível após validar relevo, limites e continuidade entre recortes. |
| 25 km² | 382 | 0,72 MB | Condicionada à cobertura dos edifícios, generalização por distância e carregamento progressivo. |
| 50 km² | 763 | 1,45 MB | Não demonstrada. Exige medições de memória e tempo de quadro em deslocamentos longos e validação da rede. |

A proporção de água e os poucos edifícios mapeados reduzem a densidade da amostra. A carga gráfica depende sobretudo da vizinhança activa. A [auditoria 0.2](FASE_0_2_AUDITORIA.md) registou 9–11 FPS em condução em Bogotá. Esse resultado pertence à base original e não mede Luanda. Manter a optimização com o Antigravity.

## Ensaios e evidência

Chrome local, WebGL, 1 024 × 640, controlado por Playwright Core 1.66.1, fora das dependências da aplicação. Não se repetiu a bateria da fase anterior.

| Verificação | Evidência | Resultado |
| --- | --- | --- |
| Integridade | verificar.py confirmou as 16 células, limites de vias, zonas e bordos, IDs únicos, BNA e Avenida 4 de Fevereiro. O navegador recebeu 16 ficheiros distintos com HTTP 200. | Aprovado |
| Coordenadas e altitude | Centróide do BNA em (−1676,17, 1215,41), a sul da via. Piso a 0 m na partida e em circulação. | Coerência local. Sem validação topográfica. |
| Personagem | W deslocou a personagem de (−1650, 1132) para (−1648,06, 1131,40), cerca de 2,03 m a pé. Testado antes do último ajuste visual da água. | Aprovado na amostra |
| Veículo | Após caminhar saiu do alcance de entrada. Na repetição, E na partida activou o assento. Com W durante 3,1 s passou de (−1654,20, 1129,68) a (−1630,52, 1122,54), cerca de 24,7 m. | Aprovado em linha recta |
| Colisões | Consulta real de bloqueio estático com raio de 0,30 m. BNA (−1721,52, 1221,20) e mar (−1650, 1000) devolveram 1. Passeio (−1650, 1136) devolveu 0. | Parcial. Sem teste de impacto a alta velocidade nem varrimento de todas as junções. |
| Consola | No primeiro arranque houve avisos de pré-carregamento e tempo limite de recursos opcionais. Na sessão final, zero erros de consola, excepções não tratadas ou HTTP 404. | Aprovado no percurso |
| Reconhecimento | O nome e o traçado da avenida, a costa e o alinhamento de quarteirões são observáveis. A vista aérea mostra vias elevadas, árvores e volumes herdados sobre a água. A interface e o minimapa ainda contêm referências de Bogotá. | Parcial. Não aceitar como representação fiel de Luanda. |
| Recuperação | `git diff main -- dist` vazio. A branch main continua em a9717f8c. | Aprovado |

![Circulação na Avenida 4 de Fevereiro](FASE_0_3_conducao.jpg)

![Vista de diagnóstico com a sobreposição de Bogotá na área marítima](FASE_0_3_baia.jpg)

Para reproduzir a vista de diagnóstico, definir `window.vistaMarginal=true` na consola. Usar false para regressar. A câmara elevada mostra apenas a vizinhança carregada. A máscara azul assinala água e não representa profundidade.

**Espaço em disco.** Cerca de 499 MiB no worktree no fim do ensaio, incluindo dist (425 MiB), ferramentas, XML e temporários locais em .geo (66 MiB). A pasta versionada source/luanda ocupa 80 KiB em disco e as duas capturas 256 KiB. O histórico Git partilhado fica fora desta medição.

## Próxima decisão

O protótipo exclui parte dos módulos de sedes e obras na resposta HTTP, mas isso não isola toda a cidade. As substituições de texto dependem da versão a9717f8c. Antes de construir, substituir este adaptador por uma configuração explícita de cidade, desactivar catálogos distantes, estruturas e trânsito fixo, e comparar uma vista aérea limpa com a costa OSM. Testar depois um pequeno recorte de elevação com licença e datum verificados, impor uma margem terrestre contínua e validar desníveis nas juntas. Se faltar altimetria, usar uma rampa procedural claramente identificada e pontos de controlo medidos.

Recomenda-se manter o motor e reformular a entrada geográfica. Não ampliar nem iniciar o mapa definitivo sem autorização.
