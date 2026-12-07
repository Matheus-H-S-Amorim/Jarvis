# Vida Local + calendário Jarvis

O Vida Local reúne os módulos pessoais e o calendário visual. O site e o APK usam a mesma interface e o mesmo formato de dados.

## Usar seu arquivo JSON

1. Entre com o usuário e a senha já configurados.
2. Use **Importar JSON** e selecione seu arquivo mais recente. Sem importar, a sessão começa vazia.
3. Edite seus registros e confirme os formulários com Salvar.
4. Use **Exportar tudo (.json)** antes de fechar, bloquear ou recarregar.
5. Transfira o JSON para outro aparelho e importe-o ali para continuar.

O arquivo `vida-local-completo-....json` inclui todos os módulos, fotos dos exercícios, tarefas, metas, calendário, listas mensais, notas dos dias e dos anos, contornos, som e preferências visuais. Há um indicador de alterações ainda não exportadas. A importação valida o arquivo inteiro antes de substituir a sessão e pede confirmação.

**Não há persistência automática no navegador:** novos registros, preferências e cronômetros vivem somente na memória da sessão. Fechar ou recarregar descarta essa memória; o aviso de saída depende do suporte do navegador e não substitui a exportação. Não há servidor de sincronização. Mantenha um arquivo mais recente e evite editar cópias diferentes ao mesmo tempo.

No navegador, Exportar gera um novo download; o site não sobrescreve silenciosamente o arquivo escolhido na importação. No APK, o seletor do Android permite escolher onde salvar, e a sessão só é marcada como exportada após a gravação do arquivo ter terminado. Cancelar o seletor mantém o aviso de alterações pendentes.

O JSON contém dados em texto legível, incluindo informações pessoais. Guarde-o de forma privada e nunca o envie ao repositório público. A tela de entrada local não cifra nem protege um JSON que já foi compartilhado com outra pessoa.

## Recuperar a versão anterior

Em **Perfil e ajustes → Recuperar dados antigos deste navegador**, é possível ler uma vez os cofres anteriores de IndexedDB/localStorage com a senha da sessão. Nada novo é gravado e os originais não são apagados. Após recuperar, exporte o JSON completo. Essa leitura só ocorre quando você pede a recuperação, nunca ao entrar ou recarregar.

A importação também aceita o JSON antigo do Vida Local (`data/vida.json`), o JSON simples do calendário e os backups cifrados anteriores com a mesma senha. Um arquivo antigo do Vida Local substitui somente seus módulos; um arquivo antigo de calendário substitui somente o calendário. Os outros registros são preservados. Exporte tudo depois para gerar um único arquivo atualizado.

## Calendário

O botão **Abrir calendário** e a aba **Calendário** abrem a mesma sessão. Os botões de exportação/importação do calendário usam o arquivo completo do Vida Local. O endereço `calendario/` sozinho volta ao portal para evitar sessões isoladas. **Ampliar calendário / voltar** amplia o calendário dentro da sessão, sem abrir outra cópia dos dados.

As visões de anos, meses e semanas, animações, seleção de dias, notas anuais, listas, ocultação de dias, sons e até três contornos contínuos de meses foram preservados. O primeiro ano é o atual; anos anteriores aparecem com os controles de voltar. O traçado externo dos contornos permanece em 4,5 px e se recalcula com o tamanho da tela.

## Aplicativo Android

[Baixar VidaLocal-2.5.0.apk](downloads/VidaLocal-2.5.0.apk). Transfira o arquivo para o tablet e abra-o para instalar; se solicitado, permita a instalação por essa origem. Entre com os mesmos dados de acesso, importe seu JSON mais recente e exporte antes de sair. O APK exige Android 8 ou posterior e um Android System WebView atualizado.

O projeto está em `android/`. Os arquivos públicos do site são copiados para os assets pelo comando `npm run build:android-assets`. O app abre esses arquivos pela origem HTTPS local `appassets.androidplatform.net` e funciona sem rede. Não usa file://, banco do WebView ou DOM Storage. Arquivos e imagens externos continuam dependendo da rede. A leitura em voz alta e o microfone continuam sujeitos ao suporte do sistema/navegador; os recursos de texto permanecem disponíveis. A conexão Gemini continua exclusiva do programa local com servidor.

O layout aceita retrato, paisagem, rotação, toque, caneta e janelas redimensionadas. A rotação mantém a instância da sessão. Encerrar o processo pelo sistema pode descartar a memória: sempre exporte o JSON antes de deixar o aplicativo.

O workflow **Gerar APK Vida Local** compila com Java 17, Gradle 8.11.1 e SDK 35, verifica assinatura e lint e executa testes num tablet Android emulado. O APK é assinado com certificado de desenvolvimento para instalação direta pessoal; não é uma publicação na Play Store. Uma compilação com outro certificado exige desinstalar a anterior antes de instalar, preservando primeiro o JSON em uma pasta externa.

## Programa local e desenvolvimento

Use Node.js 24 e `INICIAR.cmd` no Windows ou `npm start`. A interface também usa importação/exportação manual. O servidor original SQLite e seus endpoints foram mantidos para compatibilidade e para a conexão Gemini, e arquivos locais antigos nunca são publicados. A interface não envia seus novos registros ao servidor SQLite.

- `public/portable-data.js`: sessão em memória, validação e formato completo.
- `public/browser-runtime.js`: entrada, controle de exportação e ponte com calendário.
- `public/browser-persistence.js`: leitura opcional dos arquivos/cofres antigos.
- `calendario/`: calendário visual completo.
- `android/`: aplicativo que empacota a mesma versão estática.

Execute `npm run check`, `npm run test:all` e `npm run build:pages`. O GitHub Pages publica a raiz de `main` com `.nojekyll`; o workflow de validação roda separadamente. Nenhum banco, JSON pessoal ou chave de assinatura deve entrar no repositório. A pasta downloads contém somente o APK público, seu hash e evidências geradas com dados fictícios no tablet emulado.
