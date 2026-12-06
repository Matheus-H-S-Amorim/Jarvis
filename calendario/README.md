# Calendário do Vida Local

O calendário faz parte da sessão em memória do Vida Local. Abra-o pelo botão da página inicial ou pela aba Calendário. Os recursos visuais de dias, meses, semanas, anos, notas, sons e contornos continuam disponíveis.

Use **Exportar tudo (.json)** para guardar o calendário junto com os outros módulos. **Importar JSON** restaura o arquivo completo; arquivos antigos do calendário também são aceitos pelo portal. Sem exportar, fechar ou recarregar descarta suas alterações.

Os contornos têm uma borda externa contínua de 4,5 px, sem divisões internas entre os meses da mesma seleção. São permitidos até três períodos sobrepostos por mês. O desenho se adapta à largura, à rotação e à ocultação dos dias.

`node calendario/tests.mjs` verifica datas, validação, envio das alterações para a sessão sem armazenamento do navegador, contornos e sons.
