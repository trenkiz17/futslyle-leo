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
  modal.className = '';
  const sizes = tamanhos(p);
  modal.innerHTML = `<button id="close" aria-label="Fechar">×</button>
    <img class="photo" src="${p.img}" alt="${p.nome}">
    <form><small>${p.marca} / ${p.tipo}</small><h2 id="produto">${p.nome}</h2>
    <strong>${moeda.format(p.preco)}</strong>
    <fieldset><legend>Escolha o tamanho</legend>
    ${sizes.map(size => `<label><input required type="radio" name="tamanho" value="${size}" ${sizes.length === 1 ? "checked" : ""}><span>${size}</span></label>`).join('')}</fieldset>
    <div class="quantity"><button type="button" id="less" aria-label="Diminuir quantidade">−</button>
    <output id="units">1</output><button type="button" id="more" aria-label="Aumentar quantidade">+</button><b id="amount"></b></div>
    <button class="cta">Adicionar ao carrinho →</button>
    <button class="secondary" type="submit" value="stay">Adicionar e continuar na loja</button></form>`;
  $('#close').onclick = () => modal.close();
  let quantity = 1;
  function updateQuantity(delta) {
    quantity = Math.max(1, Math.min(99, quantity + delta));
    $('#units').textContent = quantity;
    $('#less').disabled = quantity === 1;
    $('#more').disabled = quantity === 99;
    $('#amount').textContent = moeda.format(subtotal({...p, qtd:quantity}) / 100);
  }
  updateQuantity(0);
  $('#less').onclick = () => updateQuantity(-1);
  $('#more').onclick = () => updateQuantity(1);
  $('dialog form').onsubmit = event => {
    event.preventDefault();
    const items = lerItens();
    adicionar(items, {...p, tamanho: event.target.elements.tamanho.value}, quantity);
    if (!salvar(items)) return;
    if (event.submitter?.value !== 'stay') {
      location.href = 'carrinho.html';
      return;
    }
    modal.close();
    count();
    notice(quantity + ' × ' + p.nome + ' no carrinho');
  };
  modal.showModal();
}

let timer;
function notice(message) {
  clearTimeout(timer);
  const box = $('#notice');
  box.textContent = message;
  box.hidden = false;
  timer = setTimeout(() => { box.hidden = true; }, 2800);
}

modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) modal.close();
});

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
      <div class="refine">
        <label>Marca<select id="brand"><option value="">Todas as marcas</option>${[...new Set(produtos.map(p=>p.marca))].sort().map(b=>'<option>'+esc(b)+'</option>').join('')}</select></label>
        <label>Tamanho<select id="sizeFilter"><option value="">Todos</option>${[...new Set(produtos.flatMap(tamanhos))].map(s=>'<option>'+s+'</option>').join('')}</select></label>
        <label>Preço máximo<select id="budget"><option value="">Sem limite</option><option value="150">R$ 150</option><option value="250">R$ 250</option><option value="500">R$ 500</option></select></label>
      </div>
      <div class="results"><p role="status"></p><button id="reset" class="secondary">Limpar filtros</button></div>
      <div class="grid"></div>
    </section>${home ? stories : ''}`;
  if (home) $('#feature').onclick = () => details(produtos.find(p => p.tipo === 'Chuteiras'));
  const input = $('input[type=search]');
  input.value = params.get('q') || '';
  let category = '';
  function render() {
    const saved = favorites();
    const result = filtrar(input.value, category, $('select').value, $('#brand').value, $('#sizeFilter').value, $('#budget').value)
      .filter(p => !savedOnly || saved.has(p.nome));
    document.querySelectorAll('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === category)));
    $('.results [role=status]').textContent = savedOnly && !saved.size ? 'Use o coração nos produtos para salvar seus favoritos neste navegador.' : !result.length ? 'Nenhum produto encontrado. Tente outro termo ou categoria.' :
      input.value ? result.length + ' resultado(s) para “' + input.value + '”' : result.length + (result.length===1 ? ' produto' : ' produtos');
    $('#reset').hidden = !(input.value || category || [...document.querySelectorAll('#catalogo select')].some(s=>s.value));
    $('.grid').replaceChildren();
    if (savedOnly && !saved.size) {
      $('.grid').innerHTML = '<a href="produtosteste.html" class="cta">Explorar catálogo →</a>';
    }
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
          notice(updated.has(p.nome) ? 'Salvo nos favoritos' : 'Removido dos favoritos');
        } catch { alert('Não foi possível salvar os favoritos.'); }
      };
      group.append(card, fav);
      $('.grid').append(group);
    }
  }
  $('#reset').onclick = () => {
    input.value = '';
    category = '';
    document.querySelectorAll('#catalogo select').forEach(s=>s.value='');
    if (params.has('q')) {
      params.delete('q');
      history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
    }
    render();
  };
  $('#filters').onclick = e => {
    if (e.target.tagName === 'BUTTON') { category = e.target.dataset.filter; render(); }
  };
  document.querySelectorAll('#catalogo select').forEach(s=>s.onchange=render);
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
  $('#finish').onclick = () => review(items);
}

function review(items) {
  modal.className = 'review';
  modal.innerHTML = `<button id="close" aria-label="Fechar">×</button>
    <h2 id="produto">Confira seu pedido</h2>
    ${items.map(item => `<p>${item.qtd} × ${esc(item.nome)} · ${esc(item.tamanho || '—')} <b>${moeda.format(subtotal(item)/100)}</b></p>`).join('')}
    <h3>Total ${total(items)}</h3>
    <p>Este pedido fica apenas no navegador. Não há cobrança nem envio.</p>
    <button class="cta" id="confirm">Confirmar simulação</button>
    <button class="secondary" id="back">Voltar ao carrinho</button>`;
  $('#close').onclick = $('#back').onclick = () => modal.close();
  modal.showModal();
  $('#confirm').onclick = () => {
    if (JSON.stringify(items) !== JSON.stringify(lerItens())) {
      modal.close();
      cart();
      notice('Carrinho atualizado. Confira os itens novamente.');
      return;
    }
    const text = items.map(p => p.qtd + ' × ' + p.nome + ' (' + (p.tamanho || '—') + ')').join(' · ');
    const order = {items, text, date: new Date().toLocaleDateString('pt-BR'), total: total(items)};
    try {
      localStorage.setItem('futstyle.pedidos', JSON.stringify([order,...orders()].slice(0,20)));
      localStorage.removeItem('carrinho');
      location.href = 'pedidos.html?concluido=1';
    } catch { alert('Não foi possível registrar a simulação neste navegador.'); }
  };
}

function profile() {
  panel('Meu perfil', `<p>Use um apelido para personalizar sua experiência neste dispositivo. Sem senha ou conta online.</p>
    <form id="profile"><label>Apelido <input maxlength="32" required></label><button class="cta">Salvar</button></form><p role="status"></p>
    <div class="actions"><a href="pedidos.html">Meus pedidos</a><a href="produtosteste.html?favoritos=1">Favoritos</a>
    <a href="carrinho.html">Meu carrinho</a></div>`);
  try { $('#profile input').value = localStorage.getItem('futstyle.apelido') || ''; } catch {}
  $('#profile').onsubmit = e => {
    e.preventDefault();
    try {
      const name = $('#profile input').value.trim();
      if (!name) {
        $('[role=status]').textContent = 'Digite um apelido para salvar.';
        return;
      }
      localStorage.setItem('futstyle.apelido', name);
      $('[role=status]').textContent = 'Tudo certo, ' + name + '!';
    } catch { $('[role=status]').textContent = 'Armazenamento indisponível.'; }
  };
}

function historyPanel() {
  const list = orders();
  let name = '';
  try { name = localStorage.getItem('futstyle.apelido'); } catch {}
  panel('Meus pedidos', (params.has('concluido') && list.length ? '<p class="success" role="status">Simulação concluída. Seu pedido foi salvo neste navegador.</p>' : '') + (name ? '<p>Olá, ' + esc(name) + '!</p>' : '') +
    (list.length ? '<p>Últimas simulações neste dispositivo</p>' + list.map((o,i) =>
      `<article><b>${esc(o.date)}</b><div>${esc(o.text)}</div><strong>${esc(o.total)}</strong>
      ${Array.isArray(o.items) && o.items.length ? `<button class="cta" data-repeat="${i}">Adicionar novamente</button>` : ''}</article>`).join('') :
      '<p>Nenhum pedido simulado neste navegador.</p>') + '<a href="produtosteste.html">Ver produtos →</a>');
  document.querySelectorAll('[data-repeat]').forEach(button => button.onclick = () => {
    const items = lerItens();
    for (const old of list[button.dataset.repeat].items) {
      const product = produtos.find(p => p.nome === old?.nome);
      if (!product || !tamanhos(product).map(String).includes(String(old.tamanho))) {
        notice('Um item mudou. Escolha a nova opção no catálogo.');
        return;
      }
      adicionar(items, {...product, tamanho: old.tamanho}, old.qtd);
    }
    if (salvar(items)) location.href = 'carrinho.html';
  });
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
if (page === 'contato') panel('Contato e ajuda', `
  <details><summary>Como escolher um tamanho?</summary><p>Abra um produto, escolha o tamanho e ajuste a quantidade com os botões − e +. Chuteiras infantis têm numeração própria.</p></details>
  <details><summary>Onde ficam meus pedidos?</summary><p>As simulações ficam no navegador em que foram feitas. <a href="pedidos.html">Ver pedidos →</a></p></details>
  <details><summary>Posso comprar de verdade?</summary><p>Esta loja é uma demonstração. Não há cobrança, pagamento ou entrega.</p></details>
  <p>Quer sugerir melhorias?</p><div class="actions"><a class="cta" href="https://github.com/trenkiz17/futslyle-leo">Projeto no GitHub ↗</a>
  <a href="https://www.linkedin.com/in/leonardo-barbosa-silva-b9122734b/">LinkedIn do autor ↗</a></div>`);
