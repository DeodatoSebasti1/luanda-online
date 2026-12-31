# Luanda Online

O objectivo é criar um mundo aberto multijogador para navegador inspirado em Luanda, Angola. A equipa usará o Bogotown como referência técnica. A área inicial da cidade, os dados locais e a capacidade multijogador continuam por decidir.

## Fases e decisões

- **0.1 — Infraestrutura.** Manter a base original em main, partilhar a documentação em develop e separar as áreas de trabalho. Esta fase termina com a verificação do Git e do armazenamento.
- **0.2 — Auditoria e viabilidade.** Aguardar autorização. Identificar os componentes dependentes de Bogotá, verificar licenças e medir carregamento, memória e desempenho no MacBook Air M1 com 8 GB. Avaliar o custo da sincronização entre jogadores. Entregar resultados e riscos antes de propor alterações.
- **Protótipo futuro.** Só após aprovação dos resultados, escolher uma zona de Luanda e definir critérios de desempenho e de ligação entre jogadores.

## Armazenamento

Usar o volume externo para o repositório, os recursos, os dados cartográficos e os temporários. Manter os dados originais separados dos processados. O Git guarda a documentação partilhada. As pastas externas não são sincronizadas pelo fork.

## Actualização após a fase 0.4

As fases 0.2, 0.3 e 0.4 foram concluídas. Os resultados publicados substituem as previsões iniciais.

- **0.5 — Arquitectura híbrida.** Manter as 16 células da Marginal, isolar o arranque local e reutilizar os componentes do motor optimizado. Separar fontes geográficas, recursos e modelos substituíveis.
- **0.6 — Validação.** Após autorização, medir estabilidade, perfis, memória, compatibilidade Safari/Chrome e transições entre células.
- **0.7 — Inventário e selecção de recursos angolanos.** Comparar edifícios, veículos, materiais, vegetação e outros recursos com referências locais e confirmar licenças antes de os activar.

Uma expansão para 10, 25 ou 50 km² depende de autorização e dos resultados das medições.
