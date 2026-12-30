const assert = require('node:assert/strict');
const { adicionar, subtotal, lerItens, salvar } = require('./carrinho.js');
let valor = 'invalido';
global.localStorage = {getItem: () => valor, setItem: (_, v) => {valor = v;}};
const itens = lerItens();
assert.deepEqual(itens, []);
const camisa = {nome: 'Camisa', tamanho: 'M', preco: 129.9};
adicionar(itens, camisa);
adicionar(itens, camisa);
adicionar(itens, {...camisa, tamanho: 'G'});
assert.equal(itens.length, 2);
assert.equal(subtotal(itens[0]), 25980);
assert.equal(subtotal(itens[1]), 12990);
salvar(itens);
assert.deepEqual(lerItens(), itens);
salvar([]);
assert.deepEqual(lerItens(), []);

const { filtrar, produtos } = require('./carrinho.js');
assert.equal(filtrar('nike BRASIL', '').length, 3);
assert.equal(filtrar('psg', '')[0].nome, 'Paris Saint-Germain I');
assert.equal(filtrar('adidas', 'Bolas').length, 2);
assert.equal(filtrar('azzzz', '').length, 0);
assert.equal(filtrar('', '', 'maior')[0].tipo, 'Chuteiras');
assert.equal(produtos[0].nome, 'Brasil II');

const { tamanhos } = require('./carrinho.js');
assert.equal(new Set(produtos.map(p => p.nome)).size, 20);
for (const p of produtos) {
  assert(tamanhos(p).length && p.preco > 0);
  assert(filtrar(p.nome, p.tipo).includes(p));
  const cesta = [];
  adicionar(cesta, p, 2);
  adicionar(cesta, p, 3);
  assert.equal(subtotal(cesta[0]), Math.round(p.preco * 100) * 5);
  adicionar(cesta, p, -2);
  assert.equal(cesta[0].qtd, 5);
}

assert.equal(filtrar('', 'Bolas', '', '', 'M').length,0);
assert.equal(filtrar('', 'Chuteiras', '', 'Adidas','29',200).length,1);
assert.equal(filtrar('', '', '', '', '', '1').length,0);
