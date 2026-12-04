/* ==========================================================
   NATAL.JS – toques de Natal da GraVit Tech
   Liga sozinho em dezembro e até 6 de janeiro.
   Para testar fora da época, abra a página com ?natal=1 no final do endereço
   (e ?natal=0 para ver o site sem o tema).
   ========================================================== */
(function () {
  var hoje = new Date();
  var param = new URLSearchParams(window.location.search).get('natal');
  var naEpoca = hoje.getMonth() === 11 || (hoje.getMonth() === 0 && hoje.getDate() <= 6);
  var ativo = param === '1' ? true : (param === '0' ? false : naEpoca);
  if (!ativo) return;

  document.documentElement.classList.add('natal');

  function pronto(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  pronto(function () {
    var body = document.body;
    var header = document.querySelector('.site-header');

    /* ---------- Faixa de boas festas (depois do link "Pular para o conteúdo") ---------- */
    var faixa = document.createElement('aside');
    faixa.className = 'natal-faixa';
    faixa.setAttribute('aria-label', 'Mensagem de Natal');
    faixa.innerHTML = '<p><span aria-hidden="true">🎄</span> Boas festas! A GraVit Tech deseja a você e à sua empresa um Feliz Natal e um próspero Ano Novo. <span aria-hidden="true">🎁</span></p>';
    if (header) body.insertBefore(faixa, header);
    else body.insertBefore(faixa, body.firstChild);

    /* ---------- Pisca-pisca embaixo do cabeçalho ---------- */
    if (header) {
      var luzes = document.createElement('div');
      luzes.className = 'natal-luzes';
      luzes.setAttribute('aria-hidden', 'true');
      header.parentNode.insertBefore(luzes, header.nextSibling);
    }

    /* ---------- Mensagem no rodapé ---------- */
    var direitos = document.querySelector('.direitos');
    if (direitos) {
      var ano = hoje.getMonth() === 11 ? hoje.getFullYear() + 1 : hoje.getFullYear();
      var msg = document.createElement('p');
      msg.className = 'container natal-rodape';
      msg.innerHTML = 'Feliz Natal e um ' + ano + ' cheio de conquistas! <span aria-hidden="true">🎄</span>';
      direitos.parentNode.insertBefore(msg, direitos);
    }

    /* ---------- Gorro nas fotos redondas (página Sobre) ---------- */
    document.querySelectorAll('.foto-pessoa').forEach(function (foto) {
      if (foto.parentNode.classList.contains('natal-foto')) return;
      var caixa = document.createElement('span');
      caixa.className = 'natal-foto';
      foto.parentNode.insertBefore(caixa, foto);
      caixa.appendChild(foto);
    });

    /* ---------- Logo grande do início com gorro ---------- */
    var banner = document.querySelector('.hero-logo');
    if (banner) {
      var original = banner.getAttribute('src');
      banner.onerror = function () { banner.onerror = null; banner.setAttribute('src', original); };
      banner.setAttribute('src', 'img/logo-gravit-banner-natal.jpg');
    }
  });
})();
