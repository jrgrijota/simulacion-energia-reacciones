/* Armazón común: estado, cabecera, paneles, preguntas, enlace para clase y teclado. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const MODOS = [['entalpia', i18n.t("Entalpía y enlaces"), Ent, 'ent'], ['hess', i18n.t("Ley de Hess"), Hess, 'hess'], ['born', 'Born-Haber', Born, 'born'], ['gibbs', i18n.t("Gibbs"), Gib, 'gib']];
let S = { modo: 'entalpia', cuenta: true, piensa: true, ent: Ent.ini(), hess: Hess.ini(), born: Born.ini(), gib: Gib.ini(),
  q: { entalpia: { i: 0, r: null }, hess: { i: 0, r: null }, born: { i: 0, r: null }, gibbs: { i: 0, r: null } } };
const M = () => MODOS.find(m => m[0] == S.modo)[2];

function pinta(no = {}) {
  const m = M(), app = $('#app');
  app.classList.toggle('sin-cuenta', !S.cuenta); app.classList.toggle('sin-piensa', !S.piensa);
  /* se recuerda dónde estaba el foco para devolverlo tras redibujar */
  const f = document.activeElement, clave = f && f.dataset && f.dataset.a ? [f.dataset.a, f.dataset.v] : null;
  $('#modos').innerHTML = MODOS.map(x => `<button type="button" data-a="modo" data-v="${x[0]}" aria-pressed="${x[0] == S.modo}">${x[1]}</button>`).join('');
  $('#curso').textContent = m.curso;
  if (!no.barra) $('#barra').innerHTML = m.barra();
  const hayVis = !!m.visor;
  $('#p-vis').hidden = $('#p-man').hidden = !hayVis; $('#p-dat').hidden = hayVis;
  if (hayVis) {
    if (!no.vis) { $('#p-vis').innerHTML = `<svg width="400" height="360" viewBox="0 0 400 360" role="group" aria-label="${i18n.t('Modelo de partículas')}">${DEFS}${m.visor()}</svg>`; mueve(); }
    if (!no.man) $('#p-man').innerHTML = `<div class="pc"><h2>${m.titMan}</h2>${m.subMan ? `<span>${m.subMan}</span>` : ''}</div><div class="cuerpo">${m.mandos()}</div>`;
    $('#p-dat').innerHTML = '';
  } else { $('#p-vis').innerHTML = ''; $('#p-man').innerHTML = ''; $('#p-dat').innerHTML = m.datos(); }
  $('#p-dia').innerHTML = `<div class="pc"><h2>${m.titDia}</h2><span>${m.notaDia}<button type="button" class="amp" data-a="amplia" title="${i18n.t('Ampliar el diagrama')}" aria-label="${i18n.t('Ampliar el diagrama')}">⤢</button></span></div><div class="lienzo" tabindex="0"><svg width="572" height="606" viewBox="0 0 572 606" role="img" aria-label="${m.titDia}">${DEFS}${m.diagrama()}</svg></div>`;
  $('#p-cue').innerHTML = i18n.t("<div class=\"pc\"><h2>La cuenta</h2><span>{0}</span></div><div class=\"cuerpo\">{1}</div>", { 0: m.sub, 1: m.cuenta() });
  if (!no.pie) pregunta();
  if (clave) {
    const sel = `[data-a="${clave[0]}"]` + (clave[1] != null ? `[data-v="${clave[1]}"]` : '');
    let e = $(sel); if (e && e.disabled) e = $(i18n.t("#p-man [data-a=\"atras\"]:not(:disabled)")) || $(i18n.t("#p-man button:not(:disabled)"));
    if (e && e != document.activeElement) e.focus({ preventScroll: true });
  }
}
/* los átomos viajan desde donde estaban hasta su sitio nuevo */
function mueve() {
  requestAnimationFrame(() => requestAnimationFrame(() => $$('#p-vis .at').forEach(g => g.style.transform = `translate(${g.dataset.x}px,${g.dataset.y}px)`)));
}

function pregunta() {
  const l = PREG[S.modo], q = S.q[S.modo], p = l[q.i], resp = q.r != null;
  let h = i18n.t("<div class=\"pc\"><h2>Piensa y comprueba</h2><span>{0} de {1}{2}</span></div><div class=\"pien{3}\"><p>{4}</p>", { 0: q.i + 1, 1: l.length, 2: resp ? ` <button type="button" class="btn peq" data-a="qsig" style="margin-left:8px">${q.i + 1 < l.length ? i18n.t("Siguiente ▸") : i18n.t("Otra vez ↺")}</button>` : '', 3: resp ? i18n.t(" resp") : '', 4: p.p });
  if (!resp) h += p.o.map((o, i) => `<button type="button" class="op" data-a="resp" data-v="${i}"><i></i>${o}</button>`).join('');
  else {
    h += `<div class="op ok"><i></i><span>${p.o[p.ok]}</span></div><div class="expl"><b class="${q.r == p.ok ? 'bien' : 'sube'}">${q.r == p.ok ? i18n.t("Correcto.") : i18n.t("No es eso.")}</b> ${p.e}</div>`;
  }
  $('#p-pie').innerHTML = h + '</div>';
}

function accion(a, v, el) {
  const m = M();
  if (a == 'modo') { S.modo = v; pinta(); return; }
  if (a == 'amplia') { $('#amp-tit').textContent = m.titDia; $('#amp-c').innerHTML = `<svg viewBox="0 0 572 606">${DEFS}${m.diagrama()}</svg>`; $('#dlg-amp').showModal(); return; }
  if (a == 'resp') { S.q[S.modo].r = +v; pregunta(); const b = $('#p-pie [data-a="qsig"]'); if (b) b.focus({ preventScroll: true }); return; }
  if (a == 'qsig') { const q = S.q[S.modo]; q.i = (q.i + 1) % PREG[S.modo].length; q.r = null; pregunta(); const b = $('#p-pie .op'); if (b) b.focus({ preventScroll: true }); return; }
  const no = m.accion(a, v, el) || {};
  pinta({ pie: true, ...no });
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!$('#menu').hidden && !e.target.closest('#menu') && !e.target.closest('#b-ajustes')) cierraMenu();
  if (!el || el.tagName == 'SELECT' || el.tagName == 'INPUT' || el.disabled) return;
  accion(el.dataset.a, el.dataset.v, el);
});
document.addEventListener('change', e => { const el = e.target; if (el.tagName == 'SELECT' && el.dataset.a && el.value) accion(el.dataset.a, el.value, el); });
document.addEventListener('input', e => { const el = e.target; if (el.tagName == 'INPUT' && el.type == 'range' && el.dataset.a) accion(el.dataset.a, el.value, el); });
document.addEventListener('keydown', e => {
  const el = e.target;
  if ((e.key == 'Enter' || e.key == ' ') && el.matches && el.matches('g[data-a]')) { e.preventDefault(); accion(el.dataset.a, el.dataset.v, el); return; }
  if (e.key == 'Escape' && !$('#menu').hidden) { cierraMenu(); $('#b-ajustes').focus(); return; }
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  const a = M().tecla && M().tecla(e.key); if (a) { e.preventDefault(); accion(a); }
});

/* cabecera */
function tostada(t) { const e = $('#tostada'); e.textContent = t; e.hidden = false; clearTimeout(tostada.t); tostada.t = setTimeout(() => e.hidden = true, 3600); }
function direccion() {
  const u = new URL(location.href), q = new URLSearchParams();
  q.set('modo', S.modo); M().params(q); if (!S.cuenta) q.set('cuenta', 0); if (!S.piensa) q.set('preguntas', 0);
  u.search = q.toString(); u.hash = ''; return u.href;
}
$('#b-enlace').onclick = () => {
  const u = direccion(), ok = () => tostada(i18n.t("Enlace copiado: abre la simulación tal como la ves ahora")), no = () => tostada(u);
  try { navigator.clipboard.writeText(u).then(ok, no); } catch (e) { no(); }
};
$('#b-ayuda').onclick = () => $('#dlg-ayuda').showModal();
$('#b-reinicia').onclick = () => { const m = MODOS.find(x => x[0] == S.modo); S[m[3]] = m[2].ini(); S.q[S.modo] = { i: 0, r: null }; pinta(); };
function cierraMenu() { $('#menu').hidden = true; $('#b-ajustes').setAttribute('aria-expanded', 'false'); }
$('#b-ajustes').onclick = () => { const m = $('#menu'); m.hidden = !m.hidden; $('#b-ajustes').setAttribute('aria-expanded', String(!m.hidden)); if (!m.hidden) $('#o-cuenta').focus(); };
$('#o-cuenta').onchange = e => { S.cuenta = !e.target.checked; pinta(); };
$('#o-piensa').onchange = e => { S.piensa = !e.target.checked; pinta(); };
if (!document.fullscreenEnabled) $('#b-completa').hidden = true;
$('#b-completa').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };

/* la escena está dibujada a 1366 × 768 y se escala entera a la ventana; en pantallas estrechas pasa a una columna */
function ajusta() {
  // clientWidth: ancho real de la pantalla del móvil (innerWidth crece con el #app de 1366 px y nunca entraba en modo móvil)
  const iw = document.documentElement.clientWidth || innerWidth, ih = document.documentElement.clientHeight || innerHeight;
  const e = $('#app'), mov = iw < 900;
  document.body.classList.toggle('movil', mov);
  if (mov) { e.style.transform = ''; e.style.left = e.style.top = ''; return; }
  const k = Math.min(iw / 1366, ih / 768);
  e.style.transform = `scale(${k})`; e.style.left = Math.max(0, (iw - 1366 * k) / 2) + 'px'; e.style.top = Math.max(0, (ih - 768 * k) / 2) + 'px';
}
addEventListener('resize', ajusta);

/* estado inicial por parámetros (enlace para clase) */
(function () {
  const q = new URLSearchParams(location.search);
  if (MODOS.some(m => m[0] == q.get('modo'))) S.modo = q.get('modo');
  try { M().carga(q); } catch (e) {}
  if (q.get('cuenta') === '0') { S.cuenta = false; $('#o-cuenta').checked = true; }
  if (q.get('preguntas') === '0') { S.piensa = false; $('#o-piensa').checked = true; }
  ajusta(); pinta();
  window.__er = { S, pinta, accion, direccion };
})();
