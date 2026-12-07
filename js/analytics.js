(function () {
  var c = window.TRAILMATE_CONFIG || {}, dl = window.dataLayer = window.dataLayer || [];
  var qs = new URLSearchParams(location.search).get('gtm'), id = qs || '';
  try { if (qs) sessionStorage.setItem('tm_gtm', qs); else id = sessionStorage.getItem('tm_gtm') || ''; } catch (e) {}
  id = (id || c.GTM_ID || '').trim();
  var ok = /^GTM-[A-Z0-9]{4,}$/i.test(id) && id.toUpperCase() !== 'GTM-XXXXXXX', status = '';
  function setStatus(t) { status = t; var s = document.getElementById('dl-status'); if (s) s.textContent = t; }
  if (ok) {
    status = 'Loading container ' + id + '...';
    dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
    s.onload = function () { setStatus('Container ' + id + ' loaded.'); };
    s.onerror = function () { setStatus('Container ' + id + ' failed to load. Check the ID, ad blockers and your network.'); };
    document.head.appendChild(s);
  } else status = 'GTM container ID is not set. Edit js/config.js or add ?gtm=GTM-XXXXXXX to the address.';
  if (c.SHOW_LOG === false) return;
  var shown = 0;
  function ui() {
    var b = document.createElement('button'); b.id = 'dl-toggle'; b.type = 'button'; b.textContent = 'dataLayer log';
    var p = document.createElement('div'); p.id = 'dl-panel'; p.hidden = true;
    p.innerHTML = '<p id="dl-status"></p><div id="dl-list"></div>';
    document.body.appendChild(b); document.body.appendChild(p); setStatus(status);
    b.onclick = function () { p.hidden = !p.hidden; draw(); };
    setInterval(draw, 500);
    function draw() {
      if (p.hidden || shown === dl.length) return;
      var l = document.getElementById('dl-list');
      for (; shown < dl.length; shown++) {
        var e = dl[shown], d = document.createElement('details'), sm = document.createElement('summary'), pre = document.createElement('pre');
        sm.textContent = shown + ': ' + ((e && (e.event || (e.ecommerce === null ? 'ecommerce: null' : 'page data'))) || 'push');
        try { pre.textContent = JSON.stringify(e, null, 2); } catch (x) { pre.textContent = String(e); }
        d.appendChild(sm); d.appendChild(pre); l.appendChild(d);
      }
      l.scrollTop = l.scrollHeight;
    }
  }
  document.addEventListener('DOMContentLoaded', ui);
})();
