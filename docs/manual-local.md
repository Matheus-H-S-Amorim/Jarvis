> Manual histórico das versões 2.0–2.3 do programa local. Para a versão atual do site e do APK, siga o [README](../README.md): os dados agora ficam na sessão e são guardados por exportação manual de um único JSON. As descrições antigas de SQLite e salvamento no navegador abaixo não representam o fluxo atual.

# Vida Local · versão 2

## Novidades da versão 2.2

No fim de **Visão geral → Meu dia**, há um modelo de semana com sete campos, de segunda a domingo, sem datas. Escreva e clique em **Salvar** no dia correspondente. O modelo não reinicia ao virar a semana. Rascunhos não salvos sobrevivem às atualizações da tela na mesma página, mas não a um recarregamento; a indicação “Alterações não salvas” diferencia os dois estados.

O quadro de tarefas usa os mesmos registros das tarefas já existentes, com colunas **Fazer**, **Fazendo** e **Feito**. Crie uma tarefa, escolha categoria e prioridade e use o seletor de status para movê-la. O prazo é opcional; a conclusão permanece sincronizada com os checkboxes das outras telas. Há busca por título/observações e filtros de categoria/prioridade.

As categorias iniciais são **Insper, Pessoal, DesComp, Cloud, MDados e RSocias**. Em “Gerenciar categorias”, crie ou edite nome/cor. Excluir uma categoria preserva as tarefas e remove apenas o vínculo. As prioridades são **Crítica, Alta, Normal e Baixa**, com explicação na própria tela. Tarefas anteriores são preservadas: concluídas entram em Feito e as demais em Fazer, mantendo a prioridade já informada.

Na esfera do assistente, a flutuação horizontal/vertical é contínua; o grupo inteiro (esfera e círculos) aumenta de raio durante a interação, escuta ou fala. Passar o mouse intensifica o brilho. Os movimentos ficam ativos por padrão conforme o pedido desta atualização, inclusive quando o navegador informa preferência por movimento reduzido; use **Pausar movimentos** para desligá-los. A escolha é guardada neste navegador. O brilho ao passar o mouse continua disponível com a animação pausada. Essas mudanças visuais não fazem chamadas ao Gemini.


## Novidades da versão 2.1

- **Modo escuro:** use o botão de sol/lua no topo. A preferência é guardada neste navegador; sem escolha manual, segue o sistema.
- **Inglês:** biblioteca pessoal de séries, filmes e livros com notas e links; sugestões do British Council e fontes oficiais; histórico de simulados DET; gráfico das notas por data na escala de 10 a 160; calendário exclusivo para atividades e simulados. Subnotas são opcionais. Notas são registros manuais de prática, não resultados certificados.
- **Nutrição opcional:** calorias (kcal), proteínas, carboidratos, gorduras e fibras (gramas) em receitas, cardápio e diário. Preencha o total da receita inteira; a aplicação divide pelas porções. No cardápio, preencha a refeição planejada. No diário, informe o que realmente consumiu. Campos vazios não são tratados como zero nem estimados a partir do nome do alimento. Cada somador informa quantos registros têm dados.
- O cardápio mostra totais planejados por dia e na semana; o diário soma somente a data escolhida; a área de receitas mostra o catálogo inteiro e cada receita por porção. **Catálogo e planejamento não representam consumo.** Use os botões de registrar uma porção ou registrar consumo para abrir um lançamento no diário, confira e salve. Isso evita contabilizar a mesma refeição automaticamente em mais de uma área.
- Os dados anteriores são preservados. Novas listas de inglês são acrescentadas sem limpar os registros; backups antigos continuam aceitos. As informações nutricionais dos registros existentes permanecem em branco até serem preenchidas.


Gestor pessoal local de finanças, hábitos, casa, leitura, alimentação e saúde, com assistente pessoal. Os exemplos iniciais são **dados fictícios de demonstração**, identificados na interface.

## Abrir e encerrar

No Windows, dê dois cliques em **INICIAR.cmd**. O navegador abre em **http://127.0.0.1:3210**. Mantenha a janela do iniciador aberta enquanto usa. Para encerrar, use Ctrl+C nessa janela ou **ENCERRAR.cmd**. Fechar a aba não encerra o servidor. Se a entrega estiver rodando em segundo plano, basta usar o link.

É necessário **Node.js 22.13 ou mais recente**, já disponível neste computador. Não há pacotes externos para instalar. Alternativa no terminal, dentro da pasta: `npm start`.

## Assistente pessoal local

Abra **Assistente → Meu assistente**. Pergunte sobre seu dia, água, exercícios, hábitos, tarefas, livros, finanças, alimentação, saúde, casa, contatos, metas, viagens, diário, revisão e foco. Exemplos:

- Como está meu dia?
- Quanto de água registrei? E ontem?
- Fiz exercício hoje?
- Quais livros estou lendo?
- Como estão minhas finanças?
- Qual é o cardápio de hoje?

As respostas usam **regras e cálculos locais**, sem IA externa. Perguntas pessoais nunca são encaminhadas ao Gemini. O assistente reconhece esses assuntos, mas não interpreta qualquer pedido aberto como um modelo de linguagem. Ele distingue ausência de registro de ausência de atividade. O seletor de data define o dia consultado; “ontem” consulta o dia anterior ao selecionado.

“Registre 250 ml de água” e “Fiz meu treino” podem propor registros. É necessário confirmar antes de salvar. Havendo vários hábitos de exercício, escolha o hábito em Rotina. Os demais tipos de edição continuam nos formulários dos módulos; não há exclusões ou alterações em lote pelo assistente.

A conversa fica somente na memória da página, limitada a 40 mensagens e descartada ao recarregar. Os registros confirmados ficam salvos no banco.

## Gemini para temas gerais

**Ideias com Gemini** oferece seis temas: Pomodoro, planejamento, leitura, orçamento fictício, estudo e compras. Somente o identificador escolhido chega ao servidor, que monta um texto fixo para o Google. Não são enviados dados, nome, arquivos, perguntas livres ou histórico local. Campos extras são rejeitados. A limitação a botões evita incluir dados pessoais por engano. Não há anexos, busca web, ferramentas ou modelos alternativos. O modelo padrão é `gemini-3.5-flash-lite`, sujeito à disponibilidade e às cotas do provedor. É possível escolher outro modelo permitido em Conexão e voz, sem reiniciar. Não há troca automática após falhas.

### Configurar a chave

1. Confira no Google AI Studio que o projeto está no **Free Tier, sem faturamento**. A conta estudantil não comprova gratuidade de API.
2. Abra **Assistente → Conexão e voz**.
3. Cole a chave no campo de senha, marque a confirmação e clique em **Usar chave nesta sessão**.
4. Escolha um tema em **Ideias com Gemini** para fazer uma chamada.

Não envie sua chave no chat. Ela fica **apenas na memória do servidor**: não vai para arquivos, SQLite, JSON, backups ou Git. O status nunca retorna a chave. Encerrar o servidor ou clicar em Desconectar Gemini a remove; recarregar o navegador não a remove da memória do servidor. Salvar a configuração não faz uma chamada ao Google.

Há um limite adicional local de **5 tentativas por dia**, incluindo falhas, preservado no SQLite após reinício. A cota do Google pode ser menor. Erros não causam novas tentativas ou troca automática de modelo.

A tela separa o histórico local do histórico Gemini e mostra contadores de respostas realmente recebidas da API e falhas desde a atualização de diagnóstico. O limite local não é a medição de consumo do Google. Bloqueios de rede explícitos (`EACCES`/`EPERM`) devolvem a tentativa ao limite local. O diagnóstico armazena somente resultado, horário, modelo e contagem de tokens, sem texto ou chave. Receber uma chave não confirma conexão: é necessário obter uma resposta do provedor.

Se o aplicativo for iniciado por um ambiente com rede restrita, uma chamada poderá falhar antes de alcançar o Google. Nesse caso, encerre o servidor e abra INICIAR.cmd diretamente pelo Windows. Não é necessário desativar o firewall nem alterar a proteção do computador.

**A aplicação não consegue verificar a modalidade de cobrança da chave.** Uma chave de projeto pago pode gerar custos, mesmo com o limite. Para uso sem cobrança, configure somente um projeto no nível gratuito, sem faturamento. A aplicação não ativa faturamento.

Referências: [termos](https://ai.google.dev/gemini-api/terms), [cobrança](https://ai.google.dev/gemini-api/docs/billing) e [preços](https://ai.google.dev/gemini-api/docs/pricing).

## Esfera e voz

A esfera tem estados de espera, processamento, escuta e fala, três cores e um controle explícito para pausar ou ativar os movimentos.

- Leitura em voz alta: somente vozes em português identificadas pelo navegador como locais. Se não houver voz local instalada, o texto continua disponível.
- Microfone: exige suporte verificável a `SpeechRecognition.available` e `processLocally`, com português já disponível no dispositivo. Não existe alternativa automática de reconhecimento online. Se o navegador incorporado não oferecer isso, use texto ou um navegador compatível.
- Confira a transcrição e pressione Enviar: falar não executa registros automaticamente. Interromper e sair da tela encerram fala e escuta e liberam o microfone.
- A esfera pode reagir ao volume de entrada medido no dispositivo. Na síntese de voz, a animação acompanha o estado e eventos de palavras; não mede o áudio de saída.

Não são armazenadas gravações. A compatibilidade depende de navegador, idioma e sistema: [documentação sobre reconhecimento local](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API).

## SQLite e backups

O armazenamento principal é **data/vida.sqlite**. Há tabelas de metadados, registros por módulo e ID, índice de datas e contagem de chamadas. Os campos de cada registro ficam numa coluna JSON, mantendo a compatibilidade dos backups.

Na primeira abertura da versão 2, o JSON anterior é validado e importado, preservando **data/vida-pre-sqlite.json**. A migração não substitui seus registros por uma demonstração. Depois, o SQLite passa a ter prioridade. **data/vida.json** continua como espelho compatível e é reconstruído do banco na inicialização.

- Cada salvamento conserva **data/vida-anterior.json**; o primeiro do dia também guarda **data/backup-AAAA-MM-DD.json**.
- **Ajustes → Exportar backup completo** baixa um JSON independente. É o modo recomendado durante o uso. Não inclui chave, conversa temporária nem contagem interna de chamadas.
- **Ajustes → Importar backup** valida o arquivo, pede confirmação e grava no SQLite. Use essa tela para recuperar cópias automáticas.
- Substituir apenas `vida.json` após a migração **não restaura o banco**. Se o aplicativo não iniciar por erro no banco, encerre o servidor, preserve o banco e arquivos `vida.sqlite-wal`/`vida.sqlite-shm` e faça uma restauração assistida a partir de um JSON válido. Não apague o banco para tentar corrigir um erro.
- Não copie apenas o SQLite com o servidor ligado: ele usa WAL e a cópia pode estar incompleta. Prefira exportar JSON; uma cópia bruta requer encerrar o servidor e preservar os arquivos associados.
- A pasta data está excluída do Git. O repositório é local, sem remoto criado por esta implementação.

O banco não tem senha nem criptografia própria. Quem acessa a conta do Windows e a pasta pode ler os registros. Como o projeto está dentro do **OneDrive**, ele pode ser sincronizado conforme suas configurações; o modo local da aplicação não desativa o OneDrive.

O servidor aceita apenas conexões de loopback, bloqueia alterações de outras origens e impede salvamentos de janelas com versões desatualizadas.

## Demais módulos

Finanças, rotina, casa, leitura, alimentação, saúde, visão geral e ajustes mantêm os recursos da versão 1. Dados são manuais: não há conexão com bancos, relógios ou serviços de saúde. A aplicação não prescreve tratamentos, dietas ou doses e não envia notificações quando está fechada.

O saldo previsto inclui pendências; o realizado considera somente lançamentos pagos. Carteira e histórico patrimonial são informados manualmente. Agenda semanal e cardápio são modelos recorrentes; hábitos e tarefas usam datas individuais. O ritmo de leitura usa páginas desde o início informado e o desafio conta os livros concluídos na estante. O cronômetro encerra ao recarregar e exige confirmar o registro da sessão.

Para começar sem a demonstração, exporte um backup se desejar e use **Ajustes → Limpar todos os registros**. A ação pede confirmação e preserva o perfil.

## Estrutura e testes

`public/assistant.js` e `assistant.css`: tela e voz. `public/local-assistant.js`: consultas pessoais sem rede. `lib/gemini.mjs`: temas estáticos e chamada externa. `lib/storage.mjs`: SQLite. Os demais módulos continuam separados em public/.

```text
npm run check
npm test
```

Os testes usam uma pasta temporária independente. Cobrem migração, persistência, backup, restauração, conflitos, integridade, consultas locais, payload estático do Gemini e limite de chamadas. Nenhuma chamada real ao Google foi feita sem a chave do usuário. Veja VALIDACAO.md.

### Treino e navegação · versão 2.3

A área Treino permite criar planos de musculação, calistenia ou mistos; adicionar exercícios com séries, repetições/tempo, carga, descanso, progressões e notas; registrar sessões com duração e esforço percebido; e acompanhar minutos por dia e frequência nas últimas 16 semanas. O cronômetro continua ao navegar/recarregar na mesma aba; finalizar abre uma revisão e só encerra depois que a sessão é salva. Excluir um plano remove seus exercícios e preserva o histórico de sessões.

As fotos escolhidas no computador são reduzidas a no máximo 800 px e salvas junto aos registros SQLite e ao backup JSON, sem envio externo. Formatos aceitos: PNG, JPEG e WebP, entrada até 12 MB, imagem final até 300.000 caracteres. O backup completo mantém o limite de 8 MB. Imagens por link exigem HTTPS e dependem do servidor externo; apenas o link fica no backup. Não há busca ou download automático de imagens.

Ordem inicial: Visão geral, Assistente, Rotina, Alimentação, Treino, Finanças, Casa, Leitura, Inglês, Saúde. Arraste as próprias abas para reordenar; alternativa de teclado: Alt + seta esquerda/direita. A preferência é salva neste navegador. Cada área recebeu acentos e uma marca temática discreta.

A esfera tem 200 px (antes 158 px), deslocamento de flutuação 2,5 vezes maior, arraste pelo ponteiro e retorno animado. Ao soltar após arrastar, sacode e fica vermelha por dois segundos. O controle de pausa continua disponível. O assistente local também consulta as sessões de Treino.

### Temporizador de descanso
Na área Treino, defina minutos e segundos e clique em Iniciar. É independente do cronômetro da sessão, permite pausar/retomar e zerar, e continua ao navegar entre áreas na mesma aba. Ao terminar, gera quatro bipes por Web Audio e acende um alerta vermelho até clicar em Entendi. Use Testar som para conferir o volume; o áudio depende da permissão automática do navegador após um clique. Mantenha a página aberta; suspensão do computador/navegador pode atrasar avisos. Após recarregar com contagem ativa, clique em Testar som para liberar novamente o áudio. O estado temporário fica na sessão do navegador, sem alterar registros de treino.

### Encerrar pela interface
O botão Encerrar aplicativo fica no rodapé de todas as áreas, ao lado de Backup. Depois de confirmar, ele usa a mesma rota protegida de encerramento do ENCERRAR.cmd, aguarda gravações já em andamento e desliga o servidor. Registros salvos são preservados; formulários e planos ainda não salvos devem ser salvos antes. A tela informa que o aplicativo foi encerrado. Abra novamente com INICIAR.cmd. Não é executado um comando de shell vindo do navegador.
