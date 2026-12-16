// PREENCHER: WhatsApp da WC com 55 + DDD + número, só dígitos. Vazio = os botões só levam à seção de contato.
const WHATSAPP = '';
const MENSAGEM = 'Olá! Vi o site da WC Soluções e quero agendar uma demonstração.';

if (WHATSAPP) document.querySelectorAll('[data-zap]').forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAGEM)}`;
  a.target = '_blank'; a.rel = 'noopener';
});

const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* título: letras subindo, como nos vídeos (o h1 tem aria-label) */
let n = 0;
document.querySelectorAll('.hero .ln').forEach(ln => {
  ln.ariaHidden = 'true';
  [...ln.childNodes].forEach(no => {
    const letras = no.nodeType === 3 ? [...no.data].map(c => { const s = document.createElement('span'); s.textContent = c; return s; }) : [no];
    letras.forEach(s => { s.classList.add('l'); s.style.setProperty('--i', n++); });
    no.replaceWith(...letras);
  });
});

/* demonstração do Pix */
const pix = document.getElementById('pix'), cartao = pix.closest('.cartao'), aviso = document.getElementById('aviso');
const espera = ms => new Promise(r => setTimeout(r, ms));
pix.addEventListener('click', async () => {
  if (pix.ariaDisabled === 'true') return;
  if (cartao.classList.contains('pago')) {
    cartao.classList.remove('pago'); aviso.classList.remove('on'); aviso.textContent = ''; pix.textContent = 'Gerar Pix';
    return;
  }
  pix.ariaDisabled = 'true'; pix.textContent = 'Conferindo no banco'; cartao.classList.add('pagando');
  await espera(1700);
  cartao.classList.replace('pagando', 'pago'); pix.textContent = 'Pago ✓';
  await espera(450);
  aviso.innerHTML = '<b>NFC-e autorizada</b>Pedido #2381 foi para a separação'; aviso.classList.add('on');
  await espera(2600);
  pix.textContent = 'Ver de novo'; pix.ariaDisabled = 'false';
});

/* conversa entra quando aparece na tela */
const chat = document.getElementById('chat');
if (!parado) {
  chat.classList.add('espera');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { chat.classList.replace('espera', 'toca'); o.disconnect(); } }, { threshold: .35 }).observe(chat);
}

/* campo de cubos da cena "Um sistema só"; sobe perto do mouse */
const cv = document.getElementById('cubos'), g = cv.getContext('2d');
const CORES = [[47, 71, 255], [52, 97, 255], [110, 139, 255], [255, 90, 31], [237, 235, 228]];
const N = 13, LADO = 86, MEIO = (N - 1) / 2;
let mx = -1e4, my = -1e4, visivel = true, rodando = false;
const mola = t => t <= 0 ? 0 : 1 - Math.exp(-6 * t) * (Math.cos(8 * t) + .75 * Math.sin(8 * t));

function desenha(t) {
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const giro = -.35 + .3 * Math.sin(t * .18), tomba = .82;
  const cy = Math.cos(giro), sy = Math.sin(giro), ct = Math.cos(tomba), st = Math.sin(tomba), zoom = Math.min(W / 1000, H / 560) * 1250;
  const proj = (x, y, z) => { const x1 = x * cy - z * sy, z1 = x * sy + z * cy, z2 = y * st + z1 * ct, f = zoom / (2300 + z2); return [W / 2 + x1 * f, H * .54 + (y * ct - z1 * st) * f, z2]; };
  const faces = [];
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const x = (a - MEIO) * LADO, z = (b - MEIO) * LADO, d = Math.hypot(a - MEIO, b - MEIO);
    const onda = Math.sin(d * .9 - t * 1.8) * .5 + .5, [px, py] = proj(x, 0, z);
    const perto = Math.exp(-((px - mx) ** 2 + (py - my) ** 2) / 5000);
    const h = (30 + onda * 150 + perto * 170) * mola(t - .2 - d * .06);
    if (h < 2) continue;
    const c = CORES[Math.min(4, Math.floor(onda * 4.99))], s = LADO * .42;
    const p = [[-s, 0, -s], [s, 0, -s], [s, 0, s], [-s, 0, s], [-s, -h, -s], [s, -h, -s], [s, -h, s], [-s, -h, s]].map(v => proj(x + v[0], v[1], z + v[2]));
    const prof = proj(x, -h / 2, z)[2];
    for (const [q, sombra] of [[[4, 5, 6, 7], 1], [[0, 1, 5, 4], .72], [[1, 2, 6, 5], .55], [[3, 0, 4, 7], .62]])
      faces.push({ z: prof + (sombra < 1), c, sombra, q: q.map(k => p[k]) });
  }
  faces.sort((u, v) => v.z - u.z);
  for (const f of faces) {
    g.fillStyle = `rgb(${f.c.map(v => v * f.sombra | 0)})`;
    g.beginPath(); f.q.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
  }
}
let t0;
function quadro(ms) {
  t0 ??= ms;
  desenha((ms - t0) / 1000);
  if (visivel) requestAnimationFrame(quadro); else rodando = false;
}
if (parado) { desenha(6); addEventListener('resize', () => desenha(6)); }
else {
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !rodando) { rodando = true; requestAnimationFrame(quadro); } }).observe(cv);
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  cv.addEventListener('pointerleave', () => { mx = my = -1e4; });
}
