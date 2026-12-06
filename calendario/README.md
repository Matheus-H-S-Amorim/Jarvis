# Jarvis

Um calendário de uma única página, com zoom entre anos, meses e semanas. Sem dependências, compilação ou serviços pagos.

## Uso

- A visualização inicial começa no **ano atual**. Os controles para voltar e **Mostrar anos anteriores** dão acesso ao passado. **Hoje** volta ao ano atual.
- Clique no ano para aproximar e no mês para ver suas semanas. O seletor também muda o nível, com transições animadas.
- **Observação do ano:** use o ícone de anotação ao lado do ano. O texto fica oculto e aparece ao passar o mouse ou focar o ano/ícone.
- **Ocultar dias:** na visão **Anos**, mostra apenas anos, meses e pequenas referências às semanas. **Mostrar dias** restaura o calendário completo. A preferência é salva.
- **Dias:** pressione e arraste pelos dias para colorir e anotar o intervalo. As notas aparecem ao passar o mouse ou focar os dias.
- **Meses:** ative **Selecionar meses** e arraste de um mês a outro. Ao soltar, escolha uma cor e um rótulo para o contorno. Intervalos podem atravessar anos. O pequeno quadrado ao lado de cada mês também abre o editor, com campos de início e fim acessíveis pelo teclado.
- **Até três contornos por mês**, independentes das cores dos dias. Cada seleção tem uma única borda externa contínua de 4,5 px ao redor de todos os seus meses, sem divisões internas. Ao mudar de linha ou ano, passagens pelos espaços do calendário mantêm a área conectada. O traçado se adapta ao tamanho da tela e ao modo de ocultar dias. A mesma seleção pode abranger vários meses. Clique no quadrado do mês para encontrar, editar ou remover um contorno existente; clicar ou pressionar Enter na linha também abre a edição. Seus rótulos aparecem ao passar o mouse pela área do mês.
- **Lista do mês:** o ícone de lista continua disponível para planos com caixas de conclusão.
- Há sons discretos de seleção, abertura, digitação, cliques e confirmação de salvamento. A digitação tem um limite de frequência para não produzir sons em excesso. Todos os efeitos respeitam o botão de som e podem ser desativados. A preferência de reduzir movimentos é respeitada.

## Entrada e dados locais

O usuário configurado é `matheus`; a senha é a escolhida pelo proprietário. A senha em texto não está no repositório. Ao abrir ou recarregar o site, a tela de entrada bloqueia a interface. **Opções > Bloquear** encerra a sessão e remove as anotações da interface.

Os dados são criptografados localmente com AES-256-GCM; a chave deriva da senha com PBKDF2-SHA-256, 600.000 iterações e sal aleatório por navegador. Cada gravação usa um IV aleatório novo de 12 bytes. A senha e a chave derivada permanecem somente na memória da sessão. Dados antigos de `jarvis.calendar.v2` ou `vida-em-dia.v1` são lidos após a entrada, preservados na migração e removidos do armazenamento em texto apenas após gravar o cofre criptografado com sucesso.

**Limites:** isto é um cofre local com tela de entrada, não autenticação de servidor. O site e seu código continuam públicos no GitHub Pages. A verificação inicial da senha é feita no cliente e pode ser inspecionada ou contornada; isso não decifra um cofre existente sem a senha. Senhas curtas podem ser adivinhadas por força bruta. Quem tiver a senha e o arquivo de dados poderá abri-los. Extensões maliciosas ou um dispositivo comprometido podem acessar informações durante a sessão aberta. O link não contém nem transfere as anotações.

Não há sincronização entre aparelhos. **Exportar backup criptografado** guarda notas, listas, observações anuais e contornos em JSON cifrado. A importação aceita esse backup com a mesma senha e os antigos JSONs sem criptografia; combina registros por ID, preserva observações anuais atuais em conflitos e rejeita uma combinação que exceda três contornos no mesmo mês. Guarde a senha e os backups: não existe recuperação de senha pelo servidor. Limpar os dados do navegador sem backup perde o cofre.

## Desenvolvimento e publicação

Os arquivos `index.html`, `style.css` e `app.js` formam o site e devem ficar juntos na raiz. `.nojekyll` evita o processamento por Jekyll. O GitHub Pages publica a raiz de `main`. Não publique backups pessoais no repositório.

Verificações: `node --check app.js` e `node tests.mjs`. Os testes cobrem datas, migração, limite de contornos, validação de backups e o ciclo criptográfico. Anos suportados: 1900 a 2100; semanas começam na segunda-feira.
