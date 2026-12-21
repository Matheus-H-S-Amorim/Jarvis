# Vida Local / Jarvis 3.0.0

Base: ZIP enviado por Matheus, correspondente ao commit c898e579041508cd64ef68e56847183dd8b790b8 (2.7.2), confirmado no GitHub em 21/12/2026. Nenhum registro pessoal foi incluído ou substituído.

## Substituir no GitHub

1. Antes de atualizar, abra o app/site antigo e exporte seu JSON mais recente. Guarde uma cópia fora do aparelho.
2. Extraia este ZIP. Copie **o conteúdo de Jarvis-main/** sobre a raiz do repositório, incluindo `.github`, `public`, `lib`, `android`, `scripts` e `sw.js`. Não coloque outra pasta Jarvis-main dentro do repositório.
3. Faça commit. O GitHub Pages continua publicando a raiz de main.
4. Após a publicação, reabra o site. Na primeira utilização desta versão no navegador, importe seu JSON antigo se ele ainda não aparecer. Depois, o salvamento é automático neste dispositivo.
5. Para gerar o APK: execute **Actions → Gerar APK atualizado (rápido) → Run workflow**. O resultado será `downloads/VidaLocal-3.0.0.apk`, além do artefato da execução. Não é necessário rodar os testes de emulador para essa compilação.

## Dados, anexos e rascunhos

O site agora guarda os registros em IndexedDB. O APK mantém os registros em arquivo privado com gravação atômica; os anexos e rascunhos usam armazenamento separado da origem local do WebView. Fechar o app ou reiniciar o aparelho não apaga registros salvos. Há indicação de gravação pendente ou falha.

Isso não é uma promessa de conservação eterna: limpar dados do navegador, desinstalar o APK, modo privado, falta de espaço ou perda do aparelho podem remover dados locais. Não há sincronização automática entre aparelhos. Faça **Backup completo (.zip)** regularmente e antes de atualizar. O navegador solicita armazenamento persistente quando houver suporte; ele pode negar o pedido.

- **JSON**: registros, calendário, planilhas, metadados e referências aos anexos. Compatível com backups antigos. Não contém os novos arquivos binários.
- **Backup ZIP**: registros completos + fotos/arquivos separados + rascunhos. Use para trocar de aparelho ou recuperar tudo.
- **Restaurar ZIP**: valida o arquivo antes da substituição e pede confirmação. Os anexos antigos não são apagados automaticamente, inclusive os de alterações desfeitas.
- Cada anexo: até 100 MB; backup ZIP para importar: até 512 MB compactados / 768 MB descompactados; exportação binária no APK: até 256 MB. São limites explícitos de memória, superiores ao limite antigo de JSON de 32 MB.
- O JSON continua limitado a 32 MB para intercâmbio legado; os registros locais nativos aceitam até 128 MB. Não há limite de quantidade de tags por tarefa além do tamanho do registro (2 MB de metadados).
- O rascunho da tarefa é guardado a cada alteração, sem alterar a tarefa publicada até tocar em **Salvar tarefa**. Reabrir a mesma tarefa recupera o rascunho. Não feche o processo do aparelho antes de aparecer a indicação de rascunho salvo.
- Desfazer/refazer: até 40 operações de registros/planilhas nesta sessão; o Scalidraw mantém seu histórico próprio. Os históricos não sobrevivem ao reinício; os dados salvos sobrevivem.

## Tarefas

Popup amplo com título, status, prioridade, categoria, prazo, cor personalizada ou cor da categoria, tags com #, links, editor de descrição, fotos/arquivos e checklist. Cole um endereço completo no editor para inserir um link azul, ou use Inserir link. Inserir fotos coloca a foto no texto e na lista de anexos. Outros arquivos ficam na lista e podem ser baixados. Links aceitos: http/https.

Arraste o cartão com o mouse entre Fazer / Fazendo / Feito e para reordenar. No toque, segure a alça ⠿ e mova. A rolagem horizontal acompanha as bordas. Filtre por categoria, prioridade, tags ou texto. Os botões Desfazer/Refazer desfazem inclusive mudanças de cor, edição e movimentação.

## Excel

Crie várias planilhas; cada uma tem várias abas. Edite uma célula por duplo clique, Enter/F2 ou digitando. A barra de fórmulas também edita a célula selecionada. A edição da célula é salva automaticamente após breve pausa e ao sair dela; na barra, confirme com Enter ou saia do campo.

- Seleção: arraste sobre células ou Shift+clique. Copiar/colar: Ctrl+C/Ctrl+V (valores TSV; dentro desta sessão mantém fórmulas e estilos). Ctrl+Z e Ctrl+Y/Ctrl+Shift+Z desfazem/refazem a planilha. Durante edição textual, Escape encerra a edição; alterações já salvas podem ser desfeitas.
- Preencher: arraste o quadradinho da seleção para a direita/baixo; ele repete o bloco e ajusta referências relativas, preservando `$A$1`, `A$1` e `$A1`.
- Fórmulas entre abas: `='Outra aba'!$A$1`.
- Funções: SOMA/SUM, MEDIA/AVERAGE, MEDIA.GEOM/GEOMEAN, MEDIA.PONDERADA/WEIGHTEDAVERAGE, SOMARPRODUTO/SUMPRODUCT, DESVPAD.A/STDEV.S, DESVPAD.P/STDEV.P, SE/IF, SEERRO/IFERROR, PROCV/VLOOKUP, PROCX/XLOOKUP, INDICE/INDEX, CORRESP/MATCH, MIN/MAX, CONT.NUM/COUNT, CONT.VALORES/COUNTA, E/AND, OU/OR, NAO/NOT, ABS, RAIZ/SQRT, ARRED/ROUND, POTENCIA/POWER. PROCX e CORRESP fazem busca exata; outros modos não são uma implementação integral do Excel.
- Operadores: + - * / ^, comparação, concatenação & e porcentagem %. Use ponto decimal nas fórmulas e `;` entre argumentos (também aceita `,` como separador de argumentos).
- Exemplos: `=SOMA(B1:B9)`, `=SE(A1>0;"Sim";"Não")`, `=SOMARPRODUTO(A1:A9;B1:B9)/SOMA(B1:B9)`, `=PROCV(D1;A1:B9;2;FALSO)`.
- Erros: #DIV/0!, #NOME?, #N/D, #REF!, #VALOR!, #NUM!, #CICLO! e #LIMITE!.
- Formatação: fundo, texto, fontes, tamanho, negrito/itálico/sublinhado, moeda, percentual, regras condicionais e tabelas com cabeçalho/faixas. Ordenação e filtro da coluna selecionada. Congelar até a célula: selecionar B2 congela a linha 1 e coluna A; Descongelar remove.
- Imagens ficam na aba, ancoradas a uma célula. Altere âncora e largura na lista abaixo da grade.
- Exportar .xlsx inclui abas, valores, fórmulas, estilos e imagens PNG/JPEG/GIF. Exportar CSV contém apenas os valores da aba atual (CSV não representa estilos/imagens/abas). Exportar todas gera um ZIP de arquivos .xlsx.
- O backup completo ZIP é o formato fiel para todas as regras, imagens e metadados. O XLSX inclui metadados próprios para uma ida e volta dentro do Vida Local. Nem todos os recursos do Excel externo (macros, gráficos, tabelas dinâmicas, fórmulas não suportadas e recursos proprietários) são implementados. Não use o app como substituto integral do Microsoft Excel.
- Limites: 100 abas por planilha, até 50 mil células visíveis (1000 linhas / 100 colunas), 100 mil células armazenadas por aba e 50 mil células por importação. Expanda a grade pelo botão + Linhas/colunas.

## Offline

O APK inclui código, bibliotecas e imagens. O site instala um service worker após a primeira abertura online; depois que os arquivos forem armazenados, poderá reabrir offline nesse navegador. Links externos continuam exigindo rede.

## Scalidraw

Ferramenta Selecionar: arraste uma caixa vazia para selecionar vários elementos; Shift adiciona/remove. Agrupar/Desagrupar faz os elementos se moverem juntos. Duplicar seleção mantém o agrupamento da cópia independente. Arraste o quadradinho inferior direito para redimensionar a seleção. Ctrl+G agrupa, Ctrl+Shift+G desagrupa e Ctrl+D duplica. Desfazer/Refazer funciona nas mudanças de grupo e geometria.

## APK sem secrets: assinatura automática de desenvolvimento

Esta revisão não exige VIDA_KEYSTORE_BASE64, VIDA_STORE_PASSWORD, VIDA_KEY_ALIAS nem VIDA_KEY_PASSWORD. Se esses secrets já existirem no GitHub, os workflows não os utilizam. Não é necessário criá-los nem gerar uma chave no seu computador.

Depois de substituir os arquivos e fazer commit, execute **Actions → Gerar APK atualizado (rápido) → Run workflow**, na branch main. O workflow usa `:app:assembleDebug`; o Android Gradle Plugin cria e usa a chave padrão de desenvolvimento do ambiente de compilação. O APK continua assinado; ele não depende de uma chave privada fornecida por você.

A assinatura pode mudar entre execuções do GitHub. Use este procedimento ao atualizar:

1. Na versão instalada, faça **Backup completo (.zip)**, incluindo fotos, arquivos e rascunhos, e guarde-o em Downloads ou outro local fora dos dados privados do aplicativo. Se estiver migrando de uma versão antiga sem backup ZIP, guarde primeiro seu JSON e os arquivos originais disponíveis.
2. Confira se o backup foi salvo. Não desinstale antes disso.
3. Desinstale a versão antiga, instale o APK recém-gerado e use **Restaurar ZIP**. Se o backup antigo for JSON, use **Importar JSON**.
4. Confira os registros restaurados e continue o uso.

Desinstalar apaga os registros e anexos privados do app. O backup deve estar fora desses dados. Não há garantia de atualização direta sobre uma instalação anterior, porque a chave de desenvolvimento não é fixa entre ambientes. Esta compilação é para instalação direta pessoal, não para publicação na Play Store.

O applicationId permanece `br.com.matheus.vidalocal`, versionCode 300 e versão 3.0.0. Os recursos e o formato dos dados são os mesmos do pacote 3.0.0 anterior; esta revisão ajusta apenas a compilação, sua configuração Android e a documentação.

## Verificações desta entrega

Veja `docs/VERIFICACAO-3.0.md`. O APK final será compilado pelo seu GitHub sem configurar secrets. Esta entrega contém o código-fonte, não um APK novo.

A descrição textual de uma tarefa mantém o limite de 20 mil caracteres; o editor informa se esse limite for excedido. Fotografias e outros anexos não consomem esse limite de texto.

## Correção da estrutura de upload (erro do GitHub Actions)

Uma cópia inteira do projeto dentro de `public/` cria `public/public`, `public/server.mjs` e troca o `public/index.html` pelo arquivo da raiz. Isso causa as duas falhas de integração mostradas no GitHub.

**Ao enviar este pacote, abra a raiz do repositório Jarvis (aba Code), sem entrar na pasta public.** Arraste o conteúdo de `Jarvis-main/` para a raiz e faça commit, incluindo `.github/workflows` e `scripts`.

Depois rode **Actions → Gerar APK atualizado (rápido) → Run workflow**. O primeiro passo identifica a cópia duplicada do próprio projeto, restaura a entrada local se necessário e remove os arquivos de projeto colocados dentro de public por engano. O workflow faz um commit dessa correção; o histórico Git conserva as versões anteriores. Ele não altera os registros guardados no navegador ou no tablet. A execução também conserva uma cópia temporária da estrutura removida no diretório temporário do runner.

A lista `scripts/public-assets.json` agora define exatamente os recursos que entram no pacote estático e no APK. Arquivos extras, dados e cópias de servidor não são incluídos por uma cópia indiscriminada da pasta public. Ao desenvolver recursos novos no futuro, adicione os novos arquivos públicos nessa lista.

Os testes de integração continuam ativos, incluindo uma regressão que simula o upload incorreto e confere a preservação dos arquivos válidos.
