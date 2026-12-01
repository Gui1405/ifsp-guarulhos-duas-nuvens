/* Raquel: a nuvem privada em pessoa. Um rack de servidores (o nome vem de "rack")
   com capacete de obra, porque ela monta a propria nuvem em casa.
   window.Personagens.raquel({ humor, tamanho, titulo }) devolve o SVG em texto.
   Humores: feliz, explicando, pensando, surpresa, preocupada, comemorando.
   Mesma familia do Zero e do Um (Bit a Bit): viewBox 120, bracos de traco, maos redondas,
   bochechas rosadas e destaque ambar. A animacao vem num <style> dentro do proprio SVG,
   entao ela funciona sozinha em qualquer pagina. */
(function () {
  'use strict';
  var P = window.Personagens = window.Personagens || {};

  var C = {
    corpo: '#3E4555', trilho: '#262B35', painel: '#F8F5EE', moldura: '#252A34',
    gaveta: '#2A2F3A', gavetaTopo: '#4C5466', baia: '#646E84', escuro: '#20252F',
    capacete: '#C2531B', aba: '#9A4012', crista: '#D9733D', brilho: '#F2A57C',
    chave: '#A9B2C0', cabo: '#2F7FD3', plugue: '#E6F0FB'
  };
  var BOCHECHA = '#FF8B7B', DESTAQUE = '#F0A400', GOTA = '#8CC0F2';
  var LED = { verde: '#4ADE8A', ambar: '#FFC53D', verm: '#FF5D52', azul: '#66B8FF' };

  /* geometria (viewBox 0 0 120 120) */
  var G = {
    ombroE: [38, 70], ombroD: [82, 70],
    olhoE: [52.4, 50.6], olhoD: [67.6, 50.6], rOlho: 3.5,
    boca: [60, 57.6], bochE: [47.4, 56.6], bochD: [72.6, 56.6], sobr: 44.6
  };

  /* bracos: controle e mao relativos ao ombro, x positivo para fora do corpo */
  var BRACO = {
    solto: { c: [8, 8], m: [9, 19] },
    chave: { c: [8, 9], m: [9.5, 19], item: 'chave' },
    cima: { c: [10, -6], m: [15, -21] },
    brande: { c: [10, -6], m: [14, -20], item: 'chave', classe: 'rq-brande' },
    aceno: { c: [13, -2], m: [14, -19], classe: 'rq-aceno' },
    susto: { c: [11, 0], m: [12, -13] },
    queixo: { c: [14, 6], m: [-6, -11] },
    cintura: { c: [10, 4], m: [2, 12] },
    aponta: { c: [12, -1], m: [24, -6], dedo: true, classe: 'rq-aponta' },
    cabo: { c: [12, 2], m: [12, -11], item: 'cabo' }
  };

  /* [braco direito (o da acao), braco esquerdo], rosto, luzes das gavetas e extras */
  var HUMOR = {
    feliz: { bracos: ['aceno', 'chave'], olhos: 'normal', boca: 'aberta', bochecha: .6, leds: ['verde', 'azul', 'verde'] },
    explicando: { bracos: ['aponta', 'chave'], olhos: 'normal', boca: 'falando', sobr: 'leve', leds: ['azul', 'verde', 'azul'] },
    pensando: { bracos: ['queixo', 'cintura'], olhos: 'cima', boca: 'hmm', sobr: 'uma', extra: 'interroga', leds: ['ambar', 'verde', 'ambar'] },
    surpresa: { bracos: ['susto', 'susto'], olhos: 'grande', boca: 'o', sobr: 'altas', extra: 'exclama', leds: ['ambar', 'ambar', 'ambar'] },
    preocupada: { bracos: ['cabo', 'queixo'], olhos: 'lado', boca: 'tremida', sobr: 'aflita', extra: 'gota', bochecha: .3, leds: ['verm', 'ambar', 'verm'] },
    comemorando: { bracos: ['brande', 'cima'], olhos: 'feliz', boca: 'aberta', bochecha: .8, extra: 'brilhos', leds: ['verde', 'verde', 'verde'] }
  };
  var APELIDOS = { neutro: 'feliz', alegre: 'feliz', ola: 'feliz', apontando: 'explicando', surpreso: 'surpresa', alerta: 'surpresa', preocupado: 'preocupada', triste: 'preocupada', festa: 'comemorando' };

  var CSS =
    '.rq{overflow:visible}' +
    '.rq .rq-olho{transform-box:fill-box;transform-origin:center;animation:rq-pisca 5.2s infinite}' +
    '@keyframes rq-pisca{0%,93%,97%,100%{transform:none}95%{transform:scaleY(.1)}}' +
    '.rq .rq-tudo{transform-box:view-box;transform-origin:60px 111px;animation:rq-respira 3.9s ease-in-out infinite}' +
    '@keyframes rq-respira{50%{transform:scale(.99,1.016)}}' +
    '.rq .rq-salto{transform-box:view-box;transform-origin:60px 111px}' +
    '.rq .rq-led{animation:rq-led 2.2s infinite}' +
    '.rq .rq-l1{animation-duration:1.5s;animation-delay:-.5s}' +
    '.rq .rq-l2{animation-duration:2.9s;animation-delay:-1.4s}' +
    '@keyframes rq-led{0%,40%,58%,100%{opacity:1}48%{opacity:.2}}' +
    '.rq.h-surpresa .rq-led{animation-duration:.42s}' +
    '.rq.h-preocupada .rq-led{animation:rq-alerta .9s steps(1) infinite}' +
    '.rq.h-comemorando .rq-led{animation:rq-alerta .5s steps(1) infinite}' +
    '.rq.h-comemorando .rq-l1{animation-delay:-.25s}' +
    '@keyframes rq-alerta{50%{opacity:.18}}' +
    '.rq .rq-aceno{transform-box:view-box;animation:rq-aceno 3.2s ease-in-out infinite}' +
    '@keyframes rq-aceno{0%,46%,100%{transform:none}9%{transform:rotate(-17deg)}18%{transform:rotate(9deg)}28%{transform:rotate(-15deg)}37%{transform:rotate(5deg)}}' +
    '.rq .rq-aponta{transform-box:view-box;animation:rq-aponta 4.2s ease-in-out infinite}' +
    '@keyframes rq-aponta{0%,72%,100%{transform:none}80%{transform:rotate(-8deg)}89%{transform:rotate(3deg)}}' +
    '.rq .rq-brande{transform-box:view-box;animation:rq-brande 1.1s ease-in-out infinite}' +
    '@keyframes rq-brande{50%{transform:rotate(-13deg)}}' +
    '.rq.h-comemorando .rq-salto{animation:rq-pulo .86s cubic-bezier(.3,.7,.4,1) 2}' +
    '@keyframes rq-pulo{16%{transform:scale(1.07,.91)}44%{transform:translateY(-10px) scale(.95,1.06)}70%{transform:translateY(0) scale(1.06,.93)}86%{transform:scale(.98,1.02)}}' +
    '.rq.h-surpresa .rq-salto{animation:rq-susto .5s ease-out}' +
    '@keyframes rq-susto{30%{transform:translateY(-6px) scale(.96,1.05)}62%{transform:scale(1.04,.96)}}' +
    '.rq.h-surpresa .rq-sinal{transform-box:view-box;animation:rq-pop .55s cubic-bezier(.3,1.7,.5,1) .1s backwards}' +
    '@keyframes rq-pop{from{transform:scale(0)}}' +
    '.rq.h-pensando .rq-sinal{transform-box:view-box;animation:rq-flutua 2.8s ease-in-out infinite}' +
    '@keyframes rq-flutua{50%{transform:translateY(-3px) rotate(6deg)}}' +
    '.rq .rq-gota{animation:rq-gota 2.6s ease-in infinite}' +
    '@keyframes rq-gota{0%{transform:translateY(-3px);opacity:0}20%,70%{opacity:1}100%{transform:translateY(5px);opacity:0}}' +
    '.rq .rq-brilhos path{transform-box:fill-box;transform-origin:center;animation:rq-brilho 1.5s ease-in-out infinite}' +
    '.rq .rq-brilhos path:nth-child(2){animation-delay:.3s}.rq .rq-brilhos path:nth-child(3){animation-delay:.6s}' +
    '@keyframes rq-brilho{50%{transform:scale(.45) rotate(45deg);opacity:.55}}' +
    '@media (prefers-reduced-motion:reduce){.rq *{animation:none!important}}';

  var f = function (n) { return Math.round(n * 100) / 100; };

  function chave(hx, hy, ang) {
    return '<g transform="translate(' + f(hx) + ' ' + f(hy) + ') rotate(' + f(ang) + ')">' +
      '<path d="M-4 0H11.6" stroke="' + C.chave + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M17.2 -2.8A3.6 3.6 0 1 0 17.2 2.8" fill="none" stroke="' + C.chave + '" stroke-width="3" stroke-linecap="round"/></g>';
  }

  function plugue(hx, hy) {
    return '<rect x="' + f(hx - 2.6) + '" y="' + f(hy - 9.6) + '" width="5.2" height="6.6" rx="1.1" fill="' + C.plugue + '" stroke="' + C.cabo + '" stroke-width="1.3"/>' +
      '<path d="M' + f(hx - 1.2) + ' ' + f(hy - 8.2) + 'v2.2M' + f(hx) + ' ' + f(hy - 8.2) + 'v2.2M' + f(hx + 1.2) + ' ' + f(hy - 8.2) + 'v2.2" stroke="' + DESTAQUE + '" stroke-width=".7"/>';
  }

  function braco(nome, ombro, sentido) {
    var b = BRACO[nome];
    var sx = ombro[0], sy = ombro[1];
    var cx = sx + sentido * b.c[0], cy = sy + b.c[1];
    var hx = sx + sentido * b.m[0], hy = sy + b.m[1];
    var cor = C.escuro, s = '', atras = '';
    var ang = Math.atan2(hy - cy, hx - cx) * 180 / Math.PI;
    if (b.item === 'cabo') {
      atras = '<path d="M79 92C' + f(sx + sentido * 20) + ' 101 ' + f(hx + sentido * 9) + ' ' + f(hy + 16) + ' ' + f(hx) + ' ' + f(hy) + '" fill="none" stroke="' + C.cabo + '" stroke-width="2.4" stroke-linecap="round"/>';
      s += plugue(hx, hy);
    }
    s += '<path d="M' + sx + ' ' + sy + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(hx) + ' ' + f(hy) + '" fill="none" stroke="' + cor + '" stroke-width="4.2" stroke-linecap="round"/>';
    if (b.item === 'chave') s += chave(hx, hy, ang);
    if (b.dedo) {
      var dx = hx - cx, dy = hy - cy, d = Math.hypot(dx, dy) || 1;
      s += '<path d="M' + f(hx) + ' ' + f(hy) + 'l' + f(dx / d * 6.5) + ' ' + f(dy / d * 6.5) + '" stroke="' + cor + '" stroke-width="2.8" stroke-linecap="round"/>';
    }
    s += '<circle cx="' + f(hx) + '" cy="' + f(hy) + '" r="3.7" fill="' + cor + '"/>';
    var estilo = b.classe ? ' class="' + b.classe + '" style="transform-origin:' + sx + 'px ' + sy + 'px"' : '';
    return { s: '<g' + estilo + '>' + s + '</g>', atras: atras };
  }

  /* lado: -1 olho esquerdo, 1 olho direito (o cilio fica do lado de fora) */
  function olho(tipo, p, r, lado) {
    var x = p[0], y = p[1], e = C.escuro;
    var cilio = function (ax, ay, bx, by) { return '<path d="M' + f(ax) + ' ' + f(ay) + 'L' + f(bx) + ' ' + f(by) + '" stroke="' + e + '" stroke-width="1.5" stroke-linecap="round"/>'; };
    if (tipo === 'feliz') {
      return '<path d="M' + f(x - r) + ' ' + f(y + 1.3) + 'Q' + x + ' ' + f(y - r * 1.6) + ' ' + f(x + r) + ' ' + f(y + 1.3) + '" fill="none" stroke="' + e + '" stroke-width="2.5" stroke-linecap="round"/>' +
        cilio(x + lado * r * .9, y - .2, x + lado * (r + 2), y - 1.6);
    }
    var rr = r, ox = 0, oy = 0;
    if (tipo === 'grande') rr = r * 1.22;
    if (tipo === 'cima') { ox = r * .3; oy = -r * .45; }
    if (tipo === 'lado') { ox = r * .4; oy = -r * .1; rr = r * .95; }
    var cx = x + ox, cy = y + oy;
    return '<g class="rq-olho"><circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(rr) + '" fill="' + e + '"/>' +
      '<circle cx="' + f(cx + rr * .36) + '" cy="' + f(cy - rr * .4) + '" r="' + f(rr * .36) + '" fill="#fff"/>' +
      cilio(cx + lado * rr * .72, cy - rr * .72, cx + lado * rr * 1.3, cy - rr * 1.22) + '</g>';
  }

  function boca(tipo, p) {
    var x = p[0], y = p[1], e = C.escuro;
    switch (tipo) {
      case 'aberta':
        return '<path d="M' + f(x - 6) + ' ' + f(y - 2) + 'Q' + x + ' ' + f(y + 10) + ' ' + f(x + 6) + ' ' + f(y - 2) + 'Z" fill="' + e + '" stroke="' + e + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<ellipse cx="' + x + '" cy="' + f(y + 2.4) + '" rx="2.7" ry="1.4" fill="' + BOCHECHA + '"/>';
      case 'falando':
        return '<path d="M' + f(x - 4.2) + ' ' + f(y - 1.5) + 'Q' + x + ' ' + f(y + 6.5) + ' ' + f(x + 4.2) + ' ' + f(y - 1.5) + 'Z" fill="' + e + '" stroke="' + e + '" stroke-width="1.6" stroke-linejoin="round"/>';
      case 'o':
        return '<ellipse cx="' + x + '" cy="' + f(y + 1) + '" rx="2.7" ry="3.3" fill="' + e + '"/>';
      case 'hmm':
        return '<path d="M' + f(x - 2) + ' ' + f(y + 1) + 'Q' + f(x + 1.5) + ' ' + f(y - .6) + ' ' + f(x + 5.5) + ' ' + f(y + .6) + '" fill="none" stroke="' + e + '" stroke-width="2.4" stroke-linecap="round"/>';
      case 'tremida':
        return '<path d="M' + f(x - 5.4) + ' ' + f(y + 1) + 'Q' + f(x - 4) + ' ' + f(y - .7) + ' ' + f(x - 2.7) + ' ' + f(y + 1) + 'T' + x + ' ' + f(y + 1) + 'T' + f(x + 2.7) + ' ' + f(y + 1) + 'T' + f(x + 5.4) + ' ' + f(y + 1) + '" fill="none" stroke="' + e + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
      default:
        return '<path d="M' + f(x - 5) + ' ' + f(y - 1) + 'Q' + x + ' ' + f(y + 4.5) + ' ' + f(x + 5) + ' ' + f(y - 1) + '" fill="none" stroke="' + e + '" stroke-width="2.5" stroke-linecap="round"/>';
    }
  }

  function sobrancelhas(tipo) {
    if (!tipo) return '';
    var y = G.sobr, ex = G.olhoE[0], dx = G.olhoD[0], e = C.escuro;
    var traco = ' stroke="' + e + '" stroke-width="2" stroke-linecap="round"';
    var arco = function (x, dy) {
      return '<path d="M' + f(x - 3.6) + ' ' + f(y + dy + 1) + 'Q' + x + ' ' + f(y + dy - 1.6) + ' ' + f(x + 3.6) + ' ' + f(y + dy + 1) + '" fill="none"' + traco + '/>';
    };
    if (tipo === 'altas') return arco(ex, -2.2) + arco(dx, -2.2);
    if (tipo === 'leve') return arco(ex, -.6) + arco(dx, -.6);
    if (tipo === 'aflita') {
      return '<path d="M' + f(ex - 3.8) + ' ' + f(y + .8) + 'L' + f(ex + 3.4) + ' ' + f(y - 1.8) + 'M' + f(dx + 3.8) + ' ' + f(y + .8) + 'L' + f(dx - 3.4) + ' ' + f(y - 1.8) + '"' + traco + '/>';
    }
    return arco(dx, -2.4) + '<path d="M' + f(ex - 3.4) + ' ' + f(y + 1) + 'L' + f(ex + 3.4) + ' ' + f(y + .4) + '"' + traco + '/>';
  }

  function extra(tipo) {
    if (tipo === 'brilhos') {
      var estrela = function (x, y, s) {
        return '<path d="M' + x + ' ' + (y - s) + 'Q' + x + ' ' + y + ' ' + (x + s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + s) + 'Q' + x + ' ' + y + ' ' + (x - s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - s) + 'Z" fill="' + DESTAQUE + '"/>';
      };
      return '<g class="rq-brilhos">' + estrela(17, 30, 5.5) + estrela(104, 12, 6) + estrela(111, 60, 4) + '</g>';
    }
    if (tipo === 'exclama') {
      return '<g class="rq-sinal" style="transform-origin:102px 28px"><rect x="99.3" y="6" width="5.4" height="15" rx="2.7" fill="' + DESTAQUE + '"/><circle cx="102" cy="27.5" r="3" fill="' + DESTAQUE + '"/></g>';
    }
    if (tipo === 'interroga') {
      var x = 101;
      return '<g class="rq-sinal" style="transform-origin:' + x + 'px 28px"><path d="M' + (x - 6) + ' 13.5Q' + (x - 6) + ' 6 ' + x + ' 6Q' + (x + 6) + ' 6 ' + (x + 6) + ' 12Q' + (x + 6) + ' 16 ' + (x + .5) + ' 18.5L' + x + ' 22" fill="none" stroke="' + DESTAQUE + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + x + '" cy="28" r="2.4" fill="' + DESTAQUE + '"/></g>';
    }
    if (tipo === 'gota') {
      return '<path class="rq-gota" d="M28 36.5C28 36.5 32 41.6 32 43.8A4 4 0 0 1 24 43.8C24 41.6 28 36.5 28 36.5Z" fill="' + GOTA + '"/>';
    }
    return '';
  }

  function pernas() {
    return '<path d="M51 97L50.5 105M69 97L69.5 105" stroke="' + C.escuro + '" stroke-width="4.2" stroke-linecap="round"/>' +
      '<rect x="41.5" y="103.5" width="16" height="7" rx="3.5" fill="' + C.escuro + '"/>' +
      '<rect x="62.5" y="103.5" width="16" height="7" rx="3.5" fill="' + C.escuro + '"/>';
  }

  function corpo(leds) {
    var s = '<rect x="37" y="34" width="46" height="65" rx="8" fill="' + C.corpo + '"/>' +
      '<path d="M40.2 43V94M79.8 43V94" stroke="' + C.trilho + '" stroke-width="1.7" stroke-linecap="round" stroke-dasharray=".1 3.4"/>' +
      '<rect x="43" y="40" width="34" height="24.6" rx="5" fill="' + C.painel + '" stroke="' + C.moldura + '" stroke-width="1.2"/>';
    for (var i = 0; i < 3; i++) {
      var y = 67.4 + i * 9.3;
      s += '<rect x="42.6" y="' + f(y) + '" width="34.8" height="7.4" rx="1.6" fill="' + C.gaveta + '"/>' +
        '<rect x="42.6" y="' + f(y) + '" width="34.8" height="1.3" rx=".6" fill="' + C.gavetaTopo + '"/>';
      for (var k = 0; k < 3; k++) s += '<rect x="' + f(46.2 + k * 3.2) + '" y="' + f(y + 2) + '" width="2.2" height="4" rx=".6" fill="' + C.baia + '"/>';
      s += '<circle class="rq-led rq-l' + i + '" cx="67.6" cy="' + f(y + 3.9) + '" r="1.4" fill="' + LED[leds[i]] + '"/>' +
        '<circle cx="72" cy="' + f(y + 3.9) + '" r="1.4" fill="' + LED.verde + '" opacity=".85"/>';
    }
    s += '<path d="M47 96.2h26" stroke="' + C.trilho + '" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="2.4 2.2"/>';
    return s;
  }

  function capacete() {
    return '<g transform="rotate(-5 60 36)">' +
      '<path d="M38.6 36.5C38.6 23 48 15.2 60 15.2S81.4 23 81.4 36.5Z" fill="' + C.capacete + '"/>' +
      '<rect x="56.6" y="15.6" width="6.8" height="19" rx="3.4" fill="' + C.crista + '"/>' +
      '<path d="M43.6 31.5Q44.6 23.6 51.2 19.6" fill="none" stroke="' + C.brilho + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="33" y="33.4" width="54" height="5.4" rx="2.7" fill="' + C.aba + '"/></g>';
  }

  var escapar = function (t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };

  P.raquel = function (opcoes) {
    opcoes = opcoes || {};
    var humor = APELIDOS[opcoes.humor] || opcoes.humor;
    if (!HUMOR[humor]) humor = 'feliz';
    var t = +opcoes.tamanho || 120;
    var H = HUMOR[humor];
    var bD = braco(H.bracos[0], G.ombroD, 1);
    var bE = braco(H.bracos[1], G.ombroE, -1);
    var bo = H.bochecha || .45;
    var rosto =
      '<ellipse cx="' + G.bochE[0] + '" cy="' + G.bochE[1] + '" rx="3.3" ry="2.1" fill="' + BOCHECHA + '" opacity="' + bo + '"/>' +
      '<ellipse cx="' + G.bochD[0] + '" cy="' + G.bochD[1] + '" rx="3.3" ry="2.1" fill="' + BOCHECHA + '" opacity="' + bo + '"/>' +
      olho(H.olhos, G.olhoE, G.rOlho, -1) + olho(H.olhos, G.olhoD, G.rOlho, 1) +
      sobrancelhas(H.sobr) + boca(H.boca, G.boca);
    var rotulo = opcoes.titulo === '' ? ' aria-hidden="true"' : ' role="img" aria-label="' + escapar(opcoes.titulo || 'Raquel, a nuvem privada') + '"';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="rq h-' + humor + '" viewBox="0 0 120 120" width="' + t + '" height="' + t + '" focusable="false"' + rotulo + '>' +
      '<style>' + CSS + '</style>' +
      '<ellipse class="rq-sombra" cx="60" cy="111.6" rx="27" ry="3.4" fill="#1D2330" opacity=".1"/>' +
      '<g class="rq-salto"><g class="rq-tudo">' +
      extra(H.extra) + bD.atras + bE.atras + pernas() +
      '<g class="rq-corpo">' + corpo(H.leds) + '</g>' +
      capacete() +
      '<g class="rq-rosto">' + rosto + '</g>' +
      bE.s + bD.s +
      '</g></g></svg>';
  };
  P.raquel.humores = Object.keys(HUMOR);
})();
