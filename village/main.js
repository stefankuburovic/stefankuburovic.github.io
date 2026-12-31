import { music, song } from './music.js';
import { stories, repos, stops, extras } from './data.js';
import { did } from './did.js';
import { seasonOf } from './season-name.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const ui = {
  en: { player: 'Music player', seek: 'Position in the song', play: 'Play music', pause: 'Pause music', prev: 'Previous', next: 'Next', close: 'Back to the village', lang: 'Српски', flat: 'Text', deep: '3D', roam: 'Free roam', whole: 'See it all', tour: 'Back to the tour', zin: 'Zoom in', zout: 'Zoom out', left: 'Turn left', right: 'Turn right' },
  sr: { player: 'Музички плејер', seek: 'Место у песми', play: 'Пусти музику', pause: 'Заустави музику', prev: 'Претходно', next: 'Следеће', close: 'Назад у село', lang: 'English', flat: 'Текст', deep: '3D', roam: 'Слободно кретање', whole: 'Види све', tour: 'Назад на обилазак', zin: 'Приближи', zout: 'Удаљи', left: 'Окрени лево', right: 'Окрени десно' },
};
const both = (en, sr) => en === sr ? en : `<i class="en">${en}</i><i class="sr" lang="sr">${sr}</i>`, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const links = list => list.length ? `<p class="links">${list.map(([t, u]) => `<a href="${u}">${Array.isArray(t) ? both(...t) : t}</a>`).join('')}</p>` : '';

// What was built and fixed there. In 3D it stays folded until someone asks for it.
const list = id => did[id] ? `<ul class="did">${did[id].map(t => `<li>${both(...t)}</li>`).join('')}</ul>` : '';
// Every house and every job gets its own card. In 3D one shows at a time; in the text version they are a plain list.
$('#gh').insertAdjacentHTML('beforeend', repos.map(r => { const e = extras[r.id]; return `<section class="stop" id="gh-${r.id}"><h2>${both(...r.label)}</h2><p>${both(r.en, r.sr)}</p>${list('gh-' + r.id)}${e.tech ? `<p class="tech">${e.tech}</p>` : ''}${e.cmd ? `<pre><code>${e.cmd}</code></pre>` : ''}${e.img ? `<img class="flat" width="1100" height="${e.img.startsWith("paro") ? 704 : 690}" src="${new URL(e.img, import.meta.url)}" loading="lazy" alt="">` : ''}${links(e.links)}</section>`; }).join(''));
$('#li').insertAdjacentHTML('beforeend', stops.map(s => `<section class="stop" id="li-${s.id}"><h2>${both(s.en[0], s.sr[0])}</h2>${s.job ? `<p class="when">${both(s.en[2], s.sr[2])}</p>` : ''}<p>${both(s.en[1], s.sr[1])}</p>${list('li-' + s.id)}${s.tech ? `<p class="tech">${s.tech}</p>` : ''}${s.id === 'post' ? '<div class="acts"><a class="btn li" href="https://www.linkedin.com/in/stefankuburovic/">LinkedIn</a></div>' : ''}</section>`).join(''));

// In 3D a card is a caption: name, one line, and a button for the rest
for (const e of $$('.stop')) { if (/^(village|cross|li-remote|li-cofa|li-post)$/.test(e.id)) continue; e.insertAdjacentHTML('beforeend', `<button class="more" type="button" aria-expanded="false"><span>${both('Details', 'Детаљније')}</span><span>${both('Less', 'Мање')}</span></button>`); }
$('#gh-crkva .did').insertAdjacentHTML('beforebegin', `<div class="tabs">${[['Home', 'Почетна'], ['Services', 'Богослужења'], ['Calendar', 'Календар'], ['Parishes', 'Парохије'], ['Treasury', 'Ризница']].map(([en, sr], i) => `<button type="button" aria-pressed="${!i}">${both(en, sr)}</button>`).join('')}</div>`);
$$('.tabs button').forEach((b, i) => b.onclick = () => world?.slide(i));

// The walk: how many screens of scroll each place gets
const order = $$('.stop').map(e => e.id), size = { village: 0.9, health: 1.2, plan: 1.1, cross: 0.9, songs: 1.3, about: 1.2, contact: 1, 'gh-ng-checkup': 1.6, 'gh-plugins': 1.3, 'gh-parohija': 1.3, 'gh-crkva': 1.3, 'gh-packages': 1.3, 'li-bmoffice': 1.6 };
const len = order.map(id => size[id] ?? (id.startsWith('li-') && did[id] ? 0.95 : 0.7)), start = len.map((_, i) => len.slice(0, i).reduce((a, b) => a + b, 0)), total = start.at(-1) + len.at(-1);
const mid = len.map((l, i) => i === 0 ? 0 : i === len.length - 1 ? total : start[i] + l / 2);

const storyIds = Object.keys(stories); stories.work.link = ['#health', 'Health Check'];
const names = stories, ids = storyIds;
let lang = /^(sr|bs|hr|me)/i.test(navigator.language) ? 'sr' : 'en', open = null, world = null, u = 0, here = '', openAt = 0, flat = false, roaming = false;
const season = /^\?debug&(\w+)$/.exec(location.search)?.[1] ?? seasonOf(new Date());
const keep = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, kept = k => { try { return localStorage.getItem(k); } catch { return null; } };
lang = kept('lang') || lang; flat = kept('flat') === '1';

$('#spots').innerHTML = ids.map(id => `<button type="button" id="spot-${id}" aria-pressed="false"><span></span></button>`).join('');
const spot = Object.fromEntries(ids.map(id => [id, $('#spot-' + id)]));

function paint() {
  const t = ui[lang]; root.lang = root.dataset.l = lang; $('#lang').textContent = t.lang; $('#lang').lang = lang === 'en' ? 'sr' : 'en'; $('#flat').textContent = flat ? t.deep : t.flat; $('#flat').hidden = !world && !flat;
  for (const b of $$('.play')) { b.textContent = music.playing ? t.pause : t.play; b.setAttribute('aria-pressed', music.playing); }
  $('#pp').setAttribute('aria-label', music.playing ? t.pause : t.play); $('#player').classList.toggle('on', music.playing); $('#player').setAttribute('aria-label', t.player); $('#seek').setAttribute('aria-label', t.seek); clock();
  for (const k of ['prev', 'next', 'close']) $('#' + k).textContent = t[k];
  for (const id of ids) { spot[id].w = 0; spot[id].firstChild.textContent = names[id][lang][0]; spot[id].setAttribute('aria-pressed', id === open); }
  root.dataset.season = season; $('#free').textContent = roaming ? t.tour : t.roam; $('#whole').textContent = t.whole; for (const k of ['zin', 'zout', 'left', 'right']) { $('#' + k).title = t[k]; $('#' + k).setAttribute('aria-label', t[k]); }
  for (const [id, b] of labels) { b.w = 0; b.firstChild.textContent = labelText(id); }
  $('#story').hidden = !open; root.classList.toggle('open', !!open);
  if (open) { const s = stories[open]; $('#story h2').textContent = s[lang][0]; $('#story p').textContent = s[lang][1]; $('#out').hidden = !s.link; if (s.link) { $('#out').href = s.link[0]; $('#out').textContent = s.link[1]; } }
}
const unit = () => $('#view').offsetHeight || innerHeight;
let aimed = null; // the stop a scroll is heading for, until the visitor scrolls by hand
function go(id, smoothly) { const i = order.indexOf({ gh: 'gh-ng-checkup', li: 'li-remote', 'health-check': 'health', projects: 'gh-ng-checkup', examples: 'gh-ng-checkup', 'ng-checkup': 'gh-ng-checkup', services: 'plan', process: 'plan', 'case-study': 'li-bmoffice', top: 'village' }[id] ?? id); if (i < 0) return; if (open) show(null); if (roaming) free(false); if (flat || !world) { document.getElementById(id === 'gh' || id === 'li' ? id : order[i]).scrollIntoView(); return; } aimed = i; scrollTo({ top: mid[i] * unit() * (total ? 1 : 0), behavior: smoothly && !still ? 'smooth' : 'instant' }); }
function show(id) { open = id; openAt = scrollY; if (roaming) { if (id) { stopCard(null); world.roam.fly(id); } } else world?.focus(id); paint(); }
// Free roam: the page stops scrolling and the camera is in the visitor's hands
const labels = new Map(order.filter(id => !/^(plan|cross|li-remote|li-post)$/.test(id)).map(id => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span></span>'; b.onclick = () => pick(id); $('#map').append(b); return [id, b]; }));
const labelText = id => { const el = document.getElementById(id), own = { village: ['Village', 'Село'], health: ['Health Check', 'Преглед'], songs: ['Songs', 'Песме'], about: ['Family', 'Породица'], contact: ['Contact', 'Контакт'] }[id]; return own ? own[lang === 'en' ? 0 : 1] : (el.querySelector(`h2 .${lang}`) ?? el.querySelector('h2')).textContent; };
/** Lights up the menu item a stop belongs to. */
function mark(now) { const group = { plan: 'health', cross: 'health' }[now] ?? (/^(gh|li)-/.exec(now)?.[1] ?? now); for (const a of $$('nav a')) { const on = a.dataset.go === group; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) a.parentNode.scrollLeft = a.offsetLeft - 60; } }
function stopCard(id) { here = root.dataset.here = id ?? ''; mark(here); for (const e of $$('.stop')) { e.classList.toggle('now', e.id === id); fold(e, false); } }
function fold(e, all) { e.classList.toggle('all', all); e.scrollTop = 0; e.querySelector('.more')?.setAttribute('aria-expanded', all); }
function free(on) { if (!world || on === roaming) return; if (open) show(null); roaming = on; root.classList.toggle('roam', on); if (on) { world.roam.start(); stopCard(null); } else { world.roam.stop(); const id = here; here = ''; if (id && order.includes(id)) scrollTo({ top: mid[order.indexOf(id)] * unit(), behavior: 'instant' }); onScroll(); } paint(); }
$('#free').onclick = () => free(!roaming); $('#whole').onclick = () => { free(true); if (open) show(null); stopCard(null); world.roam.whole(); };
$('#zin').onclick = () => world.roam.zoom(0.7); $('#zout').onclick = () => world.roam.zoom(1.45); $('#left').onclick = () => world.roam.turn(-0.5, 0); $('#right').onclick = () => world.roam.turn(0.5, 0);
function pick(id) { if (roaming) { if (order.includes(id) && id !== 'cross') { if (open) show(null); stopCard(id === 'village' ? null : id); world.roam.fly(id); } else if (stories[id]) show(id); else { if (open) show(null); stopCard(null); } return; } if (stories[id]) { if (here === 'village') show(id === open ? null : id); } else if (order.includes(id)) go(id, true); else if (!id && open) show(null); }
const step = n => show(storyIds[(storyIds.indexOf(open) + n + storyIds.length) % storyIds.length]);
// Santa is found: the keys belong to the dialog until it closes
$('#found').addEventListener('keydown', e => e.stopPropagation()); $('#found').addEventListener('click', e => { if (e.target.id === 'found') e.target.close(); });
$('#lang').onclick = () => { lang = lang === 'en' ? 'sr' : 'en'; keep('lang', lang); paint(); };
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $('#close').onclick = () => { const was = open; show(null); spot[was]?.focus(); };
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (open) $('#close').click(); else if (roaming) here ? stopCard(null) : free(false); });
// Arrow keys walk from stop to stop. In free roam they move the camera (roam.js); an opened card keeps up and down for its own text.
let pressed = -1e4; for (const k of ['wheel', 'touchstart', 'pointerdown']) addEventListener(k, () => aimed = null, { passive: true, capture: true });
addEventListener('keydown', e => {
  if (/^(Page|Home|End| )/.test(e.key)) aimed = null;
  if (e.target.id === 'seek') return;
  const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!way || flat || !world || roaming || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const card = $('.stop.now.all'); if (card && /Up|Down/.test(e.key)) { e.preventDefault(); card.scrollBy(0, way * 60); return; }
  e.preventDefault(); if (open) return step(way); const now = performance.now(); if (e.repeat && now - pressed < 420) return;
  pressed = now; go(order[Math.max(0, Math.min(order.length - 1, (aimed ?? order.indexOf(here)) + way))], true);
});
for (const id of ids) spot[id].onclick = () => pick(id);
for (const b of [$('#pp'), ...$$('.play')]) b.onclick = () => music.toggle();
function clock() { const t = Math.floor(music.time), f = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#seek').value = t; $('#seek').style.setProperty('--at', t / song.length); $('#seek').setAttribute('aria-valuetext', f(t)); $('#time').textContent = `${f(t)} / ${f(song.length)}`; }
music.onchange = () => { paint(); world?.draw(); }; music.ontime = clock; $('#seek').oninput = e => music.seek(+e.target.value);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"],[data-go]'); if (!a) return; e.preventDefault(); go(a.dataset.go ?? a.hash.slice(1)); });
for (const b of $$('.more')) b.onclick = () => fold(b.parentNode, !b.parentNode.classList.contains('all'));
$('#flat').onclick = async () => { if (roaming) free(false); const at = flat ? $$('.stop').filter(e => e.offsetHeight && e.getBoundingClientRect().top < 120).at(-1)?.id : here; flat = !flat; keep('flat', flat ? '1' : '0'); if (!flat && !world) await build(); mode(); if (at) go(at); root.classList.remove('loading'); };

function onScroll() {
  if (flat || !world || roaming) return;
  const s = scrollY / unit(); let i = 0; while (i < mid.length - 2 && s >= mid[i + 1]) i++;
  u = Math.max(0, Math.min(order.length - 1, i + (s - mid[i]) / (mid[i + 1] - mid[i]))); const now = order[Math.round(u)];
  if (open && Math.abs(scrollY - openAt) > 160) show(null);
  $('#line b').style.transform = `scaleX(${Math.min(1, s / total)})`;
  if (now !== here) { here = root.dataset.here = now; for (const e of $$('.stop')) { e.classList.toggle('now', e.id === now); fold(e, false); } mark(now); }
  world.draw();
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

function mode() { root.classList.toggle('deep', !flat && !!world); $('#track').style.height = `calc(${total * 100}lvh + 100svh)`; here = ''; paint(); onScroll(); if ((flat || !world) && !$('#postcard').firstChild) $('#postcard').innerHTML = `<img src="${new URL(`flat-${season}.webp`, import.meta.url)}" width="1200" height="625" alt="">`; }
// The loading screen: one window lights up for each part of the village that is ready.
const panes = $$('#load .w'), frame = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); }, 0)); });
async function glow(k) { panes.forEach((e, i) => e.classList.toggle('on', k * panes.length >= i + 0.5)); $('#load').setAttribute('aria-valuenow', Math.round(k * 100)); await frame(); }
/** Names over the map. The first ones win where they would overlap. */
function chart(dist, project, W, landmarks) {
  const taken = []; for (const [id, b] of labels) {
    const p = landmarks[id]; let ok = dist > 34 && p; if (ok) { const { x, y, on } = project(p), half = (b.w ||= b.offsetWidth) / 2, ty = y - 40; ok = on && x > half && x < W - half && ty > 60 && !taken.some(([a, c, h]) => Math.abs(a - x) < h + half + 4 && Math.abs(c - ty) < 34); if (ok) { taken.push([x, ty, half]); b.style.transform = `translate(${(x - half).toFixed(1)}px,${ty.toFixed(1)}px)`; } }
    const v = ok ? '' : 'hidden'; if (b.style.visibility !== v) b.style.visibility = v;
  }
}
async function build() {
  root.classList.add('loading'); await glow(0.08);
  try {
    await Promise.race([document.fonts.load('800 40px "Alegreya Sans"', 'GitHub Село'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    await glow(0.16); root.classList.add('deep'); const { createWorld } = await import('./world.js'); await glow(0.32);
    world = await createWorld($('#scene'), {
      step: glow, still, order, fixed: location.search.startsWith('?debug'), playing: () => music.playing, level: () => still ? { low: 0, high: 0 } : music.level(), bins: () => still ? null : music.bins(), onAmp: () => music.toggle(), onSign: to => go(to, true), onSanta: () => setTimeout(() => $('#found').open || $('#found').showModal(), 120), // after the click a tap ends with, which would land on the dialog
      onPick: pick, trip: () => u, season: () => season,
      onDrag: dx => scrollBy({ top: (here.startsWith('gh') ? dx : -dx) * unit() * 1.6, behavior: 'instant' }),
      onFrame(places, now, at, project, W, dist, landmarks, near) {
        if (dist) { now = near && dist < 60 ? 'village' : ''; at = here; chart(dist, project, W, landmarks); }
        const card = open ? $('#story') : document.getElementById(at), { right, top, bottom } = card?.getBoundingClientRect() ?? { right: -1, top: 0, bottom: 0 };
        for (const id of ids) {
          const b = spot[id], f = places[id]; if (f.stage !== now || id === at || (open && open !== id)) { if (b.style.visibility !== 'hidden') b.style.visibility = 'hidden'; continue; }
          const { x, y, on } = project(f.at), half = (b.w ||= b.offsetWidth) / 2, ty = Math.max(64, y - 44);
          b.style.visibility = on && x > half && x < W - half && !(x - half < right && ty < bottom && ty + 44 > top) ? '' : 'hidden'; b.style.transform = `translate(${(x - half).toFixed(1)}px,${ty.toFixed(1)}px)`;
        }
      },
    });
    world.onSlide(i => $$('.tabs button').forEach((b, k) => b.setAttribute('aria-pressed', k === i))); await glow(1); if (location.search.startsWith('?debug')) Object.assign(window, { world, go });
  } catch (error) { console.error(error); world = null; root.classList.remove('deep'); } // No WebGL: the text version is the whole site.
}
paint(); if (!flat) await build(); mode(); if (location.hash.length > 1) go(decodeURIComponent(location.hash.slice(1))); root.classList.remove('loading');
