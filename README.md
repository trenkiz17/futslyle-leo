# Fut Style

[Explorar a loja](https://trenkiz17.github.io/futslyle-leo/) · [Ver catálogo](https://trenkiz17.github.io/futslyle-leo/produtosteste.html)

Projeto escolar de uma loja de futebol desenvolvido em HTML, CSS e JavaScript puro. A compra é simulada, com preços ilustrativos e sem cobrança, envio ou cadastro em servidor.

## Experimente

1. Salve um item com o botão de coração e abra os favoritos no cabeçalho. Busque **Brasil** e ordene pelo menor preço.
2. Adicione uma camisa M duas vezes e outra G. O carrinho agrupa as peças por produto e tamanho.
3. Recarregue a página e altere a quantidade. O total é calculado em centavos.
4. Simule a compra e consulte **Pedidos**. O histórico guarda até 20 simulações neste navegador.

## Desenvolvimento

Na raiz do projeto, execute `python -m http.server 8000 --bind 127.0.0.1` e abra [localhost:8000](http://localhost:8000). Use `node carrinho.test.cjs` para testar busca, filtros, ordenação, agrupamento, cálculo e persistência.

| Arquivo | Responsabilidade |
| --- | --- |
| [loja.js](loja.js) | Navegação, páginas, seleção de tamanho e pedidos |
| [carrinho.js](carrinho.js) | Catálogo, pesquisa e operações do carrinho |
| [style.css](style.css) | Layout responsivo e estados dos controles |

Os endereços das páginas originais foram mantidos. Os favoritos, o carrinho, o apelido opcional e os pedidos ficam no localStorage. Limpar os dados do site apaga essas informações.

## Catálogo e controles

20 opções, incluindo kits. O catálogo usa fotos deste projeto e de suas versões anteriores. Os modelos infantis têm numeração própria. A busca aceita nomes, marcas e categorias.

Use **Adicionar e continuar na loja** para montar o carrinho sem sair da vitrine. Abra o carrinho para revisar os itens e confirmar a simulação. Em **Pedidos**, use **Adicionar novamente** para repetir uma seleção. O histórico antigo continua disponível mesmo sem essa opção.

## Busca combinada

Combine categoria, marca, tamanho, preço máximo e busca por texto. Os mesmos filtros funcionam nos favoritos. **Limpar filtros** restaura o catálogo da página atual.
