# Vida Local 3.2 — Excel e Motion

Atualize a raiz do repositório com o conteúdo de Jarvis-main, incluindo .github. Antes, guarde um Backup completo ZIP fora do aplicativo. Para compilar o APK, use Actions → Gerar APK atualizado (rápido). Continua sem secrets; a assinatura de desenvolvimento pode mudar. Se a instalação exigir desinstalar, confirme primeiro seu backup e restaure depois.

## Excel

Interface com cabeçalho verde, faixa de opções Início/Inserir/Dados/Exibir, barra de ferramentas, grade compacta, abas e resumo da seleção (contagem, soma e média). As opções da faixa executam ações reais: AutoSoma, alinhamento, quebra de texto, tabela, nova aba, ordenação, filtro, localizar, congelar e expandir grade. Formatação, importação/exportação, fórmulas, seleção, preenchimento inteligente, sugestões e digitação contínua da versão anterior permanecem disponíveis.

AutoSoma insere os totais na linha abaixo de um intervalo; com uma célula selecionada, soma a coluna acima. Confira a célula de destino antes de usar, pois ela será substituída; Desfazer recupera o valor anterior. A barra de status resume valores numéricos avaliados na seleção. Alinhamento e quebra de texto são preservados no backup e nos metadados próprios de XLSX; aplicativos externos podem não interpretar esses metadados.

## Motion

Capa fotográfica local (troque entre três opções), ícone editável, título amplo, trilha de navegação, árvore de páginas e galeria de subpáginas. O editor mantém os blocos existentes, com ferramentas discretas ao passar o mouse ou focar, áreas de texto que crescem e estilos para títulos, citações, código e destaques.

Digite / no começo de um bloco para escolher seu tipo; Escape fecha o menu. Enter divide o bloco e abre o próximo; Shift+Enter cria uma linha no mesmo bloco. Código e blocos recolhíveis mantêm Enter para novas linhas. Use a alça ⠿ para reordenar com mouse; no tablet, os botões subir/descer permanecem disponíveis. Crie páginas dentro de páginas pelo botão Subpágina. Favoritos, busca, lixeira/restauração e duplicação de blocos foram mantidos.

A escrita salva automaticamente após cerca de 900 ms de pausa. O indicador informa o estado; o botão Salvar nota e Ctrl+S permanecem disponíveis. Aguarde a confirmação antes de fechar. Limites existentes: 200 blocos e 20 mil caracteres por página; se exceder, divida em subpáginas e use Salvar nota para ver a mensagem. O armazenamento continua local e não sincroniza aparelhos.

## Compatibilidade

Esta é uma aproximação independente das interfaces de planilha e páginas das referências, não uma implementação integral de Excel ou Notion. Não inclui colaboração em nuvem, macros, todas as funções do Excel ou bancos de dados relacionais do Notion. O calendário e seu formato de dados não foram alterados. Não incluímos dados pessoais no pacote. O APK será compilado pelo GitHub Actions, não vem compilado neste ZIP.

Verificações: sintaxe, testes do projeto/calendário e integração em DOM simulado. Aparência e teclado devem ser confirmados no navegador/tablet reais.
