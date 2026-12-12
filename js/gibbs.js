/* Modo 4 · Energía de Gibbs: un solo mando, la temperatura. */
const MARRON = '#8a5a2a';
const Gib = {
  curso: i18n.t("2.º Bach"), titMan: i18n.t("Temperatura"), subMan: i18n.t("arrastra y mira el signo de ΔG"), titDia: i18n.t("¿Es espontánea?"), notaDia: 'ΔG = ΔH − T · ΔS', sub: i18n.t("kJ por mol de reacción"),
  ini() { return { p: 'caliza', T: 298 }; },
  p() { return PROC.find(p => p.id == S.gib.p) || PROC[1]; },
  c(T = S.gib.T) {
    const p = this.p(), tds = T * p.ds / 1000, dg = p.dh - tds, tc = p.dh * p.ds > 0 ? p.dh / (p.ds / 1000) : null, eps = Math.pow(10, -p.dec) / 2;
    return { p, T, tds, dg, tc: tc && tc > 0 ? tc : null, esp: dg < -eps, eq: Math.abs(dg) <= eps, d: p.dec };
  },
  accion(a, v) {
    const e = S.gib;
    if (a == 'proc') { e.p = v; e.T = 298; return; }
    if (a == 'T') {
      e.T = Math.max(200, Math.min(this.p().tmax, Math.round(+v)));
      const c = this.c(), t = $('#g-temp'); if (t) t.innerHTML = this.temp(c);
      $$('#p-man [data-a="ir"]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v == e.T)));
      return { man: true };
    }
    if (a == 'ir') e.T = +v;
  },
  tecla() { },
  params(q) { q.set('p', S.gib.p); q.set('T', S.gib.T); },
  carga(q) { const e = S.gib; if (PROC.some(p => p.id == q.get('p'))) e.p = q.get('p'); const T = parseInt(q.get('T')); if (T) e.T = Math.max(200, Math.min(this.p().tmax, T)); },
  temp: c => `${c.T} K <span>· ${num(c.T - 273)} °C</span>`,
  estado: c => c.eq ? i18n.t("equilibrio") : c.esp ? i18n.t("espontánea") : i18n.t("no espontánea"),

  barra() {
    const c = this.c(), p = c.p;
    return i18n.t("<span class=\"rot\">Proceso</span>{0}\n      <div class=\"ec{1}\">{2}<span class=\"dh {3}\">ΔG = {4} kJ</span></div>", { 0: PROC.map(x => `<button type="button" class="chip" data-a="proc" data-v="${x.id}" aria-pressed="${x.id == p.id}">${x.chip}</button>`).join(''), 1: p.ec.length > 30 ? i18n.t(" larga") : '', 2: p.ec, 3: c.esp ? 'bien' : '', 4: sig(c.dg, c.d) });
  },

  visor() {
    const c = this.c(), p = c.p; let v = T(14, 26, p.modelo, { f: CLARO });
    const rot = (x, y, t, s) => T(x, y, t, { a: 'middle', f: '#9fd4ea', w: 650 }) + (s ? T(x, y + 19, s, { a: 'middle', f: '#aebccb' }) : '');
    const fle = `<path d="M186 180h24m-8-7l8 7l-8 7" fill="none" stroke="#aebccb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (p.id == 'caliza') {
      const ox = 52, oy = 196, s = 42;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
        const X = ox + i * s, Y = oy + j * s;
        if ((i + j) % 2) { if (j == 0 && (i == 1 || i == 3)) v += atomo('O', X, Y, .8); else v += atomo('O', X - 11, Y + 7, .55) + atomo('O', X + 11, Y + 7, .55) + atomo('O', X, Y - 12, .55) + atomo('C', X, Y, .6); } else v += atomo('Ca', X, Y, 1.05);
      }
      v += molecula('CO2', 110, 132, .72, -24) + molecula('CO2', 250, 104, .72, 18) + molecula('CO2', 322, 60, .72, -8) + molecula('CO2', 160, 62, .72, 34);
      v += rot(324, 226, 'CaO(s)', i18n.t("se va formando")) + rot(54, 92, 'CO₂(g)');
      v += leyenda([['Ca', i18n.t("calcio")], ['C', i18n.t("carbono")], ['O', i18n.t("oxígeno")]]);
    } else if (p.id == 'hielo') {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) v += molecula('H2O', 56 + i * 58 + (j ? 29 : 0), 222 + j * 44, .62, j ? 180 : 0);
      [[70, 86, 40], [150, 110, -70], [228, 78, 160], [300, 118, 15], [118, 150, 200], [262, 158, -120], [344, 70, 95], [196, 148, 60]].forEach(([x, y, g]) => v += molecula('H2O', x, y, .62, g));
      v += rot(330, 232, 'H₂O(s)', i18n.t("sitios fijos")) + T(14, 62, i18n.t("H₂O(l): se mueven y giran"), { f: '#9fd4ea', w: 650 });
      v += leyenda([['O', i18n.t("oxígeno")], ['H', i18n.t("hidrógeno")]]);
    } else if (p.id == 'nh3') {
      v += molecula('N2', 100, 110, .8, 20) + molecula('H2', 60, 178, .8, -30) + molecula('H2', 138, 196, .8, 50) + molecula('H2', 84, 252, .8, 10) + fle;
      v += molecula('NH3', 290, 130, .8, 10) + molecula('NH3', 310, 232, .8, 190);
      v += rot(100, 290, i18n.t("4 moléculas de gas")) + rot(300, 290, i18n.t("2 moléculas de gas"));
      v += leyenda([['N', i18n.t("nitrógeno")], ['H', i18n.t("hidrógeno")]]);
    } else if (p.id == 'propano') {
      v += molecula('C3H8', 96, 96, .52, -8) + [[52, 156, 30], [130, 160, -40], [60, 208, -10], [140, 214, 60], [96, 258, 0]].map(([x, y, g]) => molecula('O2', x, y, .52, g)).join('') + fle;
      v += [[262, 78, 20], [338, 116, -35], [270, 150, 0]].map(([x, y, g]) => molecula('CO2', x, y, .52, g)).join('') + [[340, 180, 30], [262, 212, -50], [328, 242, 120], [270, 262, 10]].map(([x, y, g]) => molecula('H2O', x, y, .55, g)).join('');
      v += rot(100, 290, i18n.t("6 moléculas de gas")) + rot(300, 290, i18n.t("7 moléculas de gas"));
      v += leyenda([['C', i18n.t("carbono")], ['O', i18n.t("oxígeno")], ['H', i18n.t("hidrógeno")]]);
    } else {
      v += molecula('O2', 96, 104, .85, 25) + molecula('O2', 70, 180, .85, -35) + molecula('O2', 126, 246, .85, 10) + fle;
      v += molecula('O3', 296, 124, .8, 12) + molecula('O3', 304, 226, .8, 170);
      v += rot(100, 290, i18n.t("3 moléculas de gas")) + rot(300, 290, i18n.t("2 moléculas de gas"));
      v += leyenda([['O', i18n.t("oxígeno")]]);
    }
    v += T(386, 316, c.eq ? i18n.t("a esta temperatura, en equilibrio") : c.esp ? i18n.t("a esta temperatura puede ocurrir sola") : i18n.t("a esta temperatura no ocurre sola"), { a: 'end', f: c.esp ? '#8fe0b0' : c.eq ? '#f4c36a' : '#f0b48a', w: 650 });
    return v;
  },

  mandos() {
    const c = this.c(), p = c.p, e = S.gib;
    const ir = [['25 °C', 298]]; if (c.tc && c.tc >= 200 && c.tc <= p.tmax) ir.push([i18n.t("Donde cambia"), Math.round(c.tc)]); if (p.extra) ir.push(p.extra);
    return i18n.t("<div class=\"temp\" id=\"g-temp\" style=\"margin-top:0\">{0}</div>\n      <input type=\"range\" class=\"sl\" data-a=\"T\" min=\"200\" max=\"{1}\" step=\"1\" value=\"{2}\" aria-label=\"Temperatura en kelvin\">\n      <div class=\"esc\"><span>200 K</span><span>{3} K</span></div>\n      <div class=\"opc\" style=\"margin-top:6px\">{4}</div>\n      <div class=\"nota\" style=\"margin-top:7px;line-height:1.25\">Suponemos ΔH y ΔS constantes con la temperatura. {5}</div>", { 0: this.temp(c), 1: p.tmax, 2: e.T, 3: p.tmax, 4: ir.map(([t, v]) => `<button type="button" class="chip" data-a="ir" data-v="${v}" aria-pressed="${v == e.T}">${t}</button>`).join(''), 5: p.nota });
  },

  diagrama() {
    const c = this.c(), p = c.p, d0 = c.d, G = T => p.dh - T * p.ds / 1000;
    /* arriba: el balance a esta temperatura */
    const g1 = G(200), g2 = G(p.tmax), lo = Math.min(0, p.dh, g1, g2), hi = Math.max(0, p.dh, g1, g2), k = 160 / (hi - lo), y = v => 122 + (hi - v) * k, y0 = y(0);
    let d = T(14, 28, 'kJ', { w: 700 }) + T(42, 28, i18n.t("el balance a esta temperatura"), { f: MUT }) + ejeY(y, marcas(lo, hi, 4), 62, 110, 292, 556, 0);
    const cg = c.eq ? MUT : c.esp ? VER : MARRON, yH = y(p.dh), yG = y(c.dg);
    d += nivel(150, 318, yH, 3) + nivel(290, 470, yG, 3);
    d += flecha(170, y0, yH, col(p.dh), p.dh > 0 ? 'fs' : 'fb', 6) + T(78, (y0 + yH) / 2 - 4, 'ΔH', { f: col(p.dh), w: 700, s: 19 }) + T(78, (y0 + yH) / 2 + 17, sig(p.dh, d0) + ' kJ', { f: col(p.dh), w: 700, s: 17 });
    /* rótulo de −T · ΔS: en mitad de su flecha, o fuera si la flecha es corta */
    const ym2 = Math.abs(yG - yH) >= 54 ? (yH + yG) / 2 : Math.min(yH, yG) - 50 >= 104 ? Math.min(yH, yG) - 30 : Math.max(yH, yG) + 30;
    d += flecha(310, yH, yG, col(-c.tds), c.tds < 0 ? 'fs' : 'fb', 6) + T(298, ym2 - 4, '−T · ΔS', { f: col(-c.tds), w: 700, s: 19, a: 'end' }) + T(298, ym2 + 17, sig(-c.tds, d0) + ' kJ', { f: col(-c.tds), w: 700, s: 17, a: 'end' });
    d += `<marker id="fgib" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${cg}"/></marker>` + flecha(450, y0, yG, cg, 'fgib', 6);
    const yb = c.dg <= 0 ? Math.min(y0 + 6, 244) : Math.max(y0 - 54, 106);
    d += caja(462, yb, 104, 48, c.eq ? '#eef2f5' : c.esp ? '#e4f3ea' : '#f6f1ea') + T(514, yb + 20, 'ΔG', { a: 'middle', f: cg, w: 700, s: 19 }) + T(514, yb + 41, sig(c.dg, d0) + ' kJ', { a: 'middle', f: cg, w: 700, s: 17 });
    /* el sello, con su aviso: espontánea no quiere decir rápida */
    if (c.esp) d += `<g transform="rotate(-3 470 54)"><rect x="384" y="34" width="176" height="38" rx="8" fill="#fff" stroke="${VER}" stroke-width="3"/>${T(472, 60, i18n.t("¡ESPONTÁNEA!"), { a: 'middle', f: VER, w: 800, s: 20 })}</g>` + T(562, 96, i18n.t("puede ocurrir por sí sola; no dice a qué velocidad"), { a: 'end', f: VER, w: 600 });
    else d += `<rect x="${c.eq ? 392 : 356}" y="38" width="${c.eq ? 170 : 206}" height="30" rx="15" fill="${c.eq ? '#eef2f5' : '#f6f1ea'}"/>` + T(550, 58, c.eq ? i18n.t("equilibrio: ΔG = 0") : i18n.t("no espontánea: ΔG &gt; 0"), { a: 'end', f: c.eq ? MUT : MARRON, w: 650 }) + T(562, 96, c.eq ? i18n.t("ni avanza ni retrocede") : i18n.t("no ocurre por sí sola a esta temperatura"), { a: 'end', f: MUT });
    /* abajo: ΔG frente a T */
    const tm = p.tmax, gx = t => 84 + t * 464 / tm, a0 = Math.min(0, p.dh, g2), b0 = Math.max(0, p.dh, g2), pad = (b0 - a0) * .14, Glo = a0 - pad, Ghi = b0 + pad;
    const kg = 200 / (Ghi - Glo), gy = g => 348 + (Ghi - g) * kg, baja = p.ds > 0;
    d += `<line x1="14" y1="306" x2="558" y2="306" stroke="#e3e9ee"/>` + T(14, 332, 'ΔG (kJ)', { w: 700 }) + T(88, 332, i18n.t("al cambiar la temperatura"), { f: MUT });
    d += `<rect x="84" y="348" width="464" height="${gy(0) - 348}" fill="#f6f1ea"/><rect x="84" y="${gy(0)}" width="464" height="${548 - gy(0)}" fill="#e9f5ee"/>`;
    marcas(Glo, Ghi, 4).forEach(t => { d += T(76, gy(t) + 5, num(t, 0), { a: 'end', f: MUT }) + `<line x1="84" y1="${gy(t)}" x2="548" y2="${gy(t)}" stroke="${t ? '#fff' : '#7d8d9a'}" stroke-width="1.5"/>`; });
    marcas(0, tm, 4).forEach(t => { d += T(gx(t), 567, t, { a: 'middle', f: MUT }) + `<line x1="${gx(t)}" y1="548" x2="${gx(t)}" y2="553" stroke="#7d8d9a"/>`; });
    d += `<line x1="84" y1="348" x2="84" y2="548" stroke="#7d8d9a" stroke-width="1.5"/>` + T(548, 588, 'T (K)', { a: 'end', w: 700 });
    /* rótulos de las dos zonas, lejos de la recta */
    const altoNo = gy(0) - 348, altoSi = 548 - gy(0);
    if (altoNo >= 26) d += baja && p.dh > 0 ? T(540, 368, i18n.t("no espontánea"), { f: MARRON, w: 650, a: 'end' }) : baja ? '' : p.dh < 0 ? T(94, 368, i18n.t("no espontánea"), { f: MARRON, w: 650 }) : T(540, gy(0) - 9, i18n.t("no espontánea"), { f: MARRON, w: 650, a: 'end' });
    if (altoSi >= 26) d += baja && p.dh > 0 ? T(94, 540, i18n.t("espontánea"), { f: VER, w: 650 }) : baja ? T(540, gy(0) + 20, i18n.t("espontánea"), { f: VER, w: 650, a: 'end' }) : p.dh < 0 ? T(540, 540, i18n.t("espontánea"), { f: VER, w: 650, a: 'end' }) : '';
    d += `<line x1="${gx(0)}" y1="${gy(p.dh)}" x2="${gx(tm)}" y2="${gy(g2)}" stroke="${INK}" stroke-width="3"/>`;
    d += `<circle cx="84" cy="${gy(p.dh)}" r="5" fill="${col(p.dh)}" stroke="#fff" stroke-width="2"/>` + T(94, gy(p.dh) + (baja && p.dh > 0 ? -9 : 21), i18n.t("empieza en ΔH = {0}", { 0: sig(p.dh, d0) }), { f: col(p.dh), w: 650 });
    const t1 = tm * (c.tc && c.tc < tm ? (c.tc < tm / 2 ? .76 : .3) : .7), ang = Math.atan2(gy(G(tm)) - gy(G(0)), gx(tm) - gx(0)) * 180 / Math.PI;
    d += `<g transform="rotate(${ang.toFixed(1)} ${gx(t1)} ${gy(G(t1))})">${T(gx(t1), gy(G(t1)) - 9, i18n.t("pendiente: −ΔS"), { a: 'middle', f: MUT })}</g>`;
    if (c.tc && c.tc < tm) {
      const xc = gx(c.tc), izq = xc > 300;
      d += `<line x1="${xc}" y1="${gy(0)}" x2="${xc}" y2="548" stroke="${MUT}" stroke-dasharray="4 4"/><circle cx="${xc}" cy="${gy(0)}" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      d += T(xc + (izq ? -10 : 10), gy(0) + (baja == izq ? 21 : -10), `ΔG = 0 a ${num(c.tc)} K (${num(c.tc - 273)} °C)`, { a: izq ? 'end' : 'start', w: 650 });
    }
    d += `<circle cx="${gx(c.T)}" cy="${gy(c.dg)}" r="13" fill="none" stroke="${cg}" stroke-width="2" opacity=".4"/><circle cx="${gx(c.T)}" cy="${gy(c.dg)}" r="7" fill="${cg}" stroke="#fff" stroke-width="2"/>`;
    return d;
  },

  cuenta() {
    const c = this.c(), p = c.p, d = c.d, dsk = num(p.ds / 1000, d == 2 ? 4 : 3), par = v => v < 0 ? `(${num(v, d)})` : num(v, d);
    const caso = (sh, ss) => (p.dh < 0) == (sh < 0) && (p.ds < 0) == (ss < 0);
    const casos = [[-1, 1, i18n.t("siempre")], [-1, -1, i18n.t("a T baja")], [1, 1, i18n.t("a T alta")], [1, -1, i18n.t("nunca")]].map(([sh, ss, t]) => `<div class="${caso(sh, ss) ? 'on' : ''}"><b>ΔH ${sh < 0 ? '−' : '+'} · ΔS ${ss < 0 ? '−' : '+'}</b>${t}</div>`).join('');
    return i18n.t("<table class=\"cu\"><tr><td>ΔH <span class=\"mut\">{0}</span></td><td class=\"n {1}\">{2} kJ</td></tr>\n      <tr><td>ΔS <span class=\"mut\">{3}</span></td><td class=\"n\">{4} J/K</td></tr></table>\n      <div class=\"caja avis\" style=\"margin-top:6px\"><b>Ojo con las unidades:</b> {5} J/K = {6} kJ/K</div>\n      <div style=\"margin-top:7px;line-height:1.5\">T · ΔS = {7} · {8} = <b>{9} kJ</b><br>ΔG = ΔH − T · ΔS = {10} − {11}</div>\n      <div class=\"res {12}\"><span>ΔG = {13} kJ</span><b class=\"{14}\" style=\"color:{15}\">{16}</b></div>\n      <div class=\"casos\" title=\"Los cuatro casos según los signos de ΔH y ΔS\">{17}</div>", { 0: p.dh > 0 ? i18n.t("absorbe calor") : i18n.t("desprende calor"), 1: cls(p.dh), 2: sig(p.dh, d), 3: p.porqueS, 4: sig(p.ds, d == 2 ? 1 : 0), 5: num(p.ds, d == 2 ? 1 : 0), 6: dsk, 7: c.T, 8: p.ds < 0 ? '(' + dsk + ')' : dsk, 9: num(c.tds, d), 10: num(p.dh, d), 11: par(c.tds), 12: c.esp ? 'bien' : '', 13: sig(c.dg, d), 14: c.esp ? 'bien' : '', 15: c.esp ? '' : c.eq ? MUT : MARRON, 16: this.estado(c), 17: casos });
  }
};
