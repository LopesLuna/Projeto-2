
(function () {
    var AVISO_CONTA = 'Esta é uma vitrine: entrar, criar conta, enviar e salvar estão desativados.';
    var AVISO_RELATORIO = 'Esta é uma vitrine: o PDF foi gerado, mas os relatórios não são salvos.';
    var NOME_DEMO = 'Conta de exemplo';
    var EMAIL_DEMO = 'exemplo@stitch.app';
    var raiz = document.documentElement;

    function ler(onde, chave) {
        try { return window[onde].getItem(chave); } catch (e) { return null; }
    }
    function gravar(onde, chave, valor) {
        try {
            if (valor === null) window[onde].removeItem(chave);
            else window[onde].setItem(chave, valor);
        } catch (e) {}
    }
    function avisar(texto) {
        if (window.Stitch && window.Stitch.aviso) window.Stitch.aviso(texto, 'info');
        else window.alert(texto);
    }
    function icone(caminhos) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + caminhos + '</svg>';
    }
    var CAMERA = icone('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>');
    var CAMERA_SAIR = icone('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M3 3l18 18"/>');
    var LAPIS = icone('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>');

    window.addEventListener('submit', function (e) {
        if (e.target.closest('.vitrine-painel')) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        avisar(AVISO_CONTA);
    }, true);

    window.addEventListener('click', function (e) {
        var link = e.target.closest('a[href="#vitrine-indisponivel"]');
        if (!link) return;
        e.preventDefault();
        avisar(AVISO_CONTA);
    }, true);

    var fetchOriginal = window.fetch;
    window.fetch = function (url, opcoes) {
        var metodo = (opcoes && opcoes.method || 'GET').toUpperCase();
        if (metodo === 'GET') return fetchOriginal.apply(this, arguments);
        return Promise.resolve(new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } }));
    };

    if (window.Stitch && window.Stitch.aviso) {
        var avisoOriginal = window.Stitch.aviso;
        window.Stitch.aviso = function (texto, tipo) {
            if (typeof texto === 'string' && texto.indexOf('PDF baixado, mas não deu') === 0) {
                return avisoOriginal.call(this, AVISO_RELATORIO, 'info');
            }
            return avisoOriginal.apply(this, arguments);
        };
    }

    var atual = { nome: NOME_DEMO, email: EMAIL_DEMO };
    function trocarTextos(de, para) {
        if (!de || de === para) return;
        var andador = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        var no;
        while ((no = andador.nextNode())) {
            if (no.parentNode.closest('.vitrine-painel, script, style')) continue;
            if (no.nodeValue.indexOf(de) !== -1) no.nodeValue = no.nodeValue.split(de).join(para);
        }
    }
    function aplicarIdentidade(nome, email) {
        trocarTextos(atual.nome, nome);
        trocarTextos(atual.email, email);
        atual = { nome: nome, email: email };
    }
    aplicarIdentidade(ler('localStorage', 'stitch-vitrine-nome') || NOME_DEMO,
                      ler('localStorage', 'stitch-vitrine-email') || EMAIL_DEMO);

    var faixa = document.querySelector('.vitrine-faixa');
    if (faixa) {
        var texto = document.createElement('span');
        texto.className = 'vitrine-faixa-texto';
        while (faixa.firstChild) texto.appendChild(faixa.firstChild);
        faixa.appendChild(texto);
        var fechar = document.createElement('button');
        fechar.type = 'button';
        fechar.className = 'vitrine-fechar';
        fechar.setAttribute('aria-label', 'Fechar aviso da vitrine');
        fechar.textContent = '×';
        fechar.addEventListener('click', function () {
            raiz.classList.add('vitrine-faixa-fechada');
            gravar('sessionStorage', 'stitch-vitrine-faixa', 'fechada');
        });
        faixa.appendChild(fechar);
    }
    if (ler('sessionStorage', 'stitch-vitrine-faixa') === 'fechada') raiz.classList.add('vitrine-faixa-fechada');

    function atualizarFaixa() {
        if (faixa) faixa.classList.toggle('vitrine-faixa--discreta', window.scrollY > 200);
    }
    window.addEventListener('scroll', atualizarFaixa, { passive: true });
    atualizarFaixa();

    var ferramentas = document.createElement('div');
    ferramentas.className = 'vitrine-ferramentas';
    ferramentas.innerHTML =
        '<button type="button" class="vitrine-ferramenta" data-vitrine="foto" title="Modo foto: esconde tudo o que não é do site">' + CAMERA + '<span>Modo foto</span></button>' +
        '<button type="button" class="vitrine-ferramenta" data-vitrine="nomes" title="Trocar o nome e o e-mail da conta de exemplo">' + LAPIS + '<span>Alterar nomes</span></button>';
    document.body.appendChild(ferramentas);

    var painel = document.createElement('form');
    painel.className = 'vitrine-painel';
    painel.hidden = true;
    painel.innerHTML =
        '<p>Troque o nome e o e-mail da conta de exemplo para tirar prints. Vale para todas as páginas, só neste navegador.</p>' +
        '<label>Nome<input name="nome" autocomplete="off"></label>' +
        '<label>E-mail<input name="email" autocomplete="off"></label>' +
        '<div class="vitrine-painel-acoes"><button type="button" data-vitrine="restaurar">Restaurar</button><button type="submit" class="vitrine-aplicar">Aplicar</button></div>';
    document.body.appendChild(painel);

    painel.addEventListener('submit', function (e) {
        e.preventDefault();
        var nome = painel.nome.value.trim() || NOME_DEMO;
        var email = painel.email.value.trim() || EMAIL_DEMO;
        aplicarIdentidade(nome, email);
        gravar('localStorage', 'stitch-vitrine-nome', nome === NOME_DEMO ? null : nome);
        gravar('localStorage', 'stitch-vitrine-email', email === EMAIL_DEMO ? null : email);
        painel.hidden = true;
    });

    var sair = document.createElement('button');
    sair.type = 'button';
    sair.className = 'vitrine-sair-foto';
    sair.setAttribute('aria-label', 'Sair do modo foto');
    sair.title = 'Sair do modo foto';
    sair.innerHTML = CAMERA_SAIR;
    document.body.appendChild(sair);

    var recadoTimer;
    function recado(texto) {
        var r = document.createElement('div');
        r.className = 'vitrine-recado';
        r.setAttribute('role', 'status');
        r.textContent = texto;
        document.body.appendChild(r);
        clearTimeout(recadoTimer);
        recadoTimer = setTimeout(function () {
            r.classList.add('vitrine-recado--sumindo');
            setTimeout(function () { r.remove(); }, 600);
        }, 2200);
    }
    function modoFoto(ligar, avisarAoLigar) {
        raiz.classList.toggle('vitrine-modo-foto', ligar);
        gravar('sessionStorage', 'stitch-vitrine-foto', ligar ? 'sim' : null);
        sair.classList.remove('vitrine-sair-foto--visivel');
        if (ligar && avisarAoLigar) recado('Modo foto. Para sair: Esc ou o canto inferior direito.');
    }

    document.addEventListener('click', function (e) {
        var botao = e.target.closest('[data-vitrine]');
        if (!botao) return;
        var acao = botao.getAttribute('data-vitrine');
        if (acao === 'foto') {
            painel.hidden = true;
            modoFoto(true, true);
        } else if (acao === 'nomes') {
            painel.nome.value = atual.nome;
            painel.email.value = atual.email;
            painel.hidden = !painel.hidden;
            if (!painel.hidden) painel.nome.focus();
        } else if (acao === 'restaurar') {
            painel.nome.value = NOME_DEMO;
            painel.email.value = EMAIL_DEMO;
        }
    });

    sair.addEventListener('click', function () {
        if (window.matchMedia('(hover: none)').matches && !sair.classList.contains('vitrine-sair-foto--visivel')) {
            sair.classList.add('vitrine-sair-foto--visivel');
            setTimeout(function () { sair.classList.remove('vitrine-sair-foto--visivel'); }, 3000);
            return;
        }
        modoFoto(false);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && raiz.classList.contains('vitrine-modo-foto')) modoFoto(false);
    });

    if (ler('sessionStorage', 'stitch-vitrine-foto') === 'sim') modoFoto(true, false);
})();
