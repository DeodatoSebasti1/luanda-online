# Luanda Online

O objectivo é criar um mundo aberto multijogador para navegador inspirado em Luanda, Angola. A equipa usará o Bogotown como referência técnica. A área inicial da cidade, os dados locais e a capacidade multijogador continuam por decidir.

## Fases e decisões

- **0.1 — Infraestrutura.** Manter a base original em main, partilhar a documentação em develop e separar as áreas de trabalho. Esta fase termina com a verificação do Git e do armazenamento.
- **0.2 — Auditoria e viabilidade.** Aguardar autorização. Identificar os componentes dependentes de Bogotá, verificar licenças e medir carregamento, memória e desempenho no MacBook Air M1 com 8 GB. Avaliar o custo da sincronização entre jogadores. Entregar resultados e riscos antes de propor alterações.
- **Protótipo futuro.** Só após aprovação dos resultados, escolher uma zona de Luanda e definir critérios de desempenho e de ligação entre jogadores.

## Armazenamento

Usar o volume externo para o repositório, os recursos, os dados cartográficos e os temporários. Manter os dados originais separados dos processados. O Git guarda a documentação partilhada. As pastas externas não são sincronizadas pelo fork.
