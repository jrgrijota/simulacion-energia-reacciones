/* Modo 2 · Ley de Hess: las reacciones dato se invierten y se multiplican hasta sumar la reacción objetivo. */
const Hess = {
  curso: i18n.t("1.º y 2.º Bach"), titDia: i18n.t("Los dos caminos"), notaDia: i18n.t("a escala"), sub: i18n.t("kJ por mol de reacción"),
  ini(p = 'co') { const pr = HESS.find(h => h.id == p) || HESS[0]; return { p: pr.id, c: pr.datos.map(() => ({ u: false, inv: false, m: 1 })), ord: [] }; },
  p() { return HESS.find(h => h.id == S.hess.p); },
  /* reacción dato k tal como está ahora: orientada y multiplicada */
  dato(k) {
    const d = this.p().datos[k], c = S.hess.c[k], esc = o => Object.fromEntries(Object.entries(o).map(([e, v]) => [e, v * c.m]));
    return { r: esc(c.inv ? d.p : d.r), p: esc(c.inv ? d.r : d.p), dh: d.dh * c.m * (c.inv ? -1 : 1), base: d, c };
  },
  /* camino: composición y entalpía tras cada reacción usada, en el orden en que se han ido usando */
  camino() {
    const pr = this.p(), e = S.hess, comp = { ...pr.obj.r }, pasos = [{ comp: { ...comp }, h: 0 }]; let h = 0;
    e.ord.forEach(k => { const d = this.dato(k); for (const s in d.r) comp[s] = (comp[s] || 0) - d.r[s]; for (const s in d.p) comp[s] = (comp[s] || 0) + d.p[s]; h += d.dh; pasos.push({ comp: { ...comp }, h, k, dh: d.dh }); });
    /* lo que acompaña sin cambiar (por ejemplo el O₂ que todavía no se ha usado) para que ningún nivel quede en negativo */
    const extra = {}; pasos.forEach(p => { for (const s in p.comp) if (p.comp[s] < -1e-9) extra[s] = Math.max(extra[s] || 0, -p.comp[s]); });
    pasos.forEach(p => { p.rot = {}; for (const s of new Set([...Object.keys(p.comp), ...Object.keys(extra)])) { const v = (p.comp[s] || 0) + (extra[s] || 0); if (v > 1e-9) p.rot[s] = v; } });
    const fin = pasos[pasos.length - 1].comp, esp = new Set([...Object.keys(fin), ...Object.keys(pr.obj.p)]);
    const mal = [...esp].filter(s => Math.abs((fin[s] || 0) - (pr.obj.p[s] || 0)) > 1e-9);
    /* ecuación suma */
    const neta = {}; e.ord.forEach(k => { const d = this.dato(k); for (const s in d.r) neta[s] = (neta[s] || 0) - d.r[s]; for (const s in d.p) neta[s] = (neta[s] || 0) + d.p[s]; });
    const izq = {}, der = {}; for (const s in neta) { if (neta[s] < -1e-9) izq[s] = -neta[s]; else if (neta[s] > 1e-9) der[s] = neta[s]; }
    return { pasos, h, cerrado: e.ord.length > 0 && !mal.length, mal, izq, der };
  },
  accion(a, v) {
    const e = S.hess;
    if (a == 'prob') { S.hess = this.ini(v); return; }
    if (a == 'usa') { const k = +v; e.c[k].u = !e.c[k].u; if (e.c[k].u) e.ord.push(k); else e.ord = e.ord.filter(x => x != k); }
    if (a == 'inv') e.c[+v].inv = !e.c[+v].inv;
    if (a == 'mul') { const [k, m] = v.split(':'); e.c[+k].m = +m; }
  },
  params(q) { const e = S.hess; q.set('p', e.p); if (e.c.some(c => c.u || c.inv || c.m != 1)) { q.set('c', e.c.map(c => (c.inv ? -1 : 1) * c.m).join('_')); q.set('o', e.ord.join('')); } },
  carga(q) {
    if (HESS.some(h => h.id == q.get('p'))) S.hess = this.ini(q.get('p'));
    const e = S.hess, c = (q.get('c') || '').split('_').map(Number);
    e.c.forEach((x, k) => { if ([0.5, 1, 2, 3].includes(Math.abs(c[k]))) { x.m = Math.abs(c[k]); x.inv = c[k] < 0; } });
    [...(q.get('o') || '')].map(Number).forEach(k => { if (e.c[k] && !e.c[k].u) { e.c[k].u = true; e.ord.push(k); } });
  },
  ec(o) { return lado(o.r) + ' → ' + lado(o.p); },
  corta: s => s.replace(/\((g|s)\)/g, ''),

  barra() {
    const pr = this.p(), cam = this.camino();
    const chip = x => `<button type="button" class="chip" data-a="prob" data-v="${x.id}" aria-pressed="${x.id == pr.id}">${x.chip}</button>`;
    const ec = this.ec(pr.obj);
    return i18n.t("<span class=\"rot\">Objetivo</span>{0}<span class=\"rot\" style=\"margin-left:8px\">Con ΔH<sub>f</sub></span>{1}\n      <div class=\"ec{2}\">{3}{4}</div>", { 0: HESS.filter(x => x.tipo == 'reacciones').map(chip).join(''), 1: HESS.filter(x => x.tipo == 'formacion').map(chip).join(''), 2: ec.length > 30 ? i18n.t(" larga") : '', 3: ec, 4: cam.cerrado ? `<span class="dh bien">ΔH = ${sig(cam.h, 1)} kJ</span>` : '<span class="dh">ΔH = ?</span>' });
  },

  datos() {
    const pr = this.p(), e = S.hess;
    const tarj = (d0, k) => {
      const d = this.dato(k), c = d.c, cambio = [c.inv ? i18n.t("invertida") : '', c.m != 1 ? i18n.t('por {m}', { m: coef(c.m).trim() }) : ''].filter(Boolean).join(i18n.t(" y "));
      return i18n.t("<div class=\"tarj{0}\"><div class=\"eq\"><span class=\"num\" style=\"background:{1}\">{2}</span><span>{3}</span></div>\n        <div class=\"dh {4}\">{5} = {6} kJ{7}</div>\n        <div class=\"ctl\"><button type=\"button\" class=\"btn peq\" data-a=\"usa\" data-v=\"{8}\" aria-pressed=\"{9}\">{10}</button>\n        <button type=\"button\" class=\"btn peq\" data-a=\"inv\" data-v=\"{11}\" title=\"Dar la vuelta a la reacción: ΔH cambia de signo\">⇄ Invertir</button>\n        <div class=\"seg\" role=\"group\" aria-label=\"Multiplicar la reacción\">{12}</div></div></div>", { 0: c.u ? ' on' : '', 1: c.u ? col(d.dh) : '#6f7f8c', 2: k + 1, 3: this.ec(d), 4: cls(d.dh), 5: d0.f && !cambio ? 'ΔH<sub>f</sub>' : 'ΔH', 6: sig(d.dh, 1), 7: cambio ? ` <span class="cambio">(${cambio})</span>` : '', 8: k, 9: c.u, 10: c.u ? i18n.t("✓ En uso") : i18n.t("Usar"), 11: k, 12: [0.5, 1, 2, 3].map(m => `<button type="button" data-a="mul" data-v="${k}:${m}" aria-pressed="${c.m == m}" title="${i18n.t('Multiplicar por {0}', { 0: coef(m).trim() || 1 })}">·${m == 0.5 ? '½' : m}</button>`).join('') });
    };
    return `<div class="pc"><h2>${pr.tipo == 'formacion' ? i18n.t("Entalpías de formación") : i18n.t("Reacciones dato")}</h2><span>${pr.tipo == 'formacion' ? '' : i18n.t("invierte y multiplica")}</span></div><div class="cuerpo">
      ${pr.datos.map(tarj).join('')}<div class="nota" style="margin-top:0">${pr.porque}</div></div>`;
  },

  diagrama() {
    const pr = this.p(), cam = this.camino(), ps = cam.pasos, n = ps.length;
    const hs = ps.map(p => p.h), lo = Math.min(...hs), hi = Math.max(...hs), rango = hi - lo || 1;
    const yA = 104, yB = 500, k = (yB - yA) / rango, y = n == 1 ? () => 220 : H => yA + (hi - H) * k;
    let d = (n > 1 ? ejeY(y, marcas(lo, hi, 7), 62, 60, 540) : `<line x1="62" y1="60" x2="62" y2="540" stroke="#7d8d9a" stroke-width="1.5"/>`) + T(14, 30, 'H (kJ)', { w: 700 }) + T(70, 30, i18n.t("respecto a los reactivos del objetivo"), { f: MUT });
    const paso = n >= 4 ? 118 : 134, x0 = i => 84 + i * paso, x1 = i => i == n - 1 && n > 1 ? 566 : x0(i) + 150;
    if (cam.cerrado) d += `<line x1="84" y1="${y(cam.h)}" x2="${x0(n - 1)}" y2="${y(cam.h)}" stroke="${VER}" stroke-width="1.5" stroke-dasharray="3 4"/>`;
    ps.forEach((p, i) => {
      const yy = y(p.h), sube = i < n - 1 && ps[i + 1].h > p.h, ult = i == n - 1 && n > 1, llegaDeArriba = i > 0 && ps[i - 1].h > p.h;
      const abajo = ult ? llegaDeArriba : sube, txt = this.corta(lado(p.rot)) || '—';
      d += nivel(x0(i), x1(i), yy, i == 0 || (ult && cam.cerrado) ? 5 : 3.5);
      const fin = ult || x0(i) + 20 + ancho(txt, 16, 700) > 560;
      d += T(fin ? 566 : x0(i) + 20, abajo ? yy + 23 : yy - 11, txt, { w: 700, s: 16, a: fin ? 'end' : 'start' });
      if (i == 0) d += T(x0(0) + 20, abajo ? yy + 42 : yy - 30, i18n.t("reactivos"), { f: MUT });
      if (ult && cam.cerrado) d += T(566, abajo ? yy + 42 : yy - 30, i18n.t("productos"), { f: MUT, a: 'end' });
      if (i > 0) {
        const xa = x0(i) + 8, ya = y(ps[i - 1].h), c = col(p.dh), ym = (ya + yy) / 2;
        d += flecha(xa, ya, yy, c, p.dh > 0 ? 'fs' : 'fb') + circ(xa + 20, ym, p.k + 1, c) + T(xa + 36, ym + 5, sig(p.dh, 1), { f: c, w: 700 });
      }
    });
    if (n == 1) d += parrafo(i18n.t("Usa una reacción dato y aparecerá aquí su flecha. Si baja, desprende; si sube, absorbe."), i18n.lang === 'en' ? 262 : 250, 214, i18n.lang === 'en' ? 288 : 300);
    if (cam.cerrado) {
      const largo = Math.abs(y(cam.h) - y(0));
      d += flecha(92, y(0), y(cam.h), VER, 'fv', 4) + (largo > 44 ? T(102, (y(0) + y(cam.h)) / 2 + 5, 'ΔH', { f: VER, w: 700 }) : '');
      d += caja(416, 6, 150, 50, '#e4f3ea') + T(491, 26, i18n.t("camino directo"), { a: 'middle', f: VER }) + T(491, 47, `ΔH = ${sig(cam.h, 1)} kJ`, { a: 'middle', f: VER, w: 700, s: 17 });
      d += T(74, 587, i18n.t("Dos caminos con el mismo principio y el mismo final: la misma ΔH."), { f: MUT });
    } else if (n > 1) d += parrafo(i18n.t("El camino aún no llega a los productos del objetivo. Sigue combinando las reacciones dato."), 74, 570, 486);
    return d;
  },

  cuenta() {
    const pr = this.p(), e = S.hess, cam = this.camino();
    if (!e.ord.length) return i18n.t("<div class=\"nota\" style=\"margin-top:0\">Objetivo:</div><div style=\"font-weight:650;font-size:17px;line-height:1.3;margin:2px 0 8px\">{0}</div>\n      <div class=\"caja inf\">Combina las reacciones dato para que, sumadas, den la reacción objetivo.<br><b>Invertir</b> cambia el signo de ΔH.<br><b>Multiplicar</b> multiplica ΔH.</div>", { 0: this.ec(pr.obj) });
    const como = c => [c.inv ? i18n.t("invertida") : '', c.m != 1 ? i18n.t('por {m}', { m: coef(c.m).trim() }) : ''].filter(Boolean).join(', ') || i18n.t("tal cual");
    let h = i18n.t("<table class=\"cu\">{0}\n      <tr class=\"t\"><td>Suma</td><td class=\"n\">{1}</td></tr></table>\n      <div class=\"caja inf\"><span class=\"mut\">Suma de las ecuaciones:</span><br><b>{2} → {3}</b></div>", { 0: e.ord.map(k => { const d = this.dato(k); return `<tr><td><span class="num" style="background:${col(d.dh)}">${k + 1}</span>${como(d.c)}</td><td class="n ${cls(d.dh)}">${sig(d.dh, 1)}</td></tr>`; }).join(''), 1: sig(cam.h, 1), 2: lado(cam.izq) || '…', 3: lado(cam.der) || '…' });
    if (cam.cerrado) {
      h += `<div class="res bien"><span>ΔH</span><b class="bien">${sig(cam.h, 1)} kJ</b></div>`;
      if (pr.tipo == 'formacion') {
        const f = o => Object.entries(o).map(([s, c]) => { const d = pr.datos.find(x => x.f == s); return d ? (c != 1 ? coef(c).trim() + ' · ' : '') + `(${num(d.dh, 1)})` : null; }).filter(Boolean).join(' + ');
        h += i18n.t("<div class=\"caja bien\"><b class=\"bien\">✓ Es la reacción objetivo.</b> Productos menos reactivos:<br>ΔH = [{0}] − [{1}]</div><div class=\"nota\">Los elementos no cuentan: su ΔH<sub>f</sub> es cero.</div>", { 0: f(pr.obj.p), 1: f(pr.obj.r) });
      } else h += i18n.t("<div class=\"caja bien\"><b class=\"bien\">✓ Es la reacción objetivo.</b> Lo que no se puede medir sale de lo que sí se mide.</div>");
    } else h += i18n.t("<div class=\"res\"><span>ΔH = ?</span><span class=\"mut\">aún no</span></div><div class=\"nota\">Todavía no es la reacción objetivo: no cuadra {0}.</div>", { 0: cam.mal.map(s => `<b>${espL(s)}</b>`).join(', ').replace(/, ([^,]*)$/, i18n.t(' ni ') + '$1') });
    return h;
  }
};
