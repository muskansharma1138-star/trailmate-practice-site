(function () {
  var dl = window.dataLayer = window.dataLayer || [], P = window.PRODUCTS, page = document.body.getAttribute('data-page');
  var $ = function (i) { return document.getElementById(i); }, root = document.querySelector('main section');
  var K = 'tm_cart', O = 'tm_order';
  function jget(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(n) { return Math.round(n * 100) / 100; }
  function money(n) { return '$' + n.toFixed(2); }
  function prod(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function item(p, q, x) { var o = { item_id: p.id, item_name: p.name, item_brand: 'Trailmate', item_category: p.cat, price: p.price }; if (q) o.quantity = q; for (var k in x || {}) o[k] = x[k]; return o; }
  function sum(a) { return rnd(a.reduce(function (t, i) { return t + i.price * (i.quantity || 1); }, 0)); }
  function push(ev, e) { dl.push({ ecommerce: null }); dl.push({ event: ev, ecommerce: e }); }
  function ecom(ev, items, x) { var e = { currency: 'USD', value: sum(items), items: items }; for (var k in x || {}) e[k] = x[k]; push(ev, e); }
  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 2000); }
  function lines() { return jget(K, []); }
  function cartItems() { return lines().map(function (l) { return item(prod(l.id), l.qty); }); }
  function count() { var el = $('cart-count'); if (el) el.textContent = lines().reduce(function (t, l) { return t + l.qty; }, 0); }
  function save(c) { jset(K, c); count(); }
  function add(id, q, x) { var c = lines(), l = c.filter(function (y) { return y.id === id; })[0]; if (l) l.qty += q; else c.push({ id: id, qty: q }); save(c); ecom('add_to_cart', [item(prod(id), q, x)]); }
  function take(id, q) { var c = lines(), l = c.filter(function (y) { return y.id === id; })[0]; if (!l) return; q = Math.min(q, l.qty); l.qty -= q; save(c.filter(function (y) { return y.qty > 0; })); ecom('remove_from_cart', [item(prod(id), q)]); }
  function totals(it, tier) { var s = sum(it), sh = tier === 'Express' ? 15 : (s >= 75 ? 0 : 5), tx = rnd(s * 0.08); return { sub: s, ship: sh, tax: tx, total: rnd(s + sh + tx) }; }
  count();

  function list(el, arr, lid, lname) {
    el.innerHTML = arr.length ? arr.map(function (p) {
      return '<article class="card"><a class="card-link" href="product.html?id=' + p.id + '" data-id="' + p.id + '"><div class="thumb">' + p.icon + '</div><h3>' + p.name + '</h3></a><p class="price">' + money(p.price) + '</p><button class="btn add-to-cart-btn" data-product-id="' + p.id + '">Add to cart</button></article>';
    }).join('') : '<p>No products found.</p>';
    var ctx = function (id) { return { item_list_id: lid, item_list_name: lname, index: arr.map(function (p) { return p.id; }).indexOf(id) }; };
    el.onclick = function (e) {
      var b = e.target.closest('.add-to-cart-btn'), l = e.target.closest('.card-link');
      if (b) { add(b.dataset.productId, 1, ctx(b.dataset.productId)); toast('Added to cart'); }
      if (l) push('select_item', { item_list_id: lid, item_list_name: lname, items: [item(prod(l.dataset.id), 0, ctx(l.dataset.id))] });
    };
    if (arr.length) push('view_item_list', { item_list_id: lid, item_list_name: lname, items: arr.map(function (p, i) { return item(p, 0, { item_list_id: lid, item_list_name: lname, index: i }); }) });
  }

  if (page === 'home') {
    var promo = { promotion_id: 'SLOW_MILES', promotion_name: 'Gear for slow miles', creative_name: 'hero_banner', creative_slot: 'hero' };
    push('view_promotion', promo);
    $('hero-cta').addEventListener('click', function () { push('select_promotion', promo); });
    list($('featured-grid'), P.slice(0, 4), 'home_featured', 'Featured products');
  }

  if (page === 'listing') {
    var sp = new URLSearchParams(location.search), q = (sp.get('q') || '').trim(), cat = sp.get('category') || 'All';
    var cats = ['All']; P.forEach(function (p) { if (cats.indexOf(cat) < 0 && false) return; if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    var match = function () { return P.filter(function (p) { return (cat === 'All' || p.cat === cat) && (!q || (p.name + ' ' + p.cat).toLowerCase().indexOf(q.toLowerCase()) > -1); }); };
    var draw = function () {
      var a = match();
      $('filters').innerHTML = cats.map(function (c) { return '<button type="button" class="btn filter-btn' + (c === cat ? ' active' : '') + '" data-filter="' + c + '">' + c + '</button>'; }).join('');
      $('shop-title').textContent = q ? 'Results for "' + q + '"' : 'Shop';
      list($('product-grid'), a, q ? 'search_results' : 'shop_' + cat.toLowerCase(), q ? 'Search results' : (cat === 'All' ? 'All products' : cat));
    };
    if (q) dl.push({ event: 'search', search_term: q, results_count: match().length });
    draw();
    $('filters').addEventListener('click', function (e) {
      var b = e.target.closest('.filter-btn'); if (!b) return;
      cat = b.dataset.filter; dl.push({ event: 'filter_select', filter_name: 'category', filter_value: cat }); draw();
    });
  }

  if (page === 'product') {
    var p = prod((new URLSearchParams(location.search).get('id') || '').toUpperCase()) || P[0];
    root.innerHTML = '<div class="thumb big">' + p.icon + '</div><div><h1>' + p.name + '</h1><p class="price">' + money(p.price) + '</p><p>' + p.desc + '</p><label for="qty">Quantity</label><input id="qty" type="number" min="1" value="1"><p><button class="btn" id="add-to-cart">Add to cart</button> <button class="btn" id="wishlist-btn">Save for later</button></p></div>';
    ecom('view_item', [item(p, 0)]);
    $('add-to-cart').onclick = function () { add(p.id, Math.max(1, parseInt($('qty').value, 10) || 1)); toast('Added to cart'); };
    $('wishlist-btn').onclick = function () { ecom('add_to_wishlist', [item(p, 0)]); toast('Saved for later'); };
  }

  if (page === 'cart') {
    var drawCart = function () {
      var it = cartItems();
      if (!it.length) { root.innerHTML = '<h1>Your cart</h1><p>Your cart is empty. <a href="products.html">Browse the shop</a>.</p>'; return; }
      root.innerHTML = '<h1>Your cart</h1>' + it.map(function (i) {
        return '<div class="line"><span>' + i.item_name + '</span><span class="qty"><button class="btn qty-minus" data-id="' + i.item_id + '" aria-label="Decrease">-</button> ' + i.quantity + ' <button class="btn qty-plus" data-id="' + i.item_id + '" aria-label="Increase">+</button></span><span>' + money(i.price * i.quantity) + '</span><button class="btn remove-btn" data-id="' + i.item_id + '" data-qty="' + i.quantity + '">Remove</button></div>';
      }).join('') + '<p class="total">Subtotal: ' + money(sum(it)) + '</p><p>Shipping and tax are worked out at checkout.</p><a class="btn" id="checkout-btn" href="checkout.html">Checkout</a>';
    };
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !b.dataset.id) return;
      if (b.classList.contains('qty-plus')) add(b.dataset.id, 1);
      if (b.classList.contains('qty-minus')) take(b.dataset.id, 1);
      if (b.classList.contains('remove-btn')) take(b.dataset.id, +b.dataset.qty);
      drawCart();
    });
    drawCart();
    if (cartItems().length) ecom('view_cart', cartItems());
  }

  if (page === 'checkout') {
    var it = cartItems();
    if (!it.length) root.innerHTML = '<h1>Checkout</h1><p>Your cart is empty. <a href="products.html">Browse the shop</a>.</p>';
    else {
      root.innerHTML = '<h1>Checkout</h1><div class="co"><form id="checkout-form"><fieldset><legend>1. Shipping (use fake details)</legend><label>Full name<input id="co-name" required></label><label>Address<input id="co-addr" required></label><label>City<input id="co-city" required></label><label><input type="radio" name="ship" value="Standard" checked> Standard (free over $75, otherwise $5.00)</label><label><input type="radio" name="ship" value="Express"> Express ($15.00)</label><button type="button" class="btn" id="continue-to-payment">Continue to payment</button></fieldset><fieldset id="step-pay" hidden><legend>2. Payment (nothing is charged)</legend><label><input type="radio" name="pay" value="Credit Card" checked> Credit Card</label><label><input type="radio" name="pay" value="PayPal"> PayPal</label><label><input type="radio" name="pay" value="Cash on Delivery"> Cash on Delivery</label><button type="button" class="btn" id="place-order">Place order</button></fieldset></form><aside id="co-summary"></aside></div>';
      var tier = function () { return document.querySelector('input[name=ship]:checked').value; };
      var sumry = function () { var t = totals(it, tier()); $('co-summary').innerHTML = '<h2>Summary</h2>' + it.map(function (i) { return '<p>' + i.item_name + ' × ' + i.quantity + '</p>'; }).join('') + '<p>Items: ' + money(t.sub) + '</p><p>Shipping: ' + money(t.ship) + '</p><p>Tax (8%): ' + money(t.tax) + '</p><p class="total">Total: ' + money(t.total) + '</p>'; };
      sumry(); ecom('begin_checkout', it);
      $('checkout-form').addEventListener('change', sumry);
      $('continue-to-payment').onclick = function () { if (!$('checkout-form').reportValidity()) return; ecom('add_shipping_info', it, { shipping_tier: tier() }); $('step-pay').hidden = false; };
      $('place-order').onclick = function () {
        if (!$('checkout-form').reportValidity()) return;
        ecom('add_payment_info', it, { payment_type: document.querySelector('input[name=pay]:checked').value });
        var t = totals(it, tier());
        jset(O, { transaction_id: 'T-' + Math.random().toString(36).slice(2, 10).toUpperCase(), value: t.sub, tax: t.tax, shipping: t.ship, total: t.total, currency: 'USD', items: it, sent: false });
        save([]); location.href = 'order-confirmation.html';
      };
    }
  }

  if (page === 'order_confirmation') {
    var o = jget(O, null);
    var buy = function () { push('purchase', { transaction_id: o.transaction_id, value: o.value, tax: o.tax, shipping: o.shipping, currency: o.currency, items: o.items }); };
    if (!o) root.innerHTML = '<h1>No recent order</h1><p>Place an order first. <a href="products.html">Browse the shop</a>.</p>';
    else {
      root.innerHTML = '<h1>Thank you!</h1><p>Practice order <strong>' + o.transaction_id + '</strong> placed. Nothing ships.</p>' + o.items.map(function (i) { return '<p>' + i.item_name + ' × ' + i.quantity + '</p>'; }).join('') + '<p>Items: ' + money(o.value) + '</p><p>Shipping: ' + money(o.shipping) + '</p><p>Tax: ' + money(o.tax) + '</p><p class="total">Total paid: ' + money(o.total) + '</p><p><button class="btn" id="resend-purchase">Send the purchase event again</button></p>';
      if (!o.sent) { buy(); o.sent = true; jset(O, o); }
      $('resend-purchase').onclick = function () { buy(); toast('purchase sent again (same transaction_id)'); };
    }
  }

  if (page === 'contact') {
    $('contact-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var done = false, go = function () { if (!done) { done = true; location.href = 'contact-thanks.html'; } };
      $('contact-msg').textContent = 'Sending...';
      dl.push({ event: 'generate_lead', form_id: 'contact-form', lead_topic: $('c-topic').value, eventCallback: go, eventTimeout: 2000 });
      setTimeout(go, 2500);
    });
  }

  $('newsletter-form').addEventListener('submit', function (e) {
    e.preventDefault(); dl.push({ event: 'newsletter_signup', signup_location: 'footer' });
    $('newsletter-msg').textContent = 'You are subscribed.'; e.target.reset();
  });
})();
