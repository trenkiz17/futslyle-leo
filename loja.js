'use strict';

const $ = selector => document.querySelector(selector);
const page = document.body.dataset.page;
const main = $('main');
const modal = $('dialog');
const params = new URLSearchParams(location.search);
const home = page === 'index';
const esc = value => String(value).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const total = items => moeda.format(items.reduce((sum, item) => sum + subtotal(item), 0) / 100);
const icon = path => '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
const logo = '<a href="index.html" class="logo" aria-label="Fut Style, início">FUT<span>STYLE</span></a>';
const searchIcon = icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>');
const bag = icon('<path d="M4 8h16l1 13H3L4 8Zm5 0V6a3 3 0 0 1 6 0v2"/>');
const person = icon('<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>');

$('header').innerHTML = `<div class="wrap top">${logo}
  <nav><a href="index.html">Início</a><a href="produtosteste.html">Produtos</a>
  <a href="pedidos.html">Pedidos</a><a href="quemsomos.html">Sobre</a></nav>
  <form action="busca.html" role="search"><input name="q" type="search" aria-label="Buscar produtos" placeholder="Buscar na loja"><button aria-label="Buscar">${searchIcon}</button></form>
  <a href="produtosteste.html?favoritos=1" aria-label="Favoritos">${icon('<path d="M12 21 3 12C-3 5 6-1 12 6c6-7 15-1 9 6Z"/>')}</a>
  <a href="cadrasto.html" aria-label="Meu perfil">${person}</a>
  <a class="bag" href="carrinho.html" aria-label="Carrinho">${bag}<b id="count"></b></a>
</div>`;
$('footer').innerHTML = `<div class="wrap top">${logo}<a href="quemsomos.html">Quem somos</a>
  <a href="contato.html">Contato</a><small>Projeto escolar · Loja demonstrativa</small></div>`;
const current = $('nav a[href="' + page + '.html"]');
if (current) current.setAttribute('aria-current', 'page');

function count() {
  $('#count').textContent = lerItens().reduce((sum, item) => sum + item.qtd, 0);
}

function details(p) {
  const sizes = {Camisas: ['P','M','G','GG'], Chuteiras: [37,38,39,40,41,42,43], Bolas: [5]}[p.tipo];
  modal.innerHTML = `<button id="close" aria-label="Fechar">×</button>
    <img class="photo" src="${p.img}" alt="${p.nome}">
    <form><small>${p.marca} / ${p.tipo}</small><h2 id="produto">${p.nome}</h2>
    <strong>${moeda.format(p.preco)}</strong>
    <fieldset><legend>Escolha o tamanho</legend>
    ${sizes.map(size => `<label><input required type="radio" name="tamanho" value="${size}"><span>${size}</span></label>`).join('')}</fieldset>
    <button class="cta">Adicionar ao carrinho →</button></form>`;
  $('#close').onclick = () => modal.close();
  $('dialog form').onsubmit = event => {
    event.preventDefault();
    const items = lerItens();
    adicionar(items, {...p, tamanho: event.target.elements.tamanho.value});
    if (salvar(items)) location.href = 'carrinho.html';
  };
  modal.showModal();
}

function favorites() {
  try {
    const values = JSON.parse(localStorage.getItem('futstyle.favoritos'));
    return new Set(Array.isArray(values) ? values : []);
  } catch { return new Set(); }
}

function catalog() {
  const savedOnly = params.get('favoritos') === '1';
  const stories = `<section class="wrap stories" aria-label="Coleções">
    <a href="busca.html?q=camisas"><img loading="lazy" src="imgi/Lamine-Yamal-adidas.jpg" alt="">
    <div><small>COLEÇÃO DE CAMISAS</small><h2>Vista suas cores.</h2><b>Ver camisas ↗</b></div></a>
    <a href="busca.html?q=adidas"><img loading="lazy" src="imgi/post-adidas-f50-messi-triunfo-estelar-campojpg4.webp" alt="">
    <div><small>SELEÇÃO ADIDAS</small><h2>Do treino ao jogo.</h2><b>Explorar coleção ↗</b></div></a>
  </section>`;
  const hero = `<section class="hero">
    <img src="imgi/f50-elite-laceless-e-um-dos-tres-modelos-divulgados-pela-adidas-1717556912069_v2_1440x1440 (1).jpg" alt="Chuteiras brancas F50 Elite" fetchpriority="high">
    <div class="wrap"><small>ADIDAS &nbsp; / &nbsp; F50 ELITE</small>
    <h1>ESTILO QUE<br>ENTRA EM <em>CAMPO.</em></h1>
    <button class="cta" id="feature">Ver chuteira <span>↗</span></button><a class="jump" href="#catalogo">Ver coleção ↓</a></div></section>`;
  main.innerHTML = (home ? hero : '') + `
    <section class="wrap section" id="catalogo">
      <div class="heading"><h2>${home ? 'Destaques' : savedOnly ? 'Favoritos' : 'Produtos'}</h2>
      <select aria-label="Ordenar por"><option value="">Relevância</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select></div>
      <div id="filters">${['','Camisas','Chuteiras','Bolas'].map(t => `<button data-filter="${t}">${t || 'Todos'}</button>`).join('')}</div>
      <p role="status"></p><div class="grid"></div>
    </section>${home ? stories : ''}`;
  if (home) $('#feature').onclick = () => details(produtos.find(p => p.tipo === 'Chuteiras'));
  const input = $('input[type=search]');
  input.value = params.get('q') || '';
  let category = '';
  function render() {
    const saved = favorites();
    const result = filtrar(input.value, category, $('select').value)
      .filter(p => !savedOnly || saved.has(p.nome));
    document.querySelectorAll('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === category)));
    $('[role=status]').textContent = savedOnly && !saved.size ? 'Use o coração nos produtos para salvar seus favoritos neste navegador.' : !result.length ? 'Nenhum produto encontrado. Tente outro termo ou categoria.' :
      input.value ? result.length + ' resultado(s) para “' + input.value + '”' : '';
    $('.grid').replaceChildren();
    for (const p of result) {
      const card = document.createElement('button');
      card.className = 'card';
      card.innerHTML = `<div><img loading="lazy" src="${p.img}" alt=""><span>↗</span></div>
        <small>${p.marca} · ${p.tipo}</small><strong>${p.nome}</strong>${moeda.format(p.preco)}`;
      card.onclick = () => details(p);
      const group = document.createElement('div');
      group.className = 'product';
      const fav = document.createElement('button');
      fav.className = 'fav';
      fav.innerHTML = icon('<path d="M12 21 3 12C-3 5 6-1 12 6c6-7 15-1 9 6Z"/>');
      fav.setAttribute('aria-label', 'Favorito: ' + p.nome);
      fav.setAttribute('aria-pressed', String(saved.has(p.nome)));
      fav.onclick = () => {
        const updated = favorites();
        if (updated.has(p.nome)) updated.delete(p.nome);
        else updated.add(p.nome);
        try {
          localStorage.setItem('futstyle.favoritos', JSON.stringify([...updated]));
          fav.setAttribute('aria-pressed', String(updated.has(p.nome)));
          if (savedOnly) render();
        } catch { alert('Não foi possível salvar os favoritos.'); }
      };
      group.append(card, fav);
      $('.grid').append(group);
    }
  }
  $('#filters').onclick = e => {
    if (e.target.tagName === 'BUTTON') { category = e.target.dataset.filter; render(); }
  };
  $('select').onchange = render;
  input.oninput = render;
  window.addEventListener('pageshow', render);
  window.addEventListener('storage', render);
  render();
}

function panel(title, body) {
  main.innerHTML = `<section class="wrap section panel"><h1>${title}</h1>${body}</section>`;
}

function orders() {
  try {
    const list = JSON.parse(localStorage.getItem('futstyle.pedidos'));
    return Array.isArray(list) ? list.filter(o => o && typeof o.text === 'string') : [];
  } catch { return []; }
}

function cart() {
  const items = lerItens();
  count();
  panel('Seu carrinho', items.length ? '<div class="basket"><div>' + items.map((p,i) => `
    <article>
      ${produtos.some(product => product.img === p.img) ? '<img src="' + esc(p.img) + '" alt="">' : ''}
      <div><strong>${esc(p.nome)}</strong><br>Tamanho ${esc(p.tamanho || '—')} · ${moeda.format(p.preco)}</div>
      <div class="actions" data-index="${i}">
        <button aria-label="Diminuir" data-step="-1" ${p.qtd === 1 ? 'disabled' : ''}>−</button>${p.qtd}
        <button aria-label="Aumentar" data-step="1">+</button><button data-step="0">Remover</button>
      </div><strong>${moeda.format(subtotal(p)/100)}</strong>
    </article>`).join('') + `</div><aside><small>RESUMO DO PEDIDO</small><p>Itens <b>${items.reduce((sum,item) => sum + item.qtd,0)}</b></p><p>Entrega <b>Simulada</b></p><h2>Total ${total(items)}</h2><p>Sem cobrança ou envio real.</p>
    <button class="cta" id="finish">Simular compra →</button></aside></div>` : '<p>Seu carrinho está vazio.</p>');
  $('.panel').insertAdjacentHTML('beforeend','<p><a href="produtosteste.html">Continuar comprando →</a></p>');
  if (!items.length) return;
  document.querySelectorAll('[data-step]').forEach(btn => btn.onclick = () => {
    const i = Number(btn.parentElement.dataset.index);
    const step = Number(btn.dataset.step);
    const next = items.slice();
    if (!step) next.splice(i,1);
    else next[i] = {...items[i], qtd: items[i].qtd + step};
    if (salvar(next)) cart();
  });
  $('#finish').onclick = () => {
    const text = items.map(p => p.qtd + ' × ' + p.nome + ' (' + (p.tamanho || '—') + ')').join(' · ');
    const order = {text, date: new Date().toLocaleDateString('pt-BR'), total: total(items)};
    try {
      localStorage.setItem('futstyle.pedidos', JSON.stringify([order,...orders()].slice(0,20)));
      localStorage.removeItem('carrinho');
      location.href = 'pedidos.html';
    } catch { alert('Não foi possível registrar a simulação neste navegador.'); }
  };
}

function profile() {
  panel('Meu perfil', `<p>Use um apelido para personalizar sua experiência neste dispositivo. Sem senha ou conta online.</p>
    <form id="profile"><label>Apelido <input maxlength="32" required></label><button class="cta">Salvar</button></form><p role="status"></p>`);
  try { $('#profile input').value = localStorage.getItem('futstyle.apelido') || ''; } catch {}
  $('#profile').onsubmit = e => {
    e.preventDefault();
    try {
      const name = $('#profile input').value.trim();
      if (!name) return;
      localStorage.setItem('futstyle.apelido', name);
      $('[role=status]').textContent = 'Tudo certo, ' + name + '!';
    } catch { $('[role=status]').textContent = 'Armazenamento indisponível.'; }
  };
}

function historyPanel() {
  const list = orders();
  let name = '';
  try { name = localStorage.getItem('futstyle.apelido'); } catch {}
  panel('Meus pedidos', (name ? '<p>Olá, ' + esc(name) + '!</p>' : '') +
    (list.length ? '<p>Últimas simulações neste dispositivo</p>' + list.map(o =>
      `<article><b>${esc(o.date)}</b><div>${esc(o.text)}</div><strong>${esc(o.total)}</strong></article>`).join('') :
      '<p>Nenhum pedido simulado neste navegador.</p>') + '<a href="produtosteste.html">Ver produtos →</a>');
}

function sync() {
  count();
  if (page === 'carrinho') cart();
  if (page === 'pedidos') historyPanel();
}
window.addEventListener('pageshow', () => { if (modal.open) modal.close(); sync(); });
window.addEventListener('storage', sync);
sync();
if (home || ['busca','produtosteste'].includes(page)) catalog();
if (page === 'cadrasto') profile();
if (page === 'quemsomos') panel('Sobre a Fut Style', '<div class="about"><img src="imgi/Lamine-Yamal-adidas.jpg" alt="Atleta na arquibancada"><div><p>Uma loja de futebol criada por Leonardo Barbosa Silva como projeto escolar. A proposta é testar uma compra completa, da escolha da camisa ao histórico de pedidos, usando HTML, CSS e JavaScript.</p><p>Os preços são ilustrativos. Nenhuma compra é real.</p><a href="contato.html">Contato →</a></div></div>');
if (page === 'contato') panel('Contato', '<p>Quer conversar sobre o projeto ou sugerir uma melhoria?</p><a href="https://github.com/trenkiz17/futslyle-leo">Ver projeto no GitHub ↗</a> · <a href="https://www.linkedin.com/in/leonardo-barbosa-silva-b9122734b/">LinkedIn do autor ↗</a>');
