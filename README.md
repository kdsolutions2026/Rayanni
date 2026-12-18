# Rayanni · Galeria virtual

[Galeria oficial](https://rayanni.com.br/) · [Catálogo de obras](pages/artes.html) · [Carrinho](pages/carrinho.html) · [Testes de interface](tests/galeria.spec.js)

A galeria apresenta **32 obras e dois modelos de necessaire** da artista Rayanni. O visitante pode filtrar telas por tamanho, ampliar as fotos e reunir peças em um carrinho de interesse. No site oficial, a artista combina disponibilidade, preço e frete pelo WhatsApp.

> **Nesta demonstração, o botão Ver mensagem exibe o pedido na própria página.** Você pode testar o fluxo completo sem abrir o WhatsApp ou enviar uma solicitação à artista.

## Experimente o carrinho

O site usa HTML, CSS e JavaScript sem etapa de compilação. Para que todas as páginas compartilhem o mesmo armazenamento do navegador, inicie um servidor HTTP na raiz do repositório com Python 3.

```sh
python -m http.server 5500 --bind 127.0.0.1
```

1. Abra a [galeria local](http://127.0.0.1:5500/), entre em **Artes** e selecione o filtro **35x45**.
2. Adicione a obra **One Piece** duas vezes. O carrinho deve mostrar uma única cópia.
3. Em **Necessaires**, selecione **Necessaire Box IRIS**. Abra o [carrinho local](http://127.0.0.1:5500/pages/carrinho.html) e recarregue a página. As duas peças devem continuar na lista.
4. Clique em **Ver mensagem**. Remova a obra e gere a mensagem novamente. Apenas a necessaire deve aparecer.
5. Use **Limpar carrinho** para apagar a seleção. Com a lista vazia, o botão de prévia fica desativado.

## Como a seleção acompanha o visitante

O [script da galeria](js/script.js) usa o identificador de cada peça para impedir duplicatas. Ele salva a seleção na chave `rayanni-cart` do `localStorage` e recupera os itens ao trocar de página. A seleção pertence ao navegador em uso. Ela não cria uma reserva com a artista.

| Área | O que observar |
| --- | --- |
| [Página inicial](index.html) | O carrossel alterna destaques e oferece controles manuais. É possível entrar na galeria com o teclado. |
| [Artes](pages/artes.html) | Os atributos `data-filter` e `data-category` relacionam o tamanho escolhido às obras visíveis. |
| [Necessaires](pages/necessaires.html) | Cada modelo tem uma sequência de fotos. As setas percorrem as imagens e Esc fecha a ampliação. |
| [Layout responsivo](css/styles.css) | As grades se adaptam à tela e o botão flutuante mantém o carrinho acessível no celular. |

## Testes com Playwright

Com Node.js e npm instalados, execute a partir da raiz do projeto.

```sh
cd tests
npm ci
npx playwright install chromium
npm test
```

A [configuração](tests/playwright.config.js) executa cada um dos três cenários em duas telas, 1366 × 768 e 390 × 844. Os [testes](tests/galeria.spec.js) carregam os arquivos locais e bloqueiam requisições externas.

- **Catálogo** — entrada pelo teclado e correspondência entre cada filtro e as dimensões exibidas.
- **Fotos** — navegação pelas imagens com as setas e fechamento com Esc.
- **Carrinho** — persistência, prevenção de duplicatas, atualização da prévia, remoção e limpeza.

## Publicação

A [configuração da Vercel](vercel.json) desativa a publicação automática da branch `main`. O atendimento real permanece no site oficial.

Desenvolvimento por [KD Solutions](https://kdsolutionsweb.com.br/) · [Licença MIT](LICENSE)
