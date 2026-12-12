(function () {
  'use strict';

  const raiz = document.getElementById('diagnostico');
  if (!raiz || raiz.dataset.modo !== 'longo') return;

  if (typeof S === 'undefined' || typeof finish !== 'function') return;

  const CHAVE = 'stitch-diagnostico-rascunho';
  const cartao = document.getElementById('quiz');
  const botaoRecomecar = document.getElementById('restart');

  function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  const temValor = v => v !== undefined && !(typeof v === 'number' && isNaN(v)) && v !== '';

  function perfilPronto(q) {
    const v = ans[q.por === 'funcionarios' ? 3 : 4];
    return typeof v === 'number' && isFinite(v) && v > 0;
  }

  const ehEscolha = q => q.p || q.k === 'c';

  function lerRascunho() {
    try {
      const b = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (b && b.v === VERSAO && b.r && typeof b.r === 'object') return b;
    } catch (e) {  }
    return null;
  }

  function gravarRascunho() {
    const r = {};
    S.forEach((q, k) => { if (temValor(ans[k])) r[k] = ans[k]; });
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ v: VERSAO, em: Date.now(), r }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function apagarRascunho() {
    try { localStorage.removeItem(CHAVE); } catch (e) {  }
  }

  function restaurar(b) {
    ans.length = 0;
    Object.keys(b.r).forEach(chave => {
      const k = Number(chave), q = S[k], v = b.r[chave];
      if (!q) return;
      if (ehEscolha(q)) { if (Number.isInteger(v) && v >= 0) ans[k] = v; }
      else if (q.k === 't') { if (typeof v === 'string') ans[k] = v; }
      else if (typeof v === 'number' && isFinite(v)) ans[k] = v;
    });

    S.forEach((q, k) => {
      if (k < NP || !ehEscolha(q) || ans[k] === undefined) return;
      if (q.por && !perfilPronto(q)) { delete ans[k]; return; }
      if (ans[k] >= opts(q).length) delete ans[k];
    });
  }

  function horaBr(ms) {
    const d = new Date(ms);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) +
      ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function erroDe(k) {
    const q = S[k], v = ans[k], anoAtual = new Date().getFullYear();
    if (ehEscolha(q)) return v === undefined ? 'Escolha uma das opções para continuar.' : '';
    if (q.k === 't') return String(v == null ? '' : v).trim() ? '' : 'Digite o nome da empresa para continuar.';
    if (v === undefined || isNaN(v)) return 'Digite um número para continuar.';
    if (q.c === 'ano' && (v < 1990 || v > anoAtual || !Number.isInteger(v))) {
      return 'Digite um ano entre 1990 e ' + anoAtual + '.';
    }
    if (k >= 3 && v <= 0) return 'Digite um número maior que zero.';
    return '';
  }

  let form, contagem, barra, salvo, perguntas = [];

  function dicaDe(q) {
    const P = prof();
    const ajuste = q.por && perfilPronto(q)
      ? ' Faixas ajustadas para ' + fmt(P[q.por]) + ' ' +
        (q.por === 'funcionarios' ? 'funcionários' : 'mil reais de faturamento mensal') + '.'
      : '';
    return ((q.aj || '') + ajuste).trim();
  }

  function atualizarContagem() {
    const n = S.filter((q, k) => temValor(ans[k])).length;
    contagem.textContent = n + ' de ' + S.length + ' perguntas respondidas';
    barra.value = n;
  }

  function aoMudar() {
    const ok = gravarRascunho();
    salvo.textContent = ok
      ? 'Rascunho salvo neste navegador às ' +
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.'
      : 'Não foi possível salvar o rascunho neste navegador (janela anônima?). Conclua nesta visita.';
    atualizarContagem();
  }

  function limparAvisoGrupo(zona) {
    const p = zona.querySelector('.qz-msg');
    if (p) p.remove();
    zona.classList.remove('st-zona-erro');
  }

  function avisoGrupo(zona, msg) {
    zona.classList.add('st-zona-erro');
    let p = zona.querySelector('.qz-msg');
    if (!p) {
      p = el('p', 'st-campo-msg qz-msg');
      p.setAttribute('role', 'alert');
      zona.append(p);
    }
    p.textContent = msg;
  }

  function desenharResposta(k) {
    const q = S[k], zona = perguntas[k].zona, dica = perguntas[k].dica;
    zona.innerHTML = '';
    zona.classList.remove('st-zona-erro');
    dica.textContent = dicaDe(q);

    if (ehEscolha(q)) {
      if (q.por && !perfilPronto(q)) {
        zona.append(el('p', 'qz-longo-aguarda',
          'Preencha ' + (q.por === 'funcionarios' ? 'o número de funcionários' : 'o faturamento mensal') +
          ' no começo do formulário para ver as faixas desta pergunta.'));
        return;
      }
      opts(q).forEach((o, j) => {
        const rotulo = el('label', 'qz-longo-op');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'pergunta-' + k;
        radio.value = String(j);
        radio.checked = ans[k] === j;
        radio.addEventListener('change', () => {
          ans[k] = j;
          limparAvisoGrupo(zona);
          aoMudar();
        });
        rotulo.append(radio, el('span', '', o[0]));
        zona.append(rotulo);
      });
      return;
    }

    const caixa = el('div', 'qz-longo-num');
    caixa.setAttribute('data-erro-aqui', '');
    const campo = document.createElement('input');
    campo.type = q.k === 't' ? 'text' : 'number';
    campo.step = 'any';
    campo.id = 'pergunta-' + k;
    campo.setAttribute('aria-label', q.t);
    campo.dataset.validacaoPropria = '';
    if (temValor(ans[k])) campo.value = ans[k];

    campo.addEventListener('input', () => {
      const antes = ans[3] + '|' + ans[4];
      ans[k] = q.k === 't' ? campo.value : campo.value === '' ? undefined : parseFloat(campo.value);

      if ((k === 3 || k === 4) && antes !== ans[3] + '|' + ans[4]) refazerDependentes();
      const m = erroDe(k);
      if (m && campo.value !== '') window.Stitch.erroCampo(campo, m); else window.Stitch.limparErro(campo);
      aoMudar();
    });
    caixa.append(campo);
    if (q.u) caixa.append(el('span', 'unit', q.u));
    zona.append(caixa);
  }

  function refazerDependentes() {
    let limpas = 0;
    S.forEach((q, k) => {
      if (!q.por) return;
      if (ans[k] !== undefined) { delete ans[k]; limpas++; }
      desenharResposta(k);
    });
    if (limpas) {
      window.Stitch.aviso('Você mudou o porte da empresa, então ' + limpas +
        (limpas === 1 ? ' resposta que dependia' : ' respostas que dependiam') + ' dele ' +
        (limpas === 1 ? 'foi limpa' : 'foram limpas') + '. Responda de novo.', 'info');
    }
  }

  function montar(rascunhoRecuperado) {
    if (form) form.remove();
    perguntas = [];
    form = el('form', 'qz-longo');
    form.id = 'qzLongo';
    form.noValidate = true;
    form.addEventListener('submit', e => e.preventDefault());

    form.append(el('p', 'qz-longo-aviso',
      'Todas as perguntas estão nesta página. Seu progresso é salvo sozinho neste navegador: ' +
      'dá para fechar e continuar depois, no mesmo computador e navegador.'));

    form.append(el('p', 'qz-longo-aviso', 'Perguntas marcadas com * são obrigatórias.'));

    if (rascunhoRecuperado) {
      const faixa = el('div', 'qz-longo-rascunho');
      faixa.setAttribute('role', 'status');
      faixa.append(el('span', '', 'Recuperamos o rascunho que você salvou em ' + horaBr(rascunhoRecuperado.em) + '.'));
      const apagar = el('button', 'qz-btn qz-btn--sec', 'Apagar e começar do zero');
      apagar.type = 'button';
      apagar.addEventListener('click', async () => {
        const sim = await window.Stitch.confirmar({
          titulo: 'Apagar o rascunho?',
          texto: 'Todas as respostas desta página serão apagadas deste navegador.',
          botao: 'Apagar', perigo: true,
        });
        if (!sim) return;
        ans.length = 0;
        apagarRascunho();
        montar(null);
        window.scrollTo(0, 0);
      });
      faixa.append(apagar);
      form.append(faixa);
    }

    contagem = el('p', 'qz-longo-contagem');
    contagem.setAttribute('aria-live', 'polite');
    barra = document.createElement('progress');
    barra.className = 'qz-longo-barra';
    barra.max = S.length;
    barra.value = 0;
    barra.setAttribute('aria-label', 'Perguntas respondidas');
    salvo = el('p', 'qz-longo-salvo');
    salvo.setAttribute('role', 'status');
    form.append(contagem, barra, salvo);

    let grupoAtual = null;
    S.forEach((q, k) => {
      const grupo = q.p || 'perfil';
      if (grupo !== grupoAtual) {
        grupoAtual = grupo;
        form.append(el('h2', 'qz-longo-grupo', q.p ? NAMES[q.p] : 'Perfil da empresa'));
      }
      const caixa = el('fieldset', 'qz-longo-pergunta');
      const legenda = el('legend', 'qz-longo-legenda');
      if (q.p) legenda.append(el('span', 'qz-longo-tema', q.tm));
      legenda.append(document.createTextNode((k + 1) + '. ' + q.t));

      if (k < NP) {
        const estrela = el('span', 'qz-longo-obrig', ' *');
        estrela.setAttribute('aria-hidden', 'true');
        legenda.append(estrela, el('span', 'qz-longo-so-leitor', ' (obrigatória)'));
      }
      const dica = el('p', 'qz-longo-dica');
      dica.id = 'dica-pergunta-' + k;
      const zona = el('div', 'qz-longo-respostas');
      caixa.append(legenda, dica, zona);
      form.append(caixa);
      perguntas[k] = { caixa, zona, dica };
      desenharResposta(k);
    });

    const fim = el('div', 'qz-longo-fim');
    const ver = el('button', 'qz-btn', 'Ver resultado');
    ver.type = 'button';
    ver.addEventListener('click', verResultado);
    fim.append(ver, el('p', 'qz-longo-nota',
      '* Pergunta obrigatória (as 5 do perfil da empresa). As outras podem ficar em branco: ficam de fora do cálculo das notas.'));
    form.append(fim);

    cartao.append(form);
    atualizarContagem();
    if (rascunhoRecuperado) salvo.textContent = 'Rascunho salvo neste navegador.';
  }

  function verResultado() {
    for (let k = 0; k < NP; k++) {
      const m = erroDe(k);
      if (!m) continue;
      const campo = document.getElementById('pergunta-' + k);
      if (campo) { window.Stitch.erroCampo(campo, m); campo.focus(); }
      else {
        avisoGrupo(perguntas[k].zona, m);
        const primeiro = perguntas[k].zona.querySelector('input');
        if (primeiro) primeiro.focus();
      }
      perguntas[k].caixa.scrollIntoView({ block: 'center' });
      return;
    }
    finish();
    const titulo = document.getElementById('rtitle');
    document.getElementById('report').scrollIntoView({ block: 'start' });
    if (titulo) { titulo.setAttribute('tabindex', '-1'); titulo.focus({ preventScroll: true }); }
  }

  const recomecarAntigo = botaoRecomecar.onclick;
  botaoRecomecar.onclick = function (e) {
    if (recomecarAntigo) recomecarAntigo.call(this, e);
    ans.length = 0;
    apagarRascunho();
    montar(null);
    window.scrollTo(0, 0);
  };

  const guardado = lerRascunho();
  if (guardado && Object.keys(guardado.r).length) {
    restaurar(guardado);
    montar(guardado);
  } else {
    montar(null);
  }
})();
