/* Nuvi: a nuvem publica do projeto Duas Nuvens (Frente Publica, Grupo 1).
   Personagens.nuvi({ humor, tamanho, lado, titulo, decorativa }) devolve o SVG em texto.
   humor: feliz | explicando | pensando | surpresa | preocupada | comemorando
   tamanho: largura em px (o desenho e quadrado, viewBox 0 0 120 120)
   lado: 'esq' faz ela apontar e acenar para a esquerda
   Ela aluga computador por hora, como um taxi: a placa no alto tem um relogio de cobranca.
   O SVG ja traz o proprio estilo (piscar, flutuar e o gesto de cada humor). */
(function () {
  'use strict';
  var P = window.Personagens = window.Personagens || {};

  var COR = {
    contorno: '#5AA3EA',
    corpo: '#FFFFFF',
    barriga: '#DCEBFB',
    vinco: '#A7CDF3',
    escuro: '#163A66',
    bochecha: '#FF8B7B',
    destaque: '#F0A400',
    placa: '#F6B526',
    placaSombra: '#DC9A0C',
    visor: '#FFF9E8',
    gota: '#9AD0F8'
  };

  var HUMORES = ['feliz', 'explicando', 'pensando', 'surpresa', 'preocupada', 'comemorando'];
  var APELIDOS = {
    neutra: 'feliz', normal: 'feliz', alegre: 'feliz', acenando: 'feliz',
    falando: 'explicando', apontando: 'explicando',
    surpreso: 'surpresa', alerta: 'surpresa',
    preocupado: 'preocupada', triste: 'preocupada',
    feliz2: 'comemorando', festa: 'comemorando', comemorar: 'comemorando'
  };

  /* cada humor: [braco do lado da acao, braco do outro lado], olhos, boca, sobrancelha, bochecha e extra */
  var HUMOR = {
    feliz: { bracos: ['aceno', 'solto'], olhos: 'normal', boca: 'sorriso', bochecha: 0.5 },
    explicando: { bracos: ['aponta', 'solto'], olhos: 'normal', boca: 'falando', sobr: 'leve' },
    pensando: { bracos: ['coca', 'solto'], olhos: 'cima', boca: 'hmm', sobr: 'uma', extra: 'interroga' },
    surpresa: { bracos: ['susto', 'susto'], olhos: 'grande', boca: 'o', sobr: 'altas', extra: 'exclama' },
    preocupada: { bracos: ['bochecha', 'bochecha'], olhos: 'baixo', boca: 'tensa', sobr: 'aflita', extra: 'gota' },
    comemorando: { bracos: ['cima', 'cima'], olhos: 'feliz', boca: 'aberta', bochecha: 0.85, extra: 'brilhos' }
  };

  /* geometria do rosto e dos ombros (viewBox 0 0 120 120) */
  var G = {
    ombroE: [25.5, 81], ombroD: [96, 81],
    olhoE: [52.5, 66], olhoD: [69.5, 66], rOlho: 4.3,
    boca: [61, 76], bochE: [45, 73.5], bochD: [77, 73.5], sobr: 57
  };

  /* bracos: controle e mao relativos ao ombro, x positivo para fora do corpo */
  var BRACO = {
    solto: { c: [7, 6], m: [8, 14] },
    cima: { c: [10, -6], m: [13, -19] },
    aceno: { c: [12, -3], m: [14, -17], classe: 'nuvi-aceno' },
    susto: { c: [10, -1], m: [12, -12] },
    rosto: { c: [11, 12], m: [-16, -1] },
    cintura: { c: [8, 4], m: [2, 11] },
    aponta: { c: [11, -2], m: [22, -7], dedo: true, classe: 'nuvi-aponta' },
    junto: { c: [3, 13], m: [-21, 10] },
    coca: { c: [10, -4], m: [5, -18] },
    bochecha: { c: [10, 2], m: [-12, -8] }
  };

  /* a nuvem e a uniao destes formatos: o contorno sai de desenhar tudo duas vezes */
  var NUVEM = [
    ['circle', { cx: 35, cy: 71, r: 16 }],
    ['circle', { cx: 51, cy: 53, r: 19 }],
    ['circle', { cx: 71, cy: 49, r: 21 }],
    ['circle', { cx: 87, cy: 68, r: 16 }],
    ['rect', { x: 22, y: 60, width: 78, height: 35, rx: 17.5 }]
  ];

  var ESTILO = '<style>' +
    '.nuvi{overflow:visible}' +
    '.nuvi .nuvi-flutua{transform-box:view-box;transform-origin:61px 95px;animation:nuvi-flutua 4.2s ease-in-out infinite}' +
    '@keyframes nuvi-flutua{0%,100%{transform:translateY(0)}50%{transform:translateY(-3.2px)}}' +
    '.nuvi .nuvi-sombra{transform-box:view-box;transform-origin:61px 112px;animation:nuvi-sombra 4.2s ease-in-out infinite}' +
    '@keyframes nuvi-sombra{50%{transform:scaleX(.84);opacity:.08}}' +
    '.nuvi .nuvi-olho{transform-box:fill-box;transform-origin:center;animation:nuvi-pisca 5.2s infinite}' +
    '@keyframes nuvi-pisca{0%,92%,96%,100%{transform:none}94%{transform:scaleY(.1)}}' +
    '.nuvi .nuvi-salto{transform-box:view-box;transform-origin:61px 96px}' +
    '.nuvi .nuvi-aceno{transform-box:view-box;animation:nuvi-aceno 3s ease-in-out infinite}' +
    '@keyframes nuvi-aceno{0%,50%,100%{transform:none}10%{transform:rotate(-16deg)}20%{transform:rotate(8deg)}30%{transform:rotate(-13deg)}40%{transform:rotate(4deg)}}' +
    '.nuvi .nuvi-aponta{transform-box:view-box;animation:nuvi-aponta 4s ease-in-out infinite}' +
    '@keyframes nuvi-aponta{0%,70%,100%{transform:none}80%{transform:rotate(-8deg)}90%{transform:rotate(3deg)}}' +
    '.nuvi-h-comemorando .nuvi-salto{animation:nuvi-pulo .9s cubic-bezier(.3,.7,.4,1) 2}' +
    '@keyframes nuvi-pulo{0%{transform:none}16%{transform:scale(1.08,.9)}44%{transform:translateY(-10px) scale(.95,1.06)}70%{transform:translateY(0) scale(1.06,.92)}86%{transform:scale(.98,1.02)}100%{transform:none}}' +
    '.nuvi-h-surpresa .nuvi-salto{animation:nuvi-susto .5s ease-out}' +
    '@keyframes nuvi-susto{30%{transform:translateY(-6px) scale(.96,1.05)}62%{transform:scale(1.04,.96)}}' +
    '.nuvi-h-preocupada .nuvi-salto{animation:nuvi-treme .6s ease-in-out}' +
    '@keyframes nuvi-treme{20%{transform:translateX(-1.4px)}40%{transform:translateX(1.4px)}60%{transform:translateX(-1px)}80%{transform:translateX(.6px)}}' +
    '.nuvi .nuvi-brilhos path{transform-box:fill-box;transform-origin:center;animation:nuvi-brilho 1.5s ease-in-out 3}' +
    '.nuvi .nuvi-brilhos path:nth-child(2){animation-delay:.3s}.nuvi .nuvi-brilhos path:nth-child(3){animation-delay:.6s}' +
    '@keyframes nuvi-brilho{0%,100%{transform:none}50%{transform:scale(.45) rotate(45deg);opacity:.55}}' +
    '.nuvi-h-surpresa .nuvi-sinal{transform-box:view-box;animation:nuvi-pop .55s cubic-bezier(.3,1.7,.5,1) .1s backwards}' +
    '@keyframes nuvi-pop{from{transform:scale(0)}}' +
    '.nuvi-h-pensando .nuvi-sinal{transform-box:view-box;animation:nuvi-boia 2.8s ease-in-out infinite}' +
    '@keyframes nuvi-boia{50%{transform:translateY(-3px) rotate(6deg)}}' +
    '.nuvi .nuvi-gota{transform-box:fill-box;transform-origin:center top;animation:nuvi-gota 2.4s ease-in infinite}' +
    '@keyframes nuvi-gota{0%{transform:translateY(-1px);opacity:0}15%{opacity:1}80%{transform:translateY(3px);opacity:1}100%{transform:translateY(4px);opacity:0}}' +
    '.nuvi-h-comemorando .nuvi-placa{transform-box:fill-box;transform-origin:center bottom;animation:nuvi-placa .9s ease-in-out 2}' +
    '@keyframes nuvi-placa{40%{transform:rotate(-6deg)}75%{transform:rotate(4deg)}}' +
    '@media (prefers-reduced-motion:reduce){.nuvi *{animation:none!important}}' +
    '</style>';

  var contador = 0;
  function f(n) { return Math.round(n * 100) / 100; }
  function attrs(o) {
    var s = '';
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) s += ' ' + k + '="' + o[k] + '"';
    return s;
  }

  function nuvem(preenche, extra) {
    var s = '';
    for (var i = 0; i < NUVEM.length; i++) s += '<' + NUVEM[i][0] + attrs(NUVEM[i][1]) + (preenche ? ' fill="' + preenche + '"' : '') + (extra || '') + '/>';
    return s;
  }

  function braco(nome, ombro, sentido) {
    var b = BRACO[nome];
    var sx = ombro[0], sy = ombro[1];
    var cx = sx + sentido * b.c[0], cy = sy + b.c[1];
    var hx = sx + sentido * b.m[0], hy = sy + b.m[1];
    var s = '<path d="M' + sx + ' ' + sy + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(hx) + ' ' + f(hy) + '" fill="none" stroke="' + COR.escuro + '" stroke-width="4.2" stroke-linecap="round"/>';
    if (b.dedo) {
      var dx = hx - cx, dy = hy - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
      s += '<path d="M' + f(hx) + ' ' + f(hy) + 'l' + f(dx / d * 6.5) + ' ' + f(dy / d * 6.5) + '" stroke="' + COR.escuro + '" stroke-width="2.8" stroke-linecap="round"/>';
    }
    s += '<circle cx="' + f(hx) + '" cy="' + f(hy) + '" r="3.7" fill="' + COR.escuro + '"/>';
    var estilo = b.classe ? ' class="' + b.classe + '" style="transform-origin:' + sx + 'px ' + sy + 'px"' : '';
    return '<g' + estilo + '>' + s + '</g>';
  }

  function olho(tipo, pos, sentido) {
    var x = pos[0], y = pos[1], r = G.rOlho;
    if (tipo === 'feliz') {
      var w = r * 0.95;
      return '<path d="M' + f(x - w) + ' ' + f(y + 1.2) + 'Q' + x + ' ' + f(y - w * 1.5) + ' ' + f(x + w) + ' ' + f(y + 1.2) + '" fill="none" stroke="' + COR.escuro + '" stroke-width="2.6" stroke-linecap="round"/>';
    }
    var rr = r, ox = 0, oy = 0;
    if (tipo === 'grande') rr = r * 1.22;
    if (tipo === 'cima') { ox = sentido * r * 0.3; oy = -r * 0.45; }
    if (tipo === 'baixo') { rr = r * 0.9; ox = -sentido * r * 0.15; oy = r * 0.32; }
    return '<g class="nuvi-olho"><circle cx="' + f(x + ox) + '" cy="' + f(y + oy) + '" r="' + f(rr) + '" fill="' + COR.escuro + '"/>' +
      '<circle cx="' + f(x + ox + rr * 0.36) + '" cy="' + f(y + oy - rr * 0.4) + '" r="' + f(rr * 0.36) + '" fill="#fff"/></g>';
  }

  function boca(tipo, sentido) {
    var x = G.boca[0], y = G.boca[1], e = COR.escuro;
    switch (tipo) {
      case 'aberta':
        return '<path d="M' + (x - 6.5) + ' ' + (y - 2) + 'Q' + x + ' ' + (y + 10.5) + ' ' + (x + 6.5) + ' ' + (y - 2) + 'Z" fill="' + e + '" stroke="' + e + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<ellipse cx="' + x + '" cy="' + f(y + 2.8) + '" rx="2.9" ry="1.5" fill="' + COR.bochecha + '"/>';
      case 'falando':
        return '<path d="M' + (x - 4.4) + ' ' + (y - 1.5) + 'Q' + x + ' ' + (y + 6.5) + ' ' + (x + 4.4) + ' ' + (y - 1.5) + 'Z" fill="' + e + '" stroke="' + e + '" stroke-width="1.6" stroke-linejoin="round"/>';
      case 'o':
        return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="2.8" ry="3.5" fill="' + e + '"/>';
      case 'hmm': {
        var d = sentido * 1.5;
        return '<path d="M' + f(x - 3.8 + d) + ' ' + (y + 1) + 'Q' + f(x + d) + ' ' + f(y - 0.6) + ' ' + f(x + 4 + d) + ' ' + f(y + 0.6) + '" fill="none" stroke="' + e + '" stroke-width="2.4" stroke-linecap="round"/>';
      }
      case 'tensa':
        return '<path d="M' + (x - 5.4) + ' ' + (y + 1.6) + 'q1.35 -1.9 2.7 0t2.7 0t2.7 0t2.7 0" fill="none" stroke="' + e + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
      default:
        return '<path d="M' + (x - 5.5) + ' ' + (y - 1) + 'Q' + x + ' ' + (y + 5) + ' ' + (x + 5.5) + ' ' + (y - 1) + '" fill="none" stroke="' + e + '" stroke-width="2.6" stroke-linecap="round"/>';
    }
  }

  function sobrancelhas(tipo, sentido) {
    if (!tipo) return '';
    var y = G.sobr, ex = G.olhoE[0], dx = G.olhoD[0], e = COR.escuro;
    function arco(x, dy) {
      return '<path d="M' + f(x - 3.8) + ' ' + f(y + dy + 1) + 'Q' + x + ' ' + f(y + dy - 1.8) + ' ' + f(x + 3.8) + ' ' + f(y + dy + 1) + '" fill="none" stroke="' + e + '" stroke-width="2.1" stroke-linecap="round"/>';
    }
    function linha(x1, y1, x2, y2) {
      return '<path d="M' + f(x1) + ' ' + f(y1) + 'L' + f(x2) + ' ' + f(y2) + '" stroke="' + e + '" stroke-width="2.1" stroke-linecap="round"/>';
    }
    if (tipo === 'altas') return arco(ex, -2.8) + arco(dx, -2.8);
    if (tipo === 'leve') return arco(ex, -0.5) + arco(dx, -0.5);
    if (tipo === 'aflita') return linha(ex - 3.8, y + 1.4, ex + 3.2, y - 1.6) + linha(dx - 3.2, y - 1.6, dx + 3.8, y + 1.4);
    var alta = sentido > 0 ? dx : ex, baixa = sentido > 0 ? ex : dx;
    return arco(alta, -2.6) + linha(baixa - 3.4, y + 1, baixa + 3.4, y + 0.4);
  }

  function extra(tipo, sentido) {
    function X(x) { return sentido > 0 ? x : 120 - x; }
    var d = COR.destaque;
    if (tipo === 'brilhos') {
      var estrela = function (x, y, s) {
        return '<path d="M' + x + ' ' + (y - s) + 'Q' + x + ' ' + y + ' ' + (x + s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + s) + 'Q' + x + ' ' + y + ' ' + (x - s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - s) + 'Z" fill="' + d + '"/>';
      };
      return '<g class="nuvi-brilhos">' + estrela(15, 34, 5.5) + estrela(104, 14, 6) + estrela(110, 46, 4) + '</g>';
    }
    if (tipo === 'exclama') {
      var xe = X(103);
      return '<g class="nuvi-sinal" style="transform-origin:' + xe + 'px 34px"><rect x="' + (xe - 2.7) + '" y="12" width="5.4" height="15" rx="2.7" fill="' + d + '"/><circle cx="' + xe + '" cy="33" r="3" fill="' + d + '"/></g>';
    }
    if (tipo === 'interroga') {
      var x = X(102);
      return '<g class="nuvi-sinal" style="transform-origin:' + x + 'px 34px"><path d="M' + (x - 6) + ' 19.5Q' + (x - 6) + ' 12 ' + x + ' 12Q' + (x + 6) + ' 12 ' + (x + 6) + ' 18Q' + (x + 6) + ' 22 ' + (x + 0.5) + ' 24.5L' + x + ' 28" fill="none" stroke="' + d + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + x + '" cy="34" r="2.4" fill="' + d + '"/></g>';
    }
    if (tipo === 'gota') {
      var xg = X(39.5);
      return '<path class="nuvi-gota" d="M' + xg + ' 50.5Q' + (xg + 3.6) + ' 55.6 ' + (xg + 3.6) + ' 57.6A3.6 3.6 0 0 1 ' + (xg - 3.6) + ' 57.6Q' + (xg - 3.6) + ' 55.6 ' + xg + ' 50.5Z" fill="' + COR.gota + '" stroke="' + COR.contorno + '" stroke-width="1.2" stroke-linejoin="round"/>';
    }
    return '';
  }

  /* placa de taxi presa no alto da nuvem: relogio de cobranca e "/h" (cobra por hora) */
  function placa() {
    return '<g class="nuvi-placa"><g transform="rotate(8 74 31) translate(74 31) scale(1.2) translate(-74 -31)">' +
      '<path d="M61 40L62.6 20.6Q63 18.6 65 18.6H83Q85 18.6 85.4 20.6L87 40Z" fill="' + COR.placa + '"/>' +
      '<rect x="65.2" y="21.2" width="17.6" height="7.4" rx="2" fill="' + COR.visor + '"/>' +
      '<circle cx="69.4" cy="24.9" r="2.3" fill="none" stroke="' + COR.escuro + '" stroke-width="1.15"/>' +
      '<path d="M69.4 23.6V25H70.5" fill="none" stroke="' + COR.escuro + '" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M74.4 27.4L76.2 22.4M77.9 22.4V27.4M77.9 25.3Q79.6 23.8 80.6 25.3V27.4" fill="none" stroke="' + COR.escuro + '" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="62" y="29.6" width="24.4" height="2.2" fill="' + COR.placaSombra + '"/>' +
      '</g></g>';
  }

  function nuvi(opcoes) {
    opcoes = opcoes || {};
    var humor = APELIDOS[opcoes.humor] || opcoes.humor;
    if (!HUMOR[humor]) humor = 'feliz';
    var tam = +opcoes.tamanho || 120;
    var sentido = opcoes.lado === 'esq' ? -1 : 1;
    var H = HUMOR[humor];
    var id = 'nuvi-c' + (++contador);

    var bAcao = braco(H.bracos[0], sentido > 0 ? G.ombroD : G.ombroE, sentido);
    var bOutro = braco(H.bracos[1], sentido > 0 ? G.ombroE : G.ombroD, -sentido);
    var boch = H.bochecha
      ? '<ellipse cx="' + G.bochE[0] + '" cy="' + G.bochE[1] + '" rx="3.5" ry="2.2" fill="' + COR.bochecha + '" opacity="' + H.bochecha + '"/>' +
        '<ellipse cx="' + G.bochD[0] + '" cy="' + G.bochD[1] + '" rx="3.5" ry="2.2" fill="' + COR.bochecha + '" opacity="' + H.bochecha + '"/>'
      : '';
    var rosto = boch + olho(H.olhos, G.olhoE, sentido) + olho(H.olhos, G.olhoD, sentido) +
      sobrancelhas(H.sobr, sentido) + boca(H.boca, sentido);

    var nomes = {
      feliz: 'feliz', explicando: 'explicando', pensando: 'pensando',
      surpresa: 'surpresa', preocupada: 'preocupada', comemorando: 'comemorando'
    };
    var rotulo = opcoes.decorativa
      ? ' aria-hidden="true"'
      : ' role="img" aria-label="' + (opcoes.titulo || ('Nuvi, a nuvem pública, ' + nomes[humor])) + '"';

    return '<svg xmlns="http://www.w3.org/2000/svg" class="nuvi nuvi-h-' + humor + '" viewBox="0 0 120 120" width="' + tam + '" height="' + tam + '" focusable="false"' + rotulo + '>' +
      ESTILO +
      '<defs><clipPath id="' + id + '">' + nuvem('') + '</clipPath></defs>' +
      '<ellipse class="nuvi-sombra" cx="61" cy="112" rx="25" ry="3.6" fill="' + COR.escuro + '" opacity=".13"/>' +
      '<g class="nuvi-salto"><g class="nuvi-flutua">' +
      (H.extra === 'brilhos' ? extra('brilhos', sentido) : '') +
      placa() +
      '<g class="nuvi-corpo">' +
      nuvem(COR.contorno, ' stroke="' + COR.contorno + '" stroke-width="5" stroke-linejoin="round"') +
      nuvem(COR.corpo) +
      '<g clip-path="url(#' + id + ')"><ellipse cx="61" cy="105" rx="52" ry="17" fill="' + COR.barriga + '"/></g>' +
      '<path d="M26.5 65.5Q29.6 58.8 37 58M41.5 47Q44.6 40.2 52 39.2" fill="none" stroke="' + COR.vinco + '" stroke-width="2" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="nuvi-rosto">' + rosto + '</g>' +
      bOutro + bAcao +
      (H.extra && H.extra !== 'brilhos' ? extra(H.extra, sentido) : '') +
      '</g></g></svg>';
  }

  nuvi.humores = HUMORES.slice();
  P.nuvi = nuvi;
})();
