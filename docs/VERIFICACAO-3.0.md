# Verificações da versão 3.0.0

Executadas no ambiente de desenvolvimento:

- npm run check: sintaxe dos módulos existentes e novos.
- npm run test:all: 35 testes Node aprovados e testes do calendário aprovados.
- Testes novos de fórmulas: soma, médias geométrica e ponderada, desvio-padrão, SE com ramo não avaliado, PROCV, PROCX, referências entre abas, referências fixas/relativas, divisão por zero, nome desconhecido, referência inválida, busca sem resultado e ciclos.
- Checagem integrada em DOM simulado (happy-dom) com IndexedDB simulado (fake-indexeddb): login normal; abertura do editor Excel; gravação e cálculo de células; popup de tarefa; tags sem duplicação; sanitização de descrição; desfazer/refazer; leitura dos registros persistidos; preservação do calendário no backup; exportação/importação XLSX com fórmulas e estilos; ZIP completo contendo registros e arquivo binário; seleção por caixa, agrupamento e duplicação independente no Scalidraw.
- npm run build:android-assets: montagem dos arquivos estáticos do site e do APK, incluindo bibliotecas locais e fotos.
- YAML dos workflows validado. ZIP final conferido por CRC, caminhos e presença dos arquivos novos.

Limites da verificação: esta entrega não compilou o APK nem executou o aplicativo em um Samsung físico. Gestos de toque, diálogos nativos de arquivo e instalação com a sua chave deverão ser conferidos após a compilação no GitHub. A assinatura fixa depende da configuração dos secrets descritos no guia. Não foi afirmada compatibilidade integral com todos os recursos do Microsoft Excel.
