# Vida Local / Jarvis 3.1.0

## Atualizar e gerar o APK

1. Na versão antiga, faça **Backup completo (.zip)** e confira que o arquivo foi salvo fora do aplicativo. JSON continua disponível, mas o ZIP inclui anexos e rascunhos.
2. Extraia este pacote e substitua o conteúdo da **raiz** do repositório pelo conteúdo de `Jarvis-main/`, incluindo `.github`, `public`, `scripts` e `android`. Não envie o projeto para dentro de `public`.
3. Faça commit. Abra **Actions → Gerar APK atualizado (rápido) → Run workflow** na branch main.
4. Ao concluir, baixe o artefato `VidaLocal-3.1.0` ou `downloads/VidaLocal-3.1.0.apk` publicado pelo workflow.
5. Instale e confira os dados. Caso a assinatura seja diferente, faça backup antes de desinstalar a versão antiga; instale a nova e restaure o ZIP.

Os quatro secrets continuam dispensados: o APK usa a assinatura automática de desenvolvimento, que pode variar entre compilações. Este pacote contém o código-fonte completo, não um novo APK compilado.

## Tarefas

- Quatro colunas: Fazer, Fazendo, Feito e Fazer Depois. Arrastar continua mudando status e ordem.
- O popup de uma tarefa existente tem **Excluir tarefa**, em vermelho, com confirmação. Desfazer recupera o registro; anexos não são removidos fisicamente ao excluir a tarefa.
- Subtarefas ficam visíveis nos cartões e podem ser marcadas sem abrir o editor.
- O botão Editar acompanha o estilo do aplicativo.
- Urgência e importância podem ser baixas ou altas. Registros antigos recebem baixa/baixa, sem mudar seus demais campos.
- A matriz abaixo do quadro usa as mesmas tarefas, sem duplicação. Ela mostra todas as tarefas, independentemente dos filtros do quadro. Altere os seletores na matriz ou no editor; o status permanece independente.

## Excel

- Enter salva a célula e avança uma linha, mantendo o mesmo campo de entrada ativo para continuar digitando. Tab avança uma coluna; Shift+Tab volta.
- Selecione intervalos arrastando, com Shift+clique, com **Selecionar várias** (também por dois toques, início/fim) ou com **Selecionar intervalo…**. A seleção serve para formatação, copiar/colar e outras ações; não exige preencher células.
- Arraste o pequeno puxador no canto da seleção para preencher. Selecione A1:A3 contendo 1, 2, 3 e arraste até A10: serão gerados 4 até 10. Progressões aritméticas horizontais/verticais, datas ISO e sufixos numéricos também são reconhecidos. Padrões irregulares são repetidos. Fórmulas ajustam referências relativas e respeitam `$`.
- Digite `=` para listar as funções implementadas no aplicativo, incluindo nomes e aliases em português/inglês. Continue digitando para filtrar. Toque numa sugestão para inserir ou no `?` para ver a sintaxe; a ajuda também aparece após inserir e some quando você continuar escrevendo. Não é o catálogo completo do Microsoft Excel.
- O salvamento automático, importação/exportação e Desfazer/Refazer permanecem disponíveis.

## Scalidraw

- Selecione um elemento ou arraste uma caixa para selecionar vários. **Apagar seleção** e Delete/Backspace removem a seleção; Desfazer recupera.
- Setas criadas começando/terminando sobre uma forma ficam conectadas. Ao mover ou redimensionar as formas, suas pontas acompanham o contorno. Agrupar, duplicar e redimensionar continuam disponíveis.
- **Organizar automaticamente** distribui formas em camadas e roteia conexões para reduzir cruzamentos. Diagramas complexos ainda podem exigir ajustes manuais; Desfazer restaura a posição anterior.
- **Exportar Mermaid** abre código para copiar ou baixar como `.mmd`. Exporta formas de fluxograma, rótulos, conexões identificáveis e estilos básicos. Lápis livre, geometria exata e linhas soltas não têm conversão integral para Mermaid.
- A importação ampliada aceita fluxogramas TD/TB/BT/LR/RL, `style`, `classDef`, `class`, `linkStyle`, cores, fontes e formas básicas `@{}`. Subgraphs são achatados, sem moldura. Não é o renderizador completo do Mermaid; sintaxes/estilos não implementados mostram uma mensagem específica. Configurações de execução e ações/callbacks não são executados.

## Dados e verificação

O calendário não foi modificado. As mudanças aproveitam os registros existentes e mantêm exportação/importação JSON e ZIP. O site salva no mesmo navegador, e o APK no aparelho; não há sincronização automática entre dispositivos. Limpar dados ou desinstalar pode apagar o armazenamento local, por isso mantenha backups.

Foram conferidos sintaxe, testes automatizados do projeto, calendário, empacotamento web/Android e interações em DOM simulado: tarefas, matriz, subtarefas, exclusão/undo, editor persistente após Enter, seleção, sugestões, estilos, conexão/movimento de setas e persistência. O teclado e os gestos ainda precisam de confirmação no tablet físico. A compilação final do APK será feita pelo GitHub Actions.
