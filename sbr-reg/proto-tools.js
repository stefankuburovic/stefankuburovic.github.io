// Prototype-only tools. They exist only in the HTML prototype, not in the design canvas.
// 1. On every screen but the map, a link back to the map; on the app screens also a role switcher,
//    which opens the same screen as the other role sees it.
// 2. On the screen map (Main), a status chip on each screen card. The chosen status is kept in localStorage.
(function () {
  var page = decodeURIComponent(location.pathname.split('/').pop() || 'Main.dc.html').replace(/\.dc\.html$/, '');

  // The same screen for the other role. A screen that is missing here has no counterpart for that role.
  var TO_KAPITEN = {
    'D-Pocetna': 'K-Dobrodosli',
    'D-Trke': 'K-Trke', 'D-Nova-trka': 'K-Trke', 'X-Uredi-trku': 'K-Trke',
    'D-Rezervacije': 'K-Rezervacije', 'X-Admin-Rezervacije': 'K-Rezervacije', 'X-Admin-Rezervacije-Usluge': 'K-Rezervacije',
    'X-Nova-rezervacija-Admin': 'X-Nova-rezervacija', 'X-Rezervacija-Admin': 'X-Rezervacija',
    'D-Timovi': 'K-Kompanija', 'D-Tim': 'K-Kompanija', 'D-Nova-kompanija': 'K-Kompanija'
  };
  var TO_ADMIN = {
    'K-Dobrodosli': 'D-Pocetna',
    'K-Trke': 'D-Trke',
    'K-Rezervacije': 'X-Admin-Rezervacije', 'K-Rezervacije-Brisanje': 'X-Admin-Rezervacije',
    'K-Nova-rezervacija': 'X-Nova-rezervacija-Admin', 'X-Nova-rezervacija': 'X-Nova-rezervacija-Admin',
    'X-Rezervacija': 'X-Rezervacija-Admin', 'X-Rezervacija-Samo-usluge': 'X-Rezervacija-Admin',
    'K-Kompanija': 'D-Tim'
  };
  var ADMIN_ONLY = ['D-Uplate', 'D-Kuponi', 'D-Izgled', 'D-Korisnici'];
  var KAPITEN_ONLY = ['K-Rezervacija', 'K-Ucesnici', 'K-Kolega', 'K-Profil', 'K-Obavestenja', 'K-Pomoc'];

  var role = null;
  if (TO_KAPITEN[page] || ADMIN_ONLY.indexOf(page) >= 0) role = 'admin';
  else if (TO_ADMIN[page] || KAPITEN_ONLY.indexOf(page) >= 0) role = 'kapiten';

  var css =
    '.proto-role{position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 14px;' +
    'background:var(--surface,#fff);border:1px solid var(--border-strong,#005b42a6);box-shadow:0 6px 24px rgba(0,41,30,.18);font:600 13px/16px var(--font-sans,Arial,sans-serif);color:var(--text-heading,#005b42)}' +
    '.proto-role__home{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0 4px;color:inherit;text-decoration:none}' +
    '.proto-role__home:hover{color:var(--primary,#009530);text-decoration:underline}' +
    '.proto-role__home:focus-visible{outline:2px solid var(--focus,#3dcd58);outline-offset:1px}' +
    '.proto-role__sep{width:1px;align-self:stretch;margin:2px 4px;background:var(--border,#005b4229)}' +
    '.proto-role select{min-height:32px;padding:4px 28px 4px 10px;border:1px solid var(--border,#005b4229);background:var(--surface,#fff);font:inherit;color:inherit;cursor:pointer}' +
    '.proto-role select:focus-visible{outline:2px solid var(--focus,#3dcd58);outline-offset:1px}' +
    'body.proto-has-role{padding-bottom:72px}' +
    '@media print{.proto-role{display:none}body.proto-has-role{padding-bottom:0}}' +
    '.proto-st{position:relative;align-self:flex-start;margin-top:auto;padding-top:8px;z-index:2}' +
    '.proto-st__chip{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:2px 8px 2px 10px;border:1px solid transparent;font:700 11px/14px var(--font-sans,Arial,sans-serif);letter-spacing:.04em;text-transform:uppercase;cursor:pointer;white-space:nowrap}' +
    '.proto-st__chip::after{content:"";width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-2px) rotate(45deg)}' +
    '.proto-st__chip:focus-visible{outline:2px solid var(--focus,#3dcd58);outline-offset:1px}' +
    '.proto-st__menu{position:absolute;top:calc(100% + 4px);left:0;min-width:150px;padding:4px;background:var(--surface,#fff);border:1px solid var(--border,#005b4229);box-shadow:0 8px 24px rgba(0,41,30,.16);display:flex;flex-direction:column}' +
    '.proto-st__menu[hidden]{display:none}' +
    '.proto-st__opt{display:flex;align-items:center;gap:8px;padding:8px 10px;border:0;background:none;text-align:left;font:500 14px/18px var(--font-sans,Arial,sans-serif);color:var(--text,#18201d);cursor:pointer}' +
    '.proto-st__opt:hover,.proto-st__opt:focus-visible{background:var(--surface-subtle,#f8f9f4);outline:none}' +
    '.proto-st__opt[aria-checked="true"]{font-weight:700}' +
    '.proto-st__dot{width:8px;height:8px;border-radius:50%;flex:none}' +
    '[data-st="ready"]{--st:var(--info,#1a5fb4);--st-bg:var(--info-bg,#e8f0fb)}' +
    '[data-st="review"]{--st:var(--warning,#9a6400);--st-bg:var(--warning-bg,#fff4dc)}' +
    '[data-st="confirmed"]{--st:var(--success,#0b7a3b);--st-bg:var(--success-bg,#e6f5ec)}' +
    '[data-st="new"]{--st:var(--danger,#c5221f);--st-bg:var(--danger-bg,#fdecea)}' +
    '.proto-st__chip[data-st]{color:var(--st);background:var(--st-bg);border-color:color-mix(in srgb,var(--st) 30%,transparent)}' +
    '.proto-st__dot[data-st]{background:var(--st)}' +
    'a.sbr-card--link.proto-st-card{position:relative}';

  var STATUSES = [['ready', 'Ready'], ['review', 'In review'], ['confirmed', 'Confirmed'], ['new', 'New']];
  var KEY = 'sbr-proto-status';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
  function label(st) { for (var i = 0; i < STATUSES.length; i++) if (STATUSES[i][0] === st) return STATUSES[i][1]; return st; }

  function addStyle() {
    if (document.getElementById('proto-tools-css')) return;
    var s = document.createElement('style'); s.id = 'proto-tools-css'; s.textContent = css; document.head.appendChild(s);
  }

  // On every screen but the map: a link back to the map, and on app screens the role switcher.
  function toolbar() {
    if (page === 'Main' || document.querySelector('.proto-role')) return;
    var box = document.createElement('div');
    box.className = 'proto-role';
    box.innerHTML = '<a class="proto-role__home" href="Main.dc.html"><span aria-hidden="true">←</span>Mapa ekrana</a>';
    if (role) {
      var toAdmin = role === 'admin' ? page : TO_ADMIN[page];
      var toKap = role === 'kapiten' ? page : TO_KAPITEN[page];
      box.innerHTML += '<span class="proto-role__sep" aria-hidden="true"></span><label for="proto-role-sel">Rola</label><select id="proto-role-sel">' +
        '<option value="admin"' + (toAdmin ? '' : ' disabled') + '>Admin' + (toAdmin ? '' : ' (nema ovaj ekran)') + '</option>' +
        '<option value="kapiten"' + (toKap ? '' : ' disabled') + '>Kapiten' + (toKap ? '' : ' (nema ovaj ekran)') + '</option></select>';
      var sel = box.querySelector('select');
      sel.value = role;
      sel.addEventListener('change', function () {
        var to = sel.value === 'admin' ? toAdmin : toKap;
        if (to && to !== page) location.href = to + '.dc.html';
      });
    }
    document.body.appendChild(box);
    // Room below the content, so the toolbar never covers the last row.
    document.body.classList.add('proto-has-role');
  }

  function closeMenus(except) {
    document.querySelectorAll('.proto-st__menu').forEach(function (m) {
      if (m !== except) { m.hidden = true; m.previousSibling.setAttribute('aria-expanded', 'false'); }
    });
  }

  function statusChips() {
    var cards = document.querySelectorAll('main.map a.sbr-card--link');
    if (!cards.length) return;
    var saved = load();
    cards.forEach(function (card) {
      if (card.querySelector('.proto-st')) return;
      var href = card.getAttribute('href');
      var section = card.closest('section');
      var head = section && section.querySelector('.sbr-label');
      var isNew = head && /dodatne usluge/i.test(head.textContent);
      var st = saved[href] || (isNew ? 'new' : 'confirmed');
      card.classList.add('proto-st-card');
      var wrap = document.createElement('span');
      wrap.className = 'proto-st';
      wrap.innerHTML = '<button type="button" class="proto-st__chip" aria-haspopup="menu" aria-expanded="false"></button>' +
        '<span class="proto-st__menu" role="menu" hidden>' + STATUSES.map(function (s) {
          return '<button type="button" class="proto-st__opt" role="menuitemradio" data-v="' + s[0] + '"><span class="proto-st__dot" data-st="' + s[0] + '"></span>' + s[1] + '</button>';
        }).join('') + '</span>';
      var chip = wrap.firstChild, menu = wrap.lastChild;
      function show(v) {
        chip.setAttribute('data-st', v); chip.textContent = label(v);
        chip.setAttribute('aria-label', 'Status: ' + label(v) + '. Promeni status');
        menu.querySelectorAll('.proto-st__opt').forEach(function (o) { o.setAttribute('aria-checked', String(o.getAttribute('data-v') === v)); });
      }
      show(st);
      // The chip sits inside the card link: its clicks must not open the screen.
      wrap.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var opt = e.target.closest('.proto-st__opt');
        if (opt) {
          var v = opt.getAttribute('data-v'), m = load(); m[href] = v; save(m); show(v);
          menu.hidden = true; chip.setAttribute('aria-expanded', 'false'); chip.focus();
          return;
        }
        if (e.target.closest('.proto-st__chip')) {
          var open = menu.hidden;
          closeMenus(menu); menu.hidden = !open; chip.setAttribute('aria-expanded', String(open));
          if (open) menu.querySelector('[aria-checked="true"]').focus();
        }
      });
      wrap.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); menu.hidden = true; chip.setAttribute('aria-expanded', 'false'); chip.focus(); }
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !menu.hidden) {
          e.preventDefault();
          var opts = [].slice.call(menu.querySelectorAll('.proto-st__opt')), i = opts.indexOf(document.activeElement);
          opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus();
        }
      });
      card.appendChild(wrap);
    });
  }

  function ensure() { if (!document.body) return; addStyle(); toolbar(); if (page === 'Main') statusChips(); }
  document.addEventListener('click', function (e) { if (!e.target.closest('.proto-st')) closeMenus(null); });
  // The runtime renders the screen after this script runs, and may render it again.
  var queued = false;
  new MutationObserver(function () {
    if (queued) return; queued = true;
    setTimeout(function () { queued = false; ensure(); }, 50);
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure); else ensure();
})();
