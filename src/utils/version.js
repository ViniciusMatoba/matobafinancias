export const APP_VERSION = '1.6.227';
export const APP_VERSION_DATE = '22/12/2026';

export const CHANGELOG = [
  {
    version: '1.6.227',
    date: '22/12/2026',
    changes: [
      'Novo Matoba Painel: o app passa a gravar um resumo (saldo previsto para 31 dias, próximas contas, orçamento do mês e total investido) que o painel mostra. Só você tem acesso. Nada muda nas suas finanças.',
    ],
  },
  {
    version: '1.6.226',
    date: '22/12/2026',
    changes: [
      'Preparação do banco de dados para o novo app Matoba Fit (treinos), que usa a mesma conta. Nada muda nas suas finanças.',
    ],
  },
  {
    version: '1.6.225',
    date: '16/12/2026',
    changes: [
      'Investimentos → Investido fora de caixinha: cada lançamento agora tem Ocultar (só sai da lista, não muda nenhum valor, dá para mostrar de novo) e Excluir (apaga o lançamento e muda o saldo da conta, com confirmação), além de Mover. O botão "Limpar lista" oculta todos de uma vez.',
    ],
  },
  {
    version: '1.6.224',
    date: '16/12/2026',
    changes: [
      'Investimentos: todo valor investido que está fora de uma caixinha (de qualquer tipo, ou sem tipo) aparece em Suas caixinhas, com o botão "Mover para caixinha…" (ou mover tudo). O valor passa a somar no saldo da caixinha; o total investido e a conta não mudam. Antes só era possível com o tipo "Caixinha / resgate imediato". Nomes longos na aba agora quebram linha em vez de cortar.',
    ],
  },
  {
    version: '1.6.223',
    date: '16/12/2026',
    changes: [
      'Painel → Tags: ao tocar numa tag, além do total por categoria, aparecem os lançamentos um a um (descrição, valor, categoria, cartão e parcela). A data mostrada é a da compra ou do pagamento, não a do pagamento da fatura. Os totais e o período continuam com a mesma regra (o que saiu da conta).',
    ],
  },
  {
    version: '1.6.222',
    date: '10/12/2026',
    changes: [
      'Projeção no celular: nomes longos agora quebram de linha em vez de cortar com "...", e os valores nunca são cortados; no dia aberto, os botões (Pagar, repetir, editar, excluir) ficam numa linha própria. No topo, o seletor Mensal/Período/Anual/Histórico desce para a linha de baixo quando não cabe (a aba Histórico aparecia cortada). Faturas de cartão: ao abrir o dia, os itens ficam escondidos; toque no valor da fatura para ver (ou esconder) os itens. O lápis continua editando a fatura.',
    ],
  },
  {
    version: '1.6.221',
    date: '01/12/2026',
    changes: [
      'Painel → Resumo mais rico: Receitas, Gastos e Resultado agora mostram a variação contra o período anterior do mesmo tamanho (mês anterior, os 3 meses anteriores, o ano anterior ou os mesmos dias antes), com seta e %; receita/resultado subindo ficam verdes e gasto subindo fica vermelho. Novos indicadores do período: Poupança (quanto da receita sobrou), Média por dia (gasto total ÷ dias do período) e Maior gasto (valor e descrição). Mesmas regras de sempre: resgate não é receita, aporte não é gasto, gasto = o que saiu da conta.',
    ],
  },
  {
    version: '1.6.220',
    date: '01/12/2026',
    changes: [
      'Home → Orçamento do mês: cada categoria agora mostra só o total (gasto / orçamento e a barra); as tags que a compõem saíram da lista. Ao tocar na categoria, o detalhe ganhou o bloco "Por tag" (total de cada tag e "Sem tag"), acima do resumo por subcategoria e da lista de lançamentos.',
    ],
  },
  {
    version: '1.6.219',
    date: '01/12/2026',
    changes: [
      'Investimentos: o Progresso da reserva só somava a caixinha MARCADA como reserva; criar ou vincular uma caixinha não marcava isso, então o valor ficava zerado. Agora (1) ao vincular o investimento a uma caixinha sem haver reserva escolhida, ela já vira a reserva; (2) sem escolha, vale a caixinha chamada "Reserva de Emergência" (mesma regra da Home); (3) sem nenhuma caixinha de reserva, o card avisa o motivo do valor zerado e como marcar ("Usar na reserva" em Suas caixinhas).',
    ],
  },
  {
    version: '1.6.218',
    date: '01/12/2026',
    changes: [
      'Investimentos → Suas caixinhas: o valor investido como "Caixinha / resgate imediato" que não estava ligado a nenhuma caixinha agora aparece na lista ("ainda não ligado a uma caixinha") e pode ser vinculado a uma caixinha pelo seletor "Vincular a uma caixinha…". Ao vincular à caixinha da reserva, o valor passa a contar no Progresso da reserva (que soma só o que está ligado à caixinha escolhida como reserva), na Home e no bot.',
    ],
  },
  {
    version: '1.6.217',
    date: '01/12/2026',
    changes: [
      'Aba Investir renomeada para "Investimentos" e reorganizada. O progresso da reserva é a primeira coisa da tela. A configuração (tipo de trabalho, meses de reserva, despesas fixas, caixinha da reserva) é preenchida uma vez: depois de salva, a tela mostra só um resumo com o botão "Editar" (com "Cancelar"). Meses de reserva agora é um campo para digitar (antes era um controle deslizante) e a configuração valida perfil, meses e despesas antes de salvar. "Total investido" ganhou o botão "Editar", que abre a correção do tipo de cada investimento (Ações, FIIs, Renda Fixa, Caixinha, Outro...; aportes com a mesma descrição mudam juntos). "Alocação por classe" agora é separada por tipo: cada classe mostra valor e %, e ao tocar abre o que a compõe (aportes por descrição, resgates e rendimentos). Escolher "Usar na reserva" em Suas caixinhas já grava a escolha.',
    ],
  },
  {
    version: '1.6.216',
    date: '01/12/2026',
    changes: [
      'Removida a tela "Metas e Caixinhas" (e o botão da Home), incluindo o Pense com Calma e o simulador de grandes compras, que não eram mais usados. As caixinhas agora são gerenciadas na tela Investir: lista com saldo e meta, "Nova caixinha", editar nome/meta/cor, excluir (os lançamentos vinculados NÃO são apagados) e "Usar na reserva". Os botões do banner da reserva na Home passam a abrir a tela Investir. Os dados (coleção goals, aportes com caixinha, reserva, bot) continuam iguais.',
    ],
  },
  {
    version: '1.6.215',
    date: '01/12/2026',
    changes: [
      'Configurações → Cartões de Crédito: novo botão "✅ Fatura paga" em cada cartão (mostra quanto está em aberto) para registrar o pagamento de faturas que já venceram. A janela lista as faturas vencidas e ainda em aberto; em cada uma você confirma o valor pago e a data do pagamento (por padrão, os da própria fatura; a data não pode ser futura) e toca em "Paga". Há também "Marcar as N faturas reais como pagas" (com confirmação). NÃO debita a conta de novo: a fatura já estava no saldo na data do vencimento, então o pagamento só a confirma (a fatura vira conferida, sem lançamento novo); parcela projetada é substituída por um lançamento pago, não somada. Se o valor pago for diferente, só a diferença muda o saldo. Testes travam que o saldo fica idêntico. Pagar a fatura libera o limite: o Total utilizado do cartão baixa pelo valor pago e o Limite disponível sobe (parcelas futuras continuam comprometidas). Correção: fatura recorrente (mensal/semanal) deixou de somar os meses futuros ao Total utilizado, pois esse limite ainda não foi usado.',
    ],
  },
  {
    version: '1.6.214',
    date: '01/12/2026',
    changes: [
      'Configurações → Cartões de Crédito: cada cartão agora mostra Limite total, Total utilizado (com % e barra) = faturas em aberto + parcelas e compras futuras, Fatura atual (aberta no período, com a data de vencimento), Faturas anteriores em aberto (quando houver), Parcelas e compras futuras e Limite disponível = limite − total utilizado (com aviso se passar do limite). A fatura passa a valer pelo ciclo em que a data cai, então uma fatura lançada em outro dia que não o vencimento também aparece (antes ficava zerada). O diagnóstico "Ver como a Fatura Atual é calculada" segue a mesma regra e avisa quais faturas estão em dia diferente do vencimento do cartão. Só leitura: não altera datas, valores nem a Projeção.',
    ],
  },
  {
    version: '1.6.213',
    date: '01/12/2026',
    changes: [
      'Projeção: cada fatura de cartão mostra a qual cartão está vinculada ("Cartão · 💳 Nubank", com a cor do cartão), também na lista fechada do dia; fatura sem cartão ou com cartão que não existe mais aparece com aviso "⚠️ sem cartão vinculado" / "⚠️ cartão não encontrado". Configurações → Cartões: cada cartão ganhou "Ver como a Fatura Atual é calculada", que lista as faturas vinculadas e diz se cada uma entra na Fatura Atual, no ciclo seguinte, se já foi paga ou se tem data diferente do vencimento do cartão (nesse caso não entra em fatura nenhuma) — com aviso em vermelho quando houver. Só lê e explica; não altera datas nem valores.',
    ],
  },
  {
    version: '1.6.212',
    date: '01/12/2026',
    changes: [
      'Faturas de cartão agora precisam de um cartão: o formulário de lançamento não deixa salvar uma fatura (tipo Cartão de crédito) sem escolher o cartão cadastrado. Antes o campo era opcional e a fatura ficava "solta", sem entrar na fatura/limite do cartão. Em Configurações → Cartões, a seção de vínculo agora também mostra o retrato (quantos lançamentos de cartão, quantos vinculados, por cartão) e passa a listar faturas ligadas a um cartão que não existe mais (cartão excluído e recadastrado), além das sem cartão. O vínculo continua manual, uma a uma.',
    ],
  },
  {
    version: '1.6.211',
    date: '01/12/2026',
    changes: [
      'Configurações → Cartões de Crédito: nova seção "Faturas sem cartão vinculado" para ligar as faturas da Projeção aos cartões cadastrados, uma a uma e com conferência. Cada linha mostra data, valor e quantidade de itens, sugere o cartão (pelo nome na descrição, ou o único cartão cadastrado) e só grava quando você toca em "Vincular". "ver na Projeção" abre o mês e o dia da fatura, com o dia aberto, para você conferir os itens; "Voltar aos cartões" volta com a seção aberta. Cobre lançamentos de cartão sem cartão (grava cartaoId) e saídas lançadas como "fatura" (grava cartaoVinculo, com aviso se o cartão já tem fatura na mesma data). Vincular não muda datas nem valores da Projeção. Substitui a lista antiga, que só tinha o seletor.',
    ],
  },
  {
    version: '1.6.210',
    date: '01/12/2026',
    changes: [
      'Configurações → "Verificar duplicidades de fatura": cada parcela em dobro, pagamento de fatura e fatura repetida agora tem botão "ver na Projeção". Ao tocar, a Projeção abre no mês e no dia correspondentes, com o dia já aberto, para você editar (use "Somente esta") ou excluir a que sobra. Um aviso na Projeção traz o botão "Voltar à verificação"; ao voltar, a verificação roda de novo sozinha e mostra o que ainda falta.',
    ],
  },
  {
    version: '1.6.209',
    date: '01/12/2026',
    changes: [
      'Home, card "Gastos por tag" agora segue o card de Orçamento: mês inteiro da data navegada (30/11 = novembro, 01/12 = dezembro), regra "saiu da conta" (fatura do cartão conta quando é paga, ou no vencimento enquanto não paga), somando o que já saiu e o que ainda está previsto. Cada tag mostra "R$ X já saiu · R$ Y previsto"; o total fecha com o do orçamento (aportes não entram) e o limite da tag compara com o mês inteiro. O seletor "Saiu da conta | Por compra" foi retirado (por compra não refletia a fatura que você paga no mês). O detalhe dia a dia cobre o mês todo e marca os dias "previsto".',
    ],
  },
  {
    version: '1.6.208',
    date: '01/12/2026',
    changes: [
      'Home, card "Gastos por tag": novo seletor "Saiu da conta" | "Por compra". O padrão continua "Saiu da conta" (fatura do cartão conta quando é paga). Em "Por compra", cada gasto conta na data em que você comprou; compras parceladas aparecem no mesmo dia dos meses seguintes, com "parcela X de Y". A escolha fica salva no aparelho. O limite da tag só aparece em "Saiu da conta" (é a regra do aviso do bot). O bot continua só em "Saiu da conta".',
    ],
  },
  {
    version: '1.6.207',
    date: '01/12/2026',
    changes: [
      'Home, card "Gastos por tag": por enquanto mostra só o acumulado do mês até a data navegada (do dia 1º até a data). O seletor Dia / 7 dias / Mês foi retirado. Ao mudar a data, o ranking, o "no dia +R$ X", o limite da tag ("gasto até a data de R$ Y") e o detalhe dia a dia acompanham. Continua mostrando as 5 maiores tags, com "Ver todas as tags".',
    ],
  },
  {
    version: '1.6.206',
    date: '01/12/2026',
    changes: [
      'Home: novo card "Gastos por tag", logo abaixo do orçamento do mês. Mostra as tags que mais pesaram, da maior para a menor, com barra, percentual do total e quantos lançamentos; a tag com limite mostra "R$ X de R$ Y (Z%)" e a barra muda de cor em 80% e acima de 100%. "Sem tag" fica por último para lembrar de classificar. Mostra as 5 maiores, com "Ver todas as tags".',
      'O card segue a data que você navega e tem o seletor Dia / 7 dias / Mês: o ranking do dia selecionado, dos 7 dias até ele, ou do mês inteiro (que abre selecionado), com "no dia +R$ X" ao lado das tags que gastaram na data. Toque numa tag para ver os lançamentos dia a dia (itens de fatura mostram a data da compra). Sem tags criadas, o card convida a criar em Configurações → Tags.',
      'No card "Orçamento do mês", cada categoria agora mostra suas principais tags (como já fazia o Painel) e os itens do detalhe mostram a tag.',
      'Ajustes de coerência com a regra "gasto = o que saiu da conta": a aba Tags do Painel e os testes de alerta em Configurações → Notificações deixaram de usar a regra antiga por data da compra.',
    ],
  },
  {
    version: '1.6.205',
    date: '01/12/2026',
    changes: [
      'Home: o card "Orçamento do mês" agora segue a data que você está navegando. Voltar de 01/12 para 30/11 mostra novembro; avançar para uma data futura mostra o mês dela. O card sempre exibe o mês inteiro, e o título passa a trazer o mês ("Orçamento de novembro/2026"). Meses passados mostram o que saiu da conta naquele mês; meses futuros mostram o que já está previsto (marcado como "Previsto"). Se você tinha o detalhe de uma categoria aberto e muda de mês, ele fecha.',
    ],
  },
  {
    version: '1.6.204',
    date: '01/12/2026',
    changes: [
      'O "gasto do mês" agora é o que SAIU DA CONTA naquele mês, e não mais as compras feitas no mês. A fatura do cartão conta na data em que foi PAGA (ou no vencimento, enquanto não paga), com cada item na categoria dele; as parcelas seguintes contam em cada fatura futura. Vale no card "Orçamento do mês" da Home, no Painel (categorias, tags, top gastos, evolução e CSV), no fechamento do mês, no aviso de orçamento do formulário e, no Telegram, em /categoria, /meta, /gastos, /tags, /meses, /resumo, /mes e nos alertas de orçamento, de limite por tag e de categoria acima da média.',
      'Se você pagou um valor diferente da fatura (juros, desconto, pagamento parcial), os itens são ajustados proporcionalmente para as categorias somarem exatamente o que saiu da conta.',
      'Nova linha "💳 Compras no cartão neste mês" (Home, Painel, /resumo e /mes): mostra quanto você comprou no cartão no mês pela data da compra, que ainda pode estar por pagar e só entra no gasto quando a fatura for paga. No detalhe de cada categoria, os itens do cartão mostram também a data da compra.',
      'Assinaturas e o alerta de gasto atípico do dia (N19) continuam pela data da compra, porque dependem dela para funcionar.',
    ],
  },
  {
    version: '1.6.203',
    date: '23/11/2026',
    changes: [
      'Projeção: corrige o espaçamento do card do dia quando há aviso de resgate. A mensagem "⚠️ Resgatar R$ X · prazo" (e "Falta R$ X") ficava espremida na coluna estreita do saldo e quebrava. Agora ela ocupa uma faixa de largura total logo abaixo do dia, com texto maior, e a coluna do saldo fica só com o total, a conta e o investido. Também atualizado o texto ao abrir o dia: o total não muda com o resgate.',
    ],
  },
  {
    version: '1.6.202',
    date: '23/11/2026',
    changes: [
      'Fix na Projeção: o aviso "falta R$ X" aparecia em todos os dias seguintes a um buraco, mesmo depois de uma entrada (salário) cobri-lo — por isso um dia com total de R$ 3.335,05 mostrava "falta R$ 276,16". A falta agora é calculada por dia: só aparece enquanto a conta ainda fica abaixo de zero mesmo com o resgate simulado e some quando uma entrada cobre o buraco. O aviso do topo ("Mesmo resgatando tudo faltam até R$ X") continua mostrando o pior dia do período, e não aparece mais em meses seguintes em que a falta já foi coberta.',
    ],
  },
  {
    version: '1.6.201',
    date: '17/11/2026',
    changes: [
      'Telegram, /resumo e /mes: o aporte deixa de contar como gasto. Os "Gastos" do mês (por competência) não incluem mais aportes, que aparecem numa linha própria ("Investido"); o "Resultado (conta + investido)" é entradas menos gastos e, quando negativo, vira "No mês, o total diminui R$ X", sem sinal de menos. O "Saiu do caixa" continua incluindo os aportes e avisa isso.',
      'Varredura do mesmo ajuste nas demais mensagens do bot: o alerta de saldo (N6) agora diz "a conta precisa de R$ X" em vez de mostrar valor negativo; o resumo semanal (N7) separa aporte e resgate de Entradas/Saídas e mostra o resultado da semana em palavras; /proximas, /saldofinal, a linha "hoje" do /projecao e do /previsao também dizem "precisa de R$ X" com a cobertura pelo investido, e as variações viram "R$ X a mais/a menos".',
      'App, Painel: "Gastos" e "Resultado do Período" não contam mais os aportes como gasto (linha "Investido" à parte). Home: quando o Saldo Global está abaixo de zero, aparece a explicação "A conta precisa de R$ X (resgate do investido)" com o total conta + investido, ou quanto falta se nem o investido cobre.',
    ],
  },
  {
    version: '1.6.200',
    date: '17/11/2026',
    changes: [
      'Telegram, /semana: aporte e resgate deixam de entrar em Entradas/Saídas (só movem dinheiro entre conta e investimento) e viram linhas próprias, "Investido" e "Resgatado". O dia do aporte não aparece mais como dia de gasto na barra. O fechamento mostra o "Resultado da semana (conta + investido)" — ou "Na semana, o total diminui R$ X", sem sinal de menos — e o "Movimento na conta" quando houve aporte ou resgate.',
      'Telegram, resumo diário da manhã (N8): o saldo atual segue a mesma regra do /saldo (conta abaixo de zero vira "a conta precisa de R$ X" com a frase de cobertura pelo investido, e com dinheiro investido aparece "Investido · Total"), e o resumo dos lançamentos do dia usa o mesmo formato do /hoje.',
    ],
  },
  {
    version: '1.6.199',
    date: '17/11/2026',
    changes: [
      'Telegram, /saldo: quando a conta está abaixo de zero não mostra mais saldo negativo; diz "a conta precisa de R$ X" e se o que você tem investido cobre (ou quanto falta). Com dinheiro investido, o /saldo ganhou a linha "Investido · Total (conta + investido)". Carteiras abaixo de zero também passam a dizer "precisa de R$ X".',
      'Telegram, /hoje: aporte e resgate deixam de entrar como "Saídas"/"Entradas" do dia, porque só movem dinheiro entre conta e investimento. Aparecem em linhas próprias ("Investido" e "Resgatado"). O resumo mostra o "Resultado do dia (conta + investido)" — só entrada e saída de verdade mudam o seu dinheiro — e, quando houve aporte ou resgate, o "Movimento na conta". Dia com um aporte grande não parece mais um dia negativo.',
    ],
  },
  {
    version: '1.6.198',
    date: '17/11/2026',
    changes: [
      'Telegram: o /previsao (30 dias) e o alerta de saldo baixo (N15) seguem o mesmo ajuste do /projecao e do resumo semanal. Quando a conta fica abaixo de zero, não mostram mais valor negativo: dizem "a conta vai precisar de R$ X" (ou "precisa de R$ X para voltar ao mínimo") e se o que você tem investido cobre, ou quanto falta mesmo resgatando tudo. No alerta de saldo baixo com conta ainda positiva, a mensagem ganhou a linha "Você tem R$ X investidos".',
    ],
  },
  {
    version: '1.6.197',
    date: '17/11/2026',
    changes: [
      'Projeção: o card do topo inteiro agora mostra o TOTAL do dinheiro (saldo em conta + tudo o que está investido, caixinhas incluídas): "Total no início do mês", "Total no fim do mês", "Mínimo projetado (total)" e "Máximo projetado (total)". Abaixo do total do fim aparece a divisão "conta R$ X · 💰 R$ Y". Como o resgate só move dinheiro entre conta e investido, nenhum desses valores depende dele.',
      'O planejamento anual segue o mesmo critério ("Total Acumulado" por mês e "Total Final Previsto"), e a impressão também. O aviso de resgate continua indicando quando a conta precisa de resgate.',
    ],
  },
  {
    version: '1.6.196',
    date: '17/11/2026',
    changes: [
      'Projeção: o "Mínimo projetado" do card do topo (e da impressão) agora é o menor TOTAL do período — saldo em conta + tudo o que está investido (reserva, caixinhas e investimentos, incluindo rendimentos atualizados). Como o resgate só muda dinheiro de lugar, esse valor não depende dele e só fica negativo/vermelho quando o total mesmo não cobre. Início, Fim e Máximo continuam sendo a conta com resgate.',
    ],
  },
  {
    version: '1.6.195',
    date: '17/11/2026',
    changes: [
      'Projeção: o resumo do topo (Início, Fim, Mínimo e Máximo) agora usa a conta com o resgate simulado, igual às linhas dos dias. Quando o investido cobre, o Mínimo projetado mostra R$ 0,00 "(com resgate)" em vez de um valor negativo em vermelho; vermelho só quando falta dinheiro de verdade (nem o investido cobre).',
      'O aviso "Necessário resgate de R$ X…" agora aparece em qualquer mês (antes só no mês atual, então em meses futuros só restava o número vermelho sem explicação). Se o resgate já era necessário antes do período, o aviso diz isso.',
      'Gráfico: a linha de saldo mostra a conta com resgate e ganhou a linha tracejada do Total (conta + investido). Planejamento anual e impressão usam a mesma conta com resgate, com "⚠️ resgatar R$ X" no mês que precisar.',
      'Telegram: o resumo semanal e o /projecao não mostram mais saldo com sinal de menos. Passam a dizer "a conta vai precisar de R$ X" e se o que você tem investido cobre, ou quanto falta mesmo resgatando tudo.',
    ],
  },
  {
    version: '1.6.194',
    date: '03/11/2026',
    changes: [
      'Tela Investir: novo card "Minhas caixinhas e investimentos" com cada caixinha (a reserva marcada com 🛡️, no mesmo saldo da tela Metas) e cada classe de investimento sem caixinha, mais o total investido. O dinheiro das caixinhas agora aparece como caixinha; antes ele caía em "Outro" na alocação por classe, que agora mostra a Reserva e as Caixinhas à parte.',
      'Atualizar valor (rendimento): em cada linha do card, "Atualizar valor" pede quanto vale hoje e grava a diferença como rendimento (ou perda, se for menor). Isso atualiza o total investido, o saldo da caixinha na tela Metas, a Home, a Projeção e o Telegram, sem mexer na conta corrente, nos gastos nem nos aportes. As atualizações ficam num histórico com "Desfazer".',
    ],
  },
  {
    version: '1.6.193',
    date: '03/11/2026',
    changes: [
      'Fix no tipo Resgate: o campo de valor atrapalhava a digitação (cada tecla forçava ",00" e os números seguintes entravam depois dos centavos). Agora digita normalmente (1 → 15 → 150 → 1.500) e só completa os centavos ao sair do campo, igual aos outros lançamentos.',
    ],
  },
  {
    version: '1.6.192',
    date: '03/11/2026',
    changes: [
      'Novo tipo "Resgate" nos lançamentos: registre o dinheiro que voltou do investimento para a conta. Escolha a origem (Reserva, Caixinha / resgate imediato, Renda Fixa, Ações, FIIs, Internacional, Cripto ou Outro — cada uma mostra quanto há investido ali), o valor, a data e se já caiu na conta. O formulário não pede categoria, tag nem frequência.',
      'O resgate entra no saldo da conta, diminui o total investido e o saldo da caixinha da reserva (ou da classe escolhida) e não conta como receita. Ele aparece nas listas com o selo "Resgate" (cor e ícone próprios) e tem filtro próprio na lista de lançamentos. Dá para editar e excluir como qualquer lançamento.',
      'Se o valor passar do que há investido na origem, o formulário só avisa (você pode salvar assim mesmo, por exemplo quando o aporte antigo nunca foi lançado).',
    ],
  },
  {
    version: '1.6.191',
    date: '23/10/2026',
    changes: [
      'Telegram, aviso "Sobra Projetada Segura": nunca mostra saldo com sinal de menos. Quando a conta vai precisar de dinheiro em alguma data, a mensagem diz "A conta vai precisar de R$ X em DD/MM" e se o que você tem guardado (reserva ou investido) cobre, ou quanto falta mesmo resgatando tudo. Também ganhou a linha "Guardado: reserva R$ X · investido R$ Y".',
      'Quando não há valor para guardar ou investir (menos de R$ 200 livres na conta), o bot agora avisa "Hoje não há valor disponível para guardar ou investir" uma vez, mesmo sem uma data futura com sobra, e só volta a avisar se a situação mudar. O cálculo da sobra continua só com o saldo da conta: o que já está investido não conta como sobra para investir de novo.',
    ],
  },
  {
    version: '1.6.190',
    date: '23/10/2026',
    changes: [
      'Editar uma ocorrência de lançamento recorrente agora permite mudar a data só daquele mês: o formulário ganhou o campo "Data desta ocorrência" (já preenchido com a data clicada). Antes, a data digitada era descartada em "apenas nesta" e em "nesta e nas futuras" e só dava para mexer no início e no fim da série.',
      '"Apenas nesta ocorrência": a ocorrência sai da série e vira um lançamento único na data nova (pode ser em outro mês; continua conferida se estava). "Nesta e nas futuras": a série antiga termina no dia anterior e a nova começa na data nova, que passa a ser o dia fixo dos meses seguintes — dia 29 a 31 vai para o último dia dos meses curtos (fevereiro) e volta ao dia no mês seguinte. A data nova não pode ficar antes da ocorrência anterior da série; o aviso mostra "Mover DD/MM para DD/MM".',
      'O campo "Início da série" continua visível, com a legenda de que vale só para "em todas as ocorrências".',
    ],
  },
  {
    version: '1.6.189',
    date: '16/10/2026',
    changes: [
      'A Projeção agora usa a classe dos aportes para sugerir de onde resgatar: primeiro a Reserva, depois "Caixinha / resgate imediato", depois Renda Fixa e Outro (podem ter prazo ou carência) e por último o mercado (Ações, FIIs, Internacional, Cripto). Ao abrir o dia, a frase mostra a origem sugerida, por exemplo "R$ 250 da Reserva (resgate imediato) + R$ 150 de Renda Fixa (pode ter prazo)", e o aviso do dia ganha "· prazo" quando alguma parte não é de resgate imediato.',
      'O botão "Lançar resgate" cria um lançamento por origem: o da Reserva fica ligado à caixinha e os demais levam a classe, então o resgate desconta da classe certa (o investido por classe e o saldo da caixinha). Aportes sem classe contam como "Outro".',
    ],
  },
  {
    version: '1.6.188',
    date: '16/10/2026',
    changes: [
      'Reclassificar investimentos já lançados: na tela Investir, o card "Classificar meus aportes" agrupa os aportes pela descrição (ex.: "Tesouro Selic", "PETR4") e um seletor grava a classe em todos os aportes do grupo, com opção de mostrar só os sem classe. Só altera o campo de classe, nada mais.',
      'Nova classe "Caixinha / resgate imediato" (além de Renda Fixa, Ações, FIIs, Cripto, Internacional e Outro), disponível no formulário de lançamento e no gráfico de alocação. As classes agora vêm de uma lista única.',
    ],
  },
  {
    version: '1.6.187',
    date: '16/10/2026',
    changes: [
      'Botão "Lançar resgate" na Projeção (etapa 3 de 3): ao abrir um dia com "⚠️ resgatar R$ X", o botão cria o resgate daquele dia. Ele sai primeiro da caixinha de reserva (resgate imediato) até o que ela tem; o restante vem do investimento geral, em um segundo lançamento.',
      'O resgate lançado entra na conta como entrada (não conta como receita), diminui o investido e o saldo da caixinha, e o aviso daquele dia some. Datas até hoje nascem conferidas; datas futuras ficam pendentes. Dias com resgate necessário agora podem ser abertos mesmo sem outros lançamentos.',
    ],
  },
  {
    version: '1.6.186',
    date: '16/10/2026',
    changes: [
      'Projeção com o investido (etapa 2 de 3): cada dia mostra o TOTAL (conta + investido) em destaque, com a "Conta" e o "💰 investido" logo abaixo. Dias antes de hoje são reais.',
      'Quando a conta ficaria negativa, a Projeção simula o resgate do investido só do valor que falta para zerar a conta e avisa "⚠️ resgatar R$ X" no dia. O saldo exibido já considera esse resgate; o resgate necessário é acumulado e o dinheiro resgatado fica na conta. Se nem todo o investido cobrir, aparece "falta R$ X" em vermelho. Ao abrir o dia, uma frase explica (e, se o negativo vem de um aporte planejado, lembra que dá para adiar o aporte).',
      'O card do topo mostra "Investido (reserva) · Total" e o resumo "Necessário resgate de R$ X a partir de DD/MM". Os selos "reserva cobre / investido cobre / por aporte" saíram. O botão para lançar o resgate chega na etapa 3.',
    ],
  },
  {
    version: '1.6.185',
    date: '16/10/2026',
    changes: [
      'Base do Resgate (etapa 1 de 3): o sistema passa a reconhecer o resgate de investimento — dinheiro que volta do investido para a conta. Ele é uma entrada marcada como resgate: no saldo da conta entra normalmente, mas não é receita nem gasto nos resumos e relatórios, e DIMINUI o total investido e o saldo da caixinha.',
      'O "Total investido" da Home, da tela Investir, da Projeção e do Telegram (/investimentos, aviso de saldo negativo, relatório do dia 15/30) agora é aportes menos resgates, e o ritmo da reserva também desconta resgates. Ainda não há botão para lançar um resgate: ele chega na etapa 3, junto da Projeção com total e aviso de "necessário resgate".',
    ],
  },
  {
    version: '1.6.184',
    date: '16/10/2026',
    changes: [
      'Projeção: o dinheiro investido agora cobre dias negativos mesmo sem uma caixinha de reserva configurada. A cobertura passa a ser o maior entre a reserva e o total investido: se a reserva basta aparece "🛡️ reserva cobre"; se só o investido basta, "💰 investido cobre"; "falta R$ X" só quando nem os dois juntos cobrem (e o valor da falta já desconta o que você tem guardado).',
      'O aviso de saldo negativo (N6) do Telegram segue a mesma regra.',
    ],
  },
  {
    version: '1.6.183',
    date: '16/10/2026',
    changes: [
      'Projeção: o saldo negativo de um dia deixa de parecer "falta de dinheiro" quando há dinheiro guardado. No lugar do aviso genérico "NEG", cada dia negativo mostra o motivo: "por aporte" (sem o aporte planejado o saldo seria positivo — basta adiar), "🛡️ reserva cobre" (a reserva de emergência cobre o buraco) ou "falta R$ X" (nem a reserva cobre — falta de verdade, em vermelho). Os dois primeiros ficam em cor neutra.',
      'O card do topo virou "Saldo em conta hoje (= Saldo Global)" e ganhou a linha "Reserva R$ X · Investido R$ Y", mais um resumo dos dias negativos (cobertos ou com falta real). Ao abrir o dia, uma frase explica a situação. Só a reserva conta como cobertura (resgate imediato, valor de hoje); o total investido é informativo.',
      'Telegram: o aviso de saldo negativo (N6) diz se a reserva cobre o valor ou quanto falta mesmo com ela.',
    ],
  },
  {
    version: '1.6.182',
    date: '14/10/2026',
    changes: [
      'Novo aviso "Assinaturas: reajuste e nova" (Telegram e push): avisa quando uma assinatura do cartão muda de valor (para mais ou para menos) e quando aparece uma assinatura nova, uma vez por mudança. DESLIGADO por padrão — revise a lista em Painel → Assinaturas e ligue em Configurações → Notificações quando estiver satisfeito',
      'Para não gerar uma enxurrada no começo: o reajuste só vale para itens com pelo menos 3 meses de histórico, e "assinatura nova" só avisa quando você já tem 4 meses ou mais de compras no cartão (itens com a tag Assinaturas avisam já na primeira vez). Itens ocultos no app e itens de valor variável (mercado, delivery) nunca avisam',
    ],
  },
  {
    version: '1.6.181',
    date: '14/10/2026',
    changes: [
      'Data prevista para quitar as parcelas: o /parcelados do Telegram ganhou a seção "Quando você fica livre" — quanto as parcelas pesam por mês hoje, o mês em que cada compra termina, quanto isso libera por mês e a data a partir da qual você fica livre de parcelas (se não fizer novas compras parceladas). O texto que já existia não mudou',
      'Nova aba "Parcelas" no Painel com a mesma informação: totais (ainda a pagar, peso por mês, livre a partir de), o cronograma de términos e as compras por cartão e avulsas, com a última parcela de cada uma. As datas são as de pagamento (vencimento da fatura)',
    ],
  },
  {
    version: '1.6.180',
    date: '14/10/2026',
    changes: [
      'Projeção da reserva de emergência no seu ritmo real de aportes: na tela Investir, no /reserva e no relatório de investimentos do Telegram aparece "No seu ritmo (R$ X/mês): N meses — mês/ano". O ritmo é a mediana do que entrou na caixinha de reserva nos últimos 3 meses completos (um aporte isolado muito grande não distorce)',
      'Sem aportes recentes a projeção diz que ainda não dá para calcular; com pouco histórico avisa; acima de 10 anos mostra "mais de 10 anos". A estimativa baseada na sobra sugerida continua, agora logo abaixo e com o texto "Se você aportar a sugestão"',
      'Corrigido o plural "1 meses" na estimativa da tela Investir',
    ],
  },
  {
    version: '1.6.179',
    date: '14/10/2026',
    changes: [
      'Limite mensal por tag (opcional): em Configurações → Tags cada tag ganha o botão "+ Limite", onde você define, altera ou remove um teto mensal (ex.: Mercado R$ 800) quando quiser. Tag sem limite funciona como sempre, e renomear a tag mantém o limite',
      'Painel → Tags: bloco "Limites do mês" com a barra de cada tag que tem limite (verde, amarelo a partir de 80%, vermelho acima de 100%), quanto resta ou quanto passou. Aparece nos períodos "Mês atual" e "Mês anterior"',
      'Novo aviso no Telegram e no push ("Limite mensal por tag"): avisa em 80% e quando passa de 100%, uma vez por patamar em cada mês, só para tags que têm limite. Pode ser desligado em Configurações → Notificações',
      'O comando /tags do Telegram mostra o percentual do limite e o que resta (ou quanto passou) abaixo de cada tag que tem limite',
    ],
  },
  {
    version: '1.6.178',
    date: '14/10/2026',
    changes: [
      'Nova aba "Assinaturas" no Painel: lista o que cai todo mês no cartão (itens que repetem em meses seguintes, uma vez por mês, com valor estável, mais tudo com a tag Assinaturas), com o valor atual, desde quando existe, o último reajuste e o total por mês e por ano',
      'A mesma tela mostra os recorrentes fora do cartão (Pix e débito) e, separado e fora dos totais, os itens que repetem todo mês mas com valor variável (mercado, delivery, transporte). Um botão "Ocultar" tira da lista o que não é assinatura, e dá para mostrar de novo',
      'Novo comando /assinaturas no Telegram com a mesma lista e os totais',
      'Para desenvolvimento: modo de demonstração (npm run dev:demo) que abre o app com dados fictícios, sem login e sem tocar na produção. Não faz parte do app publicado',
    ],
  },
  {
    version: '1.6.177',
    date: '14/10/2026',
    changes: [
      'Segurança do webhook do Telegram: o segredo (TELEGRAM_SECRET_TOKEN) agora fica no Secret Manager do Firebase e é ligado às funções do webhook, valendo em qualquer máquina de onde se publique. O webhook volta a validar o cabeçalho do Telegram, e o registro do webhook envia o mesmo segredo',
      'Corrige o bot sem resposta a comandos e botões, que ocorria porque o segredo não existia no ambiente publicado desde a v1.6.150',
    ],
  },
  {
    version: '1.6.176',
    date: '14/10/2026',
    changes: [
      'Organização do código do bot, etapa 5 de 5: o index.js agora é só uma fachada (45 linhas); as 5 funções do Firebase vivem em functions/lib/entradas',
      'Código movido sem nenhuma linha alterada; nenhuma mudança de comportamento no app ou no bot',
    ],
  },
  {
    version: '1.6.175',
    date: '14/10/2026',
    changes: [
      'Organização do código do bot, etapa 4 de 5: ações dos botões (pagar, adiar), tratamento de callbacks, onboarding e vínculo movidos para functions/lib',
      'Código movido sem nenhuma linha alterada; nenhuma mudança de comportamento no app ou no bot',
    ],
  },
  {
    version: '1.6.174',
    date: '14/10/2026',
    changes: [
      'Organização do código do bot, etapa 3 de 5: comandos do Telegram (consultas, planejamento, gastos, investimentos, faturas, configurar, ajuda) movidos para functions/lib/comandos',
      'Código movido sem nenhuma linha alterada; nenhuma mudança de comportamento no app ou no bot',
    ],
  },
  {
    version: '1.6.173',
    date: '14/10/2026',
    changes: [
      'Organização do código do bot, etapa 2 de 5: alertas (N1 a N25) e memória de avisos movidos do index.js para functions/lib/alertas',
      'Código movido sem nenhuma linha alterada; nenhuma mudança de comportamento no app ou no bot',
    ],
  },
  {
    version: '1.6.172',
    date: '14/10/2026',
    changes: [
      'Organização do código do bot, etapa 1 de 5: infraestrutura, utilitários e motores de cálculo foram movidos do index.js para módulos (functions/lib)',
      'Código movido sem nenhuma linha alterada; nenhuma mudança de comportamento no app ou no bot',
    ],
  },
  {
    version: '1.6.171',
    date: '14/10/2026',
    changes: [
      'Preparação para organizar o código do bot em módulos: teste de fumaça que roda todos os comandos, botões e funções exportadas e falha em qualquer erro, e verificação automática de identificadores indefinidos nas Cloud Functions (agora parte do release)',
      'Nenhuma mudança de comportamento no app ou no bot',
    ],
  },
  {
    version: '1.6.170',
    date: '14/10/2026',
    changes: [
      'Revisão geral final: limpeza de uma constante sem uso no bot e atualização da documentação interna. Nenhuma mudança de comportamento no app ou no bot',
      'Verificação: 494 testes automatizados passando em quatro fusos horários, build sem erros e nenhum erro nos logs das Cloud Functions',
    ],
  },
  {
    version: '1.6.169',
    date: '14/10/2026',
    changes: [
      'Telegram, relatório de investimentos (N23): o relatório do fim do mês agora também sai em fevereiro (dia 28, ou 29 em ano bissexto). Nos demais meses continua no dia 30; antes o relatório só existia no dia 30 e nunca saía em fevereiro',
      'O cabeçalho mostra o dia real do relatório (por exemplo "Dia 28 de Fevereiro") e a descrição do alerta em Configurações foi atualizada. O resto do relatório não mudou',
    ],
  },
  {
    version: '1.6.168',
    date: '14/10/2026',
    changes: [
      'Home, banner da reserva de emergência: agora usa a caixinha escolhida na tela Investir (antes só achava pelo nome "Reserva de Emergência" e podia dizer que você não tinha criado a reserva)',
      'Home: o saldo da reserva é o mesmo da tela Metas — os aportes somam (antes apareciam negativos, o "falta" saía inflado e a reserva nunca era dada como concluída)',
      'Home: a meta é a da própria caixinha (ou, sem ela, a do perfil da tela Investir); se não houver meta o banner pede para definir, em vez de mostrar "Falta R$ 0,00"',
      'Só o texto e o botão do banner mudaram; nenhum dado foi alterado e as telas Metas e Investir continuam iguais',
    ],
  },
  {
    version: '1.6.167',
    date: '14/10/2026',
    changes: [
      'Onboarding do Telegram: durante o cadastro de alertas os comandos (/saldo, /ajuda etc.) agora funcionam normalmente e o bot lembra que o cadastro segue pendente; /pular continua valendo como resposta',
      'Onboarding do Telegram: suas respostas sim/não agora valem para o canal Telegram (e partem do que você já tinha configurado), em vez de alterar os alertas do push — antes, responder "não" aqui desligava alertas do push e não valia para quem já configurou o Telegram no app',
      'O app não foi alterado',
    ],
  },
  {
    version: '1.6.166',
    date: '14/10/2026',
    changes: [
      'Onboarding do Telegram: a seleção feita na etapa de cartão (dias de antecedência) não vaza mais para a etapa de dias da semana — antes o dia aparecia pré-marcado e confirmar sem tocar salvava um dia que você não escolheu',
      'Onboarding do Telegram: "17h" não é mais entendido como 7h; o horário é reconhecido pelo número inteiro (7, 12 ou 19) ou pela palavra (manhã, tarde, noite)',
      'Quem já fez o onboarding e usa o resumo semanal: vale conferir o dia em Configurações → Bot do Telegram. O app não foi alterado',
    ],
  },
  {
    version: '1.6.165',
    date: '14/10/2026',
    changes: [
      'Testes automatizados do onboarding do Telegram (as 6 perguntas após /vincular): caminho completo, "não" em tudo, /pular, respostas inválidas e variações, seleção múltipla e o que é gravado na configuração',
      'Os testes encontraram defeitos no onboarding, registrados e ainda não corrigidos: a seleção da etapa de cartão vaza para a etapa de dias da semana; "17h" é entendido como 7h; durante o onboarding os outros comandos ficam bloqueados; as escolhas não valem para quem já tem alertas do Telegram configurados no app',
      'Nenhuma mudança de comportamento no app ou no bot — só cobertura de testes',
    ],
  },
  {
    version: '1.6.164',
    date: '14/10/2026',
    changes: [
      'Telegram, alertas "Gastos acima do seu padrão" (N25) e "Aporte pendente" (N24): se o envio falhar (limite de mensagens do Telegram, erro de rede), o aviso não é mais dado como enviado — ele é tentado de novo no próximo ciclo. Antes a categoria (N25) ou o lembrete (N24) ficava marcado como avisado e o aviso se perdia',
      'Testes automatizados do N25 (limites de 130% e R$ 50, histórico, categorias ignoradas, uma vez por categoria e mês) e das falhas de envio de N24/N25 pelo agendador',
      'O app não foi alterado',
    ],
  },
  {
    version: '1.6.163',
    date: '14/10/2026',
    changes: [
      'Telegram, alerta de aporte perdido (N24): agora reconhece aporte recorrente (mensal, semanal ou parcelado) criado antes da sobra e que caiu depois dela — antes cobrava mesmo de quem aporta no automático',
      'Telegram N24: aporte feito no mesmo dia em que a sobra foi detectada passa a contar',
      'Telegram N24: se a sobra acabar antes de você aportar, o aviso é encerrado em vez de cobrar um valor que não existe mais; se a sobra diminuiu, o aviso mostra o valor de hoje',
      'Teste que compara 300 cenários mostra que o resto do comportamento do N24 ficou idêntico ao anterior; o app não foi alterado',
    ],
  },
  {
    version: '1.6.162',
    date: '14/10/2026',
    changes: [
      'Testes automatizados do alerta de aporte perdido (N24) e do agendador de notificações de ponta a ponta: horários, canais Telegram e push, memória de avisos, falhas de envio (push, limite do Telegram, bot bloqueado) e vários dias seguidos',
      'Nenhuma mudança de comportamento no app ou no bot — só cobertura de testes',
    ],
  },
  {
    version: '1.6.161',
    date: '14/10/2026',
    changes: [
      'Fix da reserva de emergência: a tela Investir e o Telegram (relatório N23, /reserva e /investimentos) procuravam os aportes por um campo que o app nunca grava, então o progresso da reserva ficava sempre em R$ 0. Agora a reserva é o saldo da caixinha escolhida — o mesmo número da tela Metas (aportes e entradas somam, saídas subtraem)',
      'Com isso, ao completar a reserva a sugestão de divisão 60/40 passa a virar 100% livre para investir, como previsto',
      'Nenhum dado foi alterado; é só o cálculo de leitura. A tela Metas e o card de reserva da Home não mudaram',
    ],
  },
  {
    version: '1.6.160',
    date: '14/10/2026',
    changes: [
      'Testes automatizados do relatório de investimentos do Telegram (N23, dias 15 e 30): mensagens, divisão 60/40, reserva completa, sobra abaixo de R$ 200 e dias sem disparo',
      'Nenhuma mudança de comportamento no app ou no bot — só cobertura de testes',
    ],
  },
  {
    version: '1.6.159',
    date: '14/10/2026',
    changes: [
      'Limpeza no bot do Telegram: removido o cálculo antigo de fatura de cartão (já sem uso); /fatura, alerta de limite e botão Pago usam só o cálculo igual ao do app',
      'Sem mudança de comportamento para o usuário; testes de paridade agora confirmam que app e bot calculam a fatura da mesma forma, inclusive fatura paga com parcelas futuras',
    ],
  },
  {
    version: '1.6.158',
    date: '14/10/2026',
    changes: [
      'Telegram, botão Pago do cartão: agora quita a parcela do mês de uma fatura que já foi paga e ainda projeta parcelas (antes criava um pagamento de R$ 0, não quitava nada e dizia "Fatura paga")',
      'O botão paga a fatura da data do alerta (não a de "hoje"); clique repetido ou alerta antigo não grava nada e avisa que a fatura já estava paga; nunca cria pagamento zerado',
      'Alertas "Fatura vence hoje" e "Fatura em X dias" passam ao botão a data real do vencimento — antes, no dia do vencimento, o botão podia apontar para a fatura do mês seguinte. O texto dos alertas não mudou',
      'As gravações são as mesmas do app (exclui a data no original e cria o pagamento sem reprojetar); o app não foi alterado',
    ],
  },
  {
    version: '1.6.157',
    date: '14/10/2026',
    changes: [
      'Telegram /parcelados: agora calcula as parcelas ainda a pagar pelas ocorrências (mesma base do caixa e da Projeção). Uma fatura já paga continua mostrando as parcelas dos meses seguintes (antes a compra sumia da lista)',
      'Telegram /parcelados: parcelados avulsos contam só as parcelas de hoje em diante (antes mostravam sempre a parcela do dia em que foram criados, inflando o total a pagar)',
      'Parcela de fatura vencida e não paga continua contando como a pagar; o texto da mensagem não mudou. O app não foi alterado',
    ],
  },
  {
    version: '1.6.156',
    date: '14/10/2026',
    changes: [
      'Telegram: /fatura e o alerta de limite do cartão (N11) agora calculam a fatura exatamente como o app — contam as parcelas que uma fatura já paga ainda projeta nos meses seguintes e o comprometido futuro mês a mês. Antes o bot subestimava a fatura e o uso do limite depois de pagar uma fatura parcelada',
      'O botão Pago do cartão não mudou; o app não foi alterado',
      'Teste com 400 cenários gerados confirma zero diferenças entre o app e o bot no cálculo da fatura',
    ],
  },
  {
    version: '1.6.155',
    date: '14/10/2026',
    changes: [
      'Telegram: fatura vencida e não paga agora aparece como a fatura atual (igual ao app) em /fatura e no alerta de limite do cartão (N11), em vez de pular para o próximo ciclo',
      'Telegram: o botão Pago do cartão agora quita a fatura já lançada no ciclo em vez de criar um segundo pagamento por cima (que contava a fatura em dobro no caixa)',
      'Testes de paridade app × bot para fatura vencida, paga e com ciclo aberto',
    ],
  },
  {
    version: '1.6.154',
    date: '14/10/2026',
    changes: [
      'Fix das Cloud Functions na atualização do Firebase: o firebase-admin 14 removeu admin.firestore()/admin.messaging(); o bot agora usa firebase-admin/firestore e firebase-admin/messaging (a v1.6.153 publicou o app, mas as functions não subiram)',
      'Novo teste carrega as functions com as bibliotecas reais, como o deploy faz, para que erro desse tipo seja pego antes de publicar',
    ],
  },
  {
    version: '1.6.153',
    date: '14/10/2026',
    changes: [
      'Atualização do Firebase: app (firebase 12 → 13) e Cloud Functions (firebase-admin 12 → 14, firebase-functions 6 → 7) — zera as vulnerabilidades conhecidas das functions',
      'Sem mudança de comportamento; os 243 testes e o build passam nas versões novas',
    ],
  },
  {
    version: '1.6.152',
    date: '14/10/2026',
    changes: [
      'Testes do bot do Telegram de ponta a ponta (Firestore e Telegram simulados): vínculo, /saldo, /gastos, /tags, /meses, /investimentos, botões Pago e Adiar (inclusive fatura projetada sem duplicar o caixa) e os webhooks do Telegram e de notificação bancária',
      'Nenhuma mudança de comportamento no app ou no bot — só cobertura de testes; a pasta de testes não vai no deploy das functions',
    ],
  },
  {
    version: '1.6.151',
    date: '14/10/2026',
    changes: [
      'Testes automatizados do bot do Telegram (functions/__tests__): paridade app × bot em caixa, competência, sobra segura e fatura do cartão; cenários dos alertas N4/N5/N6/N9/N11/N22 e do controle de repetição de avisos',
      'Nenhuma mudança de comportamento no app ou no bot — só cobertura de testes',
    ],
  },
  {
    version: '1.6.150',
    date: '14/10/2026',
    changes: [
      'Telegram e push: se o envio de um aviso falhar, ele não fica mais marcado como "já avisado" e é tentado de novo no próximo horário',
      'Segurança: o webhook do Telegram passa a recusar chamadas quando o segredo não estiver configurado; o perfil do usuário não aceita mais que o app altere o telegramChatId (só as Cloud Functions vinculam)',
      'Dependências atualizadas (npm audit fix) — vulnerabilidade crítica do websocket-driver e as do vite/postcss removidas',
      'Limpeza de código: erros de lint corrigidos (dica de tela, donut de alocação em Investir, imports e variáveis sem uso)',
    ],
  },
  {
    version: '1.6.149',
    date: '14/10/2026',
    changes: [
      'Telegram e push: avisos que não mudaram não se repetem mais todo dia (orçamento por categoria e limite geral só reavisam ao mudar de faixa de 10%; saldo baixo/negativo reavisa se mudar ou a cada 3 dias)',
      'Liberdade Financeira é meta de investir: passar de 100% agora é "meta superada", não "estourou"',
      'Sobra segura só aparece como valor para investir a partir de R$ 200 (Home, Investir, Telegram N22/N23/N24 e /investimentos)',
      'A sobra segura agora olha o futuro: quando hoje não dá, informa a próxima data em que a sobra sobe (ex.: após o salário)',
      'Fix no bot: ocorrências de hoje eram contadas em dobro no cálculo da sobra segura',
    ],
  },
  {
    version: '1.6.148',
    date: '05/10/2026',
    changes: [
      'Fix parcelas em dobro na Projeção: pagar uma fatura projetada criava um lançamento que projetava as parcelas seguintes de novo, e "Esta e todas as futuras" não parava a projeção do lançamento original. Corrigido no app e no Telegram (botões Pago e Adiar), que ainda gravavam o pagamento com o valor da fatura inteira',
      'O cálculo da Projeção agora respeita a data de fim gravada em "Esta e todas as futuras" — isso já corrige sozinho as duplicidades antigas desse tipo',
      'Novo em Configurações: "Verificar duplicidades de fatura" — mostra parcelas contadas em dobro e faturas repetidas e corrige automaticamente (com confirmação) os pagamentos que projetavam parcelas de novo',
      'Testes novos reproduzem os fluxos de pagar e editar fatura projetada para impedir que isso volte',
    ],
  },
  {
    version: '1.6.147',
    date: '05/10/2026',
    changes: [
      'Telegram N19 (dia atípico): a fatura que vence hoje não conta mais como gasto do dia (só o que foi comprado hoje), e aporte de investimento não é gasto — acabaram os alertas falsos em dia de fatura ou de aporte',
      'Telegram N12 (relatório do mês anterior) e N9 (limite geral de gastos): passam a contar os gastos no mês em que aconteceram (compra à vista / parcela), igual ao restante',
      'Telegram N7 (resumo semanal): os rótulos agora dizem "Saiu do caixa" e "Saldo do caixa na semana"',
    ],
  },
  {
    version: '1.6.146',
    date: '05/10/2026',
    changes: [
      'Fix onboarding: o botão de cadastrar cartão no fim da configuração inicial dava erro e não levava às Configurações',
      'Testes: o teste de fatura em atraso estava desatualizado desde a v1.6.116 e passou a refletir a regra atual (atraso só depois do vencimento); toda a suíte passa',
    ],
  },
  {
    version: '1.6.145',
    date: '05/10/2026',
    changes: [
      'Despesas por competência: o gasto passa a contar quando aconteceu — compra à vista no cartão na data da compra e parcelas mês a mês a partir dela — e não quando a fatura vence ou é paga. Vale para as categorias da Home, o Painel (categorias, tags, maiores gastos, evolução e CSV), o aviso de orçamento do formulário, o fechamento do mês e o bot (/categoria, /meta, /gastos, /tags, /meses, /resumo, /mes e alertas de orçamento)',
      'Painel e bot: "Despesas" virou "Gastos" (quando aconteceu) e mostram "Saiu do caixa" ao lado (quando a fatura/conta foi debitada)',
      'Saldo, Projeção, faturas e vencimentos não mudaram: continuam pelo caixa, protegidos por testes novos',
      'Fix: compra de fim de mês cuja fatura vence no mês seguinte sumia das categorias; pagar a fatura em outro mês movia os gastos de mês; o Painel repetia compras à vista nos meses futuros; a parcela sumia da Home depois de editar/pagar uma fatura projetada; parcela contada em dobro quando a fatura do mês seguinte era lançada como nova',
    ],
  },
  {
    version: '1.6.144',
    date: '05/10/2026',
    changes: [
      'Painel: nova aba Tags — ranking das despesas do período por tag (com %), "Sem tag" por último e, ao tocar numa tag, a divisão por categoria; na aba Categorias, cada categoria mostra suas principais tags',
      'Exportação CSV do Painel ganhou a coluna Tag (no fim, sem mudar as colunas existentes)',
      'Telegram: /gastos mercado filtra pelo nome de uma tag (também por parte do nome) e as linhas mostram a tag; novo comando /tags com o total por tag no mês (ex: /tags agosto)',
    ],
  },
  {
    version: '1.6.143',
    date: '05/10/2026',
    changes: [
      'Tags: classificação em lote do histórico em Configurações → Tags (aparece só enquanto houver lançamentos sem tag) — as descrições que mais pesaram vêm primeiro; uma tag aplica a todos os lançamentos de mesma descrição, inclusive itens de fatura de cartão',
      'Sugestão automática no lote: mesma descrição já classificada, ou uma parecida (você confirma); botão Desfazer, pular e barra de progresso',
      'Só os campos de tag são gravados — valores, datas, saldo e projeção não mudam',
    ],
  },
  {
    version: '1.6.142',
    date: '05/10/2026',
    changes: [
      'Tags de despesa: crie suas próprias tags (Mercado, Streaming, Transporte…) em Configurações → Tags ou direto ao lançar; cada lançamento (e cada item de fatura de cartão) tem no máximo uma tag',
      'Lançamento novo com descrição idêntica a um já classificado recebe a mesma tag automaticamente',
      'Lista de lançamentos mostra a tag, filtra por tag (ou "Sem tag") e a busca encontra pelo nome da tag',
    ],
  },
  {
    version: '1.6.141',
    date: '02/10/2026',
    changes: [
      'Fix Projeção: saldo positivo baixo (entre R$ 0 e R$ 500) aparecia em vermelho como se fosse negativo — agora só saldo negativo é vermelho; de 0 a 500 o gradiente vai de amarelo a verde',
      'Projeção: rótulos do resumo acompanham a aba (Início/Fim do mês na aba Mensal, Início/Fim do período na aba Período)',
    ],
  },
  {
    version: '1.6.140',
    date: '02/10/2026',
    changes: [
      'Projeção: novo card "Saldo hoje (= Saldo Global)" no resumo do mês corrente — exibe o saldo projetado acumulado até hoje, idêntico ao exibido na Home; renomeados "Saldo inicial" → "Início do mês" e "Saldo final" → "Fim do mês" para deixar claro que são os extremos do período, não o saldo de hoje',
    ],
  },
  {
    version: '1.6.139',
    date: '28/09/2026',
    changes: [
      'Sobra segura: removido o colchão de R$ 500 — a reserva tem resgate imediato, então a sobra é o menor saldo do período arredondado para reais inteiros (só os centavos ficam na conta). Vale para Home, tela Investir e Telegram (N22, N23, /investimentos)',
      'Fix: tela Investir mostrava NaN na sobra e na divisão 60/40 (usava o objeto retornado como número)',
    ],
  },
  {
    version: '1.6.138',
    date: '26/09/2026',
    changes: [
      'Telegram N25: alerta quando uma categoria passa 30% da média dos últimos 3 meses (1x por categoria/mês; ignora Liberdade e Sem categoria)',
      'Configurações: alertas N22 (sobra segura), N23 (relatório de investimentos), N24 (aporte pendente) e N25 (acima da média) agora podem ser ligados/desligados no app e no bot',
    ],
  },
  {
    version: '1.6.137',
    date: '26/09/2026',
    changes: [
      'Telegram: /gastos aceita mês (ex: /gastos agosto, /gastos mercado agosto) e modo top (/gastos top, /gastos conforto top) com os 10 maiores lançamentos',
      'Telegram: novo comando /meses — total gasto por mês (últimos 12, ou /meses 6), com destaque para o mês mais alto, o mais baixo e a média',
    ],
  },
  {
    version: '1.6.136',
    date: '26/09/2026',
    changes: [
      'Telegram: novo comando /gastos — lista todas as despesas do mês separadas por categoria; /gastos <categoria> mostra os lançamentos da categoria; /gastos <termo> busca por descrição',
    ],
  },
  {
    version: '1.6.135',
    date: '24/09/2026',
    changes: [
      'Investimentos: campo de classe (Renda Fixa/Ações/FIIs/Cripto/Internacional/Outro) nos aportes + donut de alocação por classe na tela Investir',
      'Telegram: comandos /reserva e /investimentos com status em tempo real',
      'Cloud Function N24: alerta de aporte perdido no Telegram quando há sobra recomendada há 5+ dias sem nenhum aporte registrado',
    ],
  },
  {
    version: '1.6.134',
    date: '24/09/2026',
    changes: [
      'Cloud Function N22: aviso diário da sobra projetada segura no Telegram com data do menor saldo',
      'Cloud Function N23: relatório de investimentos/reserva nos dias 15 e 30 — saldos reais se configurado, motivacional se não',
    ],
  },
  {
    version: '1.6.133',
    date: '24/09/2026',
    changes: [
      'Remove: widget "Pode gastar por dia" da tela Início',
    ],
  },
  {
    version: '1.6.132',
    date: '24/09/2026',
    changes: [
      'Banner sobra segura: exibe data e valor do menor saldo projetado no período; quando o mínimo é hoje, informa que não há despesas fixas previstas no período',
    ],
  },
  {
    version: '1.6.131',
    date: '24/09/2026',
    changes: [
      'Projeção: saldo diário exibe gradiente verde (>500) → amarelo (500) → vermelho (<0); aplicado também nos saldos inicial, final e mensal',
    ],
  },
  {
    version: '1.6.130',
    date: '24/09/2026',
    changes: [
      'Sobra segura: usa o menor saldo do período (pior ponto nos 45 dias) menos R$500 de buffer; banner exibe nota sobre a gordura do caixa',
    ],
  },
  {
    version: '1.6.129',
    date: '24/09/2026',
    changes: [
      'Sobra segura: sempre reserva R$ 500 no caixa — o valor recomendado para guardar/investir é o projetado menos esse buffer',
    ],
  },
  {
    version: '1.6.128',
    date: '24/09/2026',
    changes: [
      'Fix sobra segura: usa saldo projetado no fim do período (45 dias) em vez do mínimo pontual — valor agora reflete a sobra real após todas as despesas futuras',
    ],
  },
  {
    version: '1.6.127',
    date: '24/09/2026',
    changes: [
      'Nav: Projeção volta ao menu inferior; Investir substitui Painel no menu; atalho para Painel adicionado na tela Início',
    ],
  },
  {
    version: '1.6.126',
    date: '24/09/2026',
    changes: [
      'Nova tela Investimentos (ícone Investir no menu): reserva de emergência com perfil (Concursado/CLT/PJ), meses configuráveis, sugestão automática de despesas fixas, vínculo com caixinha, distribuição 60/40 da sobra enquanto reserva incompleta e 100% ao completar',
    ],
  },
  {
    version: '1.6.125',
    date: '24/09/2026',
    changes: [
      'Home: modal ao clicar no card Total Investido — pergunta se tem carteira no Investidor 10; se sim, pede URL e salva automaticamente; abre o link em seguida',
    ],
  },
  {
    version: '1.6.124',
    date: '24/09/2026',
    changes: [
      'Home: card Total Investido clicável — abre Investidor 10; sem carteira cadastrada abre o site principal',
      'Configurações: novo campo para salvar URL da carteira no Investidor 10 com botão de teste',
    ],
  },
  {
    version: '1.6.123',
    date: '24/09/2026',
    changes: [
      'Home: card "Total Investido" exibe a soma acumulada de investimentos — aparece apenas quando há valor investido',
    ],
  },
  {
    version: '1.6.122',
    date: '24/09/2026',
    changes: [
      'Fix: banner "Sobra Segura" usa o mesmo saldo base da Home (sem historical:true) — valor agora consistente com o saldo exibido na tela',
    ],
  },
  {
    version: '1.6.121',
    date: '11/08/2026',
    changes: [
      'Novo: widget "Pode gastar X/dia" na Home — saldo projetado até fim do mês dividido pelos dias restantes',
      'Metas: donut SVG de progresso com percentual no centro e texto motivacional por faixa',
      'Notificação N6: alerta imediato quando saldo atual já está negativo (além da projeção 7d)',
      'Relatório semanal N7: inclui projeção do saldo até fim do mês e valor diário disponível',
    ],
  },
  {
    version: '1.6.120',
    date: '11/08/2026',
    changes: [
      'Fix notificações: alertas N10 (conta fixa/semanal vence em 2 dias) agora verificam exclusoes[] antes de disparar — elimina notificações de ocorrências excluídas/canceladas',
    ],
  },
  {
    version: '1.6.119',
    date: '05/08/2026',
    changes: [
      'Fix Projeção: removido historical:true do cálculo de saldo inicial — restaura consistência com o saldo exibido na Home (mantém wInitials das carteiras)',
    ],
  },
  {
    version: '1.6.118',
    date: '05/08/2026',
    changes: [
      'Fix Projeção Anual: wallets adicionado às dependências do useMemo — planejamento anual agora recalcula quando carteiras mudam',
    ],
  },
  {
    version: '1.6.117',
    date: '05/08/2026',
    changes: [
      'Fix formatters: numberToBRLInput não exibe mais centavos >= 100 por arredondamento de ponto flutuante',
      'Fix formatters: campo de valor aceita digitar "0" sem limpar o campo (permite "0,50")',
    ],
  },
  {
    version: '1.6.116',
    date: '05/08/2026',
    changes: [
      'Fix Projeção: saldo inicial agora inclui saldoInicial das carteiras e gastos diários históricos — alinhado com o saldo exibido na Home',
      'Fix Projeção Anual: planejamento anual também usa saldo inicial correto com carteiras',
      'Fix calcFaturaCard: fatura não é mais marcada como vencida entre o fechamento e o vencimento real do cartão',
      'Fix Home: progresso da reserva de emergência agora expande ocorrências recorrentes corretamente',
      'Fix Projeção: badge de cartão não duplica mais quando diaFechamento = diaVencimento',
    ],
  },
  {
    version: '1.6.115',
    date: '05/08/2026',
    changes: [
      'Fix Projeção: badges e faturas de cartões com dia de vencimento/fechamento 29, 30 ou 31 agora aparecem corretamente em fevereiro e meses com menos dias (clamp para o último dia do mês)',
    ],
  },
  {
    version: '1.6.114',
    date: '30/07/2026',
    changes: [
      'Tela Inicial: removidos os cards de cartão de crédito (CartaoFaturaCard) — faturas continuam visíveis na aba Projeção',
    ],
  },
  {
    version: '1.6.113',
    date: '29/07/2026',
    changes: [
      'Fix modal Vincular Provisão: agora exibe corretamente lançamentos do tipo cartão de outros cartões para vincular',
    ],
  },
  {
    version: '1.6.112',
    date: '29/07/2026',
    changes: [
      'Cartões Home: botão [🔗 Vincular] permite associar uma provisão já cadastrada a um cartão — o valor dela passa a compor a fatura exibida no card',
      'Cartões Home: provisões vinculadas podem ser desvinculadas a qualquer momento pelo mesmo modal',
      'calcFaturaCard: agora inclui transações com campo cartaoVinculo além das nativas tipo cartão',
    ],
  },
  {
    version: '1.6.111',
    date: '29/07/2026',
    changes: [
      'Dashboard Financeiro: re-introduzido o painel de cartões de crédito na tela inicial (Home) com limites, barra de progresso de limite de crédito comprometido e lista expansível de lançamentos',
      'Faturas Futuras: novo indicador de Próximas Faturas exibindo a soma acumulada de parcelas futuras e o detalhamento mês a mês da agenda de parcelamento ativo',
      'Adição Rápida de Gastos: novo botão [➕ Gasto] nos cartões da Home, abrindo modal simplificado para cadastrar compras avulsas ou parceladas (distribuindo as parcelas nas faturas corretas do Firestore em tempo real)',
    ],
  },
  {
    version: '1.6.110',
    date: '29/07/2026',
    changes: [
      'Telegram Interativo: botões de ação rápida [✅ Pago] e [📅 Adiar 5 dias] nos alertas diários do bot',
      'Webhook de Automação: integração com MacroDroid/Tasker para cadastrar compras via notificações do celular (sugere categoria, envia opções rápidas e salva em crédito/débito automaticamente)',
      'Configurações: novo painel para gerenciamento do webhook e guia ilustrativo de configuração do celular',
      'Projeção Financeira: botão de impressão e layout A4/PDF elegante para exportação de dados diários e anuais',
    ],
  },
  {
    version: '1.6.109',
    date: '28/07/2026',
    changes: [
      'Fix atualização PWA: SW agora usa skipWaiting automático — app detecta controllerchange e recarrega sozinho com tela de loading, sem depender de banner ou version.json',
    ],
  },
  {
    version: '1.6.108',
    date: '28/07/2026',
    changes: [
      'Fix notificação de atualização PWA: banner aparece imediatamente ao SW detectar nova versão, sem depender do version.json (que pode estar em cache no CDN do GitHub Pages)',
    ],
  },
  {
    version: '1.6.107',
    date: '28/07/2026',
    changes: [
      'Removido: cards de fatura de cartão da tela inicial — faturas já aparecem corretamente na seção Próximas Contas',
    ],
  },
  {
    version: '1.6.105',
    date: '28/07/2026',
    changes: [
      'Fix fatura cartão: cálculo agora é data-driven — fatura aberta = vencimento mais antigo com pendências, igual à lógica da tela de Projeção. Resolve Nubank (mês seguinte) e Mercado Pago (R$0)',
    ],
  },
  {
    version: '1.6.104',
    date: '28/07/2026',
    changes: [
      'Fix fatura cartão: lançamentos com dataInicio = prevVenc agora incluídos na fatura aberta — corrige Nubank mostrando mês seguinte após fechamento e Mercado Pago mostrando R$0',
    ],
  },
  {
    version: '1.6.103',
    date: '01/07/2026',
    changes: [
      'Fix bot N10: data "vence em 2 dias" extraída de string ISO — elimina bug de timezone UTC vs Brasília no dia/mês exibido',
      'Fix bot N19: alerta de dia atípico agora exige media > 0 — evita falso positivo no primeiro gasto do período',
    ],
  },
  {
    version: '1.6.102',
    date: '01/07/2026',
    changes: [
      'Fix bot: getNowBrasilia() reescrita com Intl.DateTimeFormat.formatToParts — elimina bug do Node 22 que retornava mês errado (relatório N12 comparava meses incorretos)',
    ],
  },
  {
    version: '1.6.101',
    date: '24/06/2026',
    changes: [
      'Fix bot N19: média de gastos dos últimos 30 dias não inclui mais diários passados — alerta de dia atípico agora compara apenas gastos reais confirmados',
    ],
  },
  {
    version: '1.6.100',
    date: '24/06/2026',
    changes: [
      'Fix bot: saldo do resumo diário agora corresponde ao Saldo Global do app — removido historical:true de calcSaldoSimples que incluía despesas diárias passadas indevidamente',
    ],
  },
  {
    version: '1.6.99',
    date: '23/06/2026',
    changes: [
      'Fix estrutural: changelog consolidado em fonte única (version.js) — array duplicado removido do SettingsScreen',
      'Histórico completo desde v1.2.0 agora visível nas Notas de Atualização',
    ],
  },
  {
    version: '1.6.98',
    date: '23/06/2026',
    changes: [
      'Fix: notas de atualização agora exibem todas as versões recentes (v1.6.0+) com data visível — histórico anterior separado por divisor visual',
    ],
  },
  {
    version: '1.6.97',
    date: '23/06/2026',
    changes: [
      'Ícone 👁 movido do header para o lado esquerdo do Saldo Global',
    ],
  },
  {
    version: '1.6.96',
    date: '23/06/2026',
    changes: [
      'Fix: correção de erro crítico (tela preta) causado por recursão na função fmtVal em BudgetSummaryCard e CartaoFaturaCard',
    ],
  },
  {
    version: '1.6.95',
    date: '23/06/2026',
    changes: [
      'Feature: botão 👁 no header da tela Início para ocultar/exibir todos os valores monetários (saldo, carteiras, cartão, orçamento) — preferência salva no dispositivo',
      'Tour: descrição do Saldo Global atualizada para referenciar o novo botão de privacidade',
    ],
  },
  {
    version: '1.6.94',
    date: '23/06/2026',
    changes: [
      'Reiniciar Tour: reseta também os banners contextuais por tela (toursVistas), não apenas o tour guiado principal',
    ],
  },
  {
    version: '1.6.93',
    date: '23/06/2026',
    changes: [
      'Onboarding Telegram: aviso de que é necessário ter o Telegram instalado + instrução de download + botão renomeado para "Abrir ou baixar o Telegram"',
    ],
  },
  {
    version: '1.6.92',
    date: '23/06/2026',
    changes: [
      'Onboarding: 2 novos passos ao final do setup — apresentação do Bot do Telegram (com link direto) e cadastro de cartão de crédito',
      'Onboarding: ao escolher "Cadastrar cartão agora", app abre diretamente em Configurações após o setup',
    ],
  },
  {
    version: '1.6.91',
    date: '23/06/2026',
    changes: [
      'Botão ? de ajuda contextual em todas as 6 telas — abre modal com explicações detalhadas da tela atual',
    ],
  },
  {
    version: '1.6.90',
    date: '23/06/2026',
    changes: [
      'Tutorial contextual: banner discreto aparece na primeira visita a Painel, Projeção, Relatórios, Metas e Configurações — some em 6s ou ao tocar em Ok',
    ],
  },
  {
    version: '1.6.89',
    date: '23/06/2026',
    changes: [
      'Fix tour: passo de cartão aparece para todos com aviso de que o card só exibe para quem tem cartão cadastrado',
    ],
  },
  {
    version: '1.6.88',
    date: '23/06/2026',
    changes: [
      'Tour guiado: reescrito com 8 passos detalhados — menu inferior, saldo global, carteiras, divisão percentual, cartão, lançamentos do dia e tipos de lançamento',
      'Tour: barra de progresso visual + botão "Pular tour" em todos os passos',
    ],
  },
  {
    version: '1.6.87',
    date: '23/06/2026',
    changes: [
      'Onboarding: esclarece que a renda deve ser o valor líquido (o que cai na conta), com exemplo bruto vs líquido',
    ],
  },
  {
    version: '1.6.86',
    date: '23/06/2026',
    changes: [
      'Fix bot: saldo divergia do app quando há transações tipo diário — calcSaldoSimples agora usa historical:true igual ao frontend',
      'Fix bot N7: resumo semanal reescrito com expandRange (igual ao /semana) — elimina loop manual inconsistente',
      'Fix bot /semana: filtro de projeção virtual de cartão + historical:true para espelhar app',
      'Fix bot N19: projeções virtuais de cartão excluídas do gasto de hoje — evita alertas de gasto atípico falsos',
    ],
  },
  {
    version: '1.6.85',
    date: '23/06/2026',
    changes: [
      'Fix bot N4/N5: orçamento por categoria não contava diário passado — remove historical:true para igualar ao app',
      'Fix app + bot: dupla contagem de parcelas de cartão no orçamento — BudgetSummaryCard agora filtra projeções virtuais quando fatura real existe',
      'Fix bot N6: alerta de saldo negativo ignorava entradas dos próximos 7 dias — refatorado para usar calcSaldoSimples(in7)',
    ],
  },
  {
    version: '1.6.84',
    date: '23/06/2026',
    changes: [
      'Fix bot: botões do teclado (💰 Saldo, 💳 Cartões etc.) não funcionavam — normalização de comando agora usa o texto completo da mensagem, não só a primeira palavra',
      'Fix bot /resumo e /mes: dupla contagem de parcelas de cartão — mesmo fix aplicado em N12 (v1.6.83)',
    ],
  },
  {
    version: '1.6.83',
    date: '23/06/2026',
    changes: [
      'Fix bot: dupla contagem de parcelas de cartão em computeSpentByCategory, getTopExpensesForCategory e N12 — projeções virtuais de cartões com fatura real no mês agora são ignoradas (afetava N4, N5, N17, /categoria, /insight e comparativo mensal)',
    ],
  },
  {
    version: '1.6.82',
    date: '23/06/2026',
    changes: [
      'Fix bot N14: alerta de última parcela nunca disparava — cálculo de data corrigido para dataInicio + (parcelaAtual-1) meses',
      'Fix bot /cartoes: dias até vencimento mostrava 31 no dia do vencimento — usa getProximoVencimentoBot igual ao frontend',
      'Fix bot /proximas e /previsao: gastos de hoje eram contados duas vezes no saldo esperado — expandRange agora começa em amanhã',
    ],
  },
  {
    version: '1.6.81',
    date: '23/06/2026',
    changes: [
      'Fix bot N18: notificação de economia do dia agora ignora lançamentos únicos recém-cadastrados — só considera despesas recorrentes (mensal/semanal/diario) não pagas',
    ],
  },
  {
    version: '1.6.80',
    date: '18/06/2026',
    changes: [
      'Bot: novo comando /saldofinal — exibe saldo projetado no fim de cada mês (próximos 6 meses por padrão, ou meses específicos: /saldofinal 6 7 8, /saldofinal junho, /saldofinal ano)',
    ],
  },
  {
    version: '1.6.79',
    date: '18/06/2026',
    changes: [
      'Fix: compras parceladas agora aparecem automaticamente nas faturas futuras até o número correto de parcelas — CartaoFaturaCard projeta parcelas quando não há lançamento real cadastrado para o ciclo',
    ],
  },
  {
    version: '1.6.78',
    date: '18/06/2026',
    changes: [
      'UI: checkboxes "É parcelado?" e "Conferido" substituídos por botões toggle pill com ✓ verde/azul quando ativos — feedback visual claro',
    ],
  },
  {
    version: '1.6.77',
    date: '18/06/2026',
    changes: [
      'Fix: editar fatura real de cartão com itens parcelados não duplica mais o lançamento no mês seguinte — dialog de escopo só aparece para faturas virtuais projetadas',
    ],
  },
  {
    version: '1.6.76',
    date: '18/06/2026',
    changes: [
      'Fix: clicar no lápis de item de fatura agora rola automaticamente até o formulário de edição (modal tem scroll próprio e o form ficava fora do viewport)',
    ],
  },
  {
    version: '1.6.75',
    date: '18/06/2026',
    changes: [
      'Fix: botão lápis de editar item de fatura agora abre corretamente — editItem usa cópia do objeto evitando bailout do React por referência igual',
      'Fix: dataCompra undefined em item não causa input de data descontrolado',
    ],
  },
  {
    version: '1.6.74',
    date: '18/06/2026',
    changes: [
      'Fix: número de parcela (X/Yx) exibido mesmo quando isParcelado não estava salvo no item — retrocompatível com dados antigos',
      'Fix: campo conferido dos itens preservado ao re-salvar transação de cartão',
      'Fix: save de itens infere isParcelado automaticamente se parcelaAtual e totalParcelas estão preenchidos',
    ],
  },
  {
    version: '1.6.73',
    date: '18/06/2026',
    changes: [
      'Testes: cobertura de getProximoVencimento, getClosingDate e calcFaturaCard (73 testes passando)',
    ],
  },
  {
    version: '1.6.72',
    date: '18/06/2026',
    changes: [
      'Fix: calcFaturaCard filtra por janela de vencimento (prevVenc, proximoVenc] — alinha cabeçalho com lista de lançamentos expandida',
      'Fix: parcelas futuras de itens parcelados somadas ao comprometidoFuturo — limite disponível reflete comprometimento real',
      'Fix: CartaoFaturaCard usa mesma janela de calcFaturaCard para listar lançamentos do card expandido',
    ],
  },
  {
    version: '1.6.71',
    date: '17/06/2026',
    changes: [
      'Fix: calcFaturaCard soma lançamentos cartão dentro do período (fechamento anterior, fechamento atual] — ciclo real de fechamento do cartão',
    ],
  },
  {
    version: '1.6.70',
    date: '17/06/2026',
    changes: [
      'Fix: faturaAtual usa dataInicio === proximoVenc (igualdade exata), evitando somar faturas anteriores abertas na fatura corrente',
    ],
  },
  {
    version: '1.6.69',
    date: '17/06/2026',
    changes: [
      'Fix: calcFaturaCard usa tx.valor do lançamento cartão diretamente, sem iterar tx.itens — alinhado com filtro do componente Home',
    ],
  },
  {
    version: '1.6.63',
    date: '17/06/2026',
    changes: [
      'Fix: calcFaturaCard agora usa getClosingDate (diaFechamento real) para delimitar o ciclo, alinhando Home e Projeção ao mesmo intervalo de datas',
      'Refactor: getClosingDate extraída para projectionCalc.js e compartilhada entre Projeção e calcFaturaCard',
    ],
  },
  {
    version: '1.6.62',
    date: '17/06/2026',
    changes: [
      'Fix: valor da fatura nos badges de vencimento futuros agora usa expandOccurrences, capturando corretamente parcelas de transações cujo dataInicio é anterior à janela do ciclo',
    ],
  },
  {
    version: '1.6.61',
    date: '17/06/2026',
    changes: [
      'Fix notificação de atualização: SW usa NetworkOnly para version.json (sem cache), evento pwa-update-ready liga SW ao banner instantaneamente e onRegistered verifica SW a cada 60s',
    ],
  },
  {
    version: '1.6.60',
    date: '17/06/2026',
    changes: [
      'Fix: badge de vencimento na Projeção agora usa o diaFechamento real do cartão para delimitar o ciclo, corrigindo casos onde a fatura paga não aparecia como "Pago" quando o fechamento é distante do vencimento (ex: fecha dia 11, vence dia 3)',
    ],
  },
  {
    version: '1.6.59',
    date: '17/06/2026',
    changes: [
      'Fix: badge de vencimento de cartão na Projeção muda para verde "✓ Pago" quando a fatura do ciclo já foi quitada antes do vencimento',
    ],
  },
  {
    version: '1.6.58',
    date: '17/06/2026',
    changes: [
      'Fix: valor da fatura no badge de vencimento da Projeção agora exibe o valor correto do ciclo daquela data específica, não o ciclo atual',
    ],
  },
  {
    version: '1.6.57',
    date: '17/06/2026',
    changes: [
      'Fix: notificação de atualização restaurada corretamente — SW agora aguarda confirmação do usuário antes de recarregar, garantindo que o banner "Nova versão disponível" sempre apareça',
    ],
  },
  {
    version: '1.6.56',
    date: '17/06/2026',
    changes: [
      'Performance: code splitting — bundle inicial cai de 1,4 MB para ~840 KB; telas secundárias carregadas sob demanda',
      'Projeção: badge de vencimento de cartão agora exibe o valor da fatura aberta',
      'Cartão: cada item da fatura pode ser marcado como Conferido (opcional) no formulário',
      'Cartão: botão "Histórico" na Home exibe faturas pagas agrupadas por mês',
    ],
  },
  {
    version: '1.6.55',
    date: '17/06/2026',
    changes: [
      'Fix: notificação de atualização restaurada — polling de 60 segundos no useVersionCheck garante que o banner apareça enquanto o app está aberto',
    ],
  },
  {
    version: '1.6.54',
    date: '17/06/2026',
    changes: [
      'Fix: fatura atual agora usa apenas o ciclo corrente (entre o vencimento anterior e o próximo), evitando que faturas de meses passados não conferidas inflassem o valor',
      'Refactor: cálculo de fatura centralizado em calcFaturaCard() — elimina 4 cópias duplicadas da mesma lógica',
    ],
  },
  {
    version: '1.6.53',
    date: '17/06/2026',
    changes: [
      'Novo: dashboard de cartões de crédito na Home — card por cartão com fatura aberta, barra de limite, disponível e badges de fechamento/vencimento iminente',
      'Novo: card expansível mostra todos os lançamentos e itens da fatura atual ao tocar',
      'Melhoria: alertas simples de vencimento substituídos pelo novo painel de cartões',
    ],
  },
  {
    version: '1.6.52',
    date: '17/06/2026',
    changes: [
      'Fix: cálculo de fatura atual agora usa o próximo vencimento real do cartão (baseado em diaFechamento + diaVencimento) em vez do mês calendário, corrigindo casos onde a fatura vence no início do mês seguinte (ex: vence dia 3)',
    ],
  },
  {
    version: '1.6.51',
    date: '17/06/2026',
    changes: [
      'Fix: fatura atual do cartão não considera mais lançamentos já pagos (conferido), evitando que faturas quitadas inflassem o limite comprometido',
    ],
  },
  {
    version: '1.6.50',
    date: '17/06/2026',
    changes: [
      'Fix: revínculo em massa agora detecta lançamentos com frequência "cartao" além do tipo "cartao", cobrindo lançamentos antigos criados antes da integração completa',
    ],
  },
  {
    version: '1.6.49',
    date: '17/06/2026',
    changes: [
      'Novo: lançamentos de cartão sem vínculo agora aparecem em Config > Cartões para revínculo em massa',
      'Novo: ao selecionar o cartão no formulário, a data é preenchida automaticamente com o próximo vencimento',
      'Novo: painel de limite disponível, fatura atual e parcelados futuros exibido no formulário ao selecionar o cartão',
      'Novo: badges de fechamento (📅) e vencimento (💳) de cada cartão aparecem nos dias correspondentes na tela de Projeção',
    ],
  },
  {
    version: '1.6.48',
    date: '17/06/2026',
    changes: [
      'Melhoria: tratamento de erros com toast nas operações de salvar, excluir, pagar e editar recorrências — o usuário agora é informado quando uma operação falha',
      'Novo: testes automatizados (Vitest) para as funções críticas de cálculo financeiro e datas (54 casos cobrindo expandOccurrences, calcSaldo, addMonths, etc.)',
      'Refactor: lógica de estado e handlers extraída de App.jsx para AppContext — manutenção simplificada sem alteração de comportamento',
      'Docs: JSDoc com shapes completos (Transaction, Card, Wallet, Goal, Config) nos hooks de dados',
      'Segurança: limite de 10.000 documentos por usuário no Firestore para evitar leituras excessivas em caso de volume muito alto de transações',
    ],
  },
  {
    version: '1.6.47',
    date: '17/06/2026',
    changes: [
      'Novo: agrupamento dinâmico de despesas por descrição (como subcategorias implícitas) no modal de drill-down de orçamentos',
      'Melhoria: integração das principais despesas do mês nos alertas de orçamento push (N4/N5)',
      'Melhoria: integração dos maiores gastos por categoria nos comandos do bot do Telegram (/categoria e /insight)',
    ],
  },
  {
    version: '1.6.46',
    date: '17/06/2026',
    changes: [
      'Fix: cálculo de limite geral de gastos (N9) e relatório comparativo mensal (N12) corrigidos para incluir lançamentos recorrentes semanais/diários e respeitar exclusões',
      'Segurança: verificação de segredo de webhook (secret_token) adicionada para evitar spoofing no bot do Telegram',
      'Melhoria: detecção automática de bloqueios do bot (erro 403) ou chats inexistentes para limpar e desativar alertas do Telegram dos respectivos usuários',
    ],
  },
  {
    version: '1.6.45',
    date: '08/06/2026',
    changes: [
      'Fix: bot Telegram agora exibe o SALDO GLOBAL correto — transações do tipo "Diário" (estimativas) não eram excluídas do saldo passado, gerando valores inflados',
      'Fix: alertas de orçamento por categoria (N4/N5) continuam contando estimativas diárias para fins de planejamento',
    ],
  },
  {
    version: '1.6.44',
    date: '08/06/2026',
    changes: [
      'Fix: card "Próximas Contas" agora exibe apenas lançamentos concretos — lançamentos do tipo Diário (estimativas) são excluídos e continuam visíveis apenas na tela de Projeção',
    ],
  },
  {
    version: '1.6.43',
    date: '08/06/2026',
    changes: [
      'Melhoria: alerta de vencimento de fatura restaurado na Home com valor da fatura do mês vinculado',
      'Melhoria: alerta muda de cor conforme urgência — azul (>2 dias), laranja (≤2 dias), vermelho (hoje)',
    ],
  },
  {
    version: '1.6.42',
    date: '08/06/2026',
    changes: [
      'Removido: cards de cartões de crédito da tela inicial (limite/disponível) — não havia integração com bancos, gerava confusão',
      'Removido: alerta de vencimento de fatura na tela inicial',
    ],
  },
  {
    version: '1.6.41',
    date: '08/06/2026',
    changes: [
      'Fix: lançamentos mensais no dia 31 (ou 30) agora preservam o dia original em todos os meses — quando o mês não tem o dia, usa o último dia do mês; no mês seguinte volta ao dia correto',
    ],
  },
  {
    version: '1.6.40',
    date: '08/06/2026',
    changes: [
      'Novo: campo "Quantidade de vezes" nos lançamentos recorrentes — informe quantas vezes e a data fim é calculada automaticamente',
      'Novo: toggle 📅 Data / 🔢 Qtde disponível para frequências mensal, semanal, diário e tipo Diário',
      'Melhoria: preview da última ocorrência exibida em tempo real ao digitar a quantidade',
    ],
  },
  {
    version: '1.6.39',
    date: '03/06/2026',
    changes: [
      'Obrigatório: categoria agora é exigida em todos os lançamentos (saída, diário, cartão)',
      'Novo: card "Próximas Contas" na Home — clique para ver fluxo de caixa dos próximos 7 dias',
      'Novo: resumo automático de virada de mês (aparece nos dias 1–5 com resultado do mês anterior)',
      'Novo: barra de poupança mensal na meta de Liberdade Financeira (GoalsScreen)',
      'Novo: gráfico ComposedChart na aba Evolução — entradas, saídas e saldo dos últimos 6 meses',
      'Bot: novos comandos /proximas, /previsao e /economias',
      'Bot: /hoje agora mostra pago vs pendente',
      'Notificações: N19 (gasto atípico), N20 (progresso metas sexta), N21 (lembrete conferência dia 20)',
    ],
  },
  {
    version: '1.6.38',
    date: '03/06/2026',
    changes: [
      'Fix: edição de ocorrência única agora preserva status de conciliação da recorrência original',
      'Fix: dependência redundante removida de handleDelete (performance)',
      'Novo: alerta proativo ao salvar despesa que ultrapassa 80% ou 100% do orçamento da categoria',
      'Novo: aba "Evolução" em Relatórios — comparativo dos últimos 3 meses por categoria com tendência ↑↓',
      'Melhoria: exportação CSV agora inclui itens individuais de cartão, carteira, conferido e parcela',
    ],
  },
  {
    version: '1.6.37',
    date: '03/06/2026',
    changes: [
      'N18: novo alerta "Economia do dia" — às 19h, parabeniza quando gastos previstos não foram registrados',
      'N18: exibe total economizado no mês até hoje',
      'N18: dispara para todos os usuários às 19h, independente do horário configurado',
      'Toggle N18 disponível em Notificações Push e Bot Telegram',
    ],
  },
  {
    version: '1.6.36',
    date: '03/06/2026',
    changes: [
      'Conciliação: corrigido alinhamento lógico de conciliação bancária e pagamentos para transações legadas sem propriedade frequencia',
    ],
  },
  {
    version: '1.6.35',
    date: '03/06/2026',
    changes: [
      'Simulador: correção de bug crítico de parse de strings BRL para números nas fórmulas de amortização',
      'Carteiras: corrigida gravação de saldoInicial como string no Firestore para evitar NaNs em somatórios acumulados',
    ],
  },
  {
    version: '1.6.34',
    date: '03/06/2026',
    changes: [
      'Simulador: nova aba de simulação de grandes compras e financiamentos imobiliários/veículos integrada a Metas',
      'Simulador: cenários baseados em médias históricas de 1, 3 e 5 anos (juros bancários, TR, INCC e IPCA)',
      'Simulador: suporte a entradas parceladas em obras corrigidas por INCC e diferimento do cronograma de financiamento',
      'Simulador: projeção de fluxo de caixa de 24 meses e indicador de comprometimento de renda a partir do perfil do usuário',
    ],
  },
  {
    version: '1.6.33',
    date: '03/06/2026',
    changes: [
      'Busca: expandida para permitir filtrar e buscar pelo nome legível das categorias no Histórico',
      'Badges: exibição de resumo financeiro por categoria no topo do Histórico com filtros ativos em tempo real',
      'Conciliação: novo atalho "Conciliar Visíveis" para marcar lançamentos pendentes em lote com um único clique',
    ],
  },
  {
    version: '1.6.32',
    date: '03/06/2026',
    changes: [
      'Sincronização: painel "Pense com Calma" (itens de impulso e economia acumulada) agora é salvo no Firestore (multi-dispositivo)',
      'Alertas: avisos de limite orçamentário em tempo real no formulário de transação (informa antes de exceder o teto da categoria)',
    ],
  },
  {
    version: '1.6.31',
    date: '03/06/2026',
    changes: [
      'Visual: adicionado modal de carregamento para feedback visual ao atualizar o aplicativo',
      'Visual: ocultado botão "Pagar" e exibido badge "✓ Pago" para contas já liquidadas na Home',
      'Otimização: unificação dos gatilhos de atualização (banner e painel de configurações)',
    ],
  },
  {
    version: '1.6.30',
    date: '03/06/2026',
    changes: [
      'Segurança: blindagem contra sequestro de dados no Firestore para carteiras e caixinhas',
      'Segurança: permissão de deleção de códigos de vinculação obsoletos do Telegram',
      'Sincronização: exibição do carregamento unificado do banco de dados no frontend (evita flashes/dados vazios)',
      'Cartão de Crédito: alinhamento dos parcelamentos antigos e futuros no BudgetSummaryCard na Home',
      'Backend: sincronização das projeções virtuais de faturas nas Cloud Functions (alertas do Bot do Telegram)',
      'Qualidade de Código: refatoração geral e correção de lint warnings em múltiplos hooks e telas',
    ],
  },
  {
    version: '1.6.29',
    date: '03/06/2026',
    changes: [
      'Otimização: aba Histórico preserva filtros e scroll ao trocar de aba',
      'Otimização: busca no Histórico com debounce de 200ms — sem lag ao digitar',
      'Otimização: cálculos de projeção ignorados quando aba Histórico está ativa',
      'Otimização: lookup de faturas virtuais agora é O(1) via Set (era O(n) linear)',
      'Fix: scroll da lista não pula mais ao conferir pagamentos',
      'Refactor: handlers principais com useCallback — menos re-renders nos filhos',
    ],
  },
  {
    version: '1.6.28',
    date: '03/06/2026',
    changes: [
      'Fix: botão + centralizado no menu inferior (posição 3 de 5)',
    ],
  },
  {
    version: '1.6.27',
    date: '03/06/2026',
    changes: [
      'Histórico movido para dentro da tela de Projeção como nova aba',
      'Menu inferior simplificado — 5 botões (sem Histórico separado)',
      'Abas da Projeção: Mensal, Período, Anual e Histórico',
    ],
  },
  {
    version: '1.6.26',
    date: '03/06/2026',
    changes: [
      'Fix: tela de carregamento aparece corretamente em todos os fluxos de login',
      'Fix: detecção de fatura virtual agora usa ID real do Firestore (mais robusto)',
      'Fix: Toast não vaza memória ao fechar o app durante a animação de saída',
      'Refactor: constantes de meses centralizadas nas Cloud Functions (sem duplicação)',
    ],
  },
  {
    version: '1.6.25',
    date: '03/06/2026',
    changes: [
      'Fix crítico: edição de fatura parcelada não duplica mais lançamentos futuros',
      'Novo: ao editar fatura com parcelas, pergunta se aplica somente nesta ou em todas as futuras',
      'Exibe até quando vão as parcelas no diálogo de escopo',
      'Itens parcelados materializados por edição não geram mais projeções duplicadas',
    ],
  },
  {
    version: '1.6.24',
    date: '03/06/2026',
    changes: [
      'Fix crítico: bot Telegram agora lê carteiras corretamente (/saldo mostrava R$0)',
      'Fix crítico: notificações diárias incluem saldo real das carteiras',
      'Fix: campo "conferidos" inválido removido ao criar nova série de pagamento',
      'Fix: transações diárias históricas incluídas no cálculo de sobra segura',
      'Segurança: perfil do usuário (fcmToken, telegramChatId) protegido contra leitura por terceiros',
      'Regras Firestore: wallets e goals com proteção explícita por userId',
    ],
  },
  {
    version: '1.6.23',
    date: '03/06/2026',
    changes: [
      'Fix crítico: saldo do bot agora respeita exclusoes de recorrências (sem dupla contagem)',
      'Fix: alertas de orçamento (N4/N5/N9) agora contam recorrentes mensais/semanais do mês',
      'Fix: /categoria mostra corretamente aluguel e outras despesas mensais recorrentes',
    ],
  },
  {
    version: '1.6.22',
    date: '02/06/2026',
    changes: [
      'Fix crítico: saldo do bot agora inclui saldoInicial das carteiras',
      'Fix: /resumo, /mes, /semana agora expandem transações recorrentes corretamente',
      'Fix: /hoje mostra todos os tipos de lançamento do dia (não só avulsos)',
      'Fix: alertas N6, N8, N15 calculam saldo com carteiras incluídas',
      'Fix: diário acumulava apenas 1 dia em vez de todos os dias do período',
    ],
  },
  {
    version: '1.6.21',
    date: '01/06/2026',
    changes: [
      'Bot Telegram: menu /configurar com botões inline para ativar/desativar cada alerta',
      'Botões: toggle individual, "Ativar todos", "Desativar todos" e "Pronto"',
      'Menu atualiza em tempo real ao toque — sem precisar abrir o app',
      'Webhook atualizado para processar callback_query dos botões inline',
    ],
  },
  {
    version: '1.6.20',
    date: '01/06/2026',
    changes: [
      'Push e Telegram agora têm alertas completamente independentes',
      'Bot do Telegram: toggles N1–N17 exclusivos na aba de configuração',
      'Cloud Function: push usa prefs.tipos, Telegram usa prefs.telegramTipos',
    ],
  },
  {
    version: '1.6.19',
    date: '01/06/2026',
    changes: [
      'Fix crítico: botão Atualizar agora ativa o novo SW corretamente antes de recarregar',
      'Fluxo: SKIP_WAITING → aguarda controllerchange → reload (sem servir cache antigo)',
      'Fallback automático: limpa caches se SW não responder',
    ],
  },
  {
    version: '1.6.18',
    date: '01/06/2026',
    changes: [
      'N13: Alerta de fatura fechando amanhã (aviso final)',
      'N14: Notificação de última parcela paga — valor liberado no orçamento',
      'N15: Alerta de saldo abaixo do mínimo configurável',
      'N16: Resumo visual das caixinhas/metas todo dia 1 do mês',
      'N17: Balanço da metade do mês com projeção de fechamento (dia 15)',
    ],
  },
  {
    version: '1.6.17',
    date: '01/06/2026',
    changes: [
      'Fix: banner de atualização só aparece quando versão remota é MAIOR que a instalada',
      'Comparação semântica de versão evita falso positivo por cache do CDN',
    ],
  },
  {
    version: '1.6.16',
    date: '01/06/2026',
    changes: [
      'Fix crítico: Service Worker reescrito sem dependência de CDN externo',
      'Firebase e Workbox agora embutidos no SW — funciona offline e em redes lentas',
      'Timeout de 10s em navigator.serviceWorker.ready — nunca trava em "Ativando"',
      'Fallback automático se SW não responder na hora do registro do token',
    ],
  },
  {
    version: '1.6.15',
    date: '01/06/2026',
    changes: [
      'Fix crítico: tela preta ao abrir o app corrigida',
      'Safeguard de 8s: se autoUpdate travar, força reload automaticamente',
      'Removido polling periódico de atualização (verificação apenas na abertura)',
    ],
  },
  {
    version: '1.6.14',
    date: '01/06/2026',
    changes: [
      'Fix: banner de nova versão agora aparece para todos os usuários (logados ou não)',
      'Banner movido para nível global do app — não fica mais preso na tela de login',
    ],
  },
  {
    version: '1.6.13',
    date: '01/06/2026',
    changes: [
      'Fix: botão "Ativar Notificações" não travava mais em "Ativando..."',
      'Timeout de 20s no registro do token FCM com mensagem de erro clara',
      'Primeira ativação não apaga token existente antes de criar novo',
    ],
  },
  {
    version: '1.6.12',
    date: '01/06/2026',
    changes: [
      'Fix: diagnóstico de notificações sempre mostrava Service Worker como inativo',
      'Fix: token FCM com fallback automático se primeira tentativa falhar',
      'Fix: SW simplificado — Firebase SDK exibe notificações automaticamente',
      'Erro exato do Firebase agora visível no painel de diagnóstico',
    ],
  },
  {
    version: '1.6.11',
    date: '01/06/2026',
    changes: [
      'Fix crítico: notificações push voltam a funcionar após atualização do app',
      'Token FCM renovado automaticamente quando a versão do app muda',
      'Fix: handler de push no SW substituído por onBackgroundMessage (sem conflito)',
      'Fix: notificações agora funcionam em iOS (campo notification adicionado ao FCM)',
      'Fix: resumo diário (N8) não era enviado por erro de comparação estrita',
      'Fix: cálculo de parcelados nos alertas de orçamento (N4/N5/N9) corrigido',
      'Release script agora faz deploy automático das Cloud Functions quando alteradas',
    ],
  },
  {
    version: '1.6.10',
    date: '01/06/2026',
    changes: [
      'Configurações: notas de atualização agora exibem a versão atual automaticamente',
      'Versão e histórico sempre sincronizados com version.js',
    ],
  },
  {
    version: '1.6.9',
    date: '01/06/2026',
    changes: [
      'Fix: duplicação de itens parcelados no orçamento do mês',
      'Fix: número da parcela incorreto em faturas anteriores',
      'Fix: descrição "(Parcelas restantes)" sendo salva como transação real',
    ],
  },
  {
    version: '1.6.8',
    date: '01/06/2026',
    changes: [
      'Verificação de versão apenas na abertura do app ou ao voltar ao foco',
    ],
  },
  {
    version: '1.6.7',
    date: '01/06/2026',
    changes: [
      'Banner de nova versão na tela de login com notificação push automática',
      'Versão sempre atualizada via version.json com NetworkFirst no SW',
      'Botão "Atualizar" visível para todos os usuários ao abrir o app',
    ],
  },
  {
    version: '1.6.6',
    date: '01/06/2026',
    changes: [
      'Fix crítico: atualização automática do PWA para todos os usuários',
      'Migrado para registerType autoUpdate — novo SW ativa sem interação',
      'Tela de loading exibida automaticamente durante a atualização',
    ],
  },
  {
    version: '1.6.5',
    date: '01/06/2026',
    changes: [
      'Orçamento: drill-down por categoria com lista detalhada de lançamentos',
      'Badge com contagem de lançamentos por categoria',
      'Itens futuros marcados como "Previsto" no modal',
      'Sistema de versão e changelog implementado',
    ],
  },
  {
    version: '1.6.4',
    date: '01/06/2026',
    changes: [
      'Correção: orçamento exibe mês corrente independente do dia navegado',
      'Correção: data final de parcelas calculada corretamente',
      'CSV exportado com período expandido',
    ],
  },
  {
    version: '1.6.3',
    date: '01/06/2026',
    changes: [
      'Botão de ajuste manual do saldo global com justificativa obrigatória',
    ],
  },
  {
    version: '1.6.2',
    date: '01/06/2026',
    changes: [
      'Correção: overflow de addMonths para dias 29-31 em meses curtos',
    ],
  },
  {
    version: '1.6.1',
    date: '29/05/2026',
    changes: [
      'Auto-atualização silenciosa do PWA ao detectar nova versão',
      'Expansão de notificações push',
    ],
  },
  {
    version: '1.6.0',
    date: '28/05/2026',
    changes: [
      'Histórico avançado, planejamento anual e conciliação manual',
      'Relatórios em PDF',
      'Backup e restauração em JSON',
      'Tutorial de instalação PWA com atalho para Windows',
    ],
  },
  {
    version: '1.5.5',
    date: '29/05/2026',
    changes: [
      'Cálculo Consistente de Cartões & Soma de Lançamentos',
      'Filtragem mensal precisa nas estatísticas de Fatura Atual e limite disponível',
      'Soma automática no formulário de fatura do cartão',
      'Correção na gravação de itens modificados de faturas virtuais na Projeção',
    ],
  },
  {
    version: '1.5.4',
    date: '29/05/2026',
    changes: [
      'Aprimoramento no sistema de busca de atualizações manuais com conexão em tempo real',
      'Reset inteligente do estado oculto do banner de atualização',
    ],
  },
  {
    version: '1.5.3',
    date: '29/05/2026',
    changes: [
      'Correção na exclusão e edição de faturas de cartão projetadas (virtuais)',
      'Suporte a edição/exclusão de ocorrências individuais de compras parceladas',
    ],
  },
  {
    version: '1.5.2',
    date: '29/05/2026',
    changes: [
      'Notificações de atualização do PWA disponíveis em todas as telas',
      'Botão fechar com persistência diária no banner de Sobra Segura',
    ],
  },
  {
    version: '1.5.1',
    date: '29/05/2026',
    changes: [
      'Correção definitiva na antecipação de faturas de cartão',
      'Sincronização do motor de projeção de parcelas para evitar duplicidades',
    ],
  },
  {
    version: '1.5.0',
    date: '29/05/2026',
    changes: [
      'Botão universal "Pagar" na Projeção, Home e Histórico',
      'Planejamento anual expandido e histórico avançado com filtros',
      'Relatórios financeiros em PDF',
      'Painel dinâmico de contas próximas a vencer e limite detalhado de cartões',
    ],
  },
  {
    version: '1.4.0',
    date: '29/05/2026',
    changes: [
      'Painel "Pense com Calma" para controle de compras impulsivas',
      'Cálculo de impacto em dias de trabalho e porcentagem da categoria',
      'Simulador "Viver de Renda" com projeção de juros compostos (FIRE)',
      'Guia tributário real de investimentos (Poupança, CDB, LCI, Ações/FIIs)',
    ],
  },
  {
    version: '1.3.0',
    date: '28/05/2026',
    changes: [
      'Lote rápido "Pagar" para faturas e lançamentos recorrentes',
      'Paginação mensal fixa por calendário na Projeção',
      'Lançamentos recorrentes diários com rateio automático por 30',
    ],
  },
  {
    version: '1.2.0',
    date: '15/05/2026',
    changes: [
      'Criptografia ponta a ponta com Firebase Authentication',
      'Suporte offline completo PWA com instalação na tela inicial',
      'Integração com Bot do Telegram para consultas de saldo e limites',
    ],
  },
];
