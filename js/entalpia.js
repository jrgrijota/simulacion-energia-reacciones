/* Modo 1 · Entalpía y enlaces: la reacción se deshace y se rehace enlace a enlace. */
const Ent = {
  curso: i18n.t("1.º Bach"), titMan: i18n.t("Paso a paso"), titDia: i18n.t("Diagrama de entalpía"), notaDia: i18n.t("a escala"), sub: i18n.t("kJ por mol de reacción"),
  prev: null, prevId: '',
  ini() { return { r: 'hcl', nb: 0, nf: 0, cond: false, comp: false }; },
  r() { return REAC.find(r => r.id == S.ent.r) || REAC[0]; },
  /* cifras de la reacción en el paso actual */
  c() {
    const r = this.r(), e = S.ent, NB = r.rompe.length, NF = r.forma.length;
    const suma = (l, n) => l.slice(0, n).reduce((s, b) => s + EB[b[2]], 0);
    const totR = suma(r.rompe, NB), totF = suma(r.forma, NF), hecho = e.nb == NB && e.nf == NF;
    const cond = hecho && e.cond && r.cond ? r.cond : 0;
    return { r, NB, NF, totR, totF, sR: suma(r.rompe, e.nb), sF: suma(r.forma, e.nf), hecho, cond,
      h: suma(r.rompe, e.nb) - suma(r.forma, e.nf), dh: totR - totF, dhT: totR - totF + cond, exp: r.exp + cond };
  },
  sig() {
    const { r, NB, NF } = this.c(), e = S.ent;
    if (e.nb < NB) return [i18n.t("Romper"), r.rompe[e.nb]];
    if (e.nf < NF) return [i18n.t("Formar"), r.forma[e.nf]];
    return null;
  },
  accion(a, v) {
    const e = S.ent, { NB, NF } = this.c();
    if (a == 'reac') { Object.assign(e, { r: v, nb: 0, nf: 0, cond: false, comp: false }); return; }
    if (a == 'sig') { if (e.nb < NB) e.nb++; else if (e.nf < NF) e.nf++; }
    if (a == 'atras') { if (e.nf > 0) e.nf--; else if (e.nb > 0) e.nb--; }
    if (a == 'todo') { e.nb = NB; e.nf = NF; }
    if (a == 'fase') { e.nb = v == 0 ? 0 : NB; e.nf = v == 2 ? NF : 0; }
    if (a == 'cond') e.cond = !e.cond;
    if (a == 'comp') e.comp = !e.comp;
  },
  tecla(k) { if (k == 'ArrowRight') return 'sig'; if (k == 'ArrowLeft') return 'atras'; },
  params(q) { const e = S.ent; q.set('r', e.r); if (e.nb + e.nf) q.set('paso', e.nb + e.nf); if (e.cond) q.set('cond', 1); if (e.comp) q.set('comp', 1); },
  carga(q) {
    const e = S.ent; if (REAC.some(r => r.id == q.get('r'))) e.r = q.get('r');
    const { NB, NF } = this.c(), p = Math.max(0, Math.min(NB + NF, parseInt(q.get('paso')) || 0));
    e.nb = Math.min(p, NB); e.nf = p - e.nb; e.cond = q.get('cond') == 1; e.comp = q.get('comp') == 1;
  },

  barra() {
    const c = this.c(), r = c.r;
    const chips = REAC.slice(0, 4).map(x => `<button type="button" class="chip" data-a="reac" data-v="${x.id}" aria-pressed="${x.id == r.id}">${x.chip}</button>`).join('');
    const mas = REAC.slice(4);
    const sel = i18n.t("<select class=\"chip\" data-a=\"reac\" aria-label=\"Más reacciones\" style=\"{0}\"><option value=\"\">Más ▾</option>{1}</select>", { 0: mas.some(x => x.id == r.id) ? 'background:#14212d;color:#fff;border-color:#14212d' : 'width:88px', 1: mas.map(x => `<option value="${x.id}" ${x.id == r.id ? 'selected' : ''}>${x.chip}</option>`).join('') });
    const ec = c.cond ? r.ec.replace('H₂O(g)', 'H₂O(l)') : r.ec;
    const dh = c.hecho ? `<span class="dh ${cls(c.dhT)}">ΔH = ${sig(c.dhT)} kJ</span>` : '<span class="dh">ΔH = ?</span>';
    return i18n.t("<span class=\"rot\">Reacción</span>{0}{1}<div class=\"ec\">{2}{3}</div>", { 0: chips, 1: sel, 2: ec, 3: dh });
  },

  /* posición de cada átomo según lo que ya se ha roto y formado */
  pos() {
    const r = this.r(), e = S.ent;
    const est = i => {
      if (r.forma.slice(0, e.nf).some(b => b[0] == i || b[1] == i)) return 3;
      const mios = r.rompe.map((b, k) => [b, k]).filter(([b]) => b[0] == i || b[1] == i);
      return mios.length && mios.every(([, k]) => k < e.nb) ? 2 : 1;
    };
    return r.atomos.map((a, i) => a[est(a[4] != null ? a[4] : i)]);
  },
  visor() {
    const c = this.c(), r = c.r, e = S.ent, P = this.pos(), prev = this.prevId == r.id && this.prev ? this.prev : P;
    const mov = i => prev[i][0] != P[i][0] || prev[i][1] != P[i][1];
    let v = T(14, 26, i18n.t("Modelo: así imaginamos las moléculas"), { f: CLARO });
    const fase = e.nb == 0 && e.nf == 0 ? 0 : c.hecho ? 2 : 1;
    v += [i18n.t("Reactivos"), r.tab || i18n.t("Átomos sueltos"), i18n.t("Productos")].map((t, i) => `<g class="tab" data-a="fase" data-v="${i}" tabindex="0" role="button" aria-pressed="${i == fase}"><rect x="${14 + i * 126}" y="40" width="118" height="28" rx="14" fill="${i == fase ? '#fff' : 'transparent'}" stroke="${i == fase ? '#fff' : '#5b7186'}"/>${T(73 + i * 126, 59, t, { a: 'middle', f: i == fase ? INK : '#aebccb', w: i == fase ? 700 : 500 })}</g>`).join('');
    const lin = (b, k, extra = '') => enlace(P[b[0]][0], P[b[0]][1], P[b[1]][0], P[b[1]][1], k, '#aab6c0', i18n.t("class=\"en{0}\" {1}", { 0: mov(b[0]) || mov(b[1]) ? '' : ' ya', 1: extra }));
    (r.fijos || []).forEach(b => v += lin(b, 1));
    r.rompe.forEach((b, k) => { if (k >= e.nb) v += lin(b, orden(b[2])); });
    r.forma.forEach((b, k) => { if (k < e.nf) v += lin(b, orden(b[2])); });
    /* el enlace que toca ahora, en ámbar */
    const s = this.sig();
    if (s) {
      const [verbo, b] = s, a1 = P[b[0]], a2 = P[b[1]], algo = mov(b[0]) || mov(b[1]) || this.prevId != r.id;
      if (verbo == i18n.t("Romper")) {
        const mx = (a1[0] + a2[0]) / 2, my = (a1[1] + a2[1]) / 2, d = Math.hypot(a2[0] - a1[0], a2[1] - a1[1]), g = Math.atan2(a2[1] - a1[1], a2[0] - a1[0]) * 180 / Math.PI;
        const ra = EL[r.atomos[b[0]][0]][3], rb = EL[r.atomos[b[1]][0]][3];
        v += `<ellipse class="en late${algo ? '' : ' ya'}" cx="${mx}" cy="${my}" rx="${d / 2 + Math.max(ra, rb) + 7}" ry="${Math.max(ra, rb) + 7}" fill="none" stroke="#f4c36a" stroke-width="2" stroke-dasharray="5 5" transform="rotate(${g.toFixed(1)} ${mx} ${my})"/>`;
      } else {
        v += `<g class="en late${algo ? '' : ' ya'}"><line x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}" stroke="#f4c36a" stroke-width="2" stroke-dasharray="5 5"/>` +
          [b[0], b[1]].map(i => `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="${EL[r.atomos[i][0]][3] + 6}" fill="none" stroke="#f4c36a" stroke-width="2" stroke-dasharray="5 5"/>`).join('') + '</g>';
      }
      v += T(386, 316, i18n.t('siguiente: {0} {1}', { 0: verbo.toLowerCase(), 1: b[2] }), { a: 'end', f: '#f4c36a', w: 650 });
    } else v += T(386, 316, `ΔH = ${sig(c.dhT)} kJ`, { a: 'end', f: '#9fd4ea', w: 650 });
    /* átomos: los grandes detrás, los hidrógenos delante */
    const ord = r.atomos.map((a, i) => i).sort((a, b) => (r.atomos[a][0] == 'H') - (r.atomos[b][0] == 'H'));
    ord.forEach(i => { const k = r.atomos[i][0]; v += `<g class="at" data-x="${P[i][0]}" data-y="${P[i][1]}" style="transform:translate(${prev[i][0]}px,${prev[i][1]}px)"><circle r="${EL[k][3]}" fill="url(#g${k})" filter="url(#som)"/></g>`; });
    v += leyenda([...new Set(r.atomos.map(a => a[0]))].sort((a, b) => 'CNOHCl'.indexOf(a) - 'CNOHCl'.indexOf(b)).map(k => [k, NOMBRE_EL[k]]));
    this.prev = P; this.prevId = r.id;
    return v;
  },

  mandos() {
    const c = this.c(), e = S.ent, s = this.sig();
    const pt = (n, tot, color) => `<span style="color:${color}">${'●'.repeat(n)}<span style="color:#b9c6d0">${'●'.repeat(tot - n)}</span></span>`;
    const dT = c.hecho ? -c.dhT * 0.1 / CE_AGUA : 0, t = 20 + dT, tx = v => 10 + (v - 10) * 6;
    const termo = `<svg width="344" height="46" viewBox="0 0 344 46" role="img" aria-label="${i18n.t('Termómetro del entorno: {0} grados', { 0: num(t, 1) })}"><rect x="2" y="12" width="252" height="12" rx="6" fill="#edf1f4" stroke="#b9c6d0"/><rect x="2" y="12" width="${tx(t) - 2}" height="12" rx="6" fill="#d9482b" style="transition:width .6s"/><circle cx="10" cy="18" r="9" fill="#d9482b" stroke="#fff" stroke-width="2"/>
      ${[10, 20, 30, 40, 50].map(v => `<line x1="${tx(v)}" y1="27" x2="${tx(v)}" y2="32" stroke="#7d8d9a"/>${T(tx(v), 45, v, { f: MUT, a: 'middle' })}`).join('')}${T(264, 45, '°C', { f: MUT })}${T(342, 25, num(t, 1) + ' °C', { a: 'end', w: 700, s: 19 })}</svg>`;
    const frase = !c.hecho ? i18n.t("Aún no ha cambiado: el balance se cierra al terminar.")
      : dT > 0 ? i18n.t("<b class=\"{c}\">Exotérmica:</b> el sistema cede {q} kJ al agua, que sube {t} °C.", { c: cls(c.dhT), q: num(Math.abs(c.dhT) * 0.1, 1), t: num(Math.abs(dT), 1) })
        : i18n.t("<b class=\"{c}\">Endotérmica:</b> el sistema toma {q} kJ del agua, que baja {t} °C.", { c: cls(c.dhT), q: num(Math.abs(c.dhT) * 0.1, 1), t: num(Math.abs(dT), 1) });
    return i18n.t("<div class=\"pasos\"><button type=\"button\" class=\"btn\" data-a=\"atras\" {0}>◀ Atrás</button>\n      <button type=\"button\" class=\"btn pri\" data-a=\"sig\" {1}>{2}</button>\n      <button type=\"button\" class=\"btn\" data-a=\"todo\" {3} title=\"Hacer todos los pasos\">Todo ⏭</button></div>\n      <div class=\"puntos\"><span><b class=\"sube\">Rotos</b> {4}</span><span><b class=\"baja\">Formados</b> {5}</span></div>\n      <div class=\"entorno\"><div class=\"cab2\"><b>El entorno</b><span class=\"mut\">0,1 mol reacciona en 1 kg de agua</span></div>{6}\n      <div class=\"mut\" style=\"line-height:1.25;margin-top:3px\">{7}</div></div>", { 0: e.nb + e.nf ? '' : 'disabled', 1: s ? '' : 'disabled', 2: s ? i18n.t("{0} un enlace {1}", { 0: s[0], 1: s[1][2] }) : i18n.t("Balance cerrado ✓"), 3: s ? '' : 'disabled', 4: pt(e.nb, c.NB, SUB), 5: pt(e.nf, c.NF, BAJ), 6: termo, 7: frase });
  },

  diagrama() {
    const c = this.c(), r = c.r, e = S.ent;
    const lo = Math.min(0, c.dh + (r.cond || 0), r.exp + (r.cond || 0)), hi = c.totR, k = 392 / (hi - lo), y = H => 96 + (hi - H) * k, y0 = y(0);
    let d = ejeY(y, marcas(lo, hi, 7), 62, 40, 556) + T(14, 30, 'H (kJ)', { w: 700 }) + T(70, 30, i18n.t("respecto a los reactivos"), { f: MUT });
    /* niveles reales: reactivos y productos, en trazo grueso */
    d += nivel(74, 170, y0, 5) + T(122, y0 + 22, r.reac, { a: 'middle', w: 700, s: 17 }) + T(122, y0 + 41, i18n.t("reactivos"), { a: 'middle', f: MUT });
    /* escalera de subida */
    const wu = Math.min(26, 80 / c.NB), wd = Math.min(22, 64 / c.NF), xa = 170 + c.NB * wu, xb = 390, xd = xb + c.NF * wd;
    let h = 0, p1 = `M170 ${y0}`, p2 = '', x = 170;
    r.rompe.forEach((b, i) => {
      const ya = y(h); h += EB[b[2]]; const seg = `V${y(h)}H${x + wu}`;
      if (i < e.nb) p1 += seg; else p2 += (p2 ? '' : `M${x} ${ya}`) + seg;
      d += T(x - 7, (ya + y(h)) / 2 + 5, b[2], { a: 'end', f: i < e.nb ? SUB : GR, w: 600 }); x += wu;
    });
    const arriba = e.nb == c.NB;
    /* nivel de átomos sueltos: es un camino de cálculo, con otro trazo */
    p2 += (p2 ? '' : `M${xa} ${y(hi)}`) + `H${xb}`;
    let p3 = `M${xb} ${y(hi)}`, p4 = ''; x = xb; h = hi;
    r.forma.forEach((b, i) => {
      const ya = y(h); h -= EB[b[2]]; const seg = `V${y(h)}H${x + wd}`;
      if (i < e.nf) p3 += seg; else p4 += (p4 ? '' : `M${x} ${ya}`) + seg;
      d += T(x + 7, (ya + y(h)) / 2 + 5, b[2], { f: i < e.nf ? BAJ : GR, w: 600 }); x += wd;
    });
    const yF = y(c.dh), yL = y(c.dh + (c.cond || 0));
    if (!c.hecho) p4 += (p4 ? '' : `M${xd} ${yF}`) + 'H556';
    d += `<path d="${p2}" fill="none" stroke="#8a98a4" stroke-width="2.5" stroke-dasharray="5 5" stroke-linejoin="round"/>`;
    if (p4) d += `<path d="${p4}" fill="none" stroke="#8a98a4" stroke-width="2.5" stroke-dasharray="5 5" stroke-linejoin="round"/>`;
    if (e.nb) d += `<path d="${p1}" fill="none" stroke="${SUB}" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (arriba) d += nivel(xa, xb, y(hi), 3.5, INK, '9 6');
    if (e.nf) d += `<path d="${p3}" fill="none" stroke="${BAJ}" stroke-width="3.5" stroke-linejoin="round"/>`;
    const xm = (xa + xb) / 2, rot = i18n.t("{0} · camino de cálculo", { 0: (r.sueltosRot || i18n.t("átomos sueltos")) }), wr = ancho(rot, 15) + 26, xs = 258;
    d += T(xm, y(hi) - 10, r.sueltos, { a: 'middle', w: 700, s: 17, f: arriba ? INK : GR });
    d += `<rect x="${xm - wr / 2}" y="${y(hi) - 56}" width="${wr}" height="25" rx="12.5" fill="#fff" stroke="${INK}" stroke-dasharray="5 4"/>` + T(xm, y(hi) - 38, rot, { a: 'middle', w: 650 });
    /* lo absorbido y lo desprendido */
    if (arriba) d += flecha(xs, y0, y(hi) + 4, SUB, 'fs') + caja(xs + 10, y(hi * .66) - 30, 74, 56, '#fdeedd') + T(xs + 47, y(hi * .66) - 9, i18n.t("absorbe"), { a: 'middle', f: SUB }) + T(xs + 47, y(hi * .66) + 13, sig(c.totR), { a: 'middle', f: SUB, w: 700, s: 19 });
    if (c.hecho) {
      const fd = c.dh < 0 ? .3 : .52;
      d += flecha(382, y(hi) + 4, yF, BAJ, 'fb') + caja(292, y(hi * fd) - 30, 82, 56, '#e2f0f6') + T(333, y(hi * fd) - 9, i18n.t("desprende"), { a: 'middle', f: BAJ }) + T(333, y(hi * fd) + 13, sig(-c.totF), { a: 'middle', f: BAJ, w: 700, s: 19 });
    }
    /* productos */
    const exo = c.dh < 0, cp = c.hecho ? INK : GR, lp = c.cond ? r.prodL : r.prod;
    if (c.hecho) {
      if (c.cond) d += nivel(xd, 500, yF, 3.5, INK) + `<path d="M500 ${yF}V${yL}" stroke="${BAJ}" stroke-width="3.5" fill="none"/>` + nivel(500, 556, yL, 5);
      else d += nivel(xd, 556, yF, 5);
    }
    const yp = exo ? yL + 22 : yF - 29;
    d += T(556, yp, lp, { a: 'end', f: cp, w: 700, s: 17 }) + T(556, yp + 19, c.cond ? i18n.t("productos, con el agua líquida") : i18n.t("productos"), { a: 'end', f: c.hecho ? MUT : GR });
    /* ΔH: del nivel de los reactivos al de los productos */
    const yE = c.hecho ? yL : yF, cf = c.hecho ? col(c.dhT) : '#8a98a4';
    d += flecha(538, y0, yE, cf, c.hecho ? (c.dhT > 0 ? 'fs' : 'fb') : 'fg', c.hecho ? 4 : 2.5, c.hecho ? '' : '5 5');
    const alto = c.hecho ? 44 : 26, hueco = Math.abs(yE - y0);
    const ym = hueco > alto + 26 ? (y0 + yE) / 2 : (exo ? y0 - alto / 2 - 10 : y0 + alto / 2 + 10);
    if (c.hecho) d += caja(506, ym - 22, 62, 44, c.dhT > 0 ? '#fdeedd' : '#e2f0f6') + T(537, ym - 4, 'ΔH', { a: 'middle', f: cf, w: 700 }) + T(537, ym + 15, sig(c.dhT), { a: 'middle', f: cf, w: 700, s: 17 });
    else d += caja(505, ym - 13, 64, 26, '#fff', 'stroke="#cfd8e0"') + T(537, ym + 5, 'ΔH = ?', { a: 'middle', f: MUT, w: 700 });
    /* dato experimental */
    if (c.hecho && e.comp) {
      const ye = y(c.exp);
      d += `<line x1="${xd - 8}" y1="${ye}" x2="566" y2="${ye}" stroke="${VER}" stroke-width="2.5" stroke-dasharray="7 4"/>` + T(exo ? 556 : 524, exo ? yp + 38 : ye + 21, `${exo ? i18n.t("dato experimental") : i18n.t("experimental")}: ${sig(c.exp, 1)} kJ`, { a: 'end', f: VER, w: 650 });
    }
    /* por dónde vas */
    if (!c.hecho && e.nb + e.nf) {
      const px = e.nf ? xb + e.nf * wd : 170 + e.nb * wu, py = y(c.h), cc = e.nf ? BAJ : SUB;
      d += `<circle cx="${px}" cy="${py}" r="13" fill="none" stroke="${cc}" stroke-width="2" opacity=".35"/><circle cx="${px}" cy="${py}" r="7" fill="${cc}" stroke="#fff" stroke-width="2"/>`;
      d += caja(446, 6, 120, 50, INK) + `<circle cx="462" cy="22" r="6" fill="${cc}" stroke="#fff" stroke-width="2"/>` + T(474, 27, i18n.t("vas por aquí"), { f: CLARO }) + T(506, 48, sig(c.h) + ' kJ', { a: 'middle', f: '#fff', w: 700, s: 17 });
    }
    const pie = c.hecho && e.comp ? r.nota : i18n.t("El camino por los átomos sueltos sirve para hacer la cuenta: las moléculas no se deshacen del todo antes de reaccionar.");
    d += parrafo(pie, 74, 566, 486);
    return d;
  },

  cuenta() {
    const c = this.c(), r = c.r, e = S.ent;
    const grupos = (l, n) => { const g = []; l.forEach((b, i) => { let x = g.find(q => q.e == b[2]); if (!x) g.push(x = { e: b[2], n: 0, h: 0 }); x.n++; if (i < n) x.h++; }); return g; };
    const filas = (l, n, s) => grupos(l, n).map(g => `<tr class="${g.h < g.n ? 'g' : ''}"><td>${g.n} ${g.e} · ${EB[g.e]}${g.h && g.h < g.n ? ` <span>(faltan ${g.n - g.h})</span>` : ''}</td><td class="n ${g.h < g.n ? '' : s > 0 ? 'sube' : 'baja'}">${sig(s * g.n * EB[g.e])}</td></tr>`).join('');
    let h = i18n.t("<div class=\"tit sube\"><i style=\"background:var(--sube)\"></i>Romper enlaces: absorbe</div><table class=\"cu\">{0}\n      <tr class=\"t\"><td>{1}</td><td class=\"n sube\">{2}</td></tr></table>\n      <div class=\"tit baja\" style=\"margin-top:9px\"><i style=\"background:var(--baja)\"></i>Formar enlaces: desprende</div><table class=\"cu\">{3}\n      <tr class=\"t\"><td>{4}</td><td class=\"n baja\">{5}</td></tr>\n      {6}</table>", { 0: filas(r.rompe, e.nb, 1), 1: e.nb < c.NB ? i18n.t("Suma, de momento") : i18n.t("Suma"), 2: sig(c.sR), 3: filas(r.forma, e.nf, -1), 4: e.nf < c.NF ? i18n.t("Suma, de momento") : i18n.t("Suma"), 5: e.nf ? sig(-c.sF) : '0', 6: c.cond ? `<tr><td>Condensar ${r.nAgua} H₂O · (−44)</td><td class="n baja">${sig(c.cond)}</td></tr>` : '' });
    h += c.hecho ? `<div class="res ${cls(c.dhT)}"><span>ΔH = ${c.totR} − ${c.totF}${c.cond ? ' − ' + -c.cond : ''}</span><b class="${cls(c.dhT)}">${sig(c.dhT)} kJ</b></div>`
      : i18n.t("<div class=\"res\"><span>ΔH = {0} − …</span><span class=\"mut\">sin terminar</span></div>", { 0: e.nb == c.NB ? c.totR : '…' });
    const marca = on => on ? '☑' : '☐';
    if (!c.hecho) h += i18n.t("<div class=\"nota\">Energías de enlace medias, con todo en estado gas.</div>");
    else {
      h += `<div style="margin-top:7px"><button type="button" class="enl" data-a="comp" aria-pressed="${e.comp}" title="Comparar con el dato experimental">${marca(e.comp)} ${e.comp ? i18n.t("Experimental: <span class=\"bien\">{0} kJ</span> (difiere {1})", { 0: sig(c.exp, 1), 1: num(Math.abs(c.dhT - c.exp), 1) }) : i18n.t("Comparar con el dato experimental")}</button></div>`;
      if (r.cond) h += i18n.t("<div style=\"margin-top:3px\"><button type=\"button\" class=\"enl\" data-a=\"cond\" aria-pressed=\"{0}\">{1} El agua se condensa ({2} kJ)</button></div>", { 0: e.cond, 1: marca(e.cond), 2: sig(r.cond) });
    }
    return h;
  }
};

/* texto en varias líneas dentro de un SVG (hasta tres) */
function parrafo(t, x, y, w, o = {}) {
  const pal = t.split(' '), lin = ['']; const s = o.s || 15;
  pal.forEach(p => { const pr = lin[lin.length - 1] ? lin[lin.length - 1] + ' ' + p : p; if (ancho(pr, s) > w && lin[lin.length - 1]) lin.push(p); else lin[lin.length - 1] = pr; });
  return lin.map((l, i) => T(x, y + i * 17, l, { f: o.f || MUT, s })).join('');
}
