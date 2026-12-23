const { createApp, ref, computed, onMounted, onUnmounted } = Vue;

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function extrairLinhaCampo(texto, padraoCampo) {
  const regex = new RegExp(`^(?:[•\\-*]\\s*)?(?:${padraoCampo})(?:\\s*:\\s*|\\s+)`);
  const linhas = texto.split(/\r?\n/);
  for (const linha of linhas) {
    const norm = normalizarTexto(linha).trim();
    if (regex.test(norm)) {
      return norm.replace(regex, '').trim();
    }
  }
  return null;
}

function validarFichaSaque(texto) {
  const norm = normalizarTexto(texto);
  if (!norm.trim()) {
    return { ok: false, mensagem: 'Escreva sua ficha de saque antes de verificar.' };
  }

  if (!norm.includes('ficha de saque')) {
    return { ok: false, mensagem: 'Faltou o nome da ficha: escreva "Ficha de saque".' };
  }

  const pp = extrairLinhaCampo(texto, 'pp');
  if (!pp) {
    return { ok: false, mensagem: 'Preencha o campo "Pp" com o nome do seu personagem.' };
  }

  const saco = extrairLinhaCampo(texto, 'saco');
  if (!saco) {
    return { ok: false, mensagem: 'Preencha o campo "Saco" com o valor e o motivo do saque.' };
  }

  const temValor50 = /\b50\s*(?:kk|000\.?000|milhoes)?\b/.test(saco);
  if (!temValor50) {
    return { ok: false, mensagem: 'No campo "Saco:", informe o valor de 50kk (ou 50.000.000).' };
  }

  const semValor = saco.replace(/\b50\s*(?:kk|000\.?000|milhoes)?\b/, '').replace(/[^a-z0-9]/g, '');
  if (semValor.length < 3) {
    return { ok: false, mensagem: 'No campo "Saco:", além do valor, explique também o motivo do saque.' };
  }

  const rr = extrairLinhaCampo(texto, 'rr');
  if (!rr) {
    return { ok: false, mensagem: 'Preencha o campo "RR:" com seus ryos restantes.' };
  }

  const tem800 = /\b800\s*(?:kk|000\.?000|milhoes)?\b/.test(rr);
  if (!tem800) {
    return {
      ok: false,
      mensagem: 'Confira o cálculo do "RR:": você tinha 750kk e sacou 50kk, então o total restante é 800kk.',
    };
  }

  return {
    ok: true,
    mensagem: 'Perfeito! Ficha de saque correta (lembre-se apenas de enviar o print junto no grupo oficial).',
  };
}

function validarFichaTroca(texto) {
  const norm = normalizarTexto(texto);
  if (!norm.trim()) {
    return { ok: false, mensagem: 'Escreva sua ficha de troca antes de verificar.' };
  }

  if (!norm.includes('ficha de troca')) {
    return { ok: false, mensagem: 'Faltou o nome da ficha: escreva "Ficha de troca".' };
  }

  const pp = extrairLinhaCampo(texto, 'pp');
  if (!pp) {
    return { ok: false, mensagem: 'Preencha o campo "Pp" com o nome do seu personagem atual.' };
  }

  const trocoPara = extrairLinhaCampo(texto, 'troco\\s*(?:p\\/?|para)');
  if (!trocoPara || !trocoPara.includes('kakashi')) {
    return { ok: false, mensagem: 'Preencha "Troco p/" com o personagem desejado (Kakashi).' };
  }

  const temNumero2 =
    /(?:n[º°o]?\s*(?:da\s*)?troca|troca)\s*:?\s*2\b/.test(norm) ||
    /(?:n[º°o]?\s*:?\s*)?2\s*(?:ª|a|°|º)?\s*(?:da\s*)?troca\b/.test(norm) ||
    /\b2[ª°a]\b/.test(norm);
  if (!temNumero2) {
    return { ok: false, mensagem: 'Informe o "Nº da troca" como 2 (2ª troca).' };
  }

  const rg = extrairLinhaCampo(texto, 'rg');
  if (!rg || !/\b100\s*(?:kk|000\.?000|milhoes)?\b/.test(rg)) {
    return {
      ok: false,
      mensagem: 'Confira o campo "RG:": a partir da 2ª troca o valor é 100kk.',
    };
  }

  const rr = extrairLinhaCampo(texto, 'rr');
  if (!rr || !/\b650\s*(?:kk|000\.?000|milhoes)?\b/.test(rr)) {
    return {
      ok: false,
      mensagem: 'Confira o campo "RR:": com 750kk iniciais menos 100kk da troca, restam 650kk.',
    };
  }

  return {
    ok: true,
    mensagem: 'Excelente! Ficha de troca preenchida e calculada corretamente.',
  };
}

function validarFichaCompra(texto) {
  const norm = normalizarTexto(texto);
  if (!norm.trim()) {
    return { ok: false, mensagem: 'Escreva sua ficha de compra antes de verificar.' };
  }

  if (!/fichas?\s+de\s+compras?/.test(norm)) {
    return { ok: false, mensagem: 'Faltou o nome da ficha: escreva "Ficha de compra" (ou "Fichas de compra").' };
  }

  const pp = extrairLinhaCampo(texto, 'pp');
  if (!pp) {
    return { ok: false, mensagem: 'Preencha o campo "PP" com o nome do seu personagem.' };
  }

  const compro = extrairLinhaCampo(texto, 'compro');
  if (!compro || !compro.includes('jutsu')) {
    return { ok: false, mensagem: 'Preencha "Compro" com o item desejado (Jutsu Rank C).' };
  }

  const preco = extrairLinhaCampo(texto, 'preco');
  if (!preco || !/\b30\s*(?:kk|000\.?000|milhoes)?\b/.test(preco)) {
    return { ok: false, mensagem: 'Preencha "Preço" com o valor do item (30kk).' };
  }

  const rg = extrairLinhaCampo(texto, 'rg');
  if (!rg || !/\b30\s*(?:kk|000\.?000|milhoes)?\b/.test(rg)) {
    return { ok: false, mensagem: 'Confira o campo "RG:" (ryos gastos): o valor é 30kk.' };
  }

  const rr = extrairLinhaCampo(texto, 'rr');
  if (!rr || !/\b720\s*(?:kk|000\.?000|milhoes)?\b/.test(rr)) {
    return {
      ok: false,
      mensagem: 'Confira o campo "RR:": com 750kk iniciais menos 30kk da compra, restam 720kk.',
    };
  }

  return {
    ok: true,
    mensagem: 'Muito bem! Ficha de compra preenchida e calculada corretamente.',
  };
}

function validarFichaPagamento(texto) {
  const norm = normalizarTexto(texto);
  if (!norm.trim()) {
    return { ok: false, mensagem: 'Escreva sua ficha de pagamento antes de verificar.' };
  }

  if (!norm.includes('ficha de pagamento')) {
    return { ok: false, mensagem: 'Faltou o nome da ficha: escreva "Ficha de pagamento".' };
  }

  const pp = extrairLinhaCampo(texto, 'pp');
  if (!pp) {
    return { ok: false, mensagem: 'Preencha o campo "Pp" com o nome do seu personagem.' };
  }

  const pago = extrairLinhaCampo(texto, 'pago');
  if (!pago) {
    return { ok: false, mensagem: 'Preencha o campo "Pago" com valor, motivo e para quem está pagando.' };
  }

  if (!/\b40\s*(?:kk|000\.?000|milhoes)?\b/.test(pago)) {
    return { ok: false, mensagem: 'No campo "Pago:", informe o valor de 40kk.' };
  }

  if (!pago.includes('sakura')) {
    return { ok: false, mensagem: 'No campo "Pago:", informe para quem você está pagando (Sakura).' };
  }

  const semValorENome = pago
    .replace(/\b40\s*(?:kk|000\.?000|milhoes)?\b/, '')
    .replace(/sakura/, '')
    .replace(/[^a-z0-9]/g, '');
  if (semValorENome.length < 3) {
    return { ok: false, mensagem: 'No campo "Pago:", informe também o motivo do pagamento (ex: cura).' };
  }

  const rr = extrairLinhaCampo(texto, 'rr');
  if (!rr || !/\b710\s*(?:kk|000\.?000|milhoes)?\b/.test(rr)) {
    return {
      ok: false,
      mensagem: 'Confira o campo "RR:": com 750kk iniciais menos 40kk pagos, restam 710kk.',
    };
  }

  return {
    ok: true,
    mensagem: 'Show! Ficha de pagamento correta (lembre-se de ter o motivo/print quando for pagar no grupo).',
  };
}

const ETAPAS_TREINAMENTO = [
  {
    titulo: 'Orientações Iniciais',
    conteudo: `
      <p class="treinamento-divisor">🍃•━━━━━━━°⌜ 赤い糸 ⌟°━━━━━━━•🍃</p>
      <p>-ˋˏ 🔅 ˎˊ- <strong>Olá, sou seu novo treinador. Espero que consigamos nos dar bem nessa parte que vai desencadear sua jornada no RPG!</strong></p>
      <p><em>Antes de começarmos vou deixar umas coisas bem claras:</em></p>
      <ul class="treinamento-lista">
        <li>› 〉 🏮 .ೃ Preste atenção em tudo porque depois do treinamento você será <strong>testado</strong> (a)</li>
      </ul>
      <p class="treinamento-destaque">Dito isso, vamos iniciar, você está pronto?</p>
      <p class="treinamento-divisor">🍃•━━━━━━━°⌜ 赤い糸 ⌟°━━━━━━━•🍃</p>
    `,
  },
  {
    titulo: 'Grupos da Vila',
    conteudo: `
      <p class="treinamento-divisor">🍃 · · ────────── ·𖥸· ────────── · · 🍃</p>
      <p><em>O RPG é dividido em grupos que representam os lugares da vila. Veja-os abaixo:</em></p>
      <ul class="treinamento-lista">
        <li>🍃 ʚ┊ <strong>Konohagakure:</strong> Aqui você conversa com os outros moradores da vila, e participa de eventos.</li>
        <li>🌎 ʚ┊ <strong>Universo:</strong> Aqui você pode falar com as outras 5 grandes nações do RPG. Sim, temos várias vilas vizinhas.</li>
        <li>💰 ʚ┊ <strong>Bank:</strong> Aqui você movimenta os seus ryos, fazendo compras, sacando ryos, etc.</li>
        <li>⚔️ ʚ┊ <strong>Treino Gennin:</strong> Aqui você pode treinar junto com seus amigos para se tornar cada vez mais forte.</li>
        <li>🛡️ ʚ┊ <strong>Arena:</strong> Aqui você luta pra valer, é o lugar das lutas oficiais.</li>
        <li>📜 ʚ┊ <strong>Quadro de Avisos:</strong> Aqui você vê as novidades, avisos e notificações da vila.</li>
      </ul>
      <p class="treinamento-destaque">Todos os grupos exceto o universo são obrigatório e você deve estar em todos.</p>
      <p class="treinamento-divisor">🍃 · · ─────────────────────── · · 🍃</p>
    `,
  },
  {
    titulo: 'Regras da Vila',
    conteudo: `
      <p class="treinamento-divisor">🍃△🍃△🍃△🍃△🍃△🍃△🍃△🍃△🍃△🍃△</p>
      <p class="treinamento-destaque" style="text-align: center;">🌩️✫⍣⁎REGRAS⁎⍣✫🌩️</p>
      <ul class="treinamento-lista">
        <li><strong>1°</strong> <em>Não pode existir chat aleatório nos grupos: Bank, Arena e Quadro de Avisos.</em></li>
        <li><strong>2°</strong> <em>Sem Flood (mandar mais de 4 figurinhas ou outro conteúdo).</em></li>
        <li><strong>3°</strong> <em>Manter o respeito com todos.</em></li>
        <li><strong>4°</strong> <em>Sem conteúdos obscenos nos grupos.</em></li>
        <li><strong>5°</strong> <em>Ser ativo na vila.</em></li>
        <li><strong>6°</strong> <em>Apologia ao suicídio ou automutilação</em></li>
        <li><strong>7°</strong> <em>Não desrespeitar os demais membros</em></li>
        <li><strong>8°</strong> <em>Evite discussões na vila, e tentar resolver seus conflitos da forma mais amistosa possível</em></li>
      </ul>
      <p class="treinamento-divisor">🍃△🍃△🍃△🍃△🍃△🍃△🍃△🍃△🍃△🍃△</p>
    `,
  },
  {
    titulo: 'O Bank e os Ryos',
    conteudo: `
      <p class="treinamento-divisor">─━━━━━━━━━━━━⊱🌿⊰━━━━━━━━━━━━─</p>
      <p><em>No bank você movimenta os seus <strong>ryos</strong>. Comprando, pagando, ganhando, trocando de personagem e etc.</em></p>
      <p class="treinamento-divisor">─━━━━━━━━━━━━━━━━━━━━━━━━━━━━─</p>
      <p><em>Você vai aprender a fazer as 4 fichas mais usadas no RPG.</em></p>
      <p class="treinamento-divisor">─━━━━━━━━━━━━━━━━━━━━━━━━━━━━─</p>
      <p class="treinamento-destaque"><em>Ryos é o nome da moeda usada no RPG. Você começa com 750.000.000 de ryos (750kk = 750 milhões)</em></p>
      <p class="treinamento-divisor">─━━━━━━━━━━━━⊱🌿⊰━━━━━━━━━━━━─</p>
    `,
  },
  {
    titulo: 'Ficha de Saque',
    conteudo: `
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
      <p><strong>As fichas de saque são utilizadas para sacar quantias recebidas por trabalhos prestados, eventos...</strong></p>
      <p>✿ Ela é formada por:</p>
      <ul class="treinamento-lista">
        <li>• Nome da ficha (ficha de saque)</li>
        <li>• <strong>Pp:</strong> nome do seu personagem</li>
        <li>• <strong>Saco:</strong> (coloca o valor e motivo para estar sacando)</li>
        <li>• <strong>RR:</strong> coloca os seus ryos restantes (que são a somatória do que você ganhou agora com o que já tinha antes)</li>
      </ul>
      <p class="treinamento-destaque">• Lembrando que quando mandam você sacar você deve enviar um print que vai servir de comprovante para o seu saque. O print deve ser enviado junto com a ficha!</p>
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
    `,
  },
  {
    titulo: 'Exercício — Ficha de Saque',
    conteudo: '',
    exercicio: {
      enunciado:
        'Você tinha <strong>750kk</strong> e ganhou <strong>50kk</strong> em uma missão. Monte sua <strong>Ficha de saque</strong> abaixo:',
      placeholder: 'Ficha de saque\nPp: ...\nSaco: ...\nRR: ...',
      validar: validarFichaSaque,
    },
  },
  {
    titulo: 'Ficha de Troca',
    conteudo: `
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
      <p>• <strong>As fichas de troca são utilizadas para fazer a troca de personagens</strong></p>
      <p>✿ Ela é formada por:</p>
      <ul class="treinamento-lista">
        <li>• Nome da ficha (ficha de troca)</li>
        <li>• <strong>Pp:</strong> nome do seu personagem</li>
        <li>• <strong>Troco p/:</strong> (coloca o nome do personagem desejado)</li>
        <li>• <strong>Nº da troca</strong></li>
        <li>• <strong>RG:</strong> valor da troca</li>
        <li>• <strong>RR:</strong> quantidade de ryos que restou</li>
      </ul>
      <p class="treinamento-destaque">• Lembrando que a primeira troca é grátis, e a partir da segunda a troca equivale a 100kk.</p>
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
    `,
  },
  {
    titulo: 'Exercício — Ficha de Troca',
    conteudo: '',
    exercicio: {
      enunciado:
        'Você tem <strong>750kk</strong> e quer fazer sua <strong>2ª troca</strong> para o personagem <strong>Kakashi</strong>. Monte sua <strong>Ficha de troca</strong> abaixo:',
      placeholder: 'Ficha de troca\nPp: ...\nTroco p/: ...\nNº da troca: ...\nRG: ...\nRR: ...',
      validar: validarFichaTroca,
    },
  },
  {
    titulo: 'Ficha de Compra',
    conteudo: `
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
      <p>• <strong>A ficha de compras é utilizada para comprar os seus jutsus, up do card de jutsu ou apresentação, e atributos.</strong></p>
      <p>✿ Ela é formada por:</p>
      <ul class="treinamento-lista">
        <li>• Nome da ficha (fichas de compra)</li>
        <li>• <strong>PP:</strong> nome do seu Personagem</li>
        <li>• <strong>Compro:</strong> coloca o item desejado</li>
        <li>• <strong>Preço:</strong> coloca o valor do item</li>
        <li>• <strong>RG:</strong> ryos gastos</li>
        <li>• <strong>RR:</strong> ryos restantes</li>
      </ul>
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
    `,
  },
  {
    titulo: 'Exercício — Ficha de Compra',
    conteudo: '',
    exercicio: {
      enunciado:
        'Você tem <strong>750kk</strong> e quer comprar um <strong>Jutsu Rank C</strong> que custa <strong>30kk</strong>. Monte sua <strong>Ficha de compra</strong> abaixo:',
      placeholder: 'Ficha de compra\nPP: ...\nCompro: ...\nPreço: ...\nRG: ...\nRR: ...',
      validar: validarFichaCompra,
    },
  },
  {
    titulo: 'Ficha de Pagamento',
    conteudo: `
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
      <p><strong>As fichas de Pagamento são utilizadas para pagar quantias por trabalhos prestados, alguma dúvida...</strong></p>
      <p>✿ Ela é formada por:</p>
      <ul class="treinamento-lista">
        <li>• Nome da ficha (ficha de Pagamento)</li>
        <li>• <strong>Pp:</strong> nome do seu personagem</li>
        <li>• <strong>Pago:</strong> (coloca o valor, o motivo e pra quem você tá pagando)</li>
        <li>• <strong>RR:</strong> coloca os seus ryos restantes (que é os seus ryos de antes menos os que você pagou agora)</li>
      </ul>
      <p class="treinamento-destaque">• Lembrando que quando você for pagar alguém, você deve ter um motivo e/ou um print do motivo.</p>
      <p class="treinamento-divisor">❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃 ❏ 🍃 ❐ 🍃</p>
    `,
  },
  {
    titulo: 'Exercício — Ficha de Pagamento',
    conteudo: '',
    exercicio: {
      enunciado:
        'Você tem <strong>750kk</strong> e vai pagar <strong>40kk</strong> para <strong>Sakura</strong> por uma <strong>cura</strong>. Monte sua <strong>Ficha de pagamento</strong> abaixo:',
      placeholder: 'Ficha de pagamento\nPp: ...\nPago: ...\nRR: ...',
      validar: validarFichaPagamento,
    },
  },
  {
    titulo: 'Patentes e Cargos',
    conteudo: `
      <p class="treinamento-divisor">╭──────────────────</p>
      <p><em>🍃 Algumas patentes/cargos do RPG e como conseguí-los:</em></p>
      <ul class="treinamento-lista">
        <li>▫️ <strong>Hokage:</strong> Não há algo específico a se fazer: você deve se esforçar em tudo o suficiente para o atual Kage reconhecer seu trabalho e colocá-lo como seu sucessor.</li>
        <li>▫️ <strong>Vice-Kage:</strong> É o mesmo para se tornar Kage: o requisito é reconhecimento.</li>
        <li>▫️ <strong>Jounnin:</strong> Deve se passar no exame Jounnin, isso já sendo Chunnin.</li>
        <li>▫️ <strong>Chunnin:</strong> Você deve passar no exame Chunnin.</li>
        <li>▫️ <strong>Gennin:</strong> Você deve passar no teste aplicado depois do treinamento.</li>
      </ul>
      <p class="treinamento-divisor">╰───────────────</p>
    `,
  },
  {
    titulo: 'Títulos Especiais',
    conteudo: `
      <p class="treinamento-divisor">❏ 🐌 ❐ 🐸 ❏ 🐍 ❏ 🐌 ❐ 🐸 ❏ 🐍 ❐ 🍃</p>
      <p>❖ <strong>Anbu:</strong> Assim como no anime, os anbus são ninjas secretos que viajam para cumprir missões sigilosas, e também cuidam da proteção da vila. Para se tornar anbu você deve passar no exame anbu, depois de se tornar jounnin.</p>
      <p>✠ <strong>No RPG, cada vila tem um título no qual membros podem conquistar após cumprir tudo que for necessário para obtê-los.</strong> Segue abaixo uma breve explicação sobre o título:</p>
      <p>࿐᭄ཽ༵┊ <strong>Título de Konohagakure — Sennins:</strong> Um Sannin é um ninja que tem a habilidade de fundir seu chakra à energia natural, criando assim senjutsu, que acrescenta uma nova dimensão de poder ao usuário.</p>
      <p class="treinamento-destaque">Quais são os benefícios de se tornar um Sennin?</p>
      <ul class="treinamento-lista">
        <li>☞ Nível alto de atributos.</li>
        <li>☞ Capacidade de lidar com invocações.</li>
        <li>☞ Domínio do Senjutsu (Modo Sábio).</li>
      </ul>
      <p class="treinamento-divisor">❏ 🐌 ❐ 🐸 ❏ 🐍 ❏ 🐌 ❐ 🐸 ❏ 🐍 ❐ 🍃</p>
    `,
  },
  {
    titulo: 'Site Tayō 72',
    conteudo: `
      <p class="treinamento-divisor">════════ 🍀.🍃.☘️ ════════</p>
      <p class="treinamento-destaque">No site você pode ter acesso às lojas gennins, jutsus gerais, e até mesmo os sistemas do RPG.</p>
      <p><strong>⇢ Para lutar, você precisa de jutsus, certo?</strong> Quando você está na academia, tem apenas 4 jutsus: os clones, a cintilação corporal, 1 jutsu elemental que vai ser escolhido pelo seu treinador, e 1 Taijutsu (os Taijutsus Simples). Mas no RPG tem uma diversidade enorme de jutsus, Dōjutsus, ranks e atributos.</p>
      <ul class="treinamento-lista">
        <li>– No site, tem uma aba especial para cada personagem com alguns de seus jutsus.</li>
        <li>– Mas também existem os jutsus elementais, que também podem ser comprados por você caso o seu personagem seja de algum dos elementais.</li>
        <li>– Existem os ranks C, B, A, S, SS e o SSS (você evolui o rank com ryos).</li>
      </ul>
      <p class="treinamento-destaque">Os jutsus e atributos não são comprados direto no site, suas compras devem ser passadas para as fichas de compra e mandadas no bank.</p>
      <p class="treinamento-divisor">════════ 🍃.🍃.🍃 ════════</p>
    `,
  },
  {
    titulo: 'Profissões',
    conteudo: `
      <p class="treinamento-divisor">════════ 🍀.🍃.🍀 ════════</p>
      <ul class="treinamento-lista">
        <li>｢👩‍🏫｣ <strong>Treinadores:</strong> Treinam os acadêmicos antes de eles entrarem na vila.</li>
        <li>｢🎐｣ <strong>Gedos:</strong> Fazem os cards de apresentação e jutsu usados em lutas.</li>
        <li>｢👮｣ <strong>Policial:</strong> São eles que aplicam as multas e fazem relatório diário sobre os acontecimentos na vila.</li>
        <li>｢👨‍⚖｣ <strong>Juiz:</strong> Apitam as lutas na arena.</li>
        <li>｢🏦｣ <strong>Banqueiros:</strong> Responsáveis por atualizar o banco.</li>
        <li>｢👀｣ <strong>Olheiros:</strong> Eles atualizam a pontuação de lutas na arena.</li>
        <li>｢📰｣ <strong>Jornalistas:</strong> Fazem jornais contando as notícias e novidades em Konohagakure.</li>
      </ul>
      <p class="treinamento-destaque">🐸 Para conseguir um desses empregos você deve falar com o diretor responsável por ele. Ele vai aplicar um teste para te preparar para o trabalho no setor.</p>
      <p class="treinamento-divisor">════════ 🍀.🍃.🍀 ════════</p>
    `,
  },
  {
    titulo: 'Arena de Konohagakure',
    conteudo: `
      <p><em>Algumas regrinhas sobre luta para você:</em></p>
      <ul class="treinamento-lista">
        <li>• Somente juízes podem apitar lutas rankeadas; amistosas, porém, podem ser apitadas por outros membros.</li>
        <li>• Em uma luta rankeada você tem o limite de <strong>2 erros</strong>; em lutas amistosas os erros são ilimitados.</li>
        <li>• Caso erre algo no passo, vai levar erro.</li>
        <li>• Ações editadas durante uma luta são anuladas.</li>
        <li>• Caso seu card ou legenda seja anulado, não poderá ser usado novamente na luta.</li>
      </ul>
    `,
  },
  {
    titulo: 'Como Lutar — Parte 1',
    conteudo: `
      <ul class="treinamento-lista">
        <li><strong>1.</strong> Quando você deseja desafiar alguém na arena da vila, deve utilizar a ficha de desafio desafiando o seu oponente.</li>
        <li><strong>2.</strong> Quando a ficha é aceita, a batalha começa e o juiz diz: <strong>"Apito: Apresentem-se"</strong>. Você e seu adversário devem mandar seus cards de apresentação com o número do Atk na legenda (por exemplo: <strong>Atk: 1.000.000</strong>).</li>
        <li><strong>3.</strong> Ele fará uma lista por ordem de <strong>AG</strong> (Agilidade), um dos atributos do seu card de apresentação.</li>
      </ul>
      <p><strong>Atributos são:</strong></p>
      <ul class="treinamento-lista">
        <li>• <strong>Atk:</strong> Ataque</li>
        <li>• <strong>Def:</strong> Defesa</li>
        <li>• <strong>Hp:</strong> Vida</li>
        <li>• <strong>Ag:</strong> Agilidade</li>
        <li>• <strong>Ck:</strong> Chakra</li>
      </ul>
      <p class="treinamento-destaque">Card de apresentação é uma imagem do seu personagem com seus dados (atributos, nome do Pp, rank, patente e vila).</p>
    `,
  },
  {
    titulo: 'Como Lutar — Parte 2',
    conteudo: `
      <ul class="treinamento-lista">
        <li><strong>1.</strong> Depois de mandarem seus cards de apresentação, vocês deverão fazer seus combos. O combo é a junção dos jutsus que você usa + legenda e ação.</li>
        <li><strong>2.</strong> O primeiro turno serve para fazer ativações (ativar dojutsus, modos, estilos de luta, etc.). Como você está começando, no primeiro turno vai usar apenas os <strong>Clones das Sombras</strong> e os <strong>Taijutsus Simples</strong>.</li>
        <li><strong>3.</strong> Para fazer um combo completo, você deve mandar a imagem do jutsu + a legenda do jutsu + a ação.</li>
      </ul>
      <div class="treinamento-destaque">
        <p><strong>Exemplo:</strong></p>
        <p>• Imagem do card</p>
        <p>• Legenda do jutsu junto com o card</p>
        <p>• <strong>Ação em negrito.</strong></p>
      </div>
      <p><em>Lembrando que é proibido atacar no primeiro turno; caso ataque, você terá seu card anulado e não poderá usá-lo novamente nessa luta.</em></p>
    `,
  },
  {
    titulo: 'Como Lutar — Parte 3 (Passo)',
    conteudo: `
      <ul class="treinamento-lista">
        <li><strong>1.</strong> Ao finalizar o seu combo, você vai fazer o <strong>passo</strong>, que é um resumo de tudo o que foi utilizado no seu turno.</li>
        <li><strong>2.</strong> Veja como um passo completo é formado:</li>
      </ul>
      <div class="treinamento-destaque">
        <p><strong>Passo</strong></p>
        <p>– 5k de ck p/ ativar a Técnica Sensorial</p>
        <p><strong>Atributos Restantes:</strong><br />Atk: 1.000.000 | Def: 1.000.000 | Hp: 1.000.000 | Ag: 1.000.000 | Ck: 995.000</p>
        <p><strong>Encerro</strong></p>
      </div>
      <ul class="treinamento-lista">
        <li>• Primeiro coloque a quantidade de atributo gasto para cada ação.</li>
        <li>• Depois desconte o que foi gasto dos seus atributos e finalize com <strong>Encerro</strong>.</li>
        <li><strong>3.</strong> Todos os gastos do turno devem ser colocados no mesmo passo, e caso crie clones, eles também devem ser informados no passo.</li>
      </ul>
    `,
  },
  {
    titulo: 'Como Lutar — Parte 4',
    conteudo: `
      <p>A partir do <strong>segundo turno</strong> você já pode começar a atacar, mas antes disso precisa enviar uma lista de tudo o que ativou, criou ou assumiu no primeiro turno; caso não envie, tudo será desativado.</p>
      <div class="treinamento-destaque">
        <p><strong>Exemplo — Ativos / Assumidos / Empunhados:</strong></p>
        <p>• {2} Clones das Sombras</p>
        <p>• Taijutsus Simples</p>
      </div>
      <p>Ao enviar a lista, você já pode dar início ao seu turno de ataque.</p>
    `,
  },
  {
    titulo: 'Como Lutar — Parte 5',
    conteudo: `
      <p>No site gennin temos os <strong>jutsus gennins</strong>, e você vai poder utilizar um deles no treinamento: a <strong>Cintilação Corporal</strong>.</p>
      <p>A Cintilação Corporal pode ser usada em qualquer turno para escapar de ataques, cintilando pela arena.</p>
      <p><strong>No RPG também temos os jutsus elementais, que são:</strong></p>
      <ul class="treinamento-lista">
        <li>• Água</li>
        <li>• Vento</li>
        <li>• Fogo</li>
        <li>• Terra</li>
        <li>• Raio</li>
      </ul>
      <p class="treinamento-destaque">A partir do segundo turno, você poderá utilizar um jutsu elemental que o seu personagem domina. Cada elemento tem 4 jutsus na mesma aba dos jutsus gennins no site, e o seu treinador escolherá um deles para ser usado no treinamento.</p>
    `,
  },
  {
    titulo: 'Ranks de Velocidade',
    conteudo: `
      <p>Ainda sobre a mecânica de lutas, não podemos esquecer da velocidade dos seus movimentos.</p>
      <p>Em uma luta, se o seu movimento ou jutsu for mais lento que a tentativa de defesa do oponente, você pode não ter sucesso ao tentar atingi-lo.</p>
      <ul class="treinamento-lista">
        <li>• <strong>Rank 7:</strong> Parado</li>
        <li>• <strong>Rank 6:</strong> Andando</li>
        <li>• <strong>Rank 5:</strong> Andando rápido</li>
        <li>• <strong>Rank 4:</strong> Correndo</li>
        <li>• <strong>Rank 3:</strong> Correndo rápido</li>
        <li>• <strong>Rank 2:</strong> Correndo a ponto de enganar a visão do oponente</li>
        <li>• <strong>Rank 1:</strong> Correndo a ponto de se tornar um borrão</li>
        <li>• <strong>Rank 0:</strong> Velocidade instantânea</li>
      </ul>
      <p class="treinamento-destaque">Quanto menor o número do Rank, mais rápido você será.</p>
    `,
  },
];

const QUESTOES_PROVA_FINAL = [
  {
    pergunta: 'O que acontece após concluir o treinamento inicial de Konohagakure?',
    opcoes: [
      'Você já vira Jounnin automaticamente.',
      'Você será testado(a) sobre tudo o que aprendeu.',
      'Você perde os seus ryos iniciais.',
      'Você entra direto no exame Anbu.',
    ],
    correta: 1,
  },
  {
    pergunta: 'Qual é o único grupo da lista que NÃO é obrigatório participar?',
    opcoes: ['Bank', 'Arena', 'Universo', 'Quadro de Avisos'],
    correta: 2,
  },
  {
    pergunta: 'Em qual grupo você movimenta seus ryos, faz compras e saques?',
    opcoes: ['Treino Gennin', 'Bank', 'Konohagakure', 'Universo'],
    correta: 1,
  },
  {
    pergunta: 'Em quais grupos NÃO pode existir chat aleatório?',
    opcoes: [
      'Bank, Arena e Quadro de Avisos',
      'Konohagakure, Universo e Bank',
      'Treino Gennin, Arena e Universo',
      'Apenas na Arena',
    ],
    correta: 0,
  },
  {
    pergunta: 'O que é considerado Flood nas regras da vila?',
    opcoes: [
      'Mandar mais de 2 áudios seguidos.',
      'Usar mais de 1 jutsu por turno.',
      'Mandar mais de 4 figurinhas ou outro conteúdo repetido.',
      'Falar no grupo Universo.',
    ],
    correta: 2,
  },
  {
    pergunta: 'Com quantos ryos um novato começa no RPG?',
    opcoes: [
      '100.000.000 (100kk)',
      '500.000.000 (500kk)',
      '750.000.000 (750kk)',
      '1.000.000.000 (1kkk)',
    ],
    correta: 2,
  },
  {
    pergunta: 'Além da Ficha de Saque preenchida, o que deve ser enviado junto no Bank?',
    opcoes: [
      'O card de apresentação atualizado.',
      'Um print servindo de comprovante do saque.',
      'A assinatura de dois juízes.',
      'Nada, apenas a ficha basta.',
    ],
    correta: 1,
  },
  {
    pergunta: 'Como funciona o custo da Ficha de Troca de personagem?',
    opcoes: [
      'Todas as trocas custam 100kk.',
      'A primeira troca é grátis e, a partir da segunda, custa 100kk.',
      'As duas primeiras são grátis e a terceira custa 50kk.',
      'Trocar de personagem é sempre gratuito.',
    ],
    correta: 1,
  },
  {
    pergunta: 'Para que serve a Ficha de Compra?',
    opcoes: [
      'Sacar recompensas de missões e eventos.',
      'Pagar outros jogadores por serviços prestados.',
      'Comprar jutsus, up do card de jutsu ou apresentação, e atributos.',
      'Desafiar oponentes na Arena.',
    ],
    correta: 2,
  },
  {
    pergunta: 'Na Ficha de Pagamento, o que você deve colocar no campo RR?',
    opcoes: [
      'Apenas o valor que você pagou agora.',
      'Seus ryos de antes menos o que você pagou agora.',
      'O dobro do valor pago.',
      'O nome do personagem que recebeu o pagamento.',
    ],
    correta: 1,
  },
  {
    pergunta: 'Como se conquista o cargo de Hokage ou Vice-Kage?',
    opcoes: [
      'Vencendo 5 lutas seguidas na Arena.',
      'Pagando 500kk no Bank.',
      'Esforçando-se o suficiente para o Kage atual reconhecer seu trabalho.',
      'Passando no exame Chunnin.',
    ],
    correta: 2,
  },
  {
    pergunta: 'Qual é o título especial de Konohagakure e qual habilidade ele domina?',
    opcoes: [
      'Sennin, que domina o Senjutsu (Modo Sábio).',
      'Anbu, que domina apenas Taijutsu.',
      'Gedo, que cria cards de apresentação.',
      'Olheiro, que apita lutas rankeadas.',
    ],
    correta: 0,
  },
  {
    pergunta: 'Quantos jutsus iniciais você possui enquanto está na academia?',
    opcoes: [
      '2 jutsus (apenas clones e taijutsu).',
      '4 jutsus (clones, cintilação corporal, 1 elemental e 1 taijutsu simples).',
      '6 jutsus elementais à escolha.',
      'Nenhum jutsu até virar Chunnin.',
    ],
    correta: 1,
  },
  {
    pergunta: 'Em uma luta rankeada na Arena, qual é o limite de erros e o que ocorre com ações editadas?',
    opcoes: [
      'Limite de 5 erros, e ações editadas valem normalmente.',
      'Erros ilimitados, e ações editadas perdem metade do dano.',
      'Limite de 2 erros, e ações editadas são anuladas.',
      'Não há limite de erros em lutas rankeadas.',
    ],
    correta: 2,
  },
  {
    pergunta: 'Sobre os Ranks de Velocidade, qual afirmação está correta?',
    opcoes: [
      'Quanto maior o número do Rank, mais rápido você é.',
      'Rank 7 é velocidade instantânea.',
      'Quanto menor o número do Rank, mais rápido você é (Rank 0 é instantânea).',
      'Todos os ranks têm a mesma velocidade.',
    ],
    correta: 2,
  },
  {
    pergunta: 'Qual profissão do RPG é responsável por apitar as lutas na Arena?',
    opcoes: ['Olheiro', 'Juiz', 'Policial', 'Banqueiro'],
    correta: 1,
  },
  {
    pergunta: 'Quem faz os cards de apresentação e de jutsu usados nas lutas?',
    opcoes: ['Jornalistas', 'Treinadores', 'Gedos', 'Olheiros'],
    correta: 2,
  },
  {
    pergunta: 'O que é proibido fazer no primeiro turno de uma luta?',
    opcoes: [
      'Ativar Clones das Sombras.',
      'Ativar Taijutsus Simples.',
      'Atacar o oponente (o primeiro turno serve apenas para ativações).',
      'Fazer o passo com os atributos restantes.',
    ],
    correta: 2,
  },
  {
    pergunta: 'Antes de começar a atacar a partir do segundo turno, o que é obrigatório enviar?',
    opcoes: [
      'Uma nova Ficha de Troca.',
      'A lista de tudo o que ativou, criou ou assumiu no primeiro turno.',
      'O print de todos os seus ryos no Bank.',
      'Apenas a palavra "Encerro".',
    ],
    correta: 1,
  },
  {
    pergunta: 'Qual jutsu gennin pode ser usado em qualquer turno para escapar de ataques cintilando pela arena?',
    opcoes: [
      'Cintilação Corporal',
      'Técnica Sensorial',
      'Senjutsu',
      'Clones das Sombras',
    ],
    correta: 0,
  },
];

const app = createApp({
  setup() {
    const canvasRef = ref(null);
    const pagina = ref('inicio');
    const confirmacaoAberta = ref(false);
    const etapaAtual = ref(0);
    const respostaFicha = ref('');
    const feedbackFicha = ref(null);
    let animationFrameId = null;

    const etapa = computed(() => ETAPAS_TREINAMENTO[etapaAtual.value]);
    const hasNext = computed(() => etapaAtual.value < ETAPAS_TREINAMENTO.length - 1);
    const hasPrev = computed(() => etapaAtual.value > 0);

    function resetarExercicio() {
      respostaFicha.value = '';
      feedbackFicha.value = null;
    }

    function verificarExercicio() {
      const atual = etapa.value;
      if (!atual || !atual.exercicio) return;
      feedbackFicha.value = atual.exercicio.validar(respostaFicha.value);
    }

    function abrirConfirmacao() {
      confirmacaoAberta.value = true;
    }

    function fecharConfirmacao() {
      confirmacaoAberta.value = false;
    }

    function iniciarTreinamento() {
      confirmacaoAberta.value = false;
      etapaAtual.value = 0;
      resetarExercicio();
      pagina.value = 'treinamento';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function voltarInicio() {
      pagina.value = 'inicio';
      resetarExercicio();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function nextStep() {
      if (hasNext.value) {
        etapaAtual.value += 1;
        resetarExercicio();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function prevStep() {
      if (hasPrev.value) {
        etapaAtual.value -= 1;
        resetarExercicio();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function abrirProvaFinal() {
      resetarExercicio();
      pagina.value = 'prova';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleKeydown(event) {
      if (event.key === 'Escape' && confirmacaoAberta.value) {
        fecharConfirmacao();
      }
    }

    function handleResize() {
      const canvas = canvasRef.value;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    onMounted(() => {
      document.addEventListener('keydown', handleKeydown);

      const canvas = canvasRef.value;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      handleResize();
      window.addEventListener('resize', handleResize);

      const tonsFolha = [
        'rgba(116, 224, 128, ',
        'rgba(166, 232, 102, ',
        'rgba(76, 186, 92, ',
        'rgba(218, 235, 112, ',
      ];

      const createLeaf = (startAtTop = false) => ({
        x: Math.random() * canvas.width,
        y: startAtTop ? -30 : Math.random() * canvas.height,
        size: 10 + Math.random() * 10,
        speedY: 0.55 + Math.random() * 0.85,
        speedX: -0.35 + Math.random() * 0.7,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: 0.016 + Math.random() * 0.022,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.028,
        opacity: 0.58 + Math.random() * 0.32,
        cor: tonsFolha[Math.floor(Math.random() * tonsFolha.length)],
      });

      const leaves = Array.from({ length: 20 }, () => createLeaf(false));

      const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (const f of leaves) {
          f.swayOffset += f.swaySpeed;
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(f.swayOffset) * 0.55;
          f.angle += f.spin;

          if (f.y > canvas.height + 30) {
            Object.assign(f, createLeaf(true));
          }

          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);

          // Desenho de folha pontuda com contorno e nervura central
          ctx.fillStyle = `${f.cor}${f.opacity})`;
          ctx.beginPath();
          ctx.moveTo(0, -f.size);
          ctx.quadraticCurveTo(f.size * 0.78, -f.size * 0.2, 0, f.size);
          ctx.quadraticCurveTo(-f.size * 0.78, -f.size * 0.2, 0, -f.size);
          ctx.fill();

          ctx.strokeStyle = `rgba(18, 52, 24, ${f.opacity * 0.85})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, -f.size * 0.7);
          ctx.lineTo(0, f.size * 0.85);
          ctx.stroke();

          ctx.restore();
        }

        animationFrameId = requestAnimationFrame(draw);
      };

      draw();
    });

    onUnmounted(() => {
      document.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('resize', handleResize);
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
    });

    return {
      canvasRef,
      pagina,
      confirmacaoAberta,
      etapaAtual,
      totalEtapas: ETAPAS_TREINAMENTO.length,
      questoesProva: QUESTOES_PROVA_FINAL,
      etapa,
      hasNext,
      hasPrev,
      respostaFicha,
      feedbackFicha,
      verificarExercicio,
      abrirConfirmacao,
      fecharConfirmacao,
      iniciarTreinamento,
      voltarInicio,
      nextStep,
      prevStep,
      abrirProvaFinal,
    };
  },
});

app.component('ScrollButton', ScrollButton);
app.component('janela_treinamento', JanelaTreinamento);
app.component('paginas', Paginas);
app.component('prova-final', ProvaFinal);
app.mount('#app');
