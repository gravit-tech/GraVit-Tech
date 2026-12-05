/* ==========================================================
   NATAL.JS – toques de Natal da GraVit Tech
   Liga sozinho em dezembro e até 6 de janeiro.
   Para testar fora da época, abra a página com ?natal=1 no final do endereço
   (e ?natal=0 para ver o site sem o tema).
   ========================================================== */
(function () {
  // Data de hoje, lida do relógio do aparelho do visitante.
  var hoje = new Date();
  // Lê o parâmetro ?natal= do endereço da página (usado para testes).
  var param = new URLSearchParams(window.location.search).get('natal');
  // getMonth() devolve 0 (janeiro) a 11 (dezembro). Está 'na época' em dezembro ou até 6 de janeiro.
  var naEpoca = hoje.getMonth() === 11 || (hoje.getMonth() === 0 && hoje.getDate() <= 6);
  // Operador ternário (condição ? se_sim : se_não): ?natal=1 força ligar, ?natal=0 força desligar, senão vale a época.
  var ativo = param === '1' ? true : (param === '0' ? false : naEpoca);
  // Se não for época de Natal, encerra: nada do tema é aplicado.
  if (!ativo) return;

  // Marca a tag <html> com a classe 'natal'. O natal.css usa isso para ativar seus estilos.
  document.documentElement.classList.add('natal');

  // Função auxiliar: executa 'fn' quando o HTML estiver pronto, mesmo que o script carregue antes ou depois dele.
  function pronto(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  // A partir daqui o HTML já existe e podemos mexer nele.
  pronto(function () {
    // Atalhos para elementos usados mais de uma vez.
    var body = document.body;
    var header = document.querySelector('.site-header');

    /* ---------- Faixa de boas festas (depois do link "Pular para o conteúdo") ---------- */
    // createElement cria um elemento novo na memória (ainda não aparece na página).
    var faixa = document.createElement('aside');
    // Define a classe CSS do elemento novo.
    faixa.className = 'natal-faixa';
    // Nome da região para leitores de tela.
    faixa.setAttribute('aria-label', 'Mensagem de Natal');
    // Conteúdo da faixa. aria-hidden='true' esconde os emojis dos leitores de tela.
    faixa.innerHTML = '<p><span aria-hidden="true">🎄</span> Boas festas! A GraVit Tech deseja a você e à sua empresa um Feliz Natal e um próspero Ano Novo. <span aria-hidden="true">🎁</span></p>';
    // insertBefore coloca a faixa ANTES do cabeçalho; se não houver cabeçalho, vai para o começo do body.
    if (header) body.insertBefore(faixa, header);
    else body.insertBefore(faixa, body.firstChild);

    /* ---------- Pisca-pisca embaixo do cabeçalho ---------- */
    // Se existir cabeçalho, cria o pisca-pisca logo depois dele.
    if (header) {
      // Cria a faixa do pisca-pisca (o CSS desenha as lâmpadas).
      var luzes = document.createElement('div');
      luzes.className = 'natal-luzes';
      // É só decoração: leitores de tela ignoram.
      luzes.setAttribute('aria-hidden', 'true');
      // Coloca as luzes logo DEPOIS do cabeçalho (nextSibling = próximo irmão).
      header.parentNode.insertBefore(luzes, header.nextSibling);
    }

    /* ---------- Mensagem no rodapé ---------- */
    // Linha de direitos autorais do rodapé.
    var direitos = document.querySelector('.direitos');
    if (direitos) {
      // Em dezembro mostra o ano que vem; em janeiro, o ano atual.
      var ano = hoje.getMonth() === 11 ? hoje.getFullYear() + 1 : hoje.getFullYear();
      // Cria o parágrafo da mensagem de Natal.
      var msg = document.createElement('p');
      msg.className = 'container natal-rodape';
      msg.innerHTML = 'Feliz Natal e um ' + ano + ' cheio de conquistas! <span aria-hidden="true">🎄</span>';
      // Insere a mensagem antes da linha de direitos autorais.
      direitos.parentNode.insertBefore(msg, direitos);
    }

    /* ---------- Gorro nas fotos redondas (página Sobre) ---------- */
    // Para cada foto redonda: embrulha em um <span class='natal-foto'> para poder desenhar o gorro por cima (imagens não aceitam ::before no CSS).
    document.querySelectorAll('.foto-pessoa').forEach(function (foto) {
      // Evita embrulhar a mesma foto duas vezes.
      if (foto.parentNode.classList.contains('natal-foto')) return;
      // Cria a caixa que vai envolver a foto.
      var caixa = document.createElement('span');
      caixa.className = 'natal-foto';
      // Coloca a caixa no lugar onde a foto está...
      foto.parentNode.insertBefore(caixa, foto);
      // ...e move a foto para dentro da caixa.
      caixa.appendChild(foto);
    });

    /* ---------- Logos pequenos (cabeçalho e rodapé) e ícone da aba, com gorro ---------- */
    // Para cada logo pequeno (cabeçalho e rodapé): troca pela versão com gorro.
    document.querySelectorAll('.logo-img').forEach(function (img) {
      // Guarda o endereço do logo normal.
      var padrao = img.getAttribute('src');
      // Se o logo de Natal não carregar, volta para o normal.
      img.onerror = function () { img.onerror = null; img.setAttribute('src', padrao); };
      // Troca pelo logo com gorro (o gorro já está desenhado dentro do arquivo SVG).
      img.setAttribute('src', 'img/logo-gravit-natal.svg');
    });
    // Ícone da aba do navegador (favicon).
    var icone = document.querySelector('link[rel="icon"]');
    // Troca o ícone da aba pelo logo com gorro.
    if (icone) icone.setAttribute('href', 'img/logo-gravit-natal.svg');

    /* ---------- Logo grande do início com gorro ---------- */
    // Logo grande da página inicial (só existe lá).
    var banner = document.querySelector('.hero-logo');
    if (banner) {
      // Guarda o endereço da imagem original.
      var original = banner.getAttribute('src');
      // Se a imagem de Natal não carregar (erro), volta para a original.
      banner.onerror = function () { banner.onerror = null; banner.setAttribute('src', original); };
      // Troca a imagem pelo logo com gorro de Papai Noel.
      banner.setAttribute('src', 'img/logo-gravit-banner-natal.jpg');
    }
  });
})();
