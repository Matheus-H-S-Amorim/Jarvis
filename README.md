# Vida Local / Jarvis 3.0.0

Organizador pessoal com calendário visual, tarefas, notas Motion/Ocidian, Scalidraw, planilhas Excel e minigames.

**Leia [docs/ATUALIZACAO-3.0.md](docs/ATUALIZACAO-3.0.md) antes de atualizar e gerar o APK.** Inclui configuração única da assinatura fixa, migração de dados e instruções de uso.

## Dados e backup

Registros salvos são reabertos automaticamente no mesmo navegador/aparelho. No site, utiliza IndexedDB; no APK, os registros usam arquivo privado atômico, e anexos/rascunhos ficam separados no armazenamento local do WebView. Não há sincronização automática entre aparelhos.

- Exportar/importar JSON mantém compatibilidade com os arquivos antigos.
- **Backup completo (.zip)** inclui registros, calendário, planilhas, fotos, arquivos e rascunhos. Use-o para levar tudo a outro aparelho.
- Fechar/reiniciar não apaga registros salvos. Limpar dados do site ou desinstalar o APK pode apagá-los: guarde backups privados fora do dispositivo.
- A tela de entrada local não cifra arquivos exportados. Não envie seus JSON/ZIP pessoais ao repositório público.

## Publicação

O GitHub Pages publica a raiz de main, com `.nojekyll`. Substitua o conteúdo da raiz pelos arquivos deste projeto, incluindo `.github/`.

Para o APK, configure os quatro secrets da assinatura conforme o guia e use **Actions → Gerar APK atualizado (rápido)**. O resultado será `downloads/VidaLocal-3.0.0.apk`. Este pacote contém o código, não um APK recém-compilado. Os APKs antigos em downloads são versões históricas.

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
