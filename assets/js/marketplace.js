/* ==========================================================================
   AgriConnect — marketplace.js
   Product listing, search, filters, sorting, pagination, product details,
   category browsing. Uses AC.data demo products.
   ========================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------------------
     State
     ---------------------------------------------------------------------- */
  const state = {
    search: '', category: 'all', location: 'all', conditions: [],
    minPrice: 0, maxPrice: 50000, minRating: 0, sort: 'featured',
    page: 1, perPage: 8, featuredOnly: false,
  };

  const grid = document.getElementById('marketGrid');
  const countEl = document.getElementById('resultCount');
  const pagEl = document.getElementById('marketPagination');

  /* ----------------------------------------------------------------------
     Populate dynamic filter selects / lists from AC.data
     ---------------------------------------------------------------------- */
  const catSelect = document.getElementById('filterCategory');
  if (catSelect) {
    AC.data.categories.forEach((c) => {
      const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; catSelect.appendChild(o);
    });
  }
  const locSelect = document.getElementById('filterLocation');
  if (locSelect) {
    AC.data.locations.forEach((l) => {
      const o = document.createElement('option'); o.value = l; o.textContent = l; locSelect.appendChild(o);
    });
  }
  const catChips = document.getElementById('categoryChips');
  if (catChips) {
    AC.data.categories.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'chip'; b.dataset.cat = c.id;
      b.innerHTML = `<i class="fa-solid ${c.icon}"></i> ${c.name}`;
      catChips.appendChild(b);
    });
  }

  /* ----------------------------------------------------------------------
     Filtering logic
     ---------------------------------------------------------------------- */
  function filtered() {
    let list = AC.data.products.slice();
    if (state.search) {
      const q = state.search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.farmer.toLowerCase().includes(q) || p.location.toLowerCase().includes(q));
    }
    if (state.category !== 'all') list = list.filter((p) => p.category === state.category);
    if (state.location !== 'all') list = list.filter((p) => p.location === state.location);
    if (state.conditions.length) list = list.filter((p) => state.conditions.includes(p.condition));
    list = list.filter((p) => p.price >= state.minPrice && p.price <= state.maxPrice);
    if (state.minRating) list = list.filter((p) => p.rating >= state.minRating);
    if (state.featuredOnly) list = list.filter((p) => p.featured);

    switch (state.sort) {
      case 'price-low': list.sort((a, b) => a.price - b.price); break;
      case 'price-high': list.sort((a, b) => b.price - a.price); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      case 'newest': list.sort((a, b) => new Date(b.added) - new Date(a.added)); break;
      default: list.sort((a, b) => (b.featured === true) - (a.featured === true));
    }
    return list;
  }

  /* ----------------------------------------------------------------------
     Render grid + pagination
     ---------------------------------------------------------------------- */
  function render() {
    if (!grid) return;
    const all = filtered();
    const totalPages = Math.max(1, Math.ceil(all.length / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * state.perPage;
    const pageItems = all.slice(start, start + state.perPage);

    AC.renderProducts(grid, pageItems);
    if (countEl) countEl.textContent = `Showing ${pageItems.length} of ${all.length} products`;
    renderPagination(totalPages);
    AC.updateCartBadges();
  }

  function renderPagination(totalPages) {
    if (!pagEl) return;
    if (totalPages <= 1) { pagEl.innerHTML = ''; return; }
    let html = `<button ${state.page === 1 ? 'disabled' : ''} data-page="${state.page - 1}"><i class="fa-solid fa-chevron-left"></i></button>`;
    for (let i = 1; i <= totalPages; i++) html += `<button class="${i === state.page ? 'active' : ''}" data-page="${i}">${i}</button>`;
    html += `<button ${state.page === totalPages ? 'disabled' : ''} data-page="${state.page + 1}"><i class="fa-solid fa-chevron-right"></i></button>`;
    pagEl.innerHTML = html;
    pagEl.querySelectorAll('[data-page]').forEach((b) =>
      b.addEventListener('click', () => { state.page = Number(b.getAttribute('data-page')); render(); window.scrollTo({ top: 200, behavior: 'smooth' }); }));
  }

  /* ----------------------------------------------------------------------
     Bind controls
     ---------------------------------------------------------------------- */
  const searchInput = document.getElementById('marketSearch');
  const heroSearch = document.getElementById('heroSearch');
  const doSearch = (val) => { state.search = val; state.page = 1; render(); };

  if (searchInput) searchInput.addEventListener('input', (e) => doSearch(e.target.value));
  if (heroSearch) heroSearch.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(e.target.value); });

  catSelect && catSelect.addEventListener('change', (e) => { state.category = e.target.value; state.page = 1; render(); });
  locSelect && locSelect.addEventListener('change', (e) => { state.location = e.target.value; state.page = 1; render(); });

  const sortSelect = document.getElementById('sortSelect');
  sortSelect && sortSelect.addEventListener('change', (e) => { state.sort = e.target.value; render(); });

  const minP = document.getElementById('priceMin');
  const maxP = document.getElementById('priceMax');
  const priceApply = document.getElementById('priceApply');
  priceApply && priceApply.addEventListener('click', () => {
    state.minPrice = Number(minP.value) || 0;
    state.maxPrice = Number(maxP.value) || 99999999;
    state.page = 1; render();
  });

  document.querySelectorAll('[data-condition]').forEach((cb) =>
    cb.addEventListener('change', () => {
      state.conditions = Array.from(document.querySelectorAll('[data-condition]:checked')).map((c) => c.value);
      state.page = 1; render();
    }));

  document.querySelectorAll('[data-rating-filter]').forEach((r) =>
    r.addEventListener('click', () => {
      state.minRating = Number(r.getAttribute('data-rating-filter'));
      document.querySelectorAll('[data-rating-filter]').forEach((x) => x.classList.remove('active'));
      r.classList.add('active'); render();
    }));

  // Category chips
  document.querySelectorAll('[data-cat]').forEach((chip) =>
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-cat]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.category = chip.getAttribute('data-cat'); state.page = 1; render();
    }));

  // URL param support (?category= or ?q= or ?featured=1)
  const params = new URLSearchParams(window.location.search);
  if (params.get('category')) state.category = params.get('category');
  if (params.get('q')) { state.search = params.get('q'); if (searchInput) searchInput.value = state.search; }
  if (params.get('featured')) state.featuredOnly = true;
  if (catSelect && state.category !== 'all') catSelect.value = state.category;

  // View toggle
  document.querySelectorAll('[data-view]').forEach((btn) =>
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-view]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      grid && grid.classList.toggle('product-list', btn.getAttribute('data-view') === 'list');
    }));

  // Mobile filter toggle
  const filterPanel = document.getElementById('filterPanel');
  document.querySelectorAll('[data-filter-toggle]').forEach((b) =>
    b.addEventListener('click', () => filterPanel && filterPanel.classList.toggle('show')));

  // Reset filters
  document.querySelectorAll('[data-reset-filters]').forEach((b) =>
    b.addEventListener('click', () => {
      state.search = ''; state.category = 'all'; state.location = 'all'; state.conditions = []; state.minPrice = 0; state.maxPrice = 50000; state.minRating = 0; state.featuredOnly = false;
      if (searchInput) searchInput.value = ''; if (catSelect) catSelect.value = 'all'; if (locSelect) locSelect.value = 'all';
      document.querySelectorAll('[data-condition]').forEach((c) => (c.checked = false));
      document.querySelectorAll('[data-cat]').forEach((c) => c.classList.remove('active'));
      render();
    }));

  /* ----------------------------------------------------------------------
     Featured / recent sections on landing page
     ---------------------------------------------------------------------- */
  const featuredGrid = document.getElementById('featuredProducts');
  if (featuredGrid) AC.renderProducts(featuredGrid, AC.data.products.filter((p) => p.featured).slice(0, 8));
  const recentGrid = document.getElementById('recentProducts');
  if (recentGrid) AC.renderProducts(recentGrid, AC.data.products.slice().sort((a, b) => new Date(b.added) - new Date(a.added)).slice(0, 4));

  /* ----------------------------------------------------------------------
     Category page tiles
     ---------------------------------------------------------------------- */
  const catGrid = document.getElementById('categoryTiles');
  if (catGrid) {
    catGrid.innerHTML = AC.data.categories.map((c) => `
      <a class="cat-tile reveal" href="marketplace.html?category=${c.id}">
        <img src="${AC.img(c.img)}" alt="${AC.escape(c.name)}" loading="lazy">
        <div class="ct-content">
          <div class="ct-ico"><i class="fa-solid ${c.icon}"></i></div>
          <h3>${AC.escape(c.name)}</h3>
          <small>${c.count.toLocaleString()} listings</small>
        </div>
      </a>`).join('');
  }

  /* ----------------------------------------------------------------------
     PRODUCT DETAILS page
     ---------------------------------------------------------------------- */
  const pdRoot = document.getElementById('productDetails');
  if (pdRoot) {
    const id = Number(params.get('id')) || 1;
    const p = AC.data.products.find((x) => x.id === id) || AC.data.products[0];
    document.title = `${p.name} — AgriConnect Marketplace`;

    const gallery = [p.img, 'golden maize corn harvest on farm', 'fresh leafy green vegetables market', 'tractor agricultural machinery'];
    document.getElementById('pdTitle').textContent = p.name;
    document.getElementById('pdPrice').innerHTML = `${AC.formatMoney(p.price)} <small>per ${AC.escape(p.unit)}</small>`;
    document.getElementById('pdCat').innerHTML = `<i class="fa-solid fa-tag"></i> ${AC.escape((AC.data.categories.find(c => c.id === p.category) || {}).name || p.category)}`;
    document.getElementById('pdRating').innerHTML = `${'<i class="fa-solid fa-star"></i>'.repeat(Math.round(p.rating))}<span class="count">${p.rating} · ${p.reviews} reviews</span>`;
    document.getElementById('pdMainImg').src = AC.images[p.img] || AC.img(p.img);
    document.getElementById('pdThumbs').innerHTML = gallery.map((g, i) =>
      `<img src="${AC.images[g] || AC.img(g)}" alt="Product image ${i + 1}" class="${i === 0 ? 'active' : ''}" data-thumb="${g}">`).join('');
    document.getElementById('pdDesc').innerHTML = `<p>${AC.escape(p.desc)}</p>`;
    document.getElementById('pdFarmer').textContent = p.farmer;
    document.getElementById('pdFarm').textContent = p.farm;
    document.getElementById('pdLocation').textContent = p.location;
    document.getElementById('pdHarvest').textContent = AC.formatDate(p.harvest);
    document.getElementById('pdCondition').textContent = p.condition;
    document.getElementById('pdQtyAvail').textContent = `${p.qty} ${p.unit.split(' ')[0]} available`;
    document.getElementById('pdSellerName').textContent = p.farmer;
    document.getElementById('pdSellerFarm').textContent = p.farm;
    document.getElementById('pdSellerImg').src = AC.img(p.farmer + ' farmer portrait', 'square');
    document.getElementById('pdQty').max = p.qty;

    // Thumbnail switching
    document.getElementById('pdThumbs').addEventListener('click', (e) => {
      const img = e.target.closest('img'); if (!img) return;
      document.querySelectorAll('#pdThumbs img').forEach((i) => i.classList.remove('active'));
      img.classList.add('active');
      document.getElementById('pdMainImg').src = img.src;
    });

    // Add to cart with quantity
    const addBtn = document.getElementById('pdAddCart');
    addBtn && addBtn.addEventListener('click', () => {
      const qty = Number(document.getElementById('pdQty').value) || 1;
      AC.addToCart({ ...p, img: p.img }, qty);
    });
    document.getElementById('pdBuyNow') && document.getElementById('pdBuyNow').addEventListener('click', (e) => {
      e.preventDefault();
      AC.addToCart({ ...p, img: p.img }, Number(document.getElementById('pdQty').value) || 1);
      setTimeout(() => (window.location.href = 'cart.html'), 600);
    });

    // Similar products
    const similar = document.getElementById('similarProducts');
    if (similar) AC.renderProducts(similar, AC.data.products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4).concat(AC.data.products.filter((x) => x.category !== p.category)).slice(0, 4));
  }

  /* ----------------------------------------------------------------------
     Featured products filter buttons on landing
     ---------------------------------------------------------------------- */
  document.querySelectorAll('[data-featured-tab]').forEach((btn) =>
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-featured-tab]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = document.getElementById('featuredProducts');
      if (!f) return;
      const t = btn.getAttribute('data-featured-tab');
      let list = AC.data.products.slice();
      if (t === 'featured') list = list.filter((p) => p.featured);
      else if (t === 'recent') list = list.sort((a, b) => new Date(b.added) - new Date(a.added));
      else if (t === 'popular') list = list.sort((a, b) => b.reviews - a.reviews);
      AC.renderProducts(f, list.slice(0, 8));
    }));

  /* ----------------------------------------------------------------------
     Initial render
     ---------------------------------------------------------------------- */
  if (grid) render();
});
