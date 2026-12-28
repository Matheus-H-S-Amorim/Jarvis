# Vida Local 3.3.1

## Alterações

A matriz voltou aos quatro quadrantes: **Fazer primeiro**, **Planejar**, **Delegar / resolver** e **Reavaliar / fazer depois**. Arrastar ainda atualiza os campos de urgência e importância; os seletores continuam disponíveis. O nível médio da versão 3.3 é convertido para baixo na leitura/migração, pois agora existem apenas dois níveis. Todas as tarefas são mantidas.

O botão ◐ em cada quadrante permite escolher separadamente sua cor de fundo e a cor da linha superior. Restaurar remove as cores personalizadas daquele quadrante. Essas preferências seguem no backup completo e no JSON completo que inclui preferências.

Na tela inicial, cada cartão de Suas áreas agora tem seu próprio botão **Mudar capa** (ao passar o mouse, focar ou em telas de toque). As capas dos cartões são independentes dos cabeçalhos das páginas. O mesmo seletor usado no Motion e nos cabeçalhos inclui um campo para link de imagem ou GIF. No navegador aceita http/https; o APK bloqueia http sem criptografia, então use https e um endereço direto de imagem, não de uma página de site. O endereço fica salvo nos dados/preferências e é usado na renderização. Conteúdo externo depende da internet e de o site permitir acesso; não é baixado ou incorporado ao backup. As vinte fotografias locais continuam disponíveis offline. Links com credenciais e esquemas executáveis são recusados.

O Scalidraw agora calcula níveis verticais mesmo quando há setas de retorno/ciclos, que antes podiam achatar o diagrama em uma única fileira. Ramos paralelos ficam simétricos em torno do eixo dos níveis e rótulos acompanham as formas. **Organizar** aplica direção vertical e enquadra o conteúdo com zoom mínimo de leitura; diagramas altos podem continuar abaixo da área visível. Use Mover/H para navegar e − para ver o conjunto inteiro. Desfazer recupera a geometria anterior. Diagramas arbitrários ainda podem precisar de ajustes manuais.

O painel lateral foi alargado e recebeu controles alinhados, listas com espaço para os nomes, botões de camadas sem texto cortado e lista de quadros com largura adequada. Os recursos de desenho existentes foram mantidos.

## Atualizar

1. Faça Backup completo ZIP dos seus dados e confira o arquivo fora do aplicativo.
2. Substitua o conteúdo da raiz do repositório pelo conteúdo de Jarvis-main, incluindo .github, public, scripts e android.
3. Execute Actions → Gerar APK atualizado (rápido). Não são necessários os quatro secrets.
4. Se for necessário desinstalar por diferença de assinatura, faça isso somente depois de conferir o backup. Instale a nova versão e restaure os dados.

O ZIP contém o código-fonte, não um APK novo. Calendário, Excel, Motion/Ocidian e jogos da versão anterior foram mantidos. Não há sincronização automática entre aparelhos.

## Conferência

Testes do projeto, calendário, migração dos níveis médios, cores/URLs nas preferências, layout com ciclos e interações em DOM simulado. O ambiente não forneceu um navegador executável para confirmar a renderização visual; conferir aparência e gestos no dispositivo real continua necessário.
