# Verificações da versão 3.0.0

Executadas no ambiente de desenvolvimento:

- npm run check: sintaxe dos módulos existentes e novos.
- npm run test:all: 35 testes Node aprovados e testes do calendário aprovados.
- Testes novos de fórmulas: soma, médias geométrica e ponderada, desvio-padrão, SE com ramo não avaliado, PROCV, PROCX, referências entre abas, referências fixas/relativas, divisão por zero, nome desconhecido, referência inválida, busca sem resultado e ciclos.
- Checagem integrada em DOM simulado (happy-dom) com IndexedDB simulado (fake-indexeddb): login normal; abertura do editor Excel; gravação e cálculo de células; popup de tarefa; tags sem duplicação; sanitização de descrição; desfazer/refazer; leitura dos registros persistidos; preservação do calendário no backup; exportação/importação XLSX com fórmulas e estilos; ZIP completo contendo registros e arquivo binário; seleção por caixa, agrupamento e duplicação independente no Scalidraw.
- npm run build:android-assets: montagem dos arquivos estáticos do site e do APK, incluindo bibliotecas locais e fotos.
- YAML dos workflows validado. ZIP final conferido por CRC, caminhos e presença dos arquivos novos.

Limites da verificação: esta entrega não compilou o APK nem executou o aplicativo em um Samsung físico. Gestos de toque, diálogos nativos de arquivo e instalação com a assinatura de desenvolvimento deverão ser conferidos após a compilação no GitHub. Os workflows agora usam assinatura automática de desenvolvimento, sem secrets. Não foi afirmada compatibilidade integral com todos os recursos do Microsoft Excel.

## Revisão sem secrets

Foram conferidos o YAML dos dois workflows, a ausência de referências aos quatro secrets e a correspondência entre assembleDebug e o caminho app-debug.apk. A configuração Gradle não exige mais variáveis de assinatura. Os módulos da aplicação permanecem iguais aos do ZIP 3.0.0 anterior. O novo APK será gerado pelo GitHub Actions; não foi compilado nesta revisão.

## Correção da estrutura duplicada

Verificado no GitHub: public/index.html continha a entrada web da raiz e havia uma cópia completa do repositório dentro de public (incluindo public/public e public/server.mjs).

Adicionados reparo idempotente da estrutura e manifesto explícito de recursos públicos. Regressões verificam restauração do index local, remoção das cópias identificadas, preservação de código mais atual e de arquivos pessoais não relacionados, além da exclusão de arquivos inesperados na publicação. As verificações originais de ausência de servidor/dados no pacote permanecem ativas.

Resultado da revisão: npm run check aprovado; 37 testes Node aprovados; testes do calendário aprovados; build dos assets Android aprovado.
