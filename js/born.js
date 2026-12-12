/* Modo 3 · Ciclo de Born-Haber: la ley de Hess aplicada a un cristal iónico. */
const SUPQ = { 1: '⁺', 2: '²⁺' }, SUPN = { 1: '⁻', 2: '²⁻' }, QP = { 1: '+', 2: '2+' }, QN = { 1: '−', 2: '2−' };
const Born = {
  curso: i18n.t("2.º Bach"), titMan: i18n.t("El ciclo"), titDia: i18n.t("Ciclo de Born-Haber"), notaDia: i18n.t("a escala"), sub: i18n.t("kJ por mol de sal"), memo: {},
  ini() { return { sal: 'NaCl', inc: 'U', paso: 0, hechas: [] }; },
  sal() { return SALES.find(s => s.id == S.born.sal) || SALES[0]; },

  /* niveles y pasos del ciclo, con su geometría en el diagrama */
  ciclo(s = this.sal(), inc = S.born.inc) {
    const clave = s.id + inc; if (this.memo[clave]) return this.memo[clave];
    const rot = e => [e.m == 's' ? `${s.M}(s)` : e.m == 'g' ? `${s.M}(g)` : `${s.M}${SUPQ[e.m]}(g)`, e.e ? (e.e > 1 ? e.e + ' ' : '') + 'e⁻' : '',
      (s.nX == 2 ? (e.x == 'mol' ? '' : '2 ') : (e.x == 'mol' ? '½ ' : '')) + (e.x == 'mol' ? s.X2 : e.x == 'at' ? s.X : s.X + SUPN[e.x]) + '(g)'].filter(Boolean).join(' + ');
    let est = { m: 's', x: 'mol', e: 0 }, h = 0; const niv = [{ h: 0, est, rot: rot(est) }], fis = [];
    const paso = (tipo, nombre, dh, cambio) => { est = { ...est, ...cambio }; h += dh; fis.push({ tipo, nombre, dh, de: niv.length - 1, a: niv.length }); niv.push({ h, est, rot: rot(est) }); };
    paso('sub', i18n.t('Sublimar {0}', { 0: s.delM }), s.sub, { m: 'g' });
    paso('dis', i18n.t('Disociar {0}', { 0: (s.nX == 2 ? '' : '½ ') + s.X2 }), s.dis, { x: 'at' });
    s.ei.forEach((v, i) => paso('ei', s.ei.length == 1 ? i18n.t('Ionizar {0}', { 0: s.delM }) : i18n.t("{0}.ª ionización del {1}", { 0: i + 1, 1: s.M }), v, { m: i + 1, e: i + 1 }));
    const ae = inc == 'AE' && s.ae.length > 1 ? [s.ae.reduce((a, b) => a + b, 0)] : s.ae;
    ae.forEach((v, i) => paso('ae', ae.length > 1 ? i18n.t("{0}.ª afinidad del {1}", { 0: i + 1, 1: s.delX }) : s.ae.length > 1 ? i18n.t("Afinidad del {0} (1.ª + 2.ª)", { 0: s.delX }) : s.nX == 2 ? i18n.t("Afinidad electrónica de 2 {0}", { 0: s.delX }) : i18n.t("Afinidad electrónica del {0}", { 0: s.delX }), v,
      { x: ae.length > 1 ? i + 1 : s.q / s.nX, e: ae.length > 1 ? s.q - i - 1 : 0 }));
    const U = s.hf - h, m = fis.length;
    fis.push({ tipo: 'U', nombre: i18n.t("Energía reticular"), dh: U, de: m, a: m + 1 });
    niv.push({ h: s.hf, rot: `${s.id}(s)`, cristal: true });
    /* orden en que se van dibujando: la incógnita, al final */
    const orden = inc == 'U' ? fis.slice() : [...fis.filter(p => p.tipo != 'ae' && p.tipo != 'U'), fis[m], ...fis.filter(p => p.tipo == 'ae')];
    orden.forEach((p, i) => { p.n = i + 1; p.inc = i == orden.length - 1; });

    /* geometría */
    const hi = Math.max(...niv.map(n => n.h)), lo = Math.min(0, s.hf), k = 470 / (hi - lo), y = H => 70 + (hi - H) * k;
    let nAsc = 0; while (nAsc < m && fis[nAsc].dh > 0) nAsc++;
    const sep = nAsc >= 4 ? 48 : 56, wIon = ancho(niv[m].rot, 16, 700);
    const llegaBajando = fis[m - 1].dh < 0, xUlt = llegaBajando ? Math.min(472, 540 - 14 - wIon) : 472;
    fis.forEach((p, i) => { p.x = i == m ? 540 : i < nAsc ? 166 + sep * i : xUlt - 80 * (m - 1 - i); p.y1 = y(niv[p.de].h); p.y2 = y(niv[p.a].h); });
    fis.forEach(p => p.corto = Math.abs(p.y1 - p.y2) < 30);
    niv.forEach((n, i) => { n.y = y(n.h); n.x1 = n.cristal ? 90 : i == 0 ? 90 : fis[i - 1].x - (fis[i - 1].corto ? 8 : 22); n.x2 = n.cristal || i == m ? 560 : fis[i].x + 22; });
    /* obstáculos: flechas, niveles, cajas fijas; los rótulos se colocan donde no pisen nada */
    const obs = [], choca = r => r[0] < 66 || r[2] > 568 || obs.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]);
    fis.forEach(p => obs.push([p.x - 5, Math.min(p.y1, p.y2), p.x + 5, Math.max(p.y1, p.y2)]));
    obs.push([531, fis[m].y1, 549, fis[m].y2]);
    obs.push([103, y(0), 121, y(s.hf)]);
    niv.forEach(n => obs.push([n.x1, n.y - 3, n.x2, n.y + 3]));
    const ymU = (Math.max(y(0), fis[m].y1) + y(s.hf)) / 2, ymD = (y(0) + y(s.hf)) / 2;
    const cajaU = [384, ymU - 24, 528, ymU + 24], cajaD = [124, ymD - 22, 252, ymD + 22]; obs.push(cajaU, cajaD);
    /* valor de cada paso: junto a su flecha; los pasos muy cortos, pegados al nivel */
    fis[m].cx = cajaU[0]; fis[m].cy = cajaU[1]; obs.push([cajaU[0] - 13, cajaU[1] - 13, cajaU[0] + 13, cajaU[1] + 13]);
    const pone = p => {
      const w = ancho(sig(p.dh), 15, 700) + 4, r = p.corto ? 10 : 12, c = [], top = Math.min(p.y1, p.y2), bot = Math.max(p.y1, p.y2);
      const cand = (lado, ym) => c.push({ lado, ym, rect: lado > 0 ? [p.x + 6, ym - r + 1, p.x + 2 * r + 12 + w, ym + r - 1] : [p.x - 2 * r - 12 - w, ym - r + 1, p.x - 6, ym + r - 1] });
      if (p.corto) { if (p.dh > 0) { cand(-1, bot - 13); cand(1, top - 14); } else { cand(1, top - 14); cand(-1, top - 14); cand(-1, bot + 15); } }
      [.5, .68, .32].forEach(f => { cand(1, bot + (top - bot) * f); cand(-1, bot + (top - bot) * f); });
      const e = c.find(q => !choca(q.rect)) || c[0]; p.lado = e.lado; p.ym = e.ym; obs.push(e.rect);
    };
    fis.slice(0, m).filter(p => p.corto).forEach(pone); fis.slice(0, m).filter(p => !p.corto).forEach(pone);
    niv.forEach((n, i) => {
      if (n.cristal) { n.rx = 325; n.ry = n.y + 24; n.ra = 'middle'; return; }
      const w = ancho(n.rot, 16, 700), c = [];
      c.push([n.x2 + 8, n.y + 5, 'start'], [n.x1 - 8, n.y + 5, 'end'], [n.x1 + 2, n.y - 10, 'start'], [n.x2 - 2, n.y - 10, 'end'], [n.x2 - 2, n.y + 22, 'end'], [n.x1 + 2, n.y + 22, 'start'], [(n.x1 + n.x2) / 2, n.y - 10, 'middle'], [(n.x1 + n.x2) / 2, n.y + 22, 'middle']);
      if (i == m) c.unshift([fis[m - 1].x + 12, n.y - 10, 'start'], [558, n.y - 10, 'end']);
      c.push([526, n.y + 5, 'end', 1], [526, n.y + 22, 'end'], [526, n.y - 10, 'end']);
      const rect = ([x, yy, a]) => { const xa = a == 'start' ? x : a == 'end' ? x - w : x - w / 2; return [xa - 2, yy - 13, xa + w + 2, yy + 4]; };
      const e = c.find(q => !choca(rect(q))) || c[0];
      [n.rx, n.ry, n.ra] = e; if (e[3]) n.guia = [n.x2 + 6, rect(e)[0] - 4]; obs.push(rect(e));
    });
    return this.memo[clave] = { s, niv, fis, orden, m, U, y, cajaU, cajaD, suma: h, N: orden.length };
  },

  accion(a, v) {
    const e = S.born, c = this.ciclo();
    if (a == 'sal') { e.sal = v; e.paso = 0; }
    if (a == 'inc') { e.inc = v; e.paso = 0; }
    if (a == 'sig' && e.paso < c.N) e.paso++;
    if (a == 'atras' && e.paso > 0) e.paso--;
    if (a == 'todo') e.paso = c.N;
    if (a == 'otra') { e.sal = SALES[(SALES.findIndex(s => s.id == e.sal) + 1) % SALES.length].id; e.paso = 0; }
    if (e.paso == this.ciclo().N && !e.hechas.includes(e.sal)) e.hechas.push(e.sal);
  },
  tecla(k) { if (k == 'ArrowRight') return 'sig'; if (k == 'ArrowLeft') return 'atras'; },
  params(q) { const e = S.born; q.set('sal', e.sal.replace('₂', '2')); if (e.inc != 'U') q.set('inc', e.inc); if (e.paso) q.set('paso', e.paso); },
  carga(q) {
    const e = S.born; const sq = SALES.find(s => s.id.replace('₂', '2') == (q.get('sal') || '').replace('₂', '2')); if (sq) e.sal = sq.id; if (q.get('inc') == 'AE') e.inc = 'AE';
    e.paso = Math.max(0, Math.min(this.ciclo().N, parseInt(q.get('paso')) || 0)); if (e.paso == this.ciclo().N) e.hechas.push(e.sal);
  },

  barra() {
    const s = this.sal(), e = S.born;
    return i18n.t("<span class=\"rot\">Sal</span>{0}\n      <span class=\"rot\" style=\"margin-left:10px\">Incógnita</span>{1}\n      <div class=\"ec\">{2}(s) + {3}{4}(g) → {5}(s)<span class=\"dh bien\">ΔH<sub>f</sub> = {6} kJ</span></div>", { 0: SALES.map(x => `<button type="button" class="chip" data-a="sal" data-v="${x.id}" aria-pressed="${x.id == s.id}">${x.id}</button>`).join(''), 1: [['U', i18n.t("Energía reticular")], ['AE', i18n.t("Afinidad electrónica")]].map(([v, t]) => `<button type="button" class="chip" data-a="inc" data-v="${v}" aria-pressed="${e.inc == v}">${t}</button>`).join(''), 2: s.M, 3: s.nX == 2 ? '' : '½ ', 4: s.X2, 5: s.id, 6: sig(s.hf) });
  },

  /* estado que enseña el modelo: el nivel más avanzado al que se ha llegado */
  estado() {
    const c = this.ciclo(), e = S.born, vis = c.orden.slice(0, e.paso);
    if (e.paso == c.N || vis.some(p => p.tipo == 'U')) return c.niv[c.m + 1];
    return c.niv[vis.length ? Math.max(...vis.map(p => p.a)) : 0];
  },
  visor() {
    const c = this.ciclo(), s = c.s, n = this.estado(), doble = s.nX == 1, qX = s.q / s.nX;
    let v = T(14, 26, i18n.t("Modelo: lo que hay en cada nivel del ciclo"), { f: CLARO });
    if (n.cristal) {
      /* red cristalina en dos capas y algunos iones que llegan */
      const dos = s.nX == 2, cols = dos ? 6 : 4, sp = dos ? 38 : 44, ox = dos ? 34 : 40, oy = 150;
      const el = (i, j, kk) => dos ? ((i + j + kk) % 3 == 1 ? s.M : s.X) : ((i + j + kk) % 2 ? s.X : s.M), fs = k => k == s.M ? .82 : (dos ? .7 : .78);
      v += '<g opacity=".55">'; for (let j = 0; j < 4; j++) for (let i = 0; i < cols; i++) { const k = el(i, j, 1); v += atomo(k, ox + i * sp + 20, oy + j * 44 - 16, fs(k) * .88); } v += '</g>';
      for (let j = 0; j < 4; j++) for (let i = 0; i < cols; i++) { const X = ox + i * sp, Y = oy + j * 44; if (i < cols - 1) v += `<line x1="${X}" y1="${Y}" x2="${X + sp}" y2="${Y}" stroke="#5b7186" stroke-width="2"/>`; if (j < 3) v += `<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y + 44}" stroke="#5b7186" stroke-width="2"/>`; }
      for (let j = 0; j < 4; j++) for (let i = 0; i < cols; i++) { const k = el(i, j, 0); v += atomo(k, ox + i * sp, oy + j * 44, fs(k)); }
      v += T(ox - 14, 104, `${s.id}(s)`, { f: '#9fd4ea', w: 650 });
      if (!dos) v += atomo(s.M, 268, 112, .82, QP[s.q]) + atomo(s.X, 330, 168, 1, QN[qX]) + atomo(s.X, 286, 238, 1, QN[qX]) + atomo(s.M, 352, 264, .82, QP[s.q]);
      v += T(386, 316, dos ? i18n.t("los iones, unidos en la red") : i18n.t("los iones gaseosos se unen en la red"), { a: 'end', f: '#9fd4ea', w: 650 });
    } else {
      const e = n.est, nM = doble ? 2 : 1;
      v += T(14, 48, doble ? i18n.t("Dibujado para 2 {0}: así no hay medias moléculas.", { 0: s.id }) : i18n.t("Dibujado para 1 {0}.", { 0: s.id }), { f: '#8fa3b5' });
      /* metal */
      if (e.m == 's') {
        const r = EL[s.M][3] * 1.05, dx = r * 2 + 1;
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) v += atomo(s.M, 110 - dx + i * dx + (j % 2 ? dx / 2 : 0) - dx / 4, 150 + j * dx * .87, 1.05);
        v += T(110, 150 + dx * 2.6 + 26, i18n.t("{0}(s): átomos empaquetados", { 0: s.M }), { a: 'middle', f: CLARO });
      } else {
        const pos = nM == 2 ? [[78, 140], [142, 230]] : [[110, 185]], ion = e.m != 'g';
        pos.forEach(([x, yy]) => v += atomo(s.M, x, yy, ion ? .82 : 1.05, ion ? QP[e.m] : ''));
        v += T(110, 290, ion ? i18n.t("{0}{1}(g): iones sueltos", { 0: s.M, 1: SUPQ[e.m] }) : i18n.t("{0}(g): átomos sueltos", { 0: s.M }), { a: 'middle', f: CLARO });
      }
      /* electrones arrancados que aún no tienen dueño */
      const ne = e.e * nM;
      for (let i = 0; i < ne; i++) v += atomo('e', 200 + (i % 2 ? 9 : -9), 118 + i * 26, 1);
      if (ne) v += T(200, 118 + ne * 26 + 8, 'e⁻', { a: 'middle', f: '#f4d76a', w: 650 });
      /* no metal */
      if (e.x == 'mol') v += molecula(s.X2.replace('₂', '2'), 292, 185, 1.05, -24) + T(292, 290, i18n.t("{0}(g): moléculas", { 0: s.X2 }), { a: 'middle', f: CLARO });
      else {
        const ion = e.x != 'at';
        [[262, 140], [322, 232]].forEach(([x, yy]) => v += atomo(s.X, x, yy, ion ? 1.22 : 1.05, ion ? QN[e.x] : ''));
        v += T(292, 290, ion ? i18n.t("{0}{1}(g): iones sueltos", { 0: s.X, 1: SUPN[e.x] }) : i18n.t("{0}(g): átomos sueltos", { 0: s.X }), { a: 'middle', f: CLARO });
      }
      v += T(386, 316, n.rot, { a: 'end', f: '#9fd4ea', w: 650 });
    }
    v += leyenda([[s.M, n.cristal ? s.M + SUPQ[s.q] : s.M], [s.X, n.cristal ? s.X + SUPN[qX] : s.X]]);
    return v;
  },

  mandos() {
    const c = this.ciclo(), e = S.born, fin = e.paso == c.N, sg = c.orden[e.paso];
    const umax = Math.max(...SALES.map(s => -this.ciclo(s, 'U').U));
    const barras = SALES.map((s, i) => {
      const u = this.ciclo(s, 'U').U, on = s.id == e.sal, ve = e.hechas.includes(s.id) || (on && e.inc == 'AE'), w = -u / umax * 230;
      return T(0, 16 + i * 20, s.id, { w: on ? 700 : 500 }) + `<rect x="58" y="${4 + i * 20}" width="${w.toFixed(0)}" height="15" rx="4" fill="${ve ? (on ? BAJ : '#9fc3d6') : '#fff'}" stroke="${ve ? 'none' : '#b9c6d0'}" stroke-dasharray="${ve ? '' : '4 3'}"/>` + T(64 + w, 17 + i * 20, ve ? sig(u) : '?', { w: on ? 700 : 500, f: on && ve ? BAJ : MUT });
    }).join('');
    return i18n.t("<div class=\"pasos\"><button type=\"button\" class=\"btn\" data-a=\"atras\" {0}>◀ Atrás</button>\n      <button type=\"button\" class=\"btn pri\" data-a=\"sig\" {1}>{2}</button>\n      {3}</div>\n      <div style=\"margin-top:6px\">{4}</div>\n      <div class=\"barras\"><b>Energía reticular</b><span class=\"mut\"> · kJ/mol · sale al cerrar cada ciclo</span>\n      <svg width=\"370\" height=\"103\" viewBox=\"0 0 370 103\" role=\"img\" aria-label=\"Energía reticular de las cinco sales\">{5}</svg></div>\n      <div class=\"mut\" style=\"line-height:1.2\">Iones pequeños y con más carga: red más fuerte.</div>", { 0: e.paso ? '' : 'disabled', 1: fin ? 'disabled' : '', 2: fin ? i18n.t("Paso {0} de {1} ✓", { 0: c.N, 1: c.N }) : sg.inc ? i18n.t("Cerrar el ciclo ▸") : i18n.t("Siguiente paso ▸"), 3: fin ? i18n.t("<button type=\"button\" class=\"btn\" data-a=\"otra\">Otra sal ▸</button>") : `<button type="button" class="btn" data-a="todo" title="${i18n.t('Hacer todos los pasos')}">${i18n.t('Todo ⏭')}</button>`, 4: fin ? i18n.t("<b class=\"bien\">Ciclo cerrado.</b> Compara con las otras sales.") : i18n.t("<b>Paso {0} de {1}:</b> {2}", { 0: sg.n, 1: c.N, 2: /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2}/.test(sg.nombre) ? sg.nombre[0].toLowerCase() + sg.nombre.slice(1) : sg.nombre }), 5: barras });
  },

  diagrama() {
    const c = this.ciclo(), s = c.s, e = S.born, vis = c.orden.slice(0, e.paso), fin = e.paso == c.N, y = c.y;
    const hi = Math.max(...c.niv.map(n => n.h)), lo = Math.min(0, s.hf);
    let d = ejeY(y, marcas(lo, hi, 7), 62, 40, 575) + T(14, 30, 'H (kJ)', { w: 700 }) + T(70, 30, i18n.t("respecto a los elementos"), { f: MUT });
    const nivVis = i => i == 0 || c.niv[i].cristal || vis.some(p => p.de == i || p.a == i);
    c.niv.forEach((n, i) => { if (!nivVis(i)) return; d += nivel(n.x1, n.x2, n.y, n.cristal || i == 0 ? 5 : 4) + (n.guia ? `<line x1="${n.guia[0]}" y1="${n.y}" x2="${n.guia[1]}" y2="${n.y}" stroke="#8a98a4" stroke-width="1.5" stroke-dasharray="2 4"/>` : '') + T(n.rx, n.ry, n.rot, { w: 700, s: n.cristal ? 18 : 16, a: n.ra }); });
    /* camino directo: es un dato */
    const [dx, dy] = c.cajaD;
    d += flecha(112, y(0), y(s.hf), VER, 'fv', 3) + caja(dx, dy, 128, 44, '#e4f3ea') + T(dx + 8, dy + 18, i18n.t("camino directo"), { f: VER }) + T(dx + 8, dy + 37, `${DHF}= ${sig(s.hf)} kJ`, { f: VER, w: 700, s: 17 });
    vis.forEach(p => {
      const col2 = col(p.dh), sabe = !p.inc || fin;
      if (p.tipo == 'U') {
        const [ux, uy] = c.cajaU;
        d += flecha(p.x, p.y1, p.y2, BAJ, 'fb', 6) + caja(ux, uy, 144, 48, BAJ) + T(ux + 72, uy + 20, i18n.t("energía reticular"), { a: 'middle', f: '#cfe7f2' }) + T(ux + 72, uy + 40, `U = ${sig(p.dh)} kJ`, { a: 'middle', f: '#fff', w: 700, s: 17 }) + circ(p.cx, p.cy, p.n, BAJ);
      } else {
        d += flecha(p.x, p.y1, p.y2, col2, p.dh > 0 ? 'fs' : 'fb');
        const r = p.corto ? 10 : 12, cx = p.x + p.lado * (r + 6);
        d += `<circle cx="${cx}" cy="${p.ym}" r="${r}" fill="${col2}" stroke="#fff" stroke-width="2"/>` + T(cx, p.ym + 5, p.n, { a: 'middle', f: '#fff', w: 700 }) + T(cx + p.lado * (r + 4), p.ym + 5, sabe ? sig(p.dh) : '?', { f: col2, w: 700, a: p.lado > 0 ? 'start' : 'end' });
      }
    });
    d += T(74, 598, fin ? i18n.t("Dos caminos con el mismo principio y el mismo final: la misma ΔH.") : i18n.t("Todo son ΔH del proceso tal como está escrito: si baja, es negativo."), { f: MUT });
    return d;
  },

  cuenta() {
    const c = this.ciclo(), s = c.s, e = S.born, fin = e.paso == c.N, inc = c.orden[c.N - 1], con = c.orden.slice(0, c.N - 1);
    const fila = (p, i) => { const v = i < e.paso; return `<tr class="${v ? '' : 'g'}"><td><span class="num" style="background:${col(p.dh)}">${p.n}</span>${p.nombre}</td><td class="n" style="color:${v ? col(p.dh) : ''}">${v ? sig(p.dh) : '?'}</td></tr>`; };
    const sum = con.reduce((a, p) => a + p.dh, 0), todos = e.paso >= c.N - 1, x = inc.tipo == 'U' ? 'U' : 'AE';
    let h = i18n.t("<table class=\"cu\">{0}<tr class=\"t\"><td>Suma de 1 a {1}</td><td class=\"n\">{2}</td></tr></table>", { 0: con.map(fila).join(''), 1: c.N - 1, 2: todos ? sig(sum) : '…' });
    h += `<div style="margin-top:7px;line-height:1.45">${c.N <= 5 ? i18n.t("ΔH<sub>f</sub> = (suma de 1 a {0}) + {1}<br>", { 0: c.N - 1, 1: x }) : ''}${sig(s.hf)} = ${todos ? sig(sum) : '…'} + ${x}</div>`;
    h += fin ? i18n.t("<div class=\"res {0}\"><span><span class=\"num\" style=\"background:{1}\">{2}</span>{3} = {4} − {5}</span><b class=\"{6}\">{7} kJ</b></div>\n      <div class=\"caja bien\"><b class=\"bien\">✓ Ciclo cerrado.</b> {8}</div>", { 0: cls(inc.dh), 1: col(inc.dh), 2: inc.n, 3: x, 4: num(s.hf), 5: sum < 0 ? '(' + num(sum) + ')' : num(sum), 6: cls(inc.dh), 7: sig(inc.dh), 8: x == 'U' ? (c.N > 5 ? i18n.t("U no se mide: se calcula así.") : i18n.t("La energía reticular no se puede medir directamente: se calcula así.")) : inc.dh > 0 ? i18n.t("Meter dos electrones en el oxígeno cuesta energía, y aun así la red lo compensa.") : i18n.t("Es negativa: el átomo desprende energía al captar el electrón.") })
      : `<div class="res"><span><span class="num" style="background:#6f7f8c">${inc.n}</span>${x} = ?</span><span class="mut">${inc.nombre.toLowerCase().replace(/ \(.*/, '')}</span></div>`;
    return h;
  }
};
