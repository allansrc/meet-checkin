# Check-in Check-out for Google Meet™

Extensão do Chrome que registra quem entrou em uma reunião do Google Meet, a que
horas, quando saiu e por quanto tempo ficou, e exporta a lista em CSV.

## Instalar

1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e escolha esta pasta.
3. Recarregue as abas do Meet que já estavam abertas.

## Usar

Na primeira vez, clique em **Concordar e ativar**. Depois disso, o registro começa sozinho
quando você entra na reunião. **Deixe o painel Pessoas
aberto**: sem ele, o Meet só expõe quem aparece na grade de vídeo, e a extensão não
consegue confirmar quem saiu. Clique no ícone da extensão para ver a lista e exportar.

Um **!** vermelho no ícone avisa que o painel Pessoas está fechado. Fixe a extensão na
barra do Chrome para vê-lo.

## CSV automático

Cerca de um minuto e meio depois que você sai da reunião ou fecha a aba, o CSV é
baixado na pasta de downloads. Se o Chrome for fechado antes, o download acontece na
próxima abertura. Voltar à mesma reunião em até 30 minutos continua a lista, e o
arquivo é substituído pela versão completa. Para desligar, desmarque a opção na janela
da extensão.

## Check-out

A saída é registrada com o horário em que a pessoa foi vista pela última vez, cerca
de 15 segundos depois de ela sumir da lista. Se ela voltar, o check-out é desfeito, a
ausência não conta nos minutos e vale o horário da última saída.

Quem estava presente quando você saiu recebe esse horário, com a situação "Presente até
o fim do registro". Quem sumiu com o painel fechado fica como "Saída não confirmada".

## Limites

- Só registra enquanto você está na reunião, a partir da sua entrada.
- Pessoas são identificadas pelo nome exibido no Meet, não pelo e-mail.
- Em reuniões grandes, o painel pode não carregar todos de uma vez.
- O Meet pode mudar seu HTML sem aviso. Os seletores estão em `src/meet-dom.js`.

## Privacidade

Os dados ficam em `chrome.storage.local`, sem envio a servidores. Avise os
participantes de que a presença está sendo registrada. Veja a [política de privacidade](PRIVACY.md).

## Testes

`npm test` (Node 18 ou mais recente, sem dependências).

## Publicar

`npm run package` gera `dist/meet-checkin.zip`. Os textos e imagens da Chrome Web Store
estão em `store/`.

Google Meet is a trademark of Google LLC. Este projeto não é afiliado ao Google.
