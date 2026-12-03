/* ==========================================================================
   AgriConnect — cart.js
   Shopping cart rendering, quantity updates, removal, totals, checkout
   summary and simulated order confirmation. Frontend only.
   ========================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------------------
     Seed a demo cart on first visit so the UI is never empty
     ---------------------------------------------------------------------- */
  if (!AC.store.get('cart_seeded') && AC.getCart().length === 0) {
    const seed = [AC.data.products[0], AC.data.products[3], AC.data.products[10]];
    AC.store.set('cart', seed.map((p) => ({ id: p.id, name: p.name, price: p.price, unit: p.unit, img: p.img, farmer: p.farmer, qty: 2 })));
    AC.store.set('cart_seeded', true);
  }

  /* ----------------------------------------------------------------------
     CART PAGE
     ---------------------------------------------------------------------- */
  const cartRoot = document.getElementById('cartItems');
  if (cartRoot) {
    renderCart();

    function renderCart() {
      const cart = AC.getCart();
      const emptyEl = document.getElementById('cartEmpty');
      const tableEl = document.getElementById('cartTable');

      if (!cart.length) {
        cartRoot.innerHTML = '';
        emptyEl && emptyEl.classList.remove('hidden');
        tableEl && tableEl.classList.add('hidden');
        updateTotals(0);
        return;
      }
      emptyEl && emptyEl.classList.add('hidden');
      tableEl && tableEl.classList.remove('hidden');

      cartRoot.innerHTML = cart.map((item) => `
        <div class="cart-item" data-id="${item.id}">
          <img src="${AC.images[item.img] || AC.img(item.img)}" alt="${AC.escape(item.name)}">
          <div class="ci-info">
            <h4>${AC.escape(item.name)}</h4>
            <small><i class="fa-solid fa-user"></i> ${AC.escape(item.farmer || 'AgriConnect Farmer')}</small>
            <div class="mt-8"><span class="price">${AC.formatMoney(item.price)}</span> <small class="text-muted">/ ${AC.escape(item.unit)}</small></div>
          </div>
          <div class="ci-price-col">
            <div class="qty-control">
              <button data-dec><i class="fa-solid fa-minus"></i></button>
              <input type="text" value="${item.qty}" data-qty readonly>
              <button data-inc><i class="fa-solid fa-plus"></i></button>
            </div>
            <div class="text-center"><b class="cell-strong" style="font-family:var(--font-head)">${AC.formatMoney(item.price * item.qty)}</b></div>
            <button class="btn-icon" data-remove title="Remove"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>`).join('');

      updateTotals(AC.cartTotal());

      // Bind row actions
      cartRoot.querySelectorAll('.cart-item').forEach((row) => {
        const id = Number(row.getAttribute('data-id'));
        const qtyInput = row.querySelector('[data-qty]');
        row.querySelector('[data-inc]').addEventListener('click', () => { AC.updateCartQty(id, Number(qtyInput.value) + 1); renderCart(); });
        row.querySelector('[data-dec]').addEventListener('click', () => { AC.updateCartQty(id, Number(qtyInput.value) - 1); renderCart(); });
        row.querySelector('[data-remove]').addEventListener('click', () => {
          AC.removeFromCart(id); renderCart();
          AC.toast('Item removed', 'The product was removed from your cart.', 'info', 1800);
        });
      });
      AC.updateCartBadges();
    }

    function updateTotals(subtotal) {
      const delivery = subtotal > 0 ? 5000 : 0;
      const tax = Math.round(subtotal * 0.05);
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('sumSubtotal', AC.formatMoney(subtotal));
      set('sumDelivery', AC.formatMoney(delivery));
      set('sumTax', AC.formatMoney(tax));
      set('sumTotal', AC.formatMoney(subtotal + delivery + tax));
      // Checkout page mirrors
      set('coSubtotal', AC.formatMoney(subtotal));
      set('coDelivery', AC.formatMoney(delivery));
      set('coTax', AC.formatMoney(tax));
      set('coTotal', AC.formatMoney(subtotal + delivery + tax));
    }

    document.querySelectorAll('[data-clear-cart]').forEach((b) =>
      b.addEventListener('click', () => {
        AC.saveCart([]); renderCart();
        AC.toast('Cart cleared', 'All items have been removed.', 'info', 1800);
      }));
  }

  /* ----------------------------------------------------------------------
     CHECKOUT PAGE
     ---------------------------------------------------------------------- */
  const checkoutRoot = document.getElementById('checkoutPage');
  if (checkoutRoot) {
    // Render order summary items
    const summary = document.getElementById('checkoutItems');
    const cart = AC.getCart();
    if (summary) {
      summary.innerHTML = cart.length ? cart.map((i) => `
        <div class="mini-row">
          <img src="${AC.images[i.img] || AC.img(i.img)}" alt="${AC.escape(i.name)}">
          <div class="mr-body"><b>${AC.escape(i.name)}</b><small>${i.qty} × ${AC.formatMoney(i.price)}</small></div>
          <span class="mr-val">${AC.formatMoney(i.price * i.qty)}</span>
        </div>`).join('') : '<p class="text-muted">Your cart is empty.</p>';
    }
    // Mirror totals
    const subtotal = AC.cartTotal();
    const delivery = subtotal > 0 ? 5000 : 0;
    const tax = Math.round(subtotal * 0.05);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('coSubtotal', AC.formatMoney(subtotal));
    set('coDelivery', AC.formatMoney(delivery));
    set('coTax', AC.formatMoney(tax));
    set('coTotal', AC.formatMoney(subtotal + delivery + tax));

    // Delivery method selection
    document.querySelectorAll('.delivery-option').forEach((opt) =>
      opt.addEventListener('click', () => {
        document.querySelectorAll('.delivery-option').forEach((o) => o.classList.remove('active'));
        opt.classList.add('active');
      }));

    // Place order
    const placeBtn = document.getElementById('placeOrderBtn');
    placeBtn && placeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const form = document.getElementById('checkoutForm');
      let ok = true;
      if (form) {
        AC.clearFormErrors(form);
        form.querySelectorAll('[required]').forEach((field) => {
          if (!field.value.trim()) { AC.showFieldError(field, 'This field is required.'); ok = false; }
        });
      }
      if (!ok) { AC.toast('Missing details', 'Please complete the delivery information.', 'warning'); return; }

      placeBtn.classList.add('is-loading');
      placeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing order...';

      const orderNo = 'AC-' + (20500 + Math.floor(Math.random() * 400));
      setTimeout(() => {
        AC.store.set('lastOrder', { id: orderNo, date: new Date().toISOString(), total: AC.cartTotal() });
        AC.saveCart([]);
        AC.store.set('cart_seeded', false);
        document.getElementById('checkoutStepsWrap').classList.add('hidden');
        document.getElementById('checkoutContent').classList.add('hidden');
        const success = document.getElementById('checkoutSuccess');
        success.classList.remove('hidden');
        document.getElementById('confirmOrderNo').textContent = orderNo;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        AC.toast('Order placed!', 'Your order has been confirmed (demo).', 'success');
      }, 1400);
    });
  }

  /* ----------------------------------------------------------------------
     Quick "+ / -" controls used on other pages
     ---------------------------------------------------------------------- */
  document.querySelectorAll('[data-cart-inc]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = Number(b.getAttribute('data-cart-inc'));
      const item = AC.getCart().find((i) => i.id === id);
      if (item) { AC.updateCartQty(id, item.qty + 1); AC.toast('Quantity updated', '', 'info', 1400); }
    }));
});
