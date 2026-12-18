# Rayanni · Galeria virtual

[Visitar a galeria](https://rayanni.com.br/) · [Explorar o catálogo](pages/artes.html) · [Ver os testes](tests/galeria.spec.js)

A galeria reúne 32 obras e dois modelos de necessaire da artista Rayanni. O visitante filtra telas por tamanho, amplia as imagens e reúne peças em um carrinho de interesse. No site oficial, a conversa sobre disponibilidade, preço e frete acontece pelo WhatsApp.

**Na demonstração, o botão “Ver mensagem” mostra o texto na própria página.** Você pode testar o fluxo sem abrir o WhatsApp ou enviar um pedido. A seleção fica no navegador e pode ser apagada pelo botão “Limpar carrinho”.

## Como explorar o código

| Recurso | Implementação |
| --- | --- |
| Página inicial | O [carrossel](index.html) alterna obras em destaque e oferece controles de navegação manual. |
| Catálogo | Os atributos `data-filter` e `data-category` da [galeria de artes](pages/artes.html) relacionam cada dimensão às respectivas obras. |
| Fotos | A [página de necessaires](pages/necessaires.html) agrupa as imagens de cada modelo. As setas do teclado percorrem as fotos e Esc fecha a visualização ampliada. |
| Carrinho | O [JavaScript](js/script.js) identifica cada peça pelo ID, evita itens duplicados e recupera a seleção do `localStorage` ao trocar de página. |
| Layout responsivo | O [CSS](css/styles.css) adapta grades e navegação à largura da tela. No celular, um botão flutuante mantém o carrinho acessível. |

## Executar a demonstração

O site usa HTML, CSS e JavaScript sem etapa de compilação. Para que as quatro páginas compartilhem o mesmo armazenamento local, sirva a raiz do repositório por HTTP. Com Python 3 instalado, execute o comando abaixo nessa pasta.

```sh
python -m http.server 5500 --bind 127.0.0.1
```

Abra [a galeria local](http://127.0.0.1:5500/), entre em **Artes** e selecione o filtro **35x45**. Adicione a obra ao carrinho, escolha uma necessaire e confira a prévia na [página do carrinho](http://127.0.0.1:5500/pages/carrinho.html).

## Testes de interface

A suíte usa Playwright em duas larguras de tela, 1366 e 390 pixels. Os testes carregam os arquivos locais e bloqueiam requisições externas. Com Node.js e npm instalados, execute a partir da raiz do repositório.

```sh
cd tests
npm ci
npx playwright install chromium
npm test
```

Os três cenários verificam filtros e navegação por teclado, ampliação de fotos e o fluxo do carrinho. O último cobre persistência após recarregar, prevenção de duplicatas, prévia da mensagem, remoção de itens e limpeza.

## Publicação

Esta cópia serve para demonstração. A [configuração da Vercel](vercel.json) impede que commits na `main` iniciem deploys automáticos pela integração com o GitHub. O site oficial mantém o atendimento real da artista.

Desenvolvimento por [KD-Solutions](https://kdsolutionsweb.com.br/) · [Licença](LICENSE)
