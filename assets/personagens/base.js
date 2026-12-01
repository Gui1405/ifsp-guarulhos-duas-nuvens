// Registro comum dos personagens. Cada arquivo (nuvi.js, raquel.js) registra a sua funcao aqui.
// Contrato: Personagens.nuvi(opcoes) e Personagens.raquel(opcoes) devolvem uma string <svg>.
// opcoes = { humor: 'feliz' | 'explicando' | 'pensando' | 'surpresa' | 'preocupada' | 'comemorando', tamanho: numero em px (largura) }
window.Personagens = window.Personagens || {};
window.Personagens.desenhar = function (quem, opcoes) {
  var f = window.Personagens[quem];
  if (typeof f === 'function') return f(opcoes || {});
  var cor = quem === 'raquel' ? '#C2531B' : '#1E73C8';
  var t = (opcoes && opcoes.tamanho) || 120;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' + t + '" height="' + t + '" role="img" aria-label="' + quem + '"><circle cx="60" cy="60" r="50" fill="' + cor + '"/></svg>';
};
