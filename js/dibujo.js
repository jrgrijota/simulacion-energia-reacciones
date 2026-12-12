/* Utilidades de dibujo en SVG y de formato, comunes a los cuatro modos. */
const SUB = '#a84a00', BAJ = '#005a80', GR = '#6f7f8c', INK = '#14212d', MUT = '#4a5b68', VER = '#17663f', CLARO = '#c9d6e0';

/* colores (claro, medio, oscuro) y radio de cada elemento en el visor */
const EL = {
  C: ['#8d949c', '#3b4148', '#15191d', 20], H: ['#ffffff', '#e3e8ec', '#9aa6b0', 12], O: ['#ff9a8a', '#d93a2b', '#7d150c', 19],
  N: ['#9fb8ff', '#3d63d8', '#1a2f80', 19], Cl: ['#b9f0b4', '#3fae4a', '#16601f', 22], F: ['#eef9b8', '#b7d544', '#5d7812', 17],
  Na: ['#d9c2ff', '#8e5bd6', '#472a80', 16], K: ['#f6c6ec', '#c257b0', '#6a2460', 19], Li: ['#ead9ff', '#b48ae8', '#5d3a94', 12],
  Mg: ['#ffe2a6', '#e09a2c', '#7c4d0a', 14], Ca: ['#e6edf2', '#8fa3b3', '#44566a', 17], e: ['#fff7c2', '#f4c430', '#8a6a00', 5]
};
const TXT_OSCURO = { H: 1, Ca: 1, Cl: 1, F: 1, Li: 1, Na: 0, Mg: 1 };

const DEFS = `<defs>${Object.entries(EL).map(([k, c]) => `<radialGradient id="g${k}" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')}
<filter id="som" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter>
${[['fs', SUB], ['fb', BAJ], ['fv', VER], ['fg', '#8a98a4'], ['fk', INK]].map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}
</defs>`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/* número con coma decimal y signo menos tipográfico */
const num = (v, d = 0) => { const r = Math.abs(v).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ','); return (v < 0 && +Math.abs(v).toFixed(d) !== 0 ? '−' : '') + r; };
const sig = (v, d = 0) => { const z = +Math.abs(v).toFixed(d) === 0; return (z ? '' : v > 0 ? '+' : '−') + Math.abs(v).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ','); };
const col = v => v > 0 ? SUB : BAJ;
const cls = v => v > 0 ? 'sube' : 'baja';

const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" font-weight="${o.w || 500}" fill="${o.f || INK}" text-anchor="${o.a || 'start'}" ${o.x || ''}>${t}</text>`;
/* ΔHf con el subíndice bien colocado también en Firefox */
const DHF = 'ΔH<tspan dy="4" font-size="12">f</tspan><tspan dy="-4"> </tspan>';
/* ancho aproximado de un texto (para colocar rótulos sin medir el DOM) */
const ancho = (t, s = 15, w = 500) => String(t).replace(/<[^>]+>/g, '').length * s * (w >= 650 ? 0.53 : 0.5);

const atomo = (k, x, y, s = 1, lab, extra = '') => `<circle cx="${x}" cy="${y}" r="${(EL[k][3] * s).toFixed(1)}" fill="url(#g${k})" filter="url(#som)" ${extra}/>` +
  (lab ? `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="${TXT_OSCURO[k] ? INK : '#fff'}">${lab}</text>` : '');
const orden = e => e.includes('≡') ? 3 : e.includes('=') ? 2 : 1;
function enlace(x1, y1, x2, y2, n = 1, c = '#aab6c0', extra = '') {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = -dy / L, uy = dx / L;
  const l = (d, w) => `<line x1="${(x1 + ux * d).toFixed(1)}" y1="${(y1 + uy * d).toFixed(1)}" x2="${(x2 + ux * d).toFixed(1)}" y2="${(y2 + uy * d).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<g ${extra}>` + (n == 3 ? l(-6, 3.6) + l(0, 3.6) + l(6, 3.6) : n == 2 ? l(-4.5, 5) + l(4.5, 5) : l(0, 6)) + '</g>';
}
/* flecha vertical con punta; el extremo se acorta para que la punta no pise el nivel */
function flecha(x, y1, y2, c, m, w = 3, d = '') {
  const s = y2 > y1 ? 1 : -1, corta = w >= 5 ? 7 : 4;
  if (Math.abs(y2 - y1) < corta + 3) return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  return `<line x1="${x}" y1="${y1 + s * 2}" x2="${x}" y2="${y2 - s * corta}" stroke="${c}" stroke-width="${w}" marker-end="url(#${m})" ${d ? `stroke-dasharray="${d}"` : ''}/>`;
}
const nivel = (x1, x2, y, w = 4, c = INK, d = '') => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${d ? `stroke-dasharray="${d}"` : ''}/>`;
const circ = (x, y, n, c) => `<circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#fff" stroke-width="2"/>${T(x, y + 5, n, { a: 'middle', f: '#fff', w: 700 })}`;
const caja = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${f}" ${extra}/>`;

/* divisiones redondas para un eje que cubra [a, b] con unas n marcas */
function marcas(a, b, n = 6) {
  const bruto = (b - a) / n, p = Math.pow(10, Math.floor(Math.log10(bruto))), f = bruto / p;
  const paso = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p, r = [];
  for (let v = Math.ceil(a / paso - 1e-9) * paso; v <= b + 1e-9; v += paso) r.push(+v.toFixed(6));
  return r;
}
/* eje vertical con rejilla */
function ejeY(y, ticks, x = 62, y1 = 40, y2 = 575, x2 = 556, dec = 0) {
  return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#7d8d9a" stroke-width="1.5"/>` +
    ticks.map(v => `<line x1="${x - 5}" y1="${y(v)}" x2="${x}" y2="${y(v)}" stroke="#7d8d9a" stroke-width="1.5"/>${T(x - 9, y(v) + 5, num(v, dec), { a: 'end', f: MUT })}<line x1="${x}" y1="${y(v)}" x2="${x2}" y2="${y(v)}" stroke="${v ? '#eef2f5' : '#9aa9b5'}" ${v ? '' : 'stroke-dasharray="3 4"'}/>`).join('');
}
const leyenda = (l, y = 338) => { let x = 22, o = ''; l.forEach(([k, n]) => { o += `<circle cx="${x}" cy="${y}" r="7" fill="url(#g${k})"/>${T(x + 12, y + 5, n, { f: CLARO })}`; x += 30 + n.length * 8.6; }); return o; };

/* coeficientes: ½, 3/2, 2… */
function coef(c) {
  if (Math.abs(c - 1) < 1e-9) return '';
  if (Math.abs(c - 0.5) < 1e-9) return '½ ';
  if (Math.abs(c * 2 - Math.round(c * 2)) < 1e-9 && Math.abs(c - Math.round(c)) > 1e-9) return Math.round(c * 2) + '/2 ';
  return num(c, Math.abs(c - Math.round(c)) < 1e-9 ? 0 : 2) + ' ';
}
/* un lado de una ecuación; los elementos gaseosos sueltos (O₂, H₂) van al final */
const pesoEsp = e => /^(O₂|H₂|N₂|Cl₂)\(/.test(e) ? (e[0] == 'O' ? 2 : 1) : 0;
const lado = o => Object.entries(o).filter(([, c]) => Math.abs(c) > 1e-9).sort((a, b) => pesoEsp(a[0]) - pesoEsp(b[0])).map(([e, c]) => coef(c) + espL(e)).join(' + ');
const espL = e => e.replace(/\((grafito|diamante)\)/, (m, g) => '(' + i18n.t(g) + ')');

/* moléculas pequeñas para los modelos (centro x, y; escala; giro en grados) */
const MOL = {
  H2: [[['H', -14, 0], ['H', 14, 0]], [[0, 1, 1]]],
  O2: [[['O', -21, 0], ['O', 21, 0]], [[0, 1, 2]]],
  N2: [[['N', -21, 0], ['N', 21, 0]], [[0, 1, 3]]],
  Cl2: [[['Cl', -24, 0], ['Cl', 24, 0]], [[0, 1, 1]]],
  F2: [[['F', -19, 0], ['F', 19, 0]], [[0, 1, 1]]],
  O3: [[['O', -36, 12], ['O', 0, -10], ['O', 36, 12]], [[0, 1, 1], [1, 2, 2]]],
  H2O: [[['O', 0, -4], ['H', -23, 15], ['H', 23, 15]], [[0, 1, 1], [0, 2, 1]]],
  CO2: [[['O', -44, 0], ['C', 0, 0], ['O', 44, 0]], [[0, 1, 2], [1, 2, 2]]],
  NH3: [[['N', 0, 0], ['H', 0, -33], ['H', -29, 17], ['H', 29, 17]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]],
  C3H8: [[['C', -42, 8], ['C', 0, -12], ['C', 42, 8], ['H', -70, -10], ['H', -52, 40], ['H', -32, -22], ['H', -12, -42], ['H', 12, -42], ['H', 70, -10], ['H', 52, 40], ['H', 32, -22]],
    [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1], [2, 9, 1], [2, 10, 1]]]
};
function molecula(tipo, x, y, s = 1, giro = 0, op = 1) {
  const [ats, ens] = MOL[tipo];
  const orden = ats.map((a, i) => i).sort((a, b) => (ats[a][0] == 'H') - (ats[b][0] == 'H'));
  return `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})" opacity="${op}">` +
    ens.map(([a, b, n]) => enlace(ats[a][1], ats[a][2], ats[b][1], ats[b][2], n)).join('') +
    orden.reverse().map(i => atomo(ats[i][0], ats[i][1], ats[i][2])).join('') + '</g>';
}
