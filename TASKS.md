# Tarefas

| ID | Prioridade | Responsável | Entrega | Dependência | Estado |
| --- | --- | --- | --- | --- | --- |
| 01 | P0 | Codex | Volume, fork, remotes e referência original | Nenhuma | Concluída |
| 02 | P0 | Codex | Documentos de raiz e áreas de trabalho separadas | 01 | Concluída |
| 03 | P0 | Responsável do projecto | Autorizar a fase 0.2 | Relatório da fase 0.1 | Concluída |
| 04 | P1 | Codex | Identificar dependências do mapa e requisitos do servidor | 03 | Pronta |
| 05 | P1 | Antigravity | Auditoria técnica, desempenho inicial, inventários e preparação para Fase 0.3 (`docs/FASE_0_2_AUDITORIA.md`) | 03 | Concluída |
| 06 | P2 | Codex e Antigravity | Consolidar resultados e recomendar próximos passos | 04 e 05 | Concluída |
| 07 | P0 | Antigravity | Fase 0.4 — Otimização do motor gráfico, 4 perfis, DPR e relatório (`docs/FASE_0_4_DESEMPENHO.md`) | 06 | Concluída |
| 08 | P0 | Codex | Fase 0.5 — Reconstrução geográfica de Luanda | 06 | Pronta |
| 09 | P1 | Codex e Antigravity | Fase 0.6 — Integração conjunta (motor otimizado + geografia de Luanda) | 07 e 08 | Bloqueada |

## Reserva de ficheiros

Sem edições activas em `feature/antigravity-setup` após a entrega da Fase 0.4 (Tarefa 07). Alterações realizadas apenas em `dist/` (camada genérica do motor gráfico), `source/prueba_perfiles_graficos.mjs`, `docs/FASE_0_4_DESEMPENHO.md`, `TASKS.md` e `HANDOFF.md`. A aguardar autorização para integração conjunta na Fase 0.6.
