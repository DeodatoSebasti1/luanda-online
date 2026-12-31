# Passagem de trabalho da fase 0.1

Codex preparou o fork [Luanda Online](https://github.com/DeodatoSebasti1/luanda-online) a partir de [Bogotown](https://github.com/juliannunezbarrero/bogotown). A base de main é `a9717f8c9bbb611c8793b37cdd2dc238a3fb2f50`. A documentação inicial é comum a develop e às duas branches de preparação. O motor, o mapa e a licença permanecem intactos.

## Abertura no Mac

Montar o volume plugins. Na página Home do Antigravity, abrir o menu de projectos no fundo da caixa de mensagem, escolher New Project → Add Folder, seleccionar apenas a pasta indicada e clicar em Create. Pasta a seleccionar — `/Volumes/plugins/LuandaOnline/worktrees/antigravity`. Confirmar com `git status -sb` que a branch é `feature/antigravity-setup`. Codex usa `/Volumes/plugins/LuandaOnline/worktrees/codex`. Reservar `repository` para a base estável.

A clonagem parcial preserva o histórico e descarrega conteúdos a pedido. Cada área mostra apenas os ficheiros da raiz. Depois da autorização, usar `git sparse-checkout add nome-da-pasta` na área própria apenas para os directórios necessários. A primeira leitura pode exigir Internet e espaço adicional.

## Ponto de paragem

A validação desta entrega cobre a documentação e a configuração Git. Não foram instaladas dependências nem executados testes do jogo. Aguardar autorização para a auditoria e os testes de viabilidade. Na próxima passagem, indicar tarefa, branch, alterações, decisões, verificações e bloqueios.
