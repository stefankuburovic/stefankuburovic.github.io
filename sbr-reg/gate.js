// Password gate: decrypts the page sources (payload.js) and writes the requested page in place.
// The derived key is kept in this tab's sessionStorage, so moving between screens doesn't ask again.
(function () {
  var enc = window.__SBR_ENC, KEY = 'sbr-reg-key', page = document.body.getAttribute('data-page');
  var b = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var u = function (a) { var s = ''; new Uint8Array(a).forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s); };
  function open(rawKey) {
    return crypto.subtle.importKey('raw', b(rawKey), 'AES-GCM', false, ['decrypt'])
      .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(enc.iv) }, k, b(enc.data)); })
      .then(function (plain) {
        var pages = JSON.parse(new TextDecoder().decode(plain));
        window.__SBR_PAGES = pages;
        try { sessionStorage.setItem(KEY, rawKey); } catch (e) {}
        document.open(); document.write(pages[page] || pages['Main.dc.html']); document.close();
      });
  }
  function derive(pass) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) { return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(enc.salt), iterations: 310000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']); })
      .then(function (k) { return crypto.subtle.exportKey('raw', k); }).then(u);
  }
  function form() {
    document.body.innerHTML =
      '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f8f9f4;font:15px/22px "Helvetica Neue",Arial,sans-serif;color:#18201d}' +
      'form{width:min(360px,calc(100vw - 32px));background:#fff;border:1px solid #005b4229;border-top:4px solid #005b42;padding:28px;box-sizing:border-box;display:flex;flex-direction:column;gap:14px}' +
      'h1{margin:0;font-size:20px;line-height:26px;color:#005b42}p{margin:0;color:#3d6e60;font-size:14px}' +
      'input{min-height:44px;padding:8px 12px;border:1px solid #005b42a6;font:inherit;outline:none}input:focus{border-color:#009530;box-shadow:inset 0 -3px 0 #3dcd58}' +
      'button{min-height:44px;border:0;background:#c1d812;color:#00291e;font:700 14px/16px inherit;letter-spacing:.04em;text-transform:uppercase;cursor:pointer}button:hover{background:#3dcd58}' +
      '.err{color:#c5221f;font-weight:600;min-height:20px}</style>' +
      '<form><h1>SBR REG — prototip redizajna</h1><p>Unesite šifru koju ste dobili uz link.</p>' +
      '<input type="password" autocomplete="current-password" aria-label="Šifra" placeholder="Šifra" autofocus>' +
      '<button type="submit">Otvori prototip</button><div class="err" role="alert"></div></form>';
    var f = document.querySelector('form'), inp = f.querySelector('input'), err = f.querySelector('.err'), btn = f.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault(); err.textContent = ''; btn.disabled = true; btn.textContent = 'Otvaram…';
      derive(inp.value).then(open).catch(function () {
        btn.disabled = false; btn.textContent = 'Otvori prototip'; err.textContent = 'Pogrešna šifra.'; inp.select();
      });
    });
  }
  var saved = null; try { saved = sessionStorage.getItem(KEY); } catch (e) {}
  if (saved) open(saved).catch(function () { try { sessionStorage.removeItem(KEY); } catch (e) {} form(); }); else form();
})();
