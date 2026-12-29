'use strict';

function lerItens() {
  try {
    const dados = JSON.parse(localStorage.getItem('carrinho'));
    if (!Array.isArray(dados)) return [];
    return dados.filter(item => item && typeof item.nome === 'string' &&
      Number.isFinite(item.preco) && item.preco >= 0 &&
      Number.isSafeInteger(item.qtd) && item.qtd > 0);
  } catch {
    return [];
  }
}

function salvar(itens) {
  try {
    localStorage.setItem('carrinho', JSON.stringify(itens));
    return true;
  } catch {
    alert('Não foi possível salvar. Verifique se o navegador permite armazenamento local.');
    return false;
  }
}

function adicionar(itens, produto) {
  const encontrado = itens.find(item => item.nome === produto.nome &&
    item.tamanho === produto.tamanho && item.preco === produto.preco && item.img === produto.img);
  if (encontrado) encontrado.qtd++;
  else itens.push({ ...produto, qtd: 1 });
}

function subtotal(item) {
  return Math.round(item.preco * 100) * item.qtd;
}

const moeda = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});

function mostrarCarrinho() {
  const itens = lerItens();
  const lista = document.querySelector('#lista');
  lista.replaceChildren();
  if (!itens.length) lista.textContent = 'Seu carrinho está vazio.';
  itens.forEach((item, indice) => {
    const linha = document.createElement('li');
    const titulo = document.createElement('strong');
    titulo.textContent = item.nome + (item.tamanho ? ' · ' + item.tamanho : '');
    if (typeof item.img === 'string' && /^imgi\/[^/]+$/.test(item.img)) {
      const foto = document.createElement('img');
      foto.src = item.img;
      foto.alt = '';
      linha.append(foto);
    }
    const valor = document.createElement('span');
    valor.textContent = item.qtd + ' × ' + moeda.format(item.preco) + ' = ' + moeda.format(subtotal(item) / 100);
    linha.append(titulo, valor);
    for (const [rotulo, delta] of [['−', -1], ['+', 1], ['Remover', 0]]) {
      const botao = document.createElement('button');
      botao.textContent = rotulo;
      botao.disabled = delta === -1 && item.qtd === 1;
      botao.setAttribute('aria-label', (delta ? delta > 0 ? 'Aumentar ' : 'Diminuir ' : 'Remover ') + titulo.textContent);
      botao.onclick = () => {
        const novos = itens.slice();
        if (delta) novos[indice] = {...item, qtd: item.qtd + delta};
        else novos.splice(indice, 1);
        if (salvar(novos)) mostrarCarrinho();
      };
      linha.append(botao);
    }
    lista.append(linha);
  });
  document.querySelector('#total').textContent = moeda.format(itens.reduce((s, i) => s + subtotal(i), 0) / 100);
  document.querySelector('#finalizar').disabled = !itens.length;
}

if (typeof module !== 'undefined') {
  module.exports = { adicionar, subtotal, lerItens, salvar };
} else if (document.querySelector('#comprar')) {
  document.querySelector('#comprar').onclick = () => {
    const itens = lerItens();
    adicionar(itens, {
      nome: 'Camisa Esportiva Oficial', preco: 129.90,
      tamanho: document.querySelector('#tamanho').value,
      img: document.querySelector('#imagem-principal').getAttribute('src')
    });
    if (salvar(itens)) location.href = 'carrinho.html';
  };
} else {
  window.addEventListener('pageshow', mostrarCarrinho);
  window.addEventListener('storage', mostrarCarrinho);
  document.querySelector('#finalizar').onclick = () => {
    if (salvar([])) {
      mostrarCarrinho();
      document.querySelector('#mensagem').textContent = 'Simulação concluída. Nenhum pagamento foi realizado.';
    }
  };
}
