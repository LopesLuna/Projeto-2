(function () {
    var AVISO_CONTA = 'Esta é uma vitrine: entrar, criar conta, enviar e salvar estão desativados.';
    var AVISO_RELATORIO = 'Esta é uma vitrine: o PDF foi gerado, mas os relatórios não são salvos.';

    function avisar(texto) {
        if (window.Stitch && window.Stitch.aviso) window.Stitch.aviso(texto, 'info');
        else window.alert(texto);
    }

    window.addEventListener('submit', function (e) {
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
})();
