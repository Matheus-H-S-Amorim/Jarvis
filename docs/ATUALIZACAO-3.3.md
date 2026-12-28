# Vida Local / Jarvis 3.3.0

## Atualização e dados

Antes de atualizar, faça **Backup completo ZIP**, confira o arquivo e guarde-o fora do aplicativo. Copie o conteúdo de Jarvis-main para a raiz do repositório, incluindo .github, public, scripts e android. Não coloque o projeto dentro de public. Faça commit e execute Actions → Gerar APK atualizado (rápido). Continua sem os quatro secrets; o pacote contém código, não um novo APK compilado. A assinatura de desenvolvimento pode mudar; antes de desinstalar, confira seu backup. Depois instale e restaure o ZIP, se necessário.

O calendário não foi alterado. JSON e ZIP continuam disponíveis. Registros antigos não são substituídos por exemplos. Dados e capas escolhidas permanecem locais, sem sincronização entre aparelhos. Imagens inseridas nas notas são anexos separados: use ZIP para um backup completo, pois JSON não transporta os arquivos binários.

## Motion

- Blocos compactos, sem perímetro, com + e alça ao passar o mouse/focar; a alça seleciona e abre um menu ou permite arrastar. Opções: tipo, duplicar, excluir, sair do nível, cor do texto e fundo.
- Texto vazio mostra “Press / to insert blocks” durante edição. / abre tipos em inglês; /code, /page e /image filtram o menu. Clique na opção ou pressione Enter para escolher o primeiro resultado.
- `- ` cria lista com marcadores, `1. ` lista numerada, `[] ` checklist e `> ` toggle. O espaço faz parte do atalho.
- Enter continua a lista; num item vazio, encerra a lista. Enter no título do toggle cria um filho. Shift+Enter mantém a linha dentro do mesmo bloco. Tab coloca um bloco sob um toggle anterior no mesmo nível; Shift+Tab retira um nível.
- Toggles guardam blocos filhos. A seta mostra/esconde o conteúdo. Ao arrastar sobre um toggle, o bloco entra nele; ao arrastar sobre outra linha, passa ao nível dela. Descendentes acompanham o pai. O menu “Mover para fora” oferece alternativa ao arraste.
- /page cria uma página filha e um link no ponto de inserção. /image importa uma imagem do dispositivo e permite legenda.
- Código tem caixa cinza, seletor de linguagem e destaque básico para palavras-chave, números, strings e comentários. C, C#, Java, JavaScript, Python, HTML, CSS, R e outras opções estão incluídas. É um realce leve, não um compilador ou analisador completo de cada linguagem.
- Salvamento após uma pausa de aproximadamente 900 ms, com indicador. Aguarde antes de fechar. Mantidos limites de 200 blocos e 20 mil caracteres por página.

## Capas e Ocidian

O seletor oferece as cinco fotografias existentes e 15 novas fotografias locais, também disponíveis offline. Use Mudar capa no Motion e nos cabeçalhos das páginas do aplicativo que já tinham capa (o calendário continua sem capa). No computador, o botão aparece ao passar o mouse sobre a imagem. A escolha das capas do aplicativo vai nos backups das preferências; capas das notas vão no registro da página.

Ocidian tem abas de notas, superfície de leitura mais limpa, nota diária, contagem de palavras/caracteres e grafo lateral opcional, mantendo Markdown, links [[nota]], backlinks, busca, árvore, favoritos e personalização do grafo. Seu botão Salvar nota permanece necessário para persistir edições do Ocidian; o salvamento automático descrito acima é do Motion.

## Excel

Sugestões mostram apenas nomes em inglês, sem duplicar nomes portugueses. Fórmulas antigas em português continuam sendo calculadas. Foram adicionadas mais de 100 funções, com descrição e sintaxe, incluindo matemática, estatística, texto, datas, critérios e finanças. Destaques: SUMIF/SUMIFS, COUNTIF/COUNTIFS, AVERAGEIF/AVERAGEIFS, MEDIAN, VAR.S/P, PERCENTILE.INC, ROUNDUP/DOWN, LOG/LN, trigonometria, DATE/YEAR/MONTH/DAY, PV/FV/PMT/NPER/RATE, NPV/XNPV/IRR e IPMT/PPMT.

As funções implementam o subconjunto descrito no menu: critérios usam comparação simples, sem curingas; datas usam serial numérico; procure DATE para construir datas. Use ponto para decimais nas fórmulas e ponto e vírgula ou vírgula entre argumentos. Funções financeiras usam taxa por período e sinais opostos para pagamentos e recebimentos; IRR/RATE usam solução numérica e podem retornar #NUM! sem convergência. Não há paridade integral com o Microsoft Excel ou com seus formatos/locales.

## Tarefas e Scalidraw

A matriz agora tem três níveis de urgência e importância: baixa, média e alta. As nove regiões mostram os mesmos registros do quadro. Arrastar entre regiões atualiza ambos os campos; em telas de toque, segure o cartão por aproximadamente 350 ms e mova. Os seletores permanecem como alternativa. Tarefas antigas mantêm seus níveis baixo/alto, sem conversão arbitrária.

Scalidraw: barra flutuante de ferramentas, painel de contorno/fundo/espessura/traço/opacidade, camadas, menu de ações, zoom e histórico. Estilos afetam a seleção ou os próximos elementos. Organizar centraliza os níveis do diagrama e enquadra o conjunto, reduzindo cruzamentos. Diagramas complexos ainda podem exigir ajustes. Mantidos grupos, vínculos entre setas/formas e Mermaid.

## Jogos

- Velha: duas pessoas no mesmo aparelho ou contra o computador, com seletor de modo.
- Cobrinha: direcional, pequeno joystick, toque/arraste no campo e teclado; bordas se conectam. Pedras e corpo causam derrota. Aparência com segmentos e alimento coloridos.
- Memória: pares em emoji coloridos, sem animação de hover e com espera menor para desvirar pares incorretos.
- Jardim em Guarda: jogo original de defesa em cinco caminhos; escolha flor geradora, broto de ataque ou tronco e toque na grade. Sobreviva por 90 segundos.
- Duelo de Torres: jogo original de cartas e unidades em duas pontes. Energia regenera; escolha uma carta e toque na metade inferior para invocar. Destrua a torre central rival ou vença por resistência aos 180 segundos.
- Arena Prisma: jogo original de sobrevivência de 90 segundos. Mova por teclado/direcional, toque no campo para atirar ou use Disparar para mirar no adversário mais próximo. A cada cinco eliminações, recupera um pouco de vida.

Os três novos jogos têm arte e regras próprias, partidas locais contra o computador, sem multiplayer em rede, campanhas, progressão persistente ou recursos equivalentes aos jogos comerciais que inspiraram o pedido. São minigames, não reproduções integrais. Recomeçar inicia outra partida; Pausar interrompe a simulação.

## Conferências

Sintaxe, testes do projeto e calendário, cálculos financeiros/matemáticos, preservação de preferências, centralização de camadas e interações em DOM simulado. A versão final do APK será compilada no GitHub Actions. Não foi possível executar o Chromium neste ambiente; aparência renderizada, equilíbrio dos jogos e gestos no tablet real ainda precisam ser confirmados.
