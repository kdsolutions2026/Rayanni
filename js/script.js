const CART_KEY = 'rayanni-cart';

const menuButton = document.querySelector('[data-menu-button]');
const nav = document.querySelector('[data-nav]');
const filters = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-category]');
const addCartButtons = document.querySelectorAll('[data-add-cart]');
const cartItemsNode = document.querySelector('[data-cart-items]');
const clearCartButton = document.querySelector('[data-clear-cart]');
const previewButton = document.querySelector('[data-whatsapp-checkout]');
const preview = document.getElementById('order-preview');
const linkedCards = document.querySelectorAll('[data-card-link]');
const galleryTriggers = document.querySelectorAll('[data-gallery-images]');
const revealTargets = document.querySelectorAll(
  '.section-heading, .art-card, .feature-image, .feature-copy, .product-grid article, .contact > div, .contact-form, .cart-item'
);

const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) =>
      ['id', 'name', 'type', 'price', 'image'].every((field) => typeof item?.[field] === 'string') &&
      /^\.\.\/assets\/[\w-]+\.(jpe?g|png|webp)$/i.test(item.image)
    );
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
};

const createFloatingCartButton = () => {
  const isInsidePagesFolder = window.location.pathname.includes('/pages/');
  const cartHref = isInsidePagesFolder ? 'carrinho.html' : 'pages/carrinho.html';

  const button = document.createElement('a');
  button.className = 'floating-cart-button';
  button.href = cartHref;
  button.setAttribute('aria-label', 'Abrir carrinho');
  button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 8h14l-1.6 8.2a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.6L5.6 4H3" />
      <circle cx="9.5" cy="21" r="1.4" />
      <circle cx="17.5" cy="21" r="1.4" />
    </svg>
    <span data-cart-count>0</span>
  `;

  document.body.appendChild(button);
};

const updateCartCount = () => {
  const total = readCart().length;
  document.querySelectorAll('[data-cart-count]').forEach((node) => {
    node.textContent = String(total);
  });
  document.querySelectorAll('[data-cart-word]').forEach((node) => {
    node.textContent = total === 1 ? 'item' : 'itens';
  });
};

const buildWhatsAppMessage = (cart) => {
  const lines = cart.map((item, index) => `${index + 1}. ${item.name} (${item.type}) - ${item.price}`);
  return "Oi, Rayanni! Tenho interesse nestes itens:\n\n" +
    lines.join('\n') + '\n\nPode me passar valores e frete?';
};

const createCartItem = (item) => {
  const article = document.createElement('article');
  article.className = 'cart-item';
  const image = document.createElement('img');
  image.src = item.image;
  image.alt = item.name;
  const details = document.createElement('div');
  for (const [tag, text] of [['h3', item.name], ['p', item.type], ['p', item.price]]) {
    const node = document.createElement(tag);
    node.textContent = text;
    details.append(node);
  }
  const remove = document.createElement('button');
  remove.className = 'remove-cart';
  remove.type = 'button';
  remove.dataset.removeCart = item.id;
  remove.textContent = 'Remover';
  article.append(image, details, remove);
  return article;
};

const renderCart = () => {
  if (!cartItemsNode) {
    return;
  }

  const cart = readCart();

  if (!cart.length) {
    cartItemsNode.innerHTML = `
      <div class="empty-cart">
        <p class="eyebrow">Carrinho vazio</p>
        <h2>Nenhum item selecionado ainda.</h2>
        <p>Volte para a página de artes ou de necessaires e adicione os itens que chamarem atenção.</p>
        <a class="button primary" href="artes.html">Ver artes</a>
      </div>
    `;
  } else {
    cartItemsNode.replaceChildren(...cart.map(createCartItem));
  }

  if (previewButton && preview) {
    previewButton.disabled = !cart.length;
    preview.hidden = true;
    preview.textContent = '';
  }
};

menuButton?.addEventListener('click', () => {
  const isOpen = nav?.classList.toggle('is-open') ?? false;
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

filters.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filters.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');

    cards.forEach((card) => {
      const shouldShow = filter === 'todos' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !shouldShow);
    });
  });
});

linkedCards.forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) {
      return;
    }

    window.location.href = card.dataset.cardLink;
  });

  card.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    window.location.href = card.dataset.cardLink;
  });
});

addCartButtons.forEach((button) => {
  const id = button.dataset.id;
  if (readCart().some((item) => item.id === id)) {
    button.classList.add('is-added');
    button.textContent = 'Adicionado';
  }

  button.addEventListener('click', () => {
    const cart = readCart();
    const item = {
      id,
      name: button.dataset.name,
      type: button.dataset.type,
      price: button.dataset.price,
      image: button.dataset.image,
    };

    if (!cart.some((entry) => entry.id === id)) {
      cart.push(item);
      saveCart(cart);
    }

    button.classList.add('is-added');
    button.textContent = 'Adicionado';
    updateCartCount();
    renderCart();
  });
});

cartItemsNode?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove-cart]');
  if (!button) {
    return;
  }

  const nextCart = readCart().filter((item) => item.id !== button.dataset.removeCart);
  saveCart(nextCart);
  updateCartCount();
  renderCart();
});

clearCartButton?.addEventListener('click', () => {
  saveCart([]);
  updateCartCount();
  renderCart();
});

previewButton?.addEventListener('click', () => {
  const cart = readCart();
  if (!cart.length || !preview) return;

  preview.hidden = false;
  preview.textContent = buildWhatsAppMessage(cart);
  preview.scrollIntoView({ block: 'nearest' });
});

const createImageLightbox = () => {
  if (!galleryTriggers.length) {
    return;
  }

  const lightbox = document.createElement('div');
  lightbox.className = 'image-lightbox';
  lightbox.setAttribute('aria-hidden', 'true');
  lightbox.innerHTML = `
    <div class="image-lightbox__panel" role="dialog" aria-modal="true" aria-label="Galeria de imagens">
      <button class="image-lightbox__close" type="button" aria-label="Fechar imagem">x</button>
      <button class="image-lightbox__control image-lightbox__control--prev" type="button" aria-label="Imagem anterior">&lt;</button>
      <img src="" alt="" data-lightbox-image />
      <button class="image-lightbox__control image-lightbox__control--next" type="button" aria-label="Próxima imagem">&gt;</button>
      <div class="image-lightbox__caption">
        <strong data-lightbox-title></strong>
        <span data-lightbox-count></span>
      </div>
    </div>
  `;

  document.body.appendChild(lightbox);

  const image = lightbox.querySelector('[data-lightbox-image]');
  const title = lightbox.querySelector('[data-lightbox-title]');
  const count = lightbox.querySelector('[data-lightbox-count]');
  const closeButton = lightbox.querySelector('.image-lightbox__close');
  const prevButton = lightbox.querySelector('.image-lightbox__control--prev');
  const nextButton = lightbox.querySelector('.image-lightbox__control--next');
  let images = [];
  let current = 0;

  const renderLightbox = () => {
    image.src = images[current];
    image.alt = title.textContent;
    count.textContent = images.length > 1 ? `${current + 1} de ${images.length}` : '';
    prevButton.hidden = images.length <= 1;
    nextButton.hidden = images.length <= 1;
  };

  const openLightbox = (trigger) => {
    images = trigger.dataset.galleryImages.split('|').filter(Boolean);
    current = 0;
    title.textContent = trigger.dataset.galleryTitle ?? 'Imagem do produto';
    renderLightbox();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-lightbox');
    closeButton.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-lightbox');
    image.src = '';
  };

  const moveLightbox = (step) => {
    current = (current + step + images.length) % images.length;
    renderLightbox();
  };

  galleryTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  closeButton.addEventListener('click', closeLightbox);
  prevButton.addEventListener('click', () => moveLightbox(-1));
  nextButton.addEventListener('click', () => moveLightbox(1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) {
      return;
    }

    if (event.key === 'Escape') {
      closeLightbox();
    }

    if (event.key === 'ArrowLeft' && images.length > 1) {
      moveLightbox(-1);
    }

    if (event.key === 'ArrowRight' && images.length > 1) {
      moveLightbox(1);
    }
  });
};

const carousel = document.querySelector('[data-carousel]');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.carousel-slide')];
  const prev = carousel.querySelector('[data-carousel-prev]');
  const next = carousel.querySelector('[data-carousel-next]');
  let current = 0;
  let carouselTimer;
  const carouselDelay = 5200;
  const hasMultipleSlides = slides.length > 1;

  const showSlide = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('is-active', slideIndex === current);
    });
  };

  const startCarouselTimer = () => {
    window.clearTimeout(carouselTimer);
    carouselTimer = window.setTimeout(() => {
      showSlide(current + 1);
      startCarouselTimer();
    }, carouselDelay);
  };

  const handleManualSlide = (index) => {
    showSlide(index);
    startCarouselTimer();
  };

  if (prev) {
    prev.hidden = !hasMultipleSlides;
  }

  if (next) {
    next.hidden = !hasMultipleSlides;
  }

  if (hasMultipleSlides) {
    prev?.addEventListener('click', () => handleManualSlide(current - 1));
    next?.addEventListener('click', () => handleManualSlide(current + 1));
    startCarouselTimer();
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16 }
  );

  revealTargets.forEach((target, index) => {
    target.classList.add('reveal');
    target.style.transitionDelay = `${Math.min(index * 0.04, 0.24)}s`;
    observer.observe(target);
  });
} else {
  revealTargets.forEach((target) => target.classList.add('is-visible'));
}

createFloatingCartButton();
createImageLightbox();
updateCartCount();
renderCart();
