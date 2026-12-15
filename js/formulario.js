/* ==========================================================
   FORMULARIO.JS | formulário de contato em etapas (uma pergunta por vez)
   No fim, monta a mensagem e abre o WhatsApp. Nada é enviado
   para servidor nenhum: o site não guarda o que a pessoa digita.
   Não depende do GSAP. Quem pediu "reduzir movimento" recebe a
   troca de etapa instantânea.
   ========================================================== */
(function () {
  'use strict';

  var form = document.getElementById('form-contato');
  if (!form) return;

  var etapas = Array.prototype.slice.call(form.querySelectorAll('.etapa'));
  var total = etapas.length;
  var contador = document.getElementById('assistente-contador');
  var barra = form.querySelector('.assistente-barra');
  var preenchimento = barra.querySelector('span');
  var btnVoltar = document.getElementById('assistente-voltar');
  var btnContinuar = document.getElementById('assistente-continuar');
  var aviso = document.getElementById('assistente-aviso');
  var anuncio = document.getElementById('assistente-anuncio');
  var detalhes = document.getElementById('detalhes');

  var final = document.getElementById('assistente-final');
  var finalTitulo = document.getElementById('final-titulo');
  var finalWhats = document.getElementById('final-whatsapp');
  var finalCopiar = document.getElementById('final-copiar');
  var finalRecomecar = document.getElementById('final-recomecar');
  var finalAviso = document.getElementById('final-aviso');

  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animando = false;
  var iniciado = false;
  var atual = 0;
  var ultimoTexto = '';
  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  /* ---------- Leitura das respostas ---------- */
  function marcados(nome) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + nome + '"]:checked'))
      .map(function (i) { return i.value; });
  }

  function respostas() {
    return {
      servicos: marcados('servico'),
      objetivo: marcados('objetivo')[0] || '',
      prazo: marcados('prazo')[0] || '',
      detalhes: detalhes.value.trim(),
      nome: document.getElementById('nome').value.trim(),
      email: document.getElementById('email').value.trim()
    };
  }

  /* ---------- Validação de cada etapa ---------- */
  function validar(i) {
    var r = respostas();
    if (i === 0 && r.servicos.length === 0) return 'Escolha pelo menos uma opção para continuar.';
    if (i === 1 && !r.objetivo) return 'Escolha uma opção para continuar.';
    if (i === 2 && !r.prazo) return 'Escolha uma opção para continuar.';
    if (i === 4) {
      if (r.nome.length < 2) return 'Informe seu nome (mínimo de 2 letras).';
      if (r.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) return 'Informe um e-mail válido, como nome@exemplo.com.';
    }
    return '';
  }

  function areaErro(i) { return document.getElementById('erro-etapa-' + (i + 1)); }

  function limparErro(i) {
    var el = areaErro(i);
    if (el) el.textContent = '';
    Array.prototype.forEach.call(etapas[i].querySelectorAll('[aria-invalid]'), function (c) {
      c.removeAttribute('aria-invalid');
    });
  }

  function mostrarErro(i, texto) {
    areaErro(i).textContent = texto;
    if (i === 4) {
      var r = respostas();
      var campo = r.nome.length < 2 ? document.getElementById('nome') : document.getElementById('email');
      campo.setAttribute('aria-invalid', 'true');
      campo.focus();
    }
  }

  etapas.forEach(function (etapa, i) {
    etapa.addEventListener('change', function () { limparErro(i); });
    etapa.addEventListener('input', function () { limparErro(i); atualizarBotao(); });
  });

  /* ---------- Interface: contador, barra, botões ---------- */
  function atualizarBotao() {
    if (atual === total - 1) {
      btnContinuar.textContent = 'Enviar pelo WhatsApp';
    } else if (atual === 3 && detalhes.value.trim() === '') {
      btnContinuar.textContent = 'Pular';   // etapa opcional e vazia
    } else {
      btnContinuar.textContent = 'Continuar';
    }
  }

  function atualizarInterface() {
    contador.textContent = (atual + 1) + ' / ' + total;
    barra.setAttribute('aria-valuenow', String(atual + 1));
    preenchimento.style.width = ((atual + 1) / total * 100) + '%';
    btnVoltar.hidden = atual === 0;
    aviso.hidden = atual !== total - 1;
    atualizarBotao();
    var titulo = etapas[atual].querySelector('.etapa-titulo');
    if (iniciado) anuncio.textContent = 'Etapa ' + (atual + 1) + ' de ' + total + ': ' + titulo.textContent;
  }

  /* ---------- Troca de etapa, com animação ---------- */
  function irPara(i, direcao, semAnimacao) {
    if (animando || i < 0 || i >= total) return;

    function entrar() {
      etapas.forEach(function (e) {
        e.getAnimations().forEach(function (a) { a.cancel(); });
        e.hidden = e !== etapas[i];
      });
      atual = i;
      atualizarInterface();
      var nova = etapas[i];

      if (!semMovimento && !semAnimacao && nova.animate) {
        nova.animate(
          [{ opacity: 0, transform: 'translateX(' + (direcao * 28) + 'px)' }, { opacity: 1, transform: 'none' }],
          { duration: 380, easing: EASE }
        );
        Array.prototype.forEach.call(nova.querySelectorAll('.opcao'), function (op, k) {
          op.animate(
            [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
            { duration: 420, delay: 70 + k * 55, easing: EASE, fill: 'backwards' }
          );
        });
      }

      // Última etapa: já deixa o cursor no nome. As outras levam o foco ao título da pergunta.
      if (i === total - 1) document.getElementById('nome').focus({ preventScroll: true });
      else nova.querySelector('.etapa-titulo').focus({ preventScroll: true });
    }

    var saindo = etapas[atual];
    if (semMovimento || semAnimacao || !saindo.animate || saindo.hidden) { entrar(); return; }

    animando = true;
    saindo.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-direcao * 28) + 'px)' }],
      { duration: 180, easing: 'ease-in', fill: 'forwards' }
    ).onfinish = function () {
      animando = false;
      entrar();
    };
  }

  btnVoltar.addEventListener('click', function () { irPara(atual - 1, -1); });

  form.addEventListener('submit', function (evento) {
    evento.preventDefault();
    if (animando) return;
    var erro = validar(atual);
    if (erro) { mostrarErro(atual, erro); return; }
    if (atual < total - 1) irPara(atual + 1, 1);
    else enviar();
  });

  /* ---------- Envio: monta a mensagem e abre o WhatsApp ---------- */
  function montarTexto(r) {
    var linhas = [
      'Olá! Meu nome é ' + r.nome + '.',
      'Preciso de ajuda com: ' + r.servicos.join(', ') + '.',
      'Objetivo: ' + r.objetivo + '.',
      'Prazo: ' + r.prazo + '.'
    ];
    if (r.detalhes) linhas.push('', 'Detalhes: ' + r.detalhes);
    if (r.email) linhas.push('', 'Meu e-mail: ' + r.email);
    return linhas.join('\n');
  }

  function enviar() {
    var r = respostas();
    ultimoTexto = montarTexto(r);
    var endereco = 'https://wa.me/' + form.dataset.whatsapp + '?text=' + encodeURIComponent(ultimoTexto);

    window.open(endereco, '_blank', 'noopener');

    // Link de reserva, caso o navegador bloqueie a abertura automática
    finalWhats.setAttribute('href', endereco);
    finalTitulo.textContent = 'Valeu, ' + r.nome.split(/\s+/)[0] + '.';
    finalAviso.textContent = '';
    finalCopiar.textContent = 'Copiar detalhes do pedido';

    form.hidden = true;
    final.hidden = false;
    if (!semMovimento && final.animate) {
      final.animate(
        [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
        { duration: 450, easing: EASE }
      );
    }
    finalTitulo.focus({ preventScroll: true });
  }

  /* ---------- Tela final: copiar, recomeçar ---------- */
  function copiado() {
    finalAviso.textContent = 'Detalhes copiados.';
    finalCopiar.textContent = 'Copiado';
    window.setTimeout(function () { finalCopiar.textContent = 'Copiar detalhes do pedido'; }, 2200);
  }

  function copiarSemApi() {
    var area = document.createElement('textarea');
    area.value = ultimoTexto;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(area);
    area.select();
    try {
      if (document.execCommand('copy')) copiado();
      else finalAviso.textContent = 'Não foi possível copiar automaticamente.';
    } catch (e) {
      finalAviso.textContent = 'Não foi possível copiar automaticamente.';
    }
    document.body.removeChild(area);
  }

  finalCopiar.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ultimoTexto).then(copiado, copiarSemApi);
    } else {
      copiarSemApi();
    }
  });

  finalRecomecar.addEventListener('click', function () {
    form.reset();
    etapas.forEach(function (e, i) { limparErro(i); });
    final.hidden = true;
    form.hidden = false;
    atual = 0;
    etapas.forEach(function (e, i) { e.hidden = i !== 0; });
    atualizarInterface();
    if (!semMovimento && form.animate) {
      form.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 400, easing: EASE });
    }
    etapas[0].querySelector('.etapa-titulo').focus({ preventScroll: true });
  });

  /* ---------- Estado inicial: só a primeira etapa aparece ---------- */
  etapas.forEach(function (e, i) { e.hidden = i !== 0; });
  atualizarInterface();
  iniciado = true;
})();
