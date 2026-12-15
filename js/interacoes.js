/* ==========================================================
   INTERACOES.JS | vitrine de projetos (home) e carrossel (Projetos)
   Não depende do GSAP. Quem pediu "reduzir movimento" recebe a
   troca instantânea, sem as transições.
   ========================================================== */
(function () {
  'use strict';

  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Vitrine de projetos ---------- */
  var abas = Array.prototype.slice.call(document.querySelectorAll('.vitrine-abas a'));
  var painel = document.getElementById('painel-vitrine');

  if (abas.length && painel) {
    var lista = abas[0].closest('ul');
    var midia = painel.querySelector('.vitrine-midia');
    var tag = painel.querySelector('.vitrine-tag');
    var titulo = painel.querySelector('.vitrine-titulo > span');
    var desc = painel.querySelector('.vitrine-desc');
    var link = painel.querySelector('.vitrine-link');
    var atual = 0;
    var ocupado = false;

    // Sem JavaScript as abas são links normais para cada projeto. Aqui elas viram abas.
    lista.setAttribute('role', 'tablist');
    lista.removeAttribute('aria-label');
    lista.setAttribute('aria-label', 'Projetos');
    painel.setAttribute('role', 'tabpanel');
    painel.setAttribute('aria-live', 'polite');

    abas.forEach(function (a, i) {
      a.parentNode.setAttribute('role', 'presentation');
      a.setAttribute('role', 'tab');
      a.id = 'aba-vitrine-' + i;
      a.setAttribute('aria-controls', 'painel-vitrine');
      a.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      a.setAttribute('tabindex', i === 0 ? '0' : '-1');
    });
    painel.setAttribute('aria-labelledby', 'aba-vitrine-0');

    var grande = function () { return window.matchMedia('(min-width: 56rem)').matches; };

    function criarCamada(d) {
      var camada = document.createElement('div');
      camada.className = 'vitrine-camada';
      camada.style.setProperty('--cor', d.cor);
      var img = document.createElement('img');
      img.src = d.img; img.alt = d.alt; img.width = 600; img.height = 400;
      camada.appendChild(img);
      return camada;
    }

    function trocar(i, moverFoco) {
      if (i === atual || ocupado) return;
      var a = abas[i];
      var d = { tag: a.dataset.tag, titulo: a.dataset.titulo, desc: a.dataset.desc,
                cor: a.dataset.cor, img: a.dataset.img, alt: a.dataset.alt, href: a.getAttribute('href') };

      abas.forEach(function (x, k) {
        x.setAttribute('aria-selected', k === i ? 'true' : 'false');
        x.setAttribute('tabindex', k === i ? '0' : '-1');
      });
      painel.setAttribute('aria-labelledby', a.id);
      if (moverFoco) a.focus();
      atual = i;

      var nova = criarCamada(d);
      var antigas = Array.prototype.slice.call(midia.querySelectorAll('.vitrine-camada'));
      midia.style.setProperty('--cor', d.cor);
      midia.appendChild(nova);

      function atualizarTexto() {
        tag.textContent = d.tag;
        titulo.textContent = d.titulo;
        desc.textContent = d.desc;
        link.setAttribute('href', d.href);
        link.firstChild.textContent = 'Ver projeto';
      }

      if (semMovimento || !nova.animate) {
        antigas.forEach(function (c) { c.remove(); });
        atualizarTexto();
        return;
      }

      ocupado = true;
      // A nova imagem se abre em círculo a partir do lado da aba escolhida
      var origem = grande() ? '0% 50%' : '50% 0%';
      var onda = nova.animate(
        [{ clipPath: 'circle(0% at ' + origem + ')' }, { clipPath: 'circle(150% at ' + origem + ')' }],
        { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' }
      );
      onda.onfinish = function () {
        antigas.forEach(function (c) { c.remove(); });
        nova.style.clipPath = 'none';
        onda.cancel();
        ocupado = false;
      };

      // Texto: o título sobe de dentro da máscara, o resto aparece logo depois
      titulo.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(110%)' }],
        { duration: 220, easing: 'ease-in', fill: 'both' }).onfinish = function () {
        atualizarTexto();
        titulo.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
          { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' });
      };
      [tag, desc, link].forEach(function (el, k) {
        el.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(8px)' }],
          { duration: 200, fill: 'both' }).onfinish = function () {
          el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 520, delay: 120 + k * 90, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' });
        };
      });
    }

    abas.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        trocar(i, false);
      });
      // Setas do teclado navegam entre as abas
      a.addEventListener('keydown', function (e) {
        var prox = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') prox = (i + 1) % abas.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prox = (i - 1 + abas.length) % abas.length;
        if (e.key === 'Home') prox = 0;
        if (e.key === 'End') prox = abas.length - 1;
        if (prox !== null) { e.preventDefault(); trocar(prox, true); }
      });
    });
  }

  /* ---------- Galerias: cada moldura assume a proporção da própria imagem ---------- */
  // Assim telas de celular (em pé) e de computador (deitadas) aparecem inteiras, sem sobras exageradas.
  var fotos = Array.prototype.slice.call(document.querySelectorAll('.galeria .moldura img'));
  if (fotos.length) {
    var temporizador = null;
    var ajustar = function (img) {
      if (!img.naturalWidth || !img.naturalHeight) return;
      var razao = Math.min(1.8, Math.max(0.6, img.naturalWidth / img.naturalHeight));
      img.parentNode.style.aspectRatio = razao.toFixed(3);
      if (window.ScrollTrigger) {
        window.clearTimeout(temporizador);
        temporizador = window.setTimeout(function () { window.ScrollTrigger.refresh(); }, 200);
      }
    };
    fotos.forEach(function (img) {
      if (img.complete) ajustar(img);
      else img.addEventListener('load', function () { ajustar(img); });
    });
  }

  /* ---------- Carrossel de projetos no celular: o card do centro cresce ---------- */
  var trilho = document.querySelector('.carrossel');
  if (trilho && !semMovimento) {
    var esperando = false;
    var atualizar = function () {
      esperando = false;
      if (!window.matchMedia('(max-width: 47.99rem)').matches) {
        Array.prototype.forEach.call(trilho.children, function (li) {
          li.style.removeProperty('--esc'); li.style.removeProperty('--op');
        });
        return;
      }
      var centro = trilho.getBoundingClientRect().left + trilho.clientWidth / 2;
      Array.prototype.forEach.call(trilho.children, function (li) {
        var r = li.getBoundingClientRect();
        var dist = Math.min(1, Math.abs(r.left + r.width / 2 - centro) / (r.width * 0.9));
        li.style.setProperty('--esc', (1 - dist * 0.07).toFixed(3));
        li.style.setProperty('--op', (1 - dist * 0.35).toFixed(3));
      });
    };
    var pedir = function () {
      if (!esperando) { esperando = true; window.requestAnimationFrame(atualizar); }
    };
    trilho.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    atualizar();
  }
})();
