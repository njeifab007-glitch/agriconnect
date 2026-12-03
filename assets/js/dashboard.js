/* ==========================================================================
   AgriConnect — dashboard.js
   Farmer & buyer dashboards, product management, orders, analytics charts,
   notifications. Renders demo data dynamically.
   ========================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const revenue = [820, 940, 1180, 1020, 1340, 1520];   // in thousands FCFA

  /* ----------------------------------------------------------------------
     Bar charts  (data-values="820,940,...")
     ---------------------------------------------------------------------- */
  document.querySelectorAll('.bar-chart[data-values]').forEach((chart) => {
    const values = chart.getAttribute('data-values').split(',').map(Number);
    const max = Math.max(...values);
    const labels = (chart.getAttribute('data-labels') || '').split(',');
    chart.innerHTML = values.map((v, i) => `
      <div class="bar-col">
        <div class="bar" style="height:0%" data-h="${(v / max) * 100}">
          <span class="bar-val">${v.toLocaleString()}</span>
        </div>
        <span class="bar-label">${labels[i] || ''}</span>
      </div>`).join('');
    requestAnimationFrame(() => {
      chart.querySelectorAll('.bar').forEach((b) => (b.style.height = b.getAttribute('data-h') + '%'));
    });
  });

  /* ----------------------------------------------------------------------
     Donut charts  (data-percent="72")
     ---------------------------------------------------------------------- */
  document.querySelectorAll('.donut[data-percent]').forEach((d) => {
    const p = Number(d.getAttribute('data-percent'));
    let cur = 0;
    const step = () => { cur += Math.max(1, p / 40); if (cur >= p) cur = p; d.style.setProperty('--p', cur); if (cur < p) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });

  /* ----------------------------------------------------------------------
     Line / area chart (SVG) — data-points="20,34,28,..."
     ---------------------------------------------------------------------- */
  document.querySelectorAll('.line-chart[data-points]').forEach((svg) => {
    const pts = svg.getAttribute('data-points').split(',').map(Number);
    const W = 700, H = 260, pad = 30;
    const max = Math.max(...pts) * 1.15;
    const stepX = (W - pad * 2) / (pts.length - 1);
    const coords = pts.map((p, i) => [pad + i * stepX, H - pad - (p / max) * (H - pad * 2)]);
    const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(' ');
    const area = `${line} L${coords[coords.length - 1][0]},${H - pad} L${coords[0][0]},${H - pad} Z`;
    const gridLines = [0, 1, 2, 3, 4].map((i) => `<line class="grid-line" x1="${pad}" y1="${pad + i * ((H - pad * 2) / 4)}" x2="${W - pad}" y2="${pad + i * ((H - pad * 2) / 4)}"/>`).join('');
    const dots = coords.map((c) => `<circle class="dot" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="5"/>`).join('');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `
      <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#16834A" stop-opacity=".28"/><stop offset="100%" stop-color="#16834A" stop-opacity="0"/>
      </linearGradient></defs>
      ${gridLines}<path class="area" d="${area}"/><path class="line" d="${line}"/>${dots}`;
  });

  /* ----------------------------------------------------------------------
     FARMER DASHBOARD
     ---------------------------------------------------------------------- */
  const bestSellers = document.getElementById('bestSellers');
  if (bestSellers) {
    bestSellers.innerHTML = AC.data.products.slice(0, 5).map((p) => `
      <div class="mini-row">
        <img src="${AC.images[p.img] || AC.img(p.img)}" alt="${AC.escape(p.name)}">
        <div class="mr-body"><b>${AC.escape(p.name)}</b><small><i class="fa-solid fa-star text-gold"></i> ${p.rating} · ${p.reviews} reviews</small></div>
        <span class="mr-val text-green">${AC.formatMoney(p.price)}</span>
      </div>`).join('');
  }

  /* ----------------------------------------------------------------------
     RECENT ORDERS (dashboard widgets)
     ---------------------------------------------------------------------- */
  const recentOrders = document.getElementById('recentOrders');
  if (recentOrders) {
    recentOrders.innerHTML = AC.data.orders.slice(0, 5).map((o) => `
      <tr>
        <td class="cell-strong">${o.id}</td>
        <td><div class="table-prod"><img src="${AC.images[o.img] || AC.img(o.img)}" alt=""><span class="cell-strong">${AC.escape(o.product)}</span></div></td>
        <td>${AC.escape(o.buyer)}</td>
        <td>${AC.formatDate(o.date)}</td>
        <td><span class="status ${o.status}">${o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span></td>
        <td class="cell-strong">${AC.formatMoney(o.total)}</td>
      </tr>`).join('');
  }

  /* ----------------------------------------------------------------------
     MANAGE PRODUCTS table
     ---------------------------------------------------------------------- */
  const manageTable = document.getElementById('manageProductsBody');
  if (manageTable) {
    const renderManage = () => {
      const list = AC.data.products.slice(0, 8);
      manageTable.innerHTML = list.map((p) => `
        <tr data-row="${p.id}">
          <td><div class="table-prod"><img src="${AC.images[p.img] || AC.img(p.img)}" alt=""><span class="cell-strong">${AC.escape(p.name)}</span></div></td>
          <td>${AC.escape((AC.data.categories.find(c => c.id === p.category) || {}).name || p.category)}</td>
          <td class="cell-strong">${AC.formatMoney(p.price)}</td>
          <td>${p.qty} ${AC.escape(p.unit.split(' ')[0])}</td>
          <td><span class="badge ${p.qty > 50 ? 'lime' : 'gold'}">${p.qty > 50 ? 'In stock' : 'Low stock'}</span></td>
          <td>${AC.formatDate(p.added)}</td>
          <td>
            <div class="table-actions">
              <button title="Edit" data-edit="${p.id}"><i class="fa-solid fa-pen"></i></button>
              <button title="Delete" class="danger" data-del="${p.id}"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>`).join('');

      manageTable.querySelectorAll('[data-edit]').forEach((b) =>
        b.addEventListener('click', () => { window.location.href = 'add-product.html?id=' + b.getAttribute('data-edit'); }));
      manageTable.querySelectorAll('[data-del]').forEach((b) =>
        b.addEventListener('click', () => {
          const row = b.closest('tr');
          row.style.transition = 'opacity .3s';
          row.style.opacity = '0';
          setTimeout(() => row.remove(), 300);
          AC.toast('Product deleted', 'The listing has been removed (demo).', 'info', 2000);
        }));
    };
    renderManage();

    // Search within manage products
    const manageSearch = document.getElementById('manageSearch');
    manageSearch && manageSearch.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      manageTable.querySelectorAll('tr').forEach((row) => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  /* ----------------------------------------------------------------------
     ADD / EDIT PRODUCT form
     ---------------------------------------------------------------------- */
  const productForm = document.getElementById('productForm');
  if (productForm) {
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('id');
    if (editId) {
      const p = AC.data.products.find((x) => x.id === Number(editId));
      if (p) {
        document.getElementById('prodName').value = p.name;
        document.getElementById('prodCategory').value = p.category;
        document.getElementById('prodDesc').value = p.desc;
        document.getElementById('prodPrice').value = p.price;
        document.getElementById('prodUnit').value = p.unit;
        document.getElementById('prodQty').value = p.qty;
        document.getElementById('prodLocation').value = p.location;
        document.getElementById('prodHarvest').value = p.harvest;
        document.getElementById('prodCondition').value = p.condition;
        const heading = document.getElementById('formHeading');
        if (heading) heading.textContent = 'Edit Product';
      }
    }

    // Image preview
    const imgInput = document.getElementById('prodImages');
    const preview = document.getElementById('imagePreview');
    imgInput && imgInput.addEventListener('change', (e) => {
      preview.innerHTML = '';
      Array.from(e.target.files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = document.createElement('img');
          img.src = ev.target.result;
          img.style.cssText = 'width:100px;height:100px;object-fit:cover;border-radius:12px';
          preview.appendChild(img);
        };
        reader.readAsDataURL(file);
      });
    });
    // Demo preview when no file chosen
    if (preview) {
      preview.innerHTML = [AC.images.maize, AC.images.veg, AC.images.tomato]
        .map((src) => `<img src="${src}" style="width:100px;height:100px;object-fit:cover;border-radius:12px" alt="preview">`).join('');
    }

    const submitProduct = (isDraft) => {
      AC.clearFormErrors(productForm);
      const name = document.getElementById('prodName');
      const price = document.getElementById('prodPrice');
      const qty = document.getElementById('prodQty');
      let ok = true;
      if (!AC.validate.minLen(name.value, 3)) { AC.showFieldError(name, 'Please enter a product name.'); ok = false; }
      if (!Number(price.value)) { AC.showFieldError(price, 'Please enter a valid price.'); ok = false; }
      if (!Number(qty.value)) { AC.showFieldError(qty, 'Please enter available quantity.'); ok = false; }
      if (!ok) { AC.toast('Check the form', 'Please correct the highlighted fields.', 'warning'); return; }

      const btn = isDraft ? document.getElementById('saveDraftBtn') : document.getElementById('publishBtn');
      btn.classList.add('is-loading');
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
      setTimeout(() => {
        AC.toast(isDraft ? 'Draft saved' : 'Product published', isDraft ? 'Your draft has been saved.' : 'Your product is now live on the marketplace.', 'success');
        btn.classList.remove('is-loading'); btn.innerHTML = original;
        if (!isDraft) setTimeout(() => (window.location.href = 'manage-products.html'), 900);
      }, 900);
    };
    document.getElementById('publishBtn') && document.getElementById('publishBtn').addEventListener('click', (e) => { e.preventDefault(); submitProduct(false); });
    document.getElementById('saveDraftBtn') && document.getElementById('saveDraftBtn').addEventListener('click', (e) => { e.preventDefault(); submitProduct(true); });
  }

  /* ----------------------------------------------------------------------
     ORDER HISTORY page
     ---------------------------------------------------------------------- */
  const ordersBody = document.getElementById('ordersBody');
  if (ordersBody) {
    const renderOrders = (filter = 'all') => {
      const list = filter === 'all' ? AC.data.orders : AC.data.orders.filter((o) => o.status === filter);
      if (!list.length) {
        ordersBody.innerHTML = `<tr><td colspan="7"><div class="state-box"><div class="state-ico"><i class="fa-solid fa-box-open"></i></div><h3>No orders found</h3><p>There are no orders with this status yet.</p></div></td></tr>`;
        return;
      }
      ordersBody.innerHTML = list.map((o) => `
        <tr>
          <td class="cell-strong">${o.id}</td>
          <td><div class="table-prod"><img src="${AC.images[o.img] || AC.img(o.img)}" alt=""><span>${AC.escape(o.product)}</span></div></td>
          <td>${AC.escape(o.buyer)}</td>
          <td>${o.qty}</td>
          <td>${AC.formatDate(o.date)}</td>
          <td><span class="status ${o.status}">${o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span></td>
          <td class="cell-strong">${AC.formatMoney(o.total)}</td>
          <td><button class="btn btn-outline btn-sm" data-order="${o.id}"><i class="fa-solid fa-eye"></i> View</button></td>
        </tr>`).join('');

      ordersBody.querySelectorAll('[data-order]').forEach((b) =>
        b.addEventListener('click', () => openOrderModal(b.getAttribute('data-order'))));
    };
    renderOrders();

    document.querySelectorAll('[data-order-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        document.querySelectorAll('[data-order-filter]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderOrders(b.getAttribute('data-order-filter'));
      }));
  }

  function openOrderModal(id) {
    const o = AC.data.orders.find((x) => x.id === id);
    if (!o) return;
    const order = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const idx = order.indexOf(o.status);
    const steps = [['Order Placed', 'Confirmed by seller'], ['Confirmed', 'Seller accepted the order'], ['Processing', 'Preparing your order'], ['Shipped', 'Out for delivery'], ['Delivered', 'Order completed']];
    const modal = document.getElementById('orderModal');
    if (!modal) return;
    modal.querySelector('#omOrderNo').textContent = o.id;
    modal.querySelector('#omProduct').textContent = o.product;
    modal.querySelector('#omQty').textContent = o.qty;
    modal.querySelector('#omBuyer').textContent = o.buyer;
    modal.querySelector('#omSeller').textContent = o.seller;
    modal.querySelector('#omDate').textContent = AC.formatDate(o.date);
    modal.querySelector('#omTotal').textContent = AC.formatMoney(o.total);
    modal.querySelector('#omStatus').innerHTML = `<span class="status ${o.status}">${o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span>`;
    modal.querySelector('#omTimeline').innerHTML = steps.map((s, i) => `
      <div class="tl-item ${i < idx ? 'done' : i === idx ? 'current' : ''}">
        <div class="tl-dot"><i class="fa-solid ${i <= idx ? 'fa-check' : 'fa-circle-small'}"></i></div>
        <b>${s[0]}</b><small>${s[1]}</small>
      </div>`).join('');
    AC.openModal('orderModal');
  }

  /* ----------------------------------------------------------------------
     NOTIFICATIONS page
     ---------------------------------------------------------------------- */
  const notifList = document.getElementById('notifList');
  if (notifList) {
    const renderNotifs = () => {
      const list = AC.store.get('notifications', AC.data.notifications);
      notifList.innerHTML = list.map((n) => `
        <div class="notif-item ${n.unread ? 'unread' : ''}" data-nid="${n.id}">
          <div class="n-ico ${n.type === 'order' ? '' : n.type === 'message' ? 'blue' : 'gold'}"><i class="fa-solid ${n.icon}"></i></div>
          <div class="n-body"><b>${AC.escape(n.title)}</b><p>${AC.escape(n.text)}</p><small>${AC.timeAgo(n.time)}</small></div>
          ${n.unread ? '<div class="n-dot"></div>' : ''}
        </div>`).join('');
      const unread = list.filter((n) => n.unread).length;
      const badge = document.getElementById('notifUnreadCount');
      if (badge) badge.textContent = unread;
      const markAll = document.getElementById('markAllRead');
      if (markAll) markAll.disabled = unread === 0;
    };
    renderNotifs();

    notifList.addEventListener('click', (e) => {
      const item = e.target.closest('.notif-item'); if (!item) return;
      const list = AC.store.get('notifications', AC.data.notifications);
      const n = list.find((x) => String(x.id) === item.getAttribute('data-nid'));
      if (n) { n.unread = false; AC.store.set('notifications', list); renderNotifs(); }
    });
    document.getElementById('markAllRead') && document.getElementById('markAllRead').addEventListener('click', () => {
      const list = AC.store.get('notifications', AC.data.notifications).map((n) => ({ ...n, unread: false }));
      AC.store.set('notifications', list); renderNotifs();
      AC.toast('All caught up', 'All notifications marked as read.', 'success', 2000);
    });
    document.getElementById('clearNotifs') && document.getElementById('clearNotifs').addEventListener('click', () => {
      AC.store.set('notifications', []); renderNotifs();
      AC.toast('Notifications cleared', '', 'info', 1800);
    });
  }

  /* ----------------------------------------------------------------------
     BUYER DASHBOARD widgets
     ---------------------------------------------------------------------- */
  const buyerRecent = document.getElementById('buyerRecentOrders');
  if (buyerRecent) {
    buyerRecent.innerHTML = AC.data.orders.slice(0, 4).map((o) => `
      <div class="mini-row">
        <img src="${AC.images[o.img] || AC.img(o.img)}" alt="">
        <div class="mr-body"><b>${AC.escape(o.product)}</b><small>${o.id} · ${AC.formatDate(o.date)}</small></div>
        <span class="status ${o.status}">${o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span>
      </div>`).join('');
  }

  /* ----------------------------------------------------------------------
     ANALYTICS page extras
     ---------------------------------------------------------------------- */
  const topProducts = document.getElementById('analyticsTop');
  if (topProducts) {
    topProducts.innerHTML = AC.data.products.slice(0, 6).map((p, i) => `
      <div class="mini-row">
        <span class="badge gray">#${i + 1}</span>
        <img src="${AC.images[p.img] || AC.img(p.img)}" alt="">
        <div class="mr-body"><b>${AC.escape(p.name)}</b><small>${p.reviews} sales · ${p.location}</small></div>
        <span class="mr-val text-green">${AC.formatMoney(p.price * 12)}</span>
      </div>`).join('');
  }

  /* ----------------------------------------------------------------------
     SETTINGS — tab switching + switches
     ---------------------------------------------------------------------- */
  document.querySelectorAll('.settings-nav button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.settings-nav button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('[data-settings-panel]').forEach((panel) =>
        panel.classList.toggle('hidden', panel.getAttribute('data-settings-panel') !== btn.getAttribute('data-settings-target')));
    });
  });
  document.querySelectorAll('.switch').forEach((sw) =>
    sw.addEventListener('click', () => sw.classList.toggle('on')));
  document.querySelectorAll('[data-save-settings]').forEach((b) =>
    b.addEventListener('click', (e) => { e.preventDefault(); AC.toast('Settings saved', 'Your preferences have been updated.', 'success'); }));

  /* Profile edit modal save */
  document.querySelectorAll('[data-save-profile]').forEach((b) =>
    b.addEventListener('click', (e) => { e.preventDefault(); AC.closeModal('editProfileModal'); AC.toast('Profile updated', 'Your changes have been saved (demo).', 'success'); }));
});
