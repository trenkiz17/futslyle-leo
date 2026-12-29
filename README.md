# Futstyle · Loja esportiva

Protótipo de comércio eletrônico em HTML, CSS e JavaScript. O carrinho persiste no navegador com localStorage. A finalização é simulada e não envia dados de pagamento.

## Como testar

Na pasta do projeto, execute `python -m http.server 8000 --bind 127.0.0.1` e abra [a página de produto](http://127.0.0.1:8000/produtosteste.html).

1. Escolha uma imagem e o tamanho M. Adicione a camisa ao carrinho duas vezes.
2. Confira se há uma linha com duas unidades e total de R$ 259,80.
3. Adicione a mesma camisa em outro tamanho. Ela deve aparecer em uma linha separada.
4. Atualize a página, ajuste as quantidades e simule a compra.

Os testes de agrupamento, cálculo em centavos e persistência rodam com `node carrinho.test.cjs`.
