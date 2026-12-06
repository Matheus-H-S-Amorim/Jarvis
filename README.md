# Jarvis

Um calendário de uma única página, em português. Sem instalação ou dependências.

- **Anos:** vários anos completos, com todos os dias. Clique no título de um ano para aproximar.
- **Meses:** os doze meses do ano escolhido. Clique no nome de um mês para ver suas semanas.
- **Semanas:** todas as semanas do mês, com dias maiores. O seletor no canto também alterna os níveis.
- **Marcar períodos:** pressione e arraste sobre os dias em qualquer nível. Ao soltar, escolha uma cor e escreva uma observação. A seleção inclui todos os dias entre o início e o fim, mesmo entre meses e anos. Arrastar perto da borda superior ou inferior rola a tela.
- **Ver observações:** passe o mouse ou o foco do teclado sobre o dia colorido. Clique para anotar no dia; as marcações de períodos que o abrangem também aparecem no editor e podem ser editadas.
- **Lista do mês:** clique no pequeno ícone de lista ao lado do mês. Adicione planos e marque os concluídos. A lista permanece escondida ao fechar.
- **Animação e som:** as mudanças de nível aproximam o calendário; a seleção anima os dias e reproduz um som discreto, sintetizado no navegador. O botão de som o desativa. A preferência de reduzir movimentos do dispositivo é respeitada.
- **Teclado:** Tab navega entre os controles; Enter ou espaço abre um dia. Setas mudam o dia em foco. Shift + setas seleciona um período e Enter abre a anotação. Escape cancela a seleção ou fecha o editor.
- **Backup:** o menu de três pontos exporta e importa JSON. A importação combina os registros, sem apagar as anotações atuais.

## Dados

As anotações são salvas no navegador e não são enviadas ao GitHub. Não há sincronização entre aparelhos. Exporte cópias para evitar perda ao limpar os dados do navegador. Dados da versão anterior (`vida-em-dia.v1`) são preservados e migrados na primeira abertura: planos mensais viram itens nas listas dos meses, e os outros planos viram anotações nos dias e períodos correspondentes.

## Publicação

`index.html` na raiz é o site completo, publicado no GitHub Pages a partir de `main`. O arquivo `.nojekyll` evita processamento por Jekyll. Não há compilação, assinaturas ou serviços pagos. Os anos suportados vão de 1900 a 2100; semanas começam na segunda-feira.
