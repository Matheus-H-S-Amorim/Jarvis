# Vida em dia

Organizador pessoal visual em português. Calendários de ano, mês e semana; tarefas em qualquer escala; metas de curto, médio e longo prazo; progresso; marcação de períodos com cores; filtros por área da vida; busca; backup e restauração.

## Publicar no GitHub Pages

1. Entre no GitHub e crie um repositório chamado `vida-em-dia`. Para usar o GitHub Pages no plano gratuito, escolha um repositório público. Não cadastre informações pessoais na descrição ou nos arquivos do repositório.
2. Na página do repositório, use **Add file > Upload files**. Envie o arquivo **index.html** que acompanha este projeto diretamente à raiz, sem uma pasta externa. Confirme em **Commit changes**. O HTML entregue é completo: CSS e JavaScript já estão dentro dele.
3. Abra **Settings > Pages**. Em **Build and deployment > Source**, escolha **Deploy from a branch**.
4. Em **Branch**, escolha **main** e **/ (root)**. Clique em **Save**.
5. Aguarde o processamento. A página **Settings > Pages** mostrará o endereço publicado, normalmente `https://SEU-USUARIO.github.io/vida-em-dia/`.

Documentação oficial: https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Como usar

- **Ano / Mês / Semana** mudam a visualização. Use os controles ao lado do título para navegar; **Hoje** retorna à data atual.
- Clique em um **dia** para abrir seu painel. Clique em **+ plano** no cabeçalho de um mês ou no **número da semana** para planejar diretamente nesse período.
- **Novo plano** permite escolher tarefa, meta ou período colorido, com alcance de um dia, semana, mês, ano ou intervalo personalizado.
- As semanas começam na **segunda-feira**. Os pequenos números no calendário seguem a numeração ISO das semanas.
- Tarefas de uma semana, mês ou ano aparecem em cada dia desse intervalo, até você concluí-las. É uma única tarefa compartilhada pelo período, sem repetição automática.
- Use **Colorir**, clique no primeiro e no último dia e salve um nome e uma cor para o período. Para pintar um dia, clique nele duas vezes nesse modo. As datas inicial e final são incluídas. Períodos sobrepostos são preservados; o último na lista define a cor de fundo quando há sobreposição.
- **Minhas metas** reúne metas de todos os anos em curto, médio e longo prazo. Edite uma meta para atualizar o progresso. Com 100%, ela passa a ser considerada concluída.
- As áreas da vida filtram o calendário e as listas. **Tarefas e planos** oferece busca e filtros de tipo e situação para todos os anos.
- Clique em qualquer plano para editar ou excluir. Marque a caixa de uma tarefa para concluí-la ou reabri-la.
- **Backup e dados** exporta todos os seus planos em JSON. Importe esse arquivo em outro navegador para transportá-los. A importação substitui os dados atuais e pede confirmação.
- Atalho **N** cria um plano; **Esc** fecha janelas; setas do teclado navegam nos dias do calendário anual.

## Dados e privacidade

O site funciona sem servidor, conta, bibliotecas ou serviços externos. Os planos ficam no `localStorage` do navegador e não são enviados ao GitHub. A interface é pública quando hospedada em um repositório público; seus planos salvos no navegador não fazem parte dos arquivos do site.

O salvamento local não equivale a um backup. Limpar dados do navegador, trocar de dispositivo, usar navegação privada ou mudar o domínio pode tornar esses planos indisponíveis. Exporte backups regularmente. Um backup JSON contém seus planos em texto legível: guarde-o em local privado, nunca no repositório público.

Abas abertas no mesmo navegador e endereço recebem atualizações entre si. Não existe sincronização automática entre aparelhos, lembretes por notificação, integração com calendários externos ou recorrência de tarefas nesta versão.

O período suportado vai de 1900 a 2100. Semanas na transição de ano podem incluir dias do ano vizinho. Datas são tratadas no fuso local do navegador.

## Desenvolvimento

O arquivo `index.html` distribuído é autossuficiente e pode ser aberto para uma prévia local. Para uso regular, publique no GitHub Pages para ter um endereço estável para o armazenamento. Não há instalação, compilação ou configuração de chaves.
