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

function adicionar(itens, produto, quantidade = 1) {
  if (!Number.isSafeInteger(quantidade) || quantidade < 1) return;
  const encontrado = itens.find(item => item.nome === produto.nome &&
    item.tamanho === produto.tamanho && item.preco === produto.preco && item.img === produto.img);
  if (encontrado) encontrado.qtd += quantidade;
  else itens.push({ ...produto, qtd: quantidade });
}

function subtotal(item) {
  return Math.round(item.preco * 100) * item.qtd;
}

const moeda = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});

const produtos = [
  { nome: 'Brasil II', marca: 'Nike', tipo: 'Camisas', img: 'imgi/camisa-selecao-brasil-ii-2223-nike-azul-da-sports-oficial-1.webp', preco: 129.9 },
  { nome: 'Barcelona I', marca: 'Nike', tipo: 'Camisas', img: 'imgi/titular-barcelona.webp', preco: 169.9 },
  { nome: 'Real Madrid II', marca: 'Adidas', tipo: 'Camisas', img: 'imgi/camisa-reserva-do-real-madrid-2023-2024-adidas-kit-1.webp', preco: 159.9 },
  { nome: 'Paris Saint-Germain I', marca: 'Nike', tipo: 'Camisas', img: 'imgi/camisa-titular-do-psg-2023-2024-nike-1.webp', preco: 149.9 },
  { nome: 'F50 Elite Laceless', marca: 'Adidas', tipo: 'Chuteiras', img: 'imgi/f50-elite-laceless-e-um-dos-tres-modelos-divulgados-pela-adidas-1717556912069_v2_1440x1440 (1).jpg', preco: 899.9 },
  { nome: 'Flamengo I', marca: 'Adidas', tipo: 'Camisas', img: 'imgi/images.jpg', preco: 139.9 },
  { nome: 'Al Rihla', marca: 'Adidas', tipo: 'Bolas', img: 'imgi/bola.jpg', preco: 119.9 },
  { nome: 'Brasil Treino', marca: 'Nike', tipo: 'Camisas', img: 'imgi/download (1).jpg', preco: 99.9 },
  {"nome":"Juventus III","marca":"Adidas","tipo":"Camisas","img":"imgi/asdfghjklç.jpg","preco":159.9},
  {"nome":"Mercurial Campo","marca":"Nike","tipo":"Chuteiras","img":"imgi/02417551A11.avif","preco":499.9},
  {"nome":"Manchester United I","marca":"Adidas","tipo":"Camisas","img":"imgi/oi.jpg","preco":169.9},
  {"nome":"Predator League Futsal Infantil","marca":"Adidas","tipo":"Chuteiras","img":"imgi/chuteira-predator-league-futsal-infantil.avif","preco":249.9,"tamanhos":[29,30,31,32,33,34,35,36]},
  {"nome":"Inter Miami I","marca":"Adidas","tipo":"Camisas","img":"imgi/download (2).jpg","preco":169.9},
  {"nome":"Chelsea Retrô","marca":"Adidas","tipo":"Camisas","img":"imgi/download (3).jpg","preco":129.9},
  {"nome":"Al Nassr I","marca":"Al Nassr","tipo":"Camisas","img":"imgi/images (2).jpg","preco":149.9},
  {"nome":"Predator Essentials Futsal Infantil","marca":"Adidas","tipo":"Chuteiras","img":"imgi/chuteira-predator-25-essentials-futsal-infantil.avif","preco":199.9,"tamanhos":[29,30,31,32,33,34,35,36]},
  {"nome":"Real Madrid I","marca":"Adidas","tipo":"Camisas","img":"imgi/download.jpg","preco":159.9},
  {"nome":"Kit de 3 bolas Al Rihla","marca":"Adidas","tipo":"Bolas","img":"imgi/bola.jpg","preco":329.9},
  {"nome":"Treino 10","marca":"Fut Style","tipo":"Camisas","img":"imgi/images (1).jpg","preco":89.9},
  {"nome":"Kit de 2 camisas Brasil II","marca":"Nike","tipo":"Camisas","img":"imgi/camisa-selecao-brasil-ii-2223-nike-azul-da-sports-oficial-1.webp","preco":239.9},
];

function tamanhos(p) {
  return p.tamanhos || {Camisas: ['P','M','G','GG'], Chuteiras: [37,38,39,40,41,42,43], Bolas: [5]}[p.tipo];
}

function normalizar(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function filtrar(termo, tipo, ordem, marca, tamanho, limite) {
  const termos = normalizar(termo).split(/\s+/);
  const lista = produtos.filter(p => {
    const descricao = normalizar([p.tipo, p.marca, p.nome, p.nome.startsWith('Paris') ? 'PSG' : ''].join(' '));
    return (!marca || p.marca === marca) && (!tamanho || tamanhos(p).map(String).includes(String(tamanho))) &&
      (!limite || p.preco <= Number(limite)) && (!tipo || p.tipo === tipo) && termos.every(t => descricao.includes(t));
  });
  if (ordem === 'menor') lista.sort((a,b) => a.preco - b.preco);
  if (ordem === 'maior') lista.sort((a,b) => b.preco - a.preco);
  return lista;
}

if (typeof module !== 'undefined') {
  module.exports = { adicionar, subtotal, lerItens, salvar, filtrar, produtos, tamanhos };
}
