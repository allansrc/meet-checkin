# Publicação na Chrome Web Store

Copie cada texto para o campo correspondente do
[painel do desenvolvedor](https://chrome.google.com/webstore/devconsole).

## Pacote

`dist/meet-checkin.zip`, gerado por `npm run package`. Nome e resumo vêm do manifesto.

## Detalhes do app

**Idioma:** Português (Brasil)

**Categoria:** Ferramentas (ou a de produtividade que o painel oferecer)

**Descrição:**

Registre a presença nas suas reuniões do Google Meet™ sem fazer chamada.

A extensão anota quem entrou, a que horas, quando saiu e quantos minutos ficou. Ao fim da reunião, o CSV é baixado sozinho, pronto para a sua planilha.

O QUE FAZ
• Check-in e check-out automáticos de cada participante
• Lista atualizada durante a reunião
• CSV com entrada, saída, minutos e situação
• Aviso no ícone quando o painel Pessoas está fechado
• Histórico das reuniões registradas

COMO USAR
1. Clique em "Concordar e ativar" na primeira vez.
2. Entre na reunião e deixe o painel Pessoas aberto.
3. Saia da reunião: o CSV é baixado em cerca de um minuto e meio.

BOM SABER
• O registro vale enquanto você está na reunião.
• As pessoas são identificadas pelo nome exibido no Meet, não pelo e-mail.
• Com o painel Pessoas fechado, as saídas não podem ser confirmadas.

PRIVACIDADE
Os dados ficam no seu navegador e nos arquivos que você baixa. Nada é enviado a servidores. Avise os participantes de que a presença está sendo registrada.

Google Meet is a trademark of Google LLC. Use of this trademark is subject to Google Permissions. Esta extensão não é afiliada ao Google nem endossada por ele.

**Imagens:** ícone `icons/128.png`, capturas `store/captura-1.png` a `captura-3.png` e bloco promocional pequeno `store/promo-440x280.png`.

## Privacidade

**Finalidade única:**

Registrar a presença (entrada, saída e tempo de permanência) dos participantes das reuniões do Google Meet em que o usuário está e exportar essa lista em CSV.

**storage:** Guarda no navegador as listas de presença, o consentimento e a preferência de download automático.

**alarms:** Detecta o fim da reunião: quando as leituras param por cerca de um minuto e meio, o CSV é gerado.

**downloads:** Salva o CSV no computador do usuário ao fim da reunião.

**Acesso a meet.google.com:** O script de conteúdo lê os nomes dos participantes na página da reunião para montar a lista. Não acessa outros sites.

**Código remoto:** Não. Todo o código está no pacote.

**Dados coletados:** marque "Informações de identificação pessoal" (nomes) e "Conteúdo do site" (lista de participantes e código da reunião). A loja exige declarar mesmo o que fica só no computador do usuário.

**Certificações:** as três são verdadeiras: não há venda ou transferência a terceiros, uso fora da finalidade única nem uso para crédito.

**Política de privacidade:** https://github.com/allansrc/meet-checkin/blob/main/PRIVACY.md

## Instruções para a revisão

1. Instale e clique em "Concordar e ativar" na aba que se abre.
2. Entre em uma reunião em meet.google.com e abra o painel Pessoas.
3. Clique no ícone da extensão para ver a lista.
4. Saia da reunião e aguarde cerca de 90 segundos: o CSV é baixado.
