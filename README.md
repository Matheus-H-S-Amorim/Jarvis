# Vida Local + calendário Jarvis

O Vida Local é a página inicial do projeto. O calendário visual desenvolvido no Jarvis agora faz parte dele: use **Abrir calendário** na tela inicial ou **Calendário** na navegação. O mesmo repositório guarda os dois projetos integrados.

## No site

A página inicial do GitHub Pages abre o Vida Local com os módulos de visão geral, finanças, rotina, casa, leitura, alimentação, treino, inglês, saúde e assistente pessoal local. O usuário continua sendo `matheus`, com a senha definida pelo proprietário.

O calendário preserva as visões de anos, meses e semanas, observações nos anos, pintura dos dias, contornos contínuos de meses, sons e backups. Continua disponível em `calendario/` para usar em página inteira. Suas chaves de armazenamento anteriores foram mantidas: mudar a página inicial não apaga as anotações existentes no mesmo navegador e endereço.

Os registros do Vida Local ficam em um cofre separado, criptografado no IndexedDB do navegador. O calendário mantém seu cofre criptografado no localStorage. A integração usa apenas a sessão em memória para abrir o calendário dentro do Vida Local, sem gravar a senha. Não há conta em servidor, sincronização entre aparelhos ou transmissão automática dos registros.

Como em qualquer aplicação estática, o código e a interface são públicos. A proteção dos registros armazenados depende da senha: senhas curtas podem ser adivinhadas. Uma sessão aberta ou um dispositivo comprometido pode expor os registros. Exporte backups e guarde a senha; não há recuperação de senha por servidor.

### Trazer os dados do programa local

Os bancos, fotos de teste, arquivos de execução e backups contidos no ZIP original **não são publicados**. O site começa com os registros do Vida Local vazios, mantendo os dados já existentes do calendário naquele navegador.

Para levar seu histórico para o site, abra **Perfil e ajustes**, escolha **Importar dados do Vida Local** e selecione `data/vida.json` da sua pasta original. O arquivo é lido e criptografado neste navegador, sem ser enviado ao GitHub. A importação substitui os registros do Vida Local e pede confirmação. O calendário possui seu próprio menu de backup e importação.

As cópias do Vida Local exportadas pela interface contêm seus registros em texto legível: guarde-as em local privado. Nunca envie backups ao repositório público. Os backups do calendário continuam cifrados.

## No computador

O programa original com Node e SQLite foi preservado. Use Node.js 24 e execute **INICIAR.cmd** no Windows, ou `npm start` e abra `http://127.0.0.1:3210`.

Os dados continuam na pasta ignorada `data/`; copiar sua pasta `data/` original para esta versão preserva o banco local. Nunca substitua uma pasta de dados em uso sem antes fazer um backup. O calendário também está disponível no programa local e, nesse caso, pede sua própria entrada.

As conexões externas com Gemini continuam restritas ao aplicativo local com servidor. No site, as consultas pessoais por regras e os recursos locais de voz compatíveis permanecem disponíveis; as telas indicam quando uma função depende do programa local. Nenhuma chamada externa é feita automaticamente.

O manual original está em [docs/manual-local.md](docs/manual-local.md). Recursos compatíveis com voz e microfone dependem do navegador e do sistema.

## Estrutura

- `index.html`: entrada para a versão de navegador do Vida Local.
- `public/`: módulos e interface do Vida Local, com a adaptação de armazenamento no navegador.
- `calendario/`: calendário completo, seus testes e manual.
- `server.mjs`, `lib/`, iniciadores: aplicativo local com SQLite e integração Gemini.
- `tests/`: testes do Vida Local e da persistência cifrada no navegador.
- `scripts/build-pages.mjs`: prepara somente os arquivos públicos em `dist/`.
- `.github/workflows/pages.yml`: executa a validação automática do projeto pelo GitHub Actions.

Não há dependências npm a instalar nem assinatura adicionada. Execute `npm run check`, `npm run test:all` e `npm run build:pages`. O GitHub Pages publica a raiz de `main` com `.nojekyll` (Settings > Pages > Deploy from a branch > main > / root). Os testes automáticos rodam em paralelo à publicação nativa do Pages. Bancos, backups pessoais, registros de execução e chaves foram excluídos do repositório. O comando de build também permite gerar uma distribuição mínima em `dist/`.

