/* script.js
   Lógica compartilhada do carrinho (produtos <-> carrinho) e utilitários
   Número WhatsApp configurado para: +55 32 9 8424-9566
*/

(() => {
  // Número em formato para wa.me (sem símbolos)
  const WHATSAPP_PHONE = "5532984249566";

  /* ---------- utilitários de localStorage ---------- */
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem('rf_cart') || '[]');
    } catch (e) {
      console.error('Erro ao ler o carrinho do localStorage', e);
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem('rf_cart', JSON.stringify(cart));
  }

  function formatPrice(num) {
    // retorna com 2 decimais e vírgula (ex: 2,50)
    return Number(num).toFixed(2).replace('.', ',');
  }

  /* ---------- notificações pequenas (toast) ---------- */
  function showToast(message, timeout = 2000) {
    let toast = document.createElement('div');
    toast.className = 'rf-toast';
    toast.textContent = message;
    Object.assign(toast.style, {
      position: 'fixed',
      right: '20px',
      bottom: '20px',
      background: '#000a',
      color: '#fff',
      padding: '10px 14px',
      borderRadius: '8px',
      zIndex: 9999,
      boxShadow: '0 6px 18px rgba(0,0,0,0.4)'
    });
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    }, timeout);
  }

  /* ---------- adicionar ao carrinho (usado em produtos.html) ---------- */
  function handleAddToCartButton(button) {
    const name = button.dataset.name;
    const price = parseFloat(button.dataset.price);
    if (!name || isNaN(price)) {
      showToast('Dados do produto inválidos');
      return;
    }

    const cart = getCart();
    // identificador por nome + price (assume variações futuras)
    const id = `${name}`; // simples: usamos o nome como id único neste setup
    const existing = cart.find(i => i.id === id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id,
        name,
        price,
        quantity: 1
      });
    }

    saveCart(cart);
    showToast('Adicionado ao carrinho ✔');
    // emitir evento custom para páginas ouvirem (opcional)
    document.dispatchEvent(new CustomEvent('rf:cart-updated', { detail: { cart } }));
  }

  /* ---------- funções para a página do carrinho (carrinho.html) ---------- */
  function renderCartInContainer(container) {
    if (!container) return;
    const cart = getCart();

    container.innerHTML = '';
    if (cart.length === 0) {
      const p = document.createElement('p');
      p.textContent = 'Seu carrinho está vazio.';
      container.appendChild(p);
      updateCartTotalDisplay(null);
      return;
    }

    let total = 0;
    cart.forEach((item, idx) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'cart-item';
      Object.assign(itemDiv.style, {
        marginBottom: '12px',
        padding: '10px',
        borderRadius: '8px',
        background: 'rgba(255,255,255,0.03)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px'
      });

      const left = document.createElement('div');
      left.style.flex = '1';
      left.innerHTML = `<h3 style="margin:0;color:#a4d65e;">${item.name}</h3>
                        <div>R$ ${Number(item.price).toFixed(2).replace('.',',')} x</div>`;

      const qtyBox = document.createElement('div');
      qtyBox.style.display = 'flex';
      qtyBox.style.alignItems = 'center';
      qtyBox.style.gap = '8px';

      const qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '1';
      qtyInput.value = item.quantity;
      qtyInput.style.width = '72px';
      qtyInput.className = 'rf-qty-input';
      qtyInput.dataset.index = idx;

      const subtotal = document.createElement('div');
      subtotal.textContent = `R$ ${ (item.price * item.quantity).toFixed(2).replace('.',',') }`;
      subtotal.style.minWidth = '90px';
      subtotal.style.textAlign = 'right';

      const removeBtn = document.createElement('button');
      removeBtn.textContent = 'Remover';
      removeBtn.className = 'btn rf-remove';
      removeBtn.dataset.index = idx;

      qtyBox.appendChild(qtyInput);
      qtyBox.appendChild(removeBtn);

      itemDiv.appendChild(left);
      itemDiv.appendChild(qtyBox);
      itemDiv.appendChild(subtotal);

      container.appendChild(itemDiv);

      total += item.price * item.quantity;
    });

    updateCartTotalDisplay(total);
  }

  function updateCartTotalDisplay(total) {
    // procura spans/elementos com id cart-total ou com classe rf-cart-total
    const elById = document.getElementById('cart-total');
    const elsByClass = document.querySelectorAll('.rf-cart-total');

    const formatted = (total === null || total === undefined)
      ? '0,00'
      : Number(total).toFixed(2).replace('.', ',');

    if (elById) elById.textContent = formatted;
    elsByClass.forEach(e => e.textContent = formatted);
  }

  function attachCartContainerListeners(container) {
    if (!container) return;

    // mudar quantidade
    container.addEventListener('change', (ev) => {
      const target = ev.target;
      if (target && target.classList && target.classList.contains('rf-qty-input')) {
        const idx = Number(target.dataset.index);
        const newQty = parseInt(target.value) || 1;
        const cart = getCart();
        if (cart[idx]) {
          cart[idx].quantity = newQty;
          saveCart(cart);
          renderCartInContainer(container);
          document.dispatchEvent(new CustomEvent('rf:cart-updated', { detail: { cart } }));
        }
      }
    });

    // remover item
    container.addEventListener('click', (ev) => {
      const target = ev.target;
      if (target && target.classList && target.classList.contains('rf-remove')) {
        const idx = Number(target.dataset.index);
        const cart = getCart();
        if (cart[idx]) {
          cart.splice(idx, 1);
          saveCart(cart);
          renderCartInContainer(container);
          document.dispatchEvent(new CustomEvent('rf:cart-updated', { detail: { cart } }));
          showToast('Item removido do carrinho');
        }
      }
    });
  }

  function clearCart() {
    localStorage.removeItem('rf_cart');
    document.dispatchEvent(new CustomEvent('rf:cart-updated', { detail: { cart: [] } }));
    showToast('Carrinho esvaziado');
  }

  function sendCartToWhatsApp(extraText = '') {
    const cart = getCart();
    if (!cart || cart.length === 0) {
      alert('Seu carrinho está vazio!');
      return;
    }

    let message = encodeURIComponent('🛒 Pedido - Real Fortte - Mudas de Café\n\n');

    cart.forEach(i => {
      // mensagem: nome - qty x price
      message += encodeURIComponent(`• ${i.name} - ${i.quantity} x R$ ${Number(i.price).toFixed(2)}\n`);
    });

    const total = cart.reduce((s, it) => s + (it.price * it.quantity), 0);
    message += encodeURIComponent(`\nTotal: R$ ${total.toFixed(2)}\n\n`);
    if (extraText) message += encodeURIComponent(extraText);

    // abrir wa.me
    const url = `https://wa.me/${WHATSAPP_PHONE}?text=${message}`;
    window.open(url, '_blank');
  }

  /* ---------- inicializadores por página ---------- */

  function initProductPage() {
    // botões com classe 'add-to-cart' (produtos.html)
    const buttons = document.querySelectorAll('.add-to-cart');
    buttons.forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        handleAddToCartButton(btn);
      });
    });
  }

  function initCartPage() {
    const container = document.getElementById('cart-items');
    const clearBtn = document.getElementById('clear-cart');
    const sendBtn = document.getElementById('send-whatsapp') || document.getElementById('send-whatsapp-btn') || document.getElementById('send-whatsapp-order') || document.getElementById('send-whatsapp') ;

    // load
    renderCartInContainer(container);
    attachCartContainerListeners(container);

    if (clearBtn) {
      clearBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Esvaziar o carrinho?')) {
          clearCart();
          renderCartInContainer(container);
        }
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener('click', (e) => {
        e.preventDefault();
        // opcional: pedir nome/telefone antes de enviar? por enquanto só a mensagem padrão
        sendCartToWhatsApp('Por favor, envie nome e endereço para finalizar o pedido.');
      });
    }
  }

  function initNavbarCartCounter() {
    // opcional: se quiser mostrar contador de itens no header
    const counterEls = document.querySelectorAll('.rf-cart-count');
    const update = () => {
      const cart = getCart();
      const count = cart.reduce((s, i) => s + i.quantity, 0);
      counterEls.forEach(el => el.textContent = count);
    };
    update();
    // escuta evento de atualização
    document.addEventListener('rf:cart-updated', update);
  }

  /* ---------- DOMContentLoaded: detectar qual página e inicializar ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    try {
      // general inits
      initProductPage();
      initNavbarCartCounter();

      // se existir container de carrinho, inicializa funcionalidades do carrinho
      if (document.getElementById('cart-items')) {
        initCartPage();
      }

      // se existirem botões de "enviar via whatsapp" com id send-whatsapp em outras páginas
      const sendBtns = document.querySelectorAll('[data-send-whatsapp]');
      sendBtns.forEach(b => {
        b.addEventListener('click', (e) => {
          e.preventDefault();
          sendCartToWhatsApp('');
        });
      });
    } catch (err) {
      console.error('Erro ao inicializar script.js', err);
    }
  });

  /* ---------- expor algumas funções úteis globalmente (se necessário) ---------- */
  window.rf = {
    getCart,
    saveCart,
    clearCart,
    sendCartToWhatsApp,
    formatPrice
  };

})();
