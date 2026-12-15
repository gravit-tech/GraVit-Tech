/* ==========================================================
   ANIMACOES.JS | animações de rolagem da GraVit Tech
   Usa GSAP + ScrollTrigger (arquivos em js/vendor/, hospedados aqui mesmo).
   Para desligar tudo: tire as 3 linhas de <script> e o <link> do animacoes.css
   dos arquivos .html. O site continua funcionando normalmente.
   ========================================================== */
(function () {
  'use strict';

  var html = document.documentElement;

  /* ---------- 1. Cabeçalho: some ao rolar para baixo, volta ao rolar para cima ---------- */
  // Funciona sem GSAP, mas respeita quem pediu "reduzir movimento".
  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');
  if (header && !semMovimento) {
    var ultimoY = window.scrollY;
    var esperando = false;
    window.addEventListener('scroll', function () {
      if (esperando) return;
      esperando = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY;
        var menuAberto = header.querySelector('.menu.aberto');
        if (y < 120 || menuAberto || header.contains(document.activeElement)) {
          header.classList.remove('oculto');
        } else if (y > ultimoY + 6) {
          header.classList.add('oculto');      // rolando para baixo
        } else if (y < ultimoY - 6) {
          header.classList.remove('oculto');   // rolando para cima
        }
        ultimoY = y;
        esperando = false;
      });
    }, { passive: true });
  }

  /* ---------- 2. O resto só roda com GSAP carregado e movimento permitido ---------- */
  if (!html.classList.contains('anim') || !window.gsap || !window.ScrollTrigger) {
    html.classList.remove('anim'); // garante que nada fique escondido
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  var CENAS_GRANDES = '(min-width: 56rem) and (min-height: 560px)'; // igual ao animacoes.css

  /* ---------- Utilitário: divide um título em palavras com máscara ---------- */
  function dividirPalavras(el) {
    var internos = [];
    function percorrer(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
        if (filho.nodeType === 3) {
          var partes = filho.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          partes.forEach(function (parte) {
            if (!parte) return;
            if (/^\s+$/.test(parte)) {
              frag.appendChild(document.createTextNode(parte));
            } else {
              var externo = document.createElement('span');
              externo.className = 'palavra';
              var interno = document.createElement('span');
              interno.className = 'palavra-i';
              interno.textContent = parte;
              externo.appendChild(interno);
              frag.appendChild(externo);
              internos.push(interno);
            }
          });
          no.replaceChild(frag, filho);
        } else if (filho.nodeType === 1 && filho.tagName !== 'BR') {
          percorrer(filho);
        }
      });
    }
    percorrer(el);
    gsap.set(internos, { yPercent: 115 });
    el.classList.add('dividido'); // o CSS mostra o título agora (as palavras estão escondidas pela máscara)
    return internos;
  }

  // Divide em palavras sem máscara (usado no texto que se preenche ao rolar)
  function palavrasSimples(el) {
    var lista = [];
    function percorrer(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
        if (filho.nodeType === 3) {
          var frag = document.createDocumentFragment();
          filho.textContent.split(/(\s+)/).forEach(function (parte) {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(parte)); return; }
            var s = document.createElement('span');
            s.className = 'pf';
            s.textContent = parte;
            frag.appendChild(s);
            lista.push(s);
          });
          no.replaceChild(frag, filho);
        } else if (filho.nodeType === 1 && filho.tagName !== 'BR') {
          percorrer(filho);
        }
      });
    }
    percorrer(el);
    return lista;
  }

  function mostrarPalavras(palavras, extra) {
    return gsap.to(palavras, Object.assign({
      yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06
    }, extra || {}));
  }

  /* ---------- 3. Divide todos os títulos de uma vez ---------- */
  var titulos = Array.prototype.slice.call(
    document.querySelectorAll('main h1, main h2:not(.sr-only)')
  );
  var palavrasDe = new Map();
  titulos.forEach(function (t) {
    if (t.closest('.texto-legal')) return;     // páginas legais ficam sem animação nos títulos
    palavrasDe.set(t, dividirPalavras(t));
  });

  /* ---------- 4. Entrada da página (acontece uma vez, ao carregar) ---------- */
  var topo = document.querySelector('.topo-pagina');
  var heroTexto = document.querySelector('.hero-texto');

  if (topo) {
    var h1 = topo.querySelector('h1');
    var entrada = gsap.timeline({ delay: 0.1 });
    if (h1 && palavrasDe.has(h1)) entrada.add(mostrarPalavras(palavrasDe.get(h1)));
    entrada.to(topo.querySelectorAll('.voltar-topo, .migalhas, .tag'), { opacity: 1, duration: 0.5 }, 0.05);
    entrada.fromTo(topo.querySelector('.lead'),
      { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.45);
  }

  if (heroTexto) {
    var h1h = heroTexto.querySelector('h1');
    var abertura = gsap.timeline({ delay: 0.1 });
    abertura.add(mostrarPalavras(palavrasDe.get(h1h), { stagger: 0.07 }));
    abertura.fromTo(heroTexto.querySelectorAll('.lead, .acoes, .prova'),
      { opacity: 0, y: 26 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.5);
    var visual = document.querySelector('.hero-visual');
    var painel = document.querySelector('.cena-painel');
    if (visual) {
      abertura.fromTo(visual, { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 0.3);
    }
    if (painel) abertura.fromTo(painel, { opacity: 0 }, { opacity: 1, duration: 1 }, 0.3);
  }

  /* ---------- 5. Revelações ao rolar (valem para todos os tamanhos de tela) ---------- */
  // Títulos de seção: palavras sobem quando entram na tela
  titulos.forEach(function (t) {
    if (t.closest('.topo-pagina') || t.closest('.hero-texto') || !palavrasDe.has(t)) return;
    ScrollTrigger.create({
      trigger: t, start: 'top 90%', once: true,
      onEnter: function () { mostrarPalavras(palavrasDe.get(t), { duration: 0.8, stagger: 0.05 }); }
    });
  });

  // Ajuda: revela um grupo de elementos em sequência quando o primeiro entra na tela
  function grupo(seletor, de, para, opcoes) {
    var itens = gsap.utils.toArray(seletor);
    if (!itens.length) return;
    gsap.set(itens, de);
    ScrollTrigger.batch(itens, Object.assign({
      start: 'top 90%', once: true,
      onEnter: function (lote) {
        gsap.to(lote, Object.assign({ stagger: 0.12, duration: 0.8, ease: 'power3.out', overwrite: true }, para));
      }
    }, opcoes || {}));
  }

  // clearProps devolve o controle do transform ao CSS, para a animação do mouse nos cards funcionar depois
  grupo('main .grade > li.card, main .contatos > li', { opacity: 0, y: 40 }, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
  grupo('.passos li', { opacity: 0, y: 50 }, { opacity: 1, y: 0, stagger: 0.15 });
  grupo('.incluso li', { opacity: 0, x: -24 }, { opacity: 1, x: 0, stagger: 0.09, duration: 0.6 });
  grupo('details', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.6 });
  grupo('.formulario', { opacity: 0, y: 30 }, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
  grupo('.painel-link, .incluso', { opacity: 0, y: 30 }, { opacity: 1, y: 0 });

  // Imagens que se revelam por máscara, de baixo para cima (a imagem inteira, sem zoom nem corte)
  var imagens = gsap.utils.toArray('.card-projeto .moldura, .galeria .moldura');
  if (imagens.length) {
    gsap.set(imagens, { clipPath: 'inset(100% 0% 0% 0%)' });
    ScrollTrigger.batch(imagens, {
      start: 'top 92%', once: true,
      onEnter: function (lote) {
        gsap.to(lote, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', stagger: 0.15, overwrite: true });
      }
    });
  }

  // Vídeo do projeto
  var video = document.querySelector('.video-projeto video');
  if (video) {
    gsap.set(video, { clipPath: 'inset(0% 18% 0% 18% round 6px)', opacity: 0.4 });
    ScrollTrigger.create({
      trigger: video, start: 'top 85%', once: true,
      onEnter: function () {
        gsap.to(video, { clipPath: 'inset(0% 0% 0% 0% round 6px)', opacity: 1, duration: 1.1, ease: 'power3.inOut' });
      }
    });
  }

  // Fotos redondas da dupla: abrem como um círculo
  var fotos = gsap.utils.toArray('.pessoa .foto-pessoa');
  if (fotos.length) {
    gsap.set(fotos, { clipPath: 'circle(0% at 50% 50%)' });
    ScrollTrigger.batch(fotos, {
      start: 'top 90%', once: true,
      onEnter: function (lote) {
        gsap.to(lote, { clipPath: 'circle(72% at 50% 50%)', duration: 1.1, ease: 'power3.inOut', stagger: 0.2, overwrite: true });
      }
    });
  }

  // Bloco de chamada (CTA): o painel se abre a partir do centro
  gsap.utils.toArray('.cta').forEach(function (cta) {
    gsap.set(cta, { clipPath: 'inset(14% 10% 14% 10% round 8px)', opacity: 0.2 });
    ScrollTrigger.create({
      trigger: cta, start: 'top 88%', once: true,
      onEnter: function () {
        gsap.to(cta, { clipPath: 'inset(0% 0% 0% 0% round 8px)', opacity: 1, duration: 1.1, ease: 'power3.inOut' });
      }
    });
  });

  // Texto que se preenche palavra por palavra conforme você lê (todos os tamanhos)
  function preencher(el, corInicial, corFinal) {
    var palavras = palavrasSimples(el);
    if (!palavras.length) return;
    gsap.fromTo(palavras, { color: corInicial }, {
      color: corFinal, ease: 'none', stagger: 0.12, duration: 0.4,
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 55%', scrub: true }
    });
  }
  gsap.utils.toArray('.frase-fill').forEach(function (el) {
    preencher(el, 'rgba(255,255,255,0.3)', '#FFFFFF');
  });
  gsap.utils.toArray('#titulo-historia ~ p, #titulo-sobre + p').forEach(function (el) {
    preencher(el, '#4A5368', '#F5F7FF');
  });

  // Trilha do processo: a linha se desenha e os marcadores acendem conforme você rola
  var passos = document.querySelector('.passos');
  if (passos) {
    var etapas = Array.prototype.slice.call(passos.children);
    ScrollTrigger.create({
      trigger: passos, start: 'top 80%', end: 'bottom 60%', scrub: true,
      onUpdate: function (self) {
        passos.style.setProperty('--prog', self.progress.toFixed(3));
        etapas.forEach(function (li, i) {
          li.classList.toggle('ativo', self.progress >= i / etapas.length + 0.03);
        });
      }
    });
  }

  // Marca gigante do rodapé sobe e se revela quando o fim da página chega
  var marcaGigante = document.querySelector('.rodape-gigante span');
  if (marcaGigante) {
    gsap.fromTo(marcaGigante, { yPercent: 75 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true }
    });
  }

  /* ---------- 6. Cenas grandes (só computador) ---------- */
  var mm = gsap.matchMedia();

  mm.add(CENAS_GRANDES, function () {

    /* ----- 6a. Abertura: o círculo do logo se expande e cobre a tela ----- */
    var cena = document.querySelector('.cena');
    if (cena) {
      var palco = cena.querySelector('.cena-palco');
      var painelEl = cena.querySelector('.cena-painel');
      var visualEl = cena.querySelector('.hero-visual');
      var textoEl = cena.querySelector('.hero-texto');
      var linhas = cena.querySelectorAll('.cena-frase .linha > span');
      var frase = cena.querySelector('.cena-frase');
      // Estado inicial garantido: frase escondida até a cena chegar nela
      gsap.set(linhas, { yPercent: 115 });
      gsap.set(frase, { autoAlpha: 0 });

      // Posição do centro do círculo do logo, relativa ao palco
      var medir = function () {
        var x = 0, y = 0, no = visualEl;
        while (no && no !== palco) { x += no.offsetLeft; y += no.offsetTop; no = no.offsetParent; }
        var r0 = visualEl.offsetWidth / 2 + 3; // 3px a mais: aparece um anel da cor do disco
        return {
          cx: x + visualEl.offsetWidth / 2,
          cy: y + visualEl.offsetHeight / 2,
          r0: r0,
          rf: Math.hypot(palco.offsetWidth, palco.offsetHeight)
        };
      };

      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: cena, start: 'top top', end: 'bottom bottom',
          scrub: 0.6, invalidateOnRefresh: true
        }
      });

      tl.fromTo(painelEl,
          { clipPath: function () { var m = medir(); return 'circle(' + m.r0 + 'px at ' + m.cx + 'px ' + m.cy + 'px)'; } },
          { clipPath: function () { var m = medir(); return 'circle(' + m.rf + 'px at ' + m.cx + 'px ' + m.cy + 'px)'; },
            ease: 'power2.in', duration: 0.45 }, 0)
        .to(textoEl, { autoAlpha: 0, y: -70, duration: 0.25 }, 0)
        .to(visualEl, { autoAlpha: 0, scale: 1.25, duration: 0.2 }, 0.25)
        .set(frase, { autoAlpha: 1 }, 0.44)
        .fromTo(linhas, { yPercent: 115 },
          { yPercent: 0, ease: 'power3.out', stagger: 0.06, duration: 0.13, immediateRender: false }, 0.45)
        .set({}, {}, 1); // fixa a duração total em 1

      // Quando a cena sai de uso (tela mudou de tamanho), o gsap devolve tudo ao normal
    }

    /* ----- 6b. Serviços: as cartas sobem e se empilham ----- */
    var pilha = document.querySelector('.pilha');
    if (pilha) {
      var cartas = gsap.utils.toArray(pilha.querySelectorAll('.carta'));
      var giroInicial = [-10, 9, -8];
      var giroFinal = [-3, 2.5, -1.5];

      var tlp = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: pilha, start: 'top top', end: 'bottom bottom',
          scrub: 0.6, invalidateOnRefresh: true
        }
      });

      cartas.forEach(function (carta, i) {
        tlp.fromTo(carta,
          { y: function () { return window.innerHeight * 1.15; }, rotation: giroInicial[i] || 0 },
          { y: 0, rotation: giroFinal[i] || 0, ease: 'power3.out', duration: 1 },
          0.2 + i * 1.05);
      });
      tlp.set({}, {}, 3.7); // um respiro no final, com as cartas empilhadas
    }

    /* ----- 6b2. Galeria: colunas se movem em velocidades diferentes ----- */
    gsap.utils.toArray('.galeria li').forEach(function (li, i) {
      gsap.fromTo(li, { y: i % 2 === 0 ? 40 : -40 }, {
        y: i % 2 === 0 ? -40 : 40, ease: 'none',
        scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

   
  });

  /* ---------- 6d. Celular e tablet: animações pensadas para o toque ---------- */
  mm.add('(max-width: 55.99rem)', function () {

    // Cartas de serviço: cada carta que chega faz a anterior encolher, como uma pilha de cartões
    var cartasM = gsap.utils.toArray('.pilha .carta');
    cartasM.forEach(function (carta, i) {
      if (i === cartasM.length - 1) return;
      gsap.to(carta, {
        scale: 0.93, opacity: 0.75, ease: 'none',
        scrollTrigger: { trigger: cartasM[i + 1], start: 'top 80%', end: 'top 15%', scrub: true }
      });
    });

    // Imagem do início ganha profundidade ao rolar
    var logoHero = document.querySelector('.hero-visual .hero-logo');
    if (logoHero) {
      gsap.to(logoHero, {
        scale: 1.12, yPercent: -4, ease: 'none',
        scrollTrigger: { trigger: '.cena', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  });

  // Tudo posicionado: agora a seta, a frase e as cartas podem aparecer (evita o flash ao carregar)
  html.classList.add('anim-pronto');

  /* ---------- 7. Recalcula posições depois que fontes e imagens carregam ---------- */
  var recalcular = function () { ScrollTrigger.refresh(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(recalcular);

  // Links com âncora (ex.: projetos.html#lista-projetos): depois que as posições foram recalculadas,
  // garante que a página termine exatamente no ponto pedido, sem depender da ordem de carregamento.
  var irParaAncora = function () {
    var hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    var alvo = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!alvo) return;
    var margem = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    var distancia = alvo.getBoundingClientRect().top - margem;
    if (Math.abs(distancia) > 4) {
      var anterior = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto'; // salto direto, sem rolagem suave
      window.scrollTo(0, window.scrollY + distancia);
      html.style.scrollBehavior = anterior;
    }
  };

  window.addEventListener('load', function () {
    recalcular();
    irParaAncora();
  });
})();
