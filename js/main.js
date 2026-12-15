/* ==========================================================
   MAIN.JS | menu do celular (o formulário de contato fica em formulario.js)
   ========================================================== */

// Avisa o CSS que o JavaScript está funcionando
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Menu do celular ---------- */
  const botao = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu-principal');

  if (botao && menu) {
    const definir = (abrir) => {
      menu.classList.toggle('aberto', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
    };

    botao.addEventListener('click', () => {
      definir(botao.getAttribute('aria-expanded') !== 'true');
    });

    // A tecla Esc fecha o menu e devolve o foco ao botão
    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') {
        definir(false);
        botao.focus();
      }
    });
  }
});
