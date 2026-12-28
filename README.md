# Vida Local / Jarvis 3.3.1

Organizador pessoal com calendário visual, tarefas, notas Motion/Ocidian, Scalidraw, planilhas Excel e minigames.

**Leia [docs/ATUALIZACAO-3.3.1.md](docs/ATUALIZACAO-3.3.1.md) antes de atualizar e gerar o APK.** Inclui compilação sem secrets, migração de dados e instruções de uso.

## Dados e backup

Registros salvos são reabertos automaticamente no mesmo navegador/aparelho. No site, utiliza IndexedDB; no APK, os registros usam arquivo privado atômico, e anexos/rascunhos ficam separados no armazenamento local do WebView. Não há sincronização automática entre aparelhos.

- Exportar/importar JSON mantém compatibilidade com os arquivos antigos.
- **Backup completo (.zip)** inclui registros, calendário, planilhas, fotos, arquivos e rascunhos. Use-o para levar tudo a outro aparelho.
- Fechar/reiniciar não apaga registros salvos. Limpar dados do site ou desinstalar o APK pode apagá-los: guarde backups privados fora do dispositivo.
- A tela de entrada local não cifra arquivos exportados. Não envie seus JSON/ZIP pessoais ao repositório público.

## Publicação

O GitHub Pages publica a raiz de main, com `.nojekyll`. Substitua o conteúdo da raiz pelos arquivos deste projeto, incluindo `.github/`.

Para o APK, use **Actions → Gerar APK atualizado (rápido)**. O resultado será `downloads/VidaLocal-3.3.1.apk`. Este pacote contém o código, não um APK recém-compilado. Os APKs antigos em downloads são versões históricas.

## Desenvolvimento

Node.js 24:

```bash
npm run check
npm run test:all
npm run build:pages
npm run build:android-assets
```

`npm start` / INICIAR.cmd abre o servidor local. A interface usa o mesmo salvamento local e os mesmos backups. O backend SQLite histórico e o suporte ao Gemini permanecem para compatibilidade; dados locais privados não são publicados.

As bibliotecas de XLSX e ZIP estão incluídas em public/vendor, para uso offline. Créditos e licenças: [docs/TERCEIROS.md](docs/TERCEIROS.md).





## Resumo da Aplicação:


O **Vida Local / Jarvis** é um **organizador pessoal integrado**, pensado para reunir planejamento, notas, finanças, hábitos, estudos e outras áreas da vida em um único aplicativo. Atualmente está na versão **3.3.1**, com site e projeto para gerar APK Android.

Você pode enviar este panorama para a outra IA:

### Organização e interface geral

- Tela inicial em formato de **galeria de áreas**, com cartões e fotografias.
- Áreas principais: **Organização, Saúde e bem-estar, Finanças, Conhecimento e Vida pessoal**.
- Navegação lateral recolhível, com páginas e subpáginas.
- Quatro temas visuais, além de modos claro e escuro.
- Capas personalizáveis nos cartões das áreas, nos cabeçalhos e nas páginas do Motion.
- Seletor com **20 fotografias locais** e opção de inserir links de imagens ou GIFs.
- Ajustes de perfil e preferências.

### Calendário visual — principal destaque do projeto

- Visualização de vários anos, com aprofundamento em meses e semanas.
- Abertura a partir do ano atual e navegação para anos anteriores.
- Seleção de dias e intervalos para adicionar cores, rótulos e observações.
- Observações específicas do ano.
- Seleção de meses e sequências de meses por **contornos coloridos contínuos**.
- Até três faixas de contorno sobrepostas.
- Opção de ocultar os dias na visão de anos.
- Listas associadas aos meses.
- Transições visuais e efeitos sonoros discretos, com opção de silenciar.

### Tarefas e planejamento

- Quadro com quatro status: **Fazer, Fazendo, Feito e Fazer Depois**.
- Movimentação e reordenação de tarefas por arraste.
- Categorias, prioridades, prazos, tags e filtros.
- Cor personalizada do cartão ou herdada da categoria.
- Descrição com formatação, links, imagens e arquivos anexados.
- Checklist de subtarefas, também acessível diretamente no cartão.
- Editor amplo, rascunhos, exclusão com confirmação e histórico para desfazer ações.
- Planejamento semanal.
- **Matriz de urgência e importância** com quatro quadrantes:
  - Fazer primeiro;
  - Planejar;
  - Delegar / resolver;
  - Reavaliar / fazer depois.
- Arrastar uma tarefa entre quadrantes atualiza sua urgência e importância.
- Fundo e linha superior de cada quadrante personalizáveis.

### Motion — páginas e blocos

Espaço inspirado na experiência de organização do Notion.

- Páginas dentro de páginas, árvore de navegação, busca e favoritos.
- Capas, ícones e galeria de subpáginas.
- Editor com linhas compactas, botão de inserção e alça de arraste.
- Menu de comandos por `/`.
- Texto, títulos, listas com marcadores e numeradas, checklist, citações, destaques e divisores.
- **Toggles com blocos aninhados**, incluindo listas e outros conteúdos recolhíveis.
- Atalhos como `- `, `1. ` e `> `.
- Inserção de imagens com legendas.
- `/page` para criar subpáginas e `/code` para blocos de código.
- Seletor de linguagem e realce básico de sintaxe.
- Cores do texto e do fundo por bloco.
- Duplicação, exclusão, mudança de tipo e reorganização dos blocos.
- Salvamento automático após uma pausa na escrita e lixeira restaurável.

### Ocidian — notas conectadas

Espaço inspirado na organização de conhecimento do Obsidian.

- Notas em **Markdown**.
- Links internos `[[nome da nota]]`, sugestões de links e backlinks.
- Árvore de notas, busca, favoritos e abas.
- Modos de edição e leitura.
- Criação de nota diária.
- Grafo global ou local, inclusive ao lado do editor.
- Nós arrastáveis, zoom e navegação pelo grafo.
- Personalização de cores, tamanho dos nós, conexões e forças de distribuição.
- Contagem de palavras e caracteres.
- Salvamento pelo botão da nota.

### Scalidraw — desenhos e diagramas

- Vários quadros de desenho.
- Retângulos, losangos, elipses, linhas, setas, texto e desenho livre.
- Seleção individual ou múltipla por caixa.
- Agrupar, desagrupar, duplicar, mover, redimensionar e excluir.
- Setas vinculadas às formas, acompanhando seus movimentos.
- Contorno, preenchimento, espessura, tracejado, opacidade e ordem das camadas.
- Zoom, movimentação da tela e desfazer/refazer.
- Importação e exportação de **fluxogramas Mermaid**, com suporte parcial a estilos.
- Organização automática vertical, centralização de níveis e tratamento de conexões de retorno.
- Barra flutuante de ferramentas e painel lateral de propriedades.

### Planilhas — módulo chamado Excel

- Vários arquivos de planilha, cada um com várias abas.
- Grade com colunas por letras e linhas numeradas.
- Interface com faixa de opções, barra de fórmulas e abas inferiores.
- **131 nomes de funções disponíveis nas sugestões**, incluindo 107 funções adicionadas na atualização 3.3.
- Funções matemáticas, estatísticas, financeiras, lógicas, de texto, datas e buscas.
- Referências entre células, intervalos, referências fixas e fórmulas entre abas.
- Sugestões de funções em inglês, com sintaxe e descrição.
- Compatibilidade mantida com os nomes portugueses anteriormente implementados.
- Seleção de intervalos, copiar/colar e preenchimento inteligente de sequências.
- Formatação de fontes, cores, alinhamento, quebra de texto e formatos numéricos.
- Formatação condicional, tabelas, ordenação, filtros e localizar.
- Congelamento de linhas e colunas.
- Inserção de imagens na aba.
- AutoSoma, resumo da seleção, salvamento automático e desfazer/refazer.
- Importação e exportação de Excel/CSV e exportação conjunta das planilhas.

### Finanças pessoais

- Dashboard de receitas, despesas, saldo e patrimônio.
- Lançamentos por data, categoria e situação de pagamento.
- Contas em aberto e indicadores do orçamento.
- Gráficos de gastos, receitas versus despesas e evolução patrimonial.
- Cadastro manual de investimentos e histórico de saldos.
- Metas e desejos com acompanhamento de progresso.
- Planejamento financeiro de viagens.
- Limites, relatórios, simuladores e indicadores de saúde financeira.
- **Sem conexão bancária ou atualização automática de cotações.**

### Rotina, hábitos e foco

- Planejamento semanal e visão mensal.
- Controle diário de hábitos.
- Mapa de consistência e sequência de dias registrados.
- Diário pessoal.
- Revisões periódicas.
- Temporizador de concentração e histórico de sessões.
- Visão geral do dia e acompanhamento de metas.

### Alimentação, treino e saúde

- Cardápio semanal e cadastro de receitas.
- Lista de compras ligada ao planejamento alimentar.
- Diário do que foi efetivamente consumido.
- Registro de calorias, proteínas, carboidratos, gorduras e fibras informadas pelo usuário.
- Totais por refeição, dia e receitas/porções.
- Registro de horários de jejum.
- Planos de treino, exercícios, séries, repetições, cargas, descanso e observações.
- Cronômetros e histórico de sessões de treino.
- Registros de água, sono, peso e humor.
- Consultas, exames e lista de medicamentos.

### Conhecimento e estudos

- Biblioteca de livros com status, páginas lidas, notas e prazos.
- Leituras atuais, insights/citações, empréstimos e desafio de leitura.
- Área de inglês com materiais, registros de pontuação e atividades em calendário.

### Casa e vida pessoal

- Lista de compras por categorias.
- Cômodos e observações.
- Rotinas domésticas e responsáveis.
- Despensa, estoque e validade.
- Manutenções e custos.
- Combinados da casa.
- Checklist de segurança.
- Contatos e serviços úteis.

### Assistente

- Assistente local para consultar registros e propor algumas ações.
- Interface com esfera animada e personalização.
- Recursos de voz sujeitos ao suporte do navegador/dispositivo.
- Integração opcional com Gemini para ideias gerais, separada das consultas pessoais locais.

### Jogos

- Jogo da velha contra o computador ou para duas pessoas no mesmo aparelho.
- Cobrinha com obstáculos, passagem entre bordas, teclado, direcional, joystick e toque.
- Memória com pares coloridos.
- Desafio de reflexo.
- **Jardim em Guarda:** defesa de caminhos.
- **Duelo de Torres:** cartas, unidades e torres.
- **Arena Prisma:** combate e sobrevivência.

Os três últimos são minigames próprios e simplificados, inspirados em mecânicas de jogos comerciais.

### Funcionamento dos dados e limites atuais

- Aplicativo centrado em **armazenamento local**, com uso offline dos recursos locais.
- Site publicado pelo GitHub Pages e projeto Android com geração de APK pelo GitHub Actions.
- Salvamento no navegador ou no aparelho.
- Importação/exportação JSON e **backup completo ZIP**, incluindo anexos e preferências.
- Sem sincronização automática entre aparelhos, colaboração simultânea ou contas em nuvem.
- A entrada por senha é uma barreira local; **não equivale a um sistema completo de autenticação e criptografia**.
- Motion, Ocidian, Excel e Scalidraw implementam subconjuntos próprios das ferramentas que os inspiraram.
- Há recursos ainda sujeitos a refinamento visual, de gestos e de experiência no tablet.
