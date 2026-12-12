
/* ==========================================================================
   Página Simuladores — controle dos cards (Simule / Veja) + quiz
 
   Precisa do script.js (o jogo) carregado antes: usamos a função global
   newGame() para dar o "play" no Simule.
 
   Regras do leiaute:
   - clicar num card recolhido abre ele (modo "teatro");
   - se o jogo/quiz AINDA NÃO começou, clicar fora (ou Esc) volta ao neutro;
   - depois de começar, clicar fora NÃO muda nada (ninguém perde progresso);
   - o botão "Voltar" sempre volta ao neutro, e o progresso fica guardado:
     ao reabrir o card, o jogo/quiz continua de onde parou.
   ========================================================================== */
(function () {
  'use strict';
 
  const stage = document.getElementById('simStage');
  if (!stage) return;
 
  /* ------------------------------------------------------------------
     1. Estado do leiaute
     ------------------------------------------------------------------ */
  const cards = {
    simule: document.getElementById('cardSimule'),
    veja: document.getElementById('cardVeja'),
  };
  const jaComecou = { simule: false, veja: false };
  let estado = 'neutral'; // 'neutral' | 'simule' | 'veja'
 
  function render() {
    stage.dataset.state = estado;
    Object.keys(cards).forEach(function (nome) {
      cards[nome].dataset.role =
        estado === 'neutral' ? 'idle' : estado === nome ? 'active' : 'min';
      cards[nome].dataset.started = String(jaComecou[nome]);
    });
    ajustarAltura();
  }
 
  /* ------------------------------------------------------------------
     Altura do palco acompanha o conteúdo do card ativo (depois que o
     jogo/quiz começou). Assim o jogo aparece inteiro e a PÁGINA rola,
     em vez de aparecer uma barra de rolagem dentro do card.
     Antes de começar, vale a altura padrão do CSS (--h-active).
     ------------------------------------------------------------------ */
  const ALTURA_MINIMA = 560;
  const mqMovel = window.matchMedia('(max-width: 720px)');
 
  function alturaDoConteudo(nome) {
    const corpo = cards[nome].querySelector('.duo-body');
    const miolo = corpo.firstElementChild;
    if (!miolo || corpo.offsetParent === null) return 0; // corpo escondido
    const css = getComputedStyle(corpo);
    return (
      miolo.offsetHeight +
      parseFloat(css.paddingTop) +
      parseFloat(css.paddingBottom)
    );
  }
 
  function ajustarAltura() {
    if (estado === 'neutral' || !jaComecou[estado]) {
      stage.style.removeProperty('--h-active');
      return;
    }
    const conteudo = alturaDoConteudo(estado);
    if (!conteudo) return;
 
    const css = getComputedStyle(stage);
    const faixa = parseFloat(css.getPropertyValue('--strip')) + parseFloat(css.getPropertyValue('--gap'));
    // Simule: o Veja vira faixa embaixo. Veja no celular: o Simule vira faixa em cima.
    // Veja no desktop: o Simule é uma coluna ao lado, não soma altura.
    const total = estado === 'simule' || mqMovel.matches ? conteudo + faixa : conteudo;
    stage.style.setProperty('--h-active', Math.max(Math.ceil(total), ALTURA_MINIMA) + 'px');
  }
 
  if ('ResizeObserver' in window) {
    const olho = new ResizeObserver(ajustarAltura);
    Object.keys(cards).forEach(function (nome) {
      const miolo = cards[nome].querySelector('.duo-body').firstElementChild;
      if (miolo) olho.observe(miolo);
    });
  }
  window.addEventListener('resize', ajustarAltura);
 
  // Duração da animação do CSS (--sim-dur), em milissegundos.
  function duracaoAnimacao() {
    const v = getComputedStyle(stage).getPropertyValue('--sim-dur').trim();
    const n = parseFloat(v);
    if (isNaN(n)) return 600;
    return v.endsWith('ms') ? n : n * 1000;
  }
 
  let temporizadorMovimento;
 
  // Troca o leiaute. Durante a animação o conteúdo dos cards fica escondido
  // (data-moving) e volta quando o card termina de se mexer.
  function irPara(novoEstado) {
    estado = novoEstado;
    stage.dataset.moving = 'true';
    render();
    clearTimeout(temporizadorMovimento);
    temporizadorMovimento = setTimeout(function () {
      delete stage.dataset.moving;
      ajustarAltura();
    }, duracaoAnimacao() + 50);
  }
 
  function jogar(nome) {
    jaComecou[nome] = true;
 
    if (nome === 'simule') {
      if (typeof newGame === 'function') newGame(); // do script.js
    } else {
      quizIniciar();
    }
 
    render();
 
    const alvo =
      nome === 'simule'
        ? document.getElementById('decisionCard')
        : stage.querySelector('#quizChoices .quiz-choice');
    if (alvo) alvo.focus({ preventScroll: true });
  }
 
  // Cliques dentro do palco: abrir / jogar / voltar
  stage.addEventListener('click', function (e) {
    const botao = e.target.closest('[data-action]');
    if (!botao) return;
 
    const nome = botao.closest('.duo-card').dataset.card;
 
    if (botao.dataset.action === 'open') {
      irPara(nome);
    } else if (botao.dataset.action === 'play') {
      jogar(nome);
    } else if (botao.dataset.action === 'back') {
      irPara('neutral');
      cards[nome].querySelector('.duo-open').focus({ preventScroll: true });
    }
  });
 
  // Clique fora: só recolhe se o card aberto ainda não foi iniciado.
  // (composedPath é calculado na hora do clique, então continua certo mesmo
  //  que o botão clicado seja removido da página pelo quiz logo depois.)
  const IGNORAR_CLIQUE =
    '#simStage, #simCta, .st-hero, .st-footer, .st-modal, .header, .footer, .modal';
 
  document.addEventListener('click', function (e) {
    if (estado === 'neutral' || jaComecou[estado]) return;
 
    const dentro = e.composedPath().some(function (no) {
      return no.matches && no.matches(IGNORAR_CLIQUE);
    });
    if (!dentro) irPara('neutral');
  });
 
  // Esc = Voltar (seguro, porque o progresso fica guardado)
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || estado === 'neutral') return;
 
    const modalLogin = document.getElementById('modal-login');
    if (modalLogin && modalLogin.classList.contains('aberto')) return; // Esc fecha o modal
 
    irPara('neutral');
  });
 
  // "simule com seus dados reais!" é um link comum para a página do diagnóstico
  // (ver o href no simuladores.html). Se o diagnóstico passar a exigir login,
  // é o Django (login_required) que redireciona; não precisa de JS aqui.

  const LINK_SEBRAE_MG =
    'https://mg.agenciasebrae.com.br/dados/esg-nos-pequenos-negocios-9-em-cada-10-empreendimentos-reconhecem-a-importancia-de-praticas-sustentaveis';
  const LINK_ABVTEX = 'https://www.abvtex.org.br/sobre-o-programa/';
  const LINK_SEBRAE_NACIONAL =
    'https://www.contabeis.com.br/noticias/66199/meis-intensificam-acoes-sustentaveis-e-reduzem-impactos-ambientais/';
  const LINK_SEBRAE_RIO =
    'https://rj.agenciasebrae.com.br/cultura-empreendedora/projeto-do-sebrae-rio-e-grupo-globo-prepara-pequenos-negocios-para-atender-novas-exigencias-esg-do-mercado/';
  const LINK_SEBRAE_NACIONAL_2025 =
    'https://agenciasebrae.com.br/inovacao-e-tecnologia/pequenos-negocios-brasileiros-abracam-as-praticas-de-sustentabilidade-socioambiental';
  const LINK_ELLEN = 'https://www.ellenmacarthurfoundation.org/fashion-business-models/overview';
  const LINK_ONU_MULHERES =
    'https://www.onumulheres.org.br/wp-content/uploads/2022/09/2022-09-relatorio-mulheres-confeccao.pdf';
  const LINK_GS1 =
    'https://gs1.eu/news/just-released-the-industry-briefing-document-for-the-textile-and-apparel-industry-on-how-to-prepare-for-the-imminent-arrival-of-the-digital-product-passport/';

  const QUIZ_ESG = [
    {
      id: 'q1',
      proxima: 'q2',
      pergunta: 'O que você faz com os retalhos de tecido que sobram?',
      opcoes: [
        { texto: 'Jogo no lixo comum', pontos: [0, 0, 0] },
        { texto: 'Guardo, sem destino definido', pontos: [0, 0, 0] },
        { texto: 'Vendo ou doo (artesãos, reciclagem, upcycling)', pontos: [2, 1, 0] },
        { texto: 'Reaproveito na própria produção', pontos: [2, 0, 0] },
        { texto: 'Não sei', pontos: [0, 0, 0] },
      ],
      dado: 'Em MG, cerca de 70% dos pequenos negócios reciclam ou reaproveitam materiais; no Brasil, só 31% das micro e pequenas empresas usam material reciclável na produção.',
      fonte: 'Sebrae Minas 2026 (MG, todos os setores); Sebrae nacional 2024 (micro e pequenas, todos os setores)',
      fontes: [
        { texto: 'Sebrae Minas 2026 (MG, todos os setores)', link: LINK_SEBRAE_MG },
        { texto: 'Sebrae nacional 2024 (micro e pequenas, todos os setores)', link: LINK_SEBRAE_NACIONAL },
      ],
    },
    {
      id: 'q2',
      proxima: 'q3',
      pergunta: 'Como você decide quanto produzir de cada peça?',
      opcoes: [
        { texto: 'Produzo lotes grandes e vendo depois', pontos: [0, 0, 0] },
        { texto: 'Produzo lotes médios e reponho conforme vende', pontos: [1, 0, 0] },
        { texto: 'Faço pré-venda ou lotes pequenos', pontos: [2, 0, 1] },
        { texto: 'Produzo só sob encomenda', pontos: [2, 0, 1] },
      ],
      dado: 'A produção de roupas dobrou entre 2000 e 2015, e as margens das maiores varejistas de vestuário do mundo caíram 40% em média entre 2016 e 2019, em parte por excesso de estoque, falta de estoque e devoluções.',
      fonte: 'Ellen MacArthur Foundation, Circular business models (2021): escopo mundial, grandes varejistas',
      fontes: [{ texto: 'Ellen MacArthur Foundation, Circular business models (2021): escopo mundial, grandes varejistas', link: LINK_ELLEN }],
    },
    {
      id: 'q3',
      pergunta: 'Parte da costura é feita por oficinas terceirizadas?',
      opcoes: [
        { texto: 'Não, toda a costura é feita aqui dentro', pontos: [0, 1, 0], vai: 'q4' },
        { texto: 'Sim, terceirizo parte da costura', pontos: [0, 0, 0], vai: 'q3b' },
        { texto: 'Sim, terceirizo quase toda a costura', pontos: [0, 0, 0], vai: 'q3b' },
      ],
      dado: 'Desde 2010, o Programa Abvtex monitora fornecedores e subcontratados das grandes redes de varejo de moda: são 3.433 empresas aprovadas e 67.846 auditorias, e o selo dá acesso a negócios com as maiores redes.',
      fonte: 'Programa Abvtex, Sobre o programa: varejo de moda do Brasil',
      fontes: [{ texto: 'Programa Abvtex, Sobre o programa: varejo de moda do Brasil', link: LINK_ABVTEX }],
    },
    {
      id: 'q3b',
      proxima: 'q4',
      pergunta: 'Você tem cadastro das oficinas (quem são, onde ficam, condições)?',
      opcoes: [
        { texto: 'Não tenho cadastro', pontos: [0, 0, 0] },
        { texto: 'Tenho só os contatos no celular', pontos: [0, 0, 1] },
        { texto: 'Tenho um cadastro com dados básicos (planilha)', pontos: [0, 1, 2] },
        { texto: 'Tenho cadastro e visito ou verifico as condições', pontos: [0, 2, 2] },
      ],
      dado: '87% dos 1,3 milhão de profissionais de costura no Brasil são mulheres, maioria também no mercado informal do setor.',
      fonte: 'ONU Mulheres, Mulheres na Confecção (2022), citando a Abravest',
      fontes: [{ texto: 'ONU Mulheres, Mulheres na Confecção (2022), citando a Abravest', link: LINK_ONU_MULHERES }],
    },
    {
      id: 'q4',
      proxima: 'q5',
      pergunta: 'Se um cliente pedisse, você conseguiria comprovar de onde veio o tecido?',
      opcoes: [
        { texto: 'Não, compro sem nota detalhada', pontos: [0, 0, 0] },
        { texto: 'Sei quem é o fornecedor, mas não registro', pontos: [0, 0, 1] },
        { texto: 'Tenho nota e fornecedor registrados', pontos: [0, 0, 2] },
        { texto: 'Tenho certificado ou rastreio (selo, QR code)', pontos: [1, 0, 2] },
      ],
      dado: 'A UE deve definir em 2027 as regras do Passaporte Digital de Produto e, a partir de 2030, ele será obrigatório para todos os têxteis e roupas vendidos na União Europeia.',
      fonte: 'GS1 in Europe (2023): vale para quem vende na UE; prazos podem mudar',
      fontes: [{ texto: 'GS1 in Europe (2023): vale para quem vende na UE; prazos podem mudar', link: LINK_GS1 }],
    },
    {
      id: 'q5',
      proxima: 'q6',
      pergunta: 'Você acompanha o consumo de energia e água da produção?',
      opcoes: [
        { texto: 'Só pago a conta', pontos: [0, 0, 0] },
        { texto: 'Olho quando a conta sobe', pontos: [1, 0, 0] },
        { texto: 'Acompanho todo mês', pontos: [2, 0, 1] },
        { texto: 'Acompanho e tenho meta ou ação para reduzir', pontos: [2, 0, 2] },
      ],
      dado: '70% das micro e pequenas empresas controlam o consumo de energia e 64% o de água; em MG, só 10% têm práticas planejadas com acompanhamento de custos e resultados, e 53% dos donos apontam queda de custos operacionais como vantagem.',
      fonte: 'Sebrae nacional 2024; Sebrae Minas 2026 (a matéria não detalha a base dos 53%)',
      fontes: [
        { texto: 'Sebrae nacional 2024', link: LINK_SEBRAE_NACIONAL },
        { texto: 'Sebrae Minas 2026 (a matéria não detalha a base dos 53%)', link: LINK_SEBRAE_MG },
      ],
    },
    {
      id: 'q6',
      proxima: 'resultado',
      pergunta: 'Você comunica ações sustentáveis ou sociais da marca (e-commerce, etiqueta, redes)?',
      opcoes: [
        { texto: 'Não comunico', pontos: [0, 0, 0] },
        { texto: 'Comunico, mas sem dados nem prova', pontos: [0, 0, 0] },
        { texto: 'Comunico só o que consigo provar', pontos: [0, 0, 2] },
        { texto: 'Comunico com dados, relatório ou QR code', pontos: [0, 1, 2] },
      ],
      dado: 'Em MG, 57% dos donos apontam melhora da imagem perante clientes e a comunidade, mas menos de 4% têm ações estruturadas e comunicam essas iniciativas.',
      fonte: 'Sebrae Minas 2026',
      fontes: [{ texto: 'Sebrae Minas 2026', link: LINK_SEBRAE_MG }],
    },
  ];

  const PERFIS = {
    poupador: {
      nome: 'Poupador de recursos',
      frase: 'Você já corta desperdício na produção.',
      dado: 'Em MG, 53% dos donos de pequenos negócios apontam redução de custos operacionais como vantagem das práticas sustentáveis.',
      fonte: 'Sebrae Minas 2026',
      link: LINK_SEBRAE_MG,
    },
    cuidador: {
      nome: 'Cuidador da cadeia',
      frase: 'Você cuida de quem costura para você.',
      dado: 'O Programa Abvtex já aprovou 3.433 empresas fornecedoras e fez 67.846 auditorias desde 2010, e o selo dá acesso a negócios com as maiores redes de varejo de moda.',
      fonte: 'Abvtex',
      link: LINK_ABVTEX,
    },
    organizador: {
      nome: 'Organizador de provas',
      frase: 'Você consegue provar o que faz.',
      dado: 'Em MG, 57% dos donos apontam melhora da imagem perante clientes e a comunidade, mas menos de 4% estruturam e comunicam as ações.',
      fonte: 'Sebrae Minas 2026',
      link: LINK_SEBRAE_MG,
    },
    equilibrado: {
      nome: 'Equilibrado',
      frase: 'Você avança nas três frentes ao mesmo tempo.',
      dado: 'Em MG, 33% fazem só ações pontuais, sem planejamento, e apenas 10% têm práticas planejadas com acompanhamento de resultados.',
      fonte: 'Sebrae Minas 2026',
      link: LINK_SEBRAE_MG,
    },
    partida: {
      nome: 'Ponto de partida',
      frase: 'Você está começando, como a maioria.',
      dado: 'Em MG, 32% dos pequenos negócios ainda não adotam práticas sustentáveis ou ESG, e mais da metade nunca ouviu falar do termo.',
      fonte: 'Sebrae Minas 2026',
      link: LINK_SEBRAE_MG,
    },
  };

  const PERFIL_POR_EIXO = ['poupador', 'cuidador', 'organizador'];

  const q = {
    etapaPergunta: document.getElementById('quizQuestionStage'),
    etapaResultado: document.getElementById('quizResultStage'),
    corpo: document.querySelector('#cardVeja .duo-body'),
    intro: document.getElementById('quizIntro'),
    progresso: document.getElementById('quizProgress'),
    pergunta: document.getElementById('quizQuestion'),
    opcoes: document.getElementById('quizChoices'),
    feedback: document.getElementById('quizFeedback'),
    feedbackTitulo: document.getElementById('quizFeedbackTitle'),
    feedbackTexto: document.getElementById('quizFeedbackText'),
    fonte: document.getElementById('quizSource'),
    proxima: document.getElementById('quizNext'),
    perfil: document.getElementById('resultProfile'),
    frase: document.getElementById('resultPhrase'),
    dadoPerfil: document.getElementById('resultDatum'),
    fontesLista: document.getElementById('resultSources'),
    barras: [
      { barra: document.getElementById('barE'), texto: document.getElementById('pctE') },
      { barra: document.getElementById('barS'), texto: document.getElementById('pctS') },
      { barra: document.getElementById('barG'), texto: document.getElementById('pctG') },
    ],
    refazer: document.getElementById('quizRestart'),
  };

  let respostas = [];
  let atual = null;
  let proximoId = null;

  function perguntaPorId(id) {
    return QUIZ_ESG.find(function (p) { return p.id === id; });
  }

  function totalDePerguntas() {
    const terceiriza = respostas.some(function (r) {
      return r.id === 'q3' && perguntaPorId('q3').opcoes[r.indice].vai === 'q3b';
    });
    return terceiriza ? 7 : 6;
  }

  function quizIniciar() {
    respostas = [];
    atual = perguntaPorId('q1');
    q.etapaResultado.hidden = true;
    q.etapaPergunta.hidden = false;
    quizMostrarPergunta();
  }

  function quizMostrarPergunta() {
    q.intro.hidden = respostas.length > 0;
    q.progresso.textContent = 'Pergunta ' + (respostas.length + 1) + ' de ' + totalDePerguntas();
    q.pergunta.textContent = atual.pergunta;
    q.feedback.hidden = true;
    q.opcoes.innerHTML = '';

    atual.opcoes.forEach(function (opcao, i) {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'quiz-choice';
      botao.textContent = opcao.texto;
      botao.dataset.index = String(i);
      q.opcoes.appendChild(botao);
    });
  }

  function quizResponder(escolhida) {
    const opcao = atual.opcoes[escolhida];
    respostas.push({ id: atual.id, indice: escolhida });
    proximoId = opcao.vai || atual.proxima;

    Array.prototype.forEach.call(q.opcoes.children, function (botao, i) {
      botao.disabled = true;
      if (i === escolhida) botao.classList.add('is-chosen');
    });

    const somou = opcao.pontos.some(function (p) { return p > 0; });
    q.feedbackTitulo.textContent = somou
      ? 'Boa, isso já conta a seu favor.'
      : 'Tudo bem: dá para começar por aqui.';
    q.feedbackTexto.textContent = atual.dado;
    q.fonte.textContent = 'Fonte: ';
    (atual.fontes || [{ texto: atual.fonte }]).forEach(function (f, i) {
      if (i > 0) q.fonte.appendChild(document.createTextNode('; '));
      if (!f.link) {
        q.fonte.appendChild(document.createTextNode(f.texto));
        return;
      }
      const a = document.createElement('a');
      a.href = f.link;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = f.texto;
      q.fonte.appendChild(a);
    });
    q.proxima.textContent = proximoId === 'resultado' ? 'Ver resultado' : 'Próxima pergunta';
    q.feedback.hidden = false;
    q.proxima.focus({ preventScroll: true });
    q.proxima.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function quizProxima() {
    if (proximoId === 'resultado') {
      quizResultado();
      return;
    }
    atual = perguntaPorId(proximoId);
    quizMostrarPergunta();
    const primeira = q.opcoes.querySelector('.quiz-choice');
    if (primeira) primeira.focus({ preventScroll: true });
  }

  function quizCalcular() {
    const pontos = [0, 0, 0];
    const maximo = [0, 0, 0];

    respostas.forEach(function (r) {
      const pergunta = perguntaPorId(r.id);
      const escolhida = pergunta.opcoes[r.indice];
      const grupo = escolhida.vai
        ? pergunta.opcoes.filter(function (o) { return o.vai === escolhida.vai; })
        : pergunta.opcoes;

      for (let eixo = 0; eixo < 3; eixo++) {
        pontos[eixo] += escolhida.pontos[eixo];
        maximo[eixo] += Math.max.apply(null, grupo.map(function (o) { return o.pontos[eixo]; }));
      }
    });

    const pct = pontos.map(function (p, eixo) {
      return maximo[eixo] ? (p / maximo[eixo]) * 100 : 0;
    });
    const somaMax = maximo[0] + maximo[1] + maximo[2];
    const total = somaMax ? ((pontos[0] + pontos[1] + pontos[2]) / somaMax) * 100 : 0;

    return { pct: pct, total: total };
  }

  function quizPerfil(calculo) {
    if (calculo.total < 25) return 'partida';

    const ordem = [0, 1, 2].sort(function (a, b) { return calculo.pct[b] - calculo.pct[a]; });
    if (calculo.pct[ordem[0]] - calculo.pct[ordem[1]] < 10) return 'equilibrado';
    return PERFIL_POR_EIXO[ordem[0]];
  }

  function quizResultado() {
    const calculo = quizCalcular();
    const perfil = PERFIS[quizPerfil(calculo)];

    q.perfil.textContent = perfil.nome;
    q.frase.textContent = perfil.frase;

    q.barras.forEach(function (item, eixo) {
      const valor = Math.round(calculo.pct[eixo]);
      item.barra.value = valor;
      item.texto.textContent = valor + '%';
    });

    q.dadoPerfil.textContent = perfil.dado + ' (';
    const link = document.createElement('a');
    link.href = perfil.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = perfil.fonte;
    q.dadoPerfil.appendChild(link);
    q.dadoPerfil.appendChild(document.createTextNode(').'));

    const fontesVistas = {};
    q.fontesLista.textContent = '';
    function listarFonte(f) {
      if (!f.link || fontesVistas[f.link]) return;
      fontesVistas[f.link] = true;
      const item = document.createElement('li');
      const a = document.createElement('a');
      a.href = f.link;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = f.texto;
      item.appendChild(a);
      q.fontesLista.appendChild(item);
    }
    respostas.forEach(function (r) {
      const pergunta = QUIZ_ESG.find(function (item) { return item.id === r.id; });
      (pergunta.fontes || []).forEach(listarFonte);
    });
    listarFonte({ texto: perfil.fonte, link: perfil.link });
    listarFonte({ texto: 'Sebrae Rio e Grupo Globo, 26/03/2026', link: LINK_SEBRAE_RIO });
    listarFonte({ texto: 'Sebrae nacional 2025', link: LINK_SEBRAE_NACIONAL_2025 });

    q.etapaPergunta.hidden = true;
    q.etapaResultado.hidden = false;
    q.corpo.scrollTop = 0;
    q.perfil.focus({ preventScroll: true });
  }

  q.opcoes.addEventListener('click', function (e) {
    const botao = e.target.closest('.quiz-choice');
    if (botao && !botao.disabled) quizResponder(Number(botao.dataset.index));
  });
  q.proxima.addEventListener('click', quizProxima);
  q.refazer.addEventListener('click', function () {
    quizIniciar();
    q.corpo.scrollTop = 0;
    const primeira = q.opcoes.querySelector('.quiz-choice');
    if (primeira) primeira.focus({ preventScroll: true });
  });

  render();
})();
