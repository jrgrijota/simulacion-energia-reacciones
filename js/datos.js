/* Datos de «Energía de las reacciones».
   Fuente única de entalpías de formación, entropías, energías de ionización y afinidades:
   CRC Handbook of Chemistry and Physics, 97.ª ed. (25 °C, 1 bar), redondeadas.
   Energías de enlace: las de las moléculas diatómicas salen de las ΔHf de los átomos gaseosos
   de esas mismas tablas (H 218,0; Cl 121,3; O 249,2; N 472,7; HCl −92,3; NO +91,3);
   las demás son los valores medios habituales en los libros de Bachillerato. */

/* Energías de enlace, kJ/mol */
const EB = { 'H–H': 436, 'Cl–Cl': 243, 'H–Cl': 432, 'O=O': 498, 'N≡N': 945, 'N=O': 631,
  'C–H': 413, 'O–H': 463, 'C=O': 799, 'N–H': 391, 'C–C': 348, 'C=C': 614 };

const NOMBRE_EL = { H: 'hidrógeno', C: 'carbono', O: 'oxígeno', N: 'nitrógeno', Cl: 'cloro' };

/* ---------- 1. Entalpía y enlaces ----------
   atomos: [elemento, R, L, P, ancla?]  posiciones en el visor (400 × 360) como reactivo, suelto y producto.
   rompe / forma: [átomo i, átomo j, enlace]; fijos: enlaces que no cambian y no entran en la cuenta.
   exp: ΔH experimental con todo gas (de las ΔHf); cond: kJ que se desprenden si el agua se condensa. */
const REAC = [
  { id: 'hcl', chip: 'H₂ + Cl₂', ec: 'H₂(g) + Cl₂(g) → 2 HCl(g)', reac: 'H₂ + Cl₂', prod: '2 HCl', sueltos: '2 H + 2 Cl', exp: -184.6,
    atomos: [['H', [120, 160], [70, 125], [100, 160]], ['H', [150, 160], [175, 262], [255, 250]],
             ['Cl', [240, 190], [215, 128], [140, 160]], ['Cl', [290, 190], [322, 240], [295, 250]]],
    rompe: [[0, 1, 'H–H'], [2, 3, 'Cl–Cl']], forma: [[0, 2, 'H–Cl'], [1, 3, 'H–Cl']],
    nota: 'Casi coincide: en moléculas de dos átomos la energía de enlace es la de esa molécula, no una media.' },
  { id: 'metano', chip: 'Combustión del metano', ec: 'CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(g)', reac: 'CH₄ + 2 O₂', prod: 'CO₂ + 2 H₂O(g)', prodL: 'CO₂ + 2 H₂O(l)', sueltos: 'C + 4 H + 4 O', exp: -802.5, cond: -88, nAgua: 2,
    atomos: [['C', [110, 180], [112, 184], [140, 160]],
             ['H', [83, 153], [42, 110], [266, 285]], ['H', [137, 153], [190, 100], [281, 160]], ['H', [83, 207], [42, 262], [314, 285]], ['H', [137, 207], [190, 278], [329, 160]],
             ['O', [240, 140], [238, 112], [96, 160]], ['O', [284, 140], [334, 124], [305, 140]], ['O', [250, 240], [250, 292], [184, 160]], ['O', [294, 240], [338, 240], [290, 265]]],
    rompe: [[0, 1, 'C–H'], [0, 2, 'C–H'], [0, 3, 'C–H'], [0, 4, 'C–H'], [5, 6, 'O=O'], [7, 8, 'O=O']],
    forma: [[0, 5, 'C=O'], [0, 7, 'C=O'], [6, 2, 'O–H'], [6, 4, 'O–H'], [8, 1, 'O–H'], [8, 3, 'O–H']],
    nota: 'Aquí la cuenta acierta casi de lleno, pero es casualidad: los valores de C–H y O–H son medias de muchas moléculas. Tu libro da −890 kJ porque el agua acaba líquida.' },
  { id: 'agua', chip: 'Formación de agua', ec: '2 H₂(g) + O₂(g) → 2 H₂O(g)', reac: '2 H₂ + O₂', prod: '2 H₂O(g)', prodL: '2 H₂O(l)', sueltos: '4 H + 2 O', exp: -483.6, cond: -88, nAgua: 2,
    atomos: [['H', [90, 140], [56, 112], [106, 180]], ['H', [120, 140], [168, 118], [154, 180]], ['H', [90, 240], [56, 262], [246, 250]], ['H', [120, 240], [165, 258], [294, 250]],
             ['O', [240, 190], [240, 146], [130, 160]], ['O', [284, 190], [318, 236], [270, 230]]],
    rompe: [[0, 1, 'H–H'], [2, 3, 'H–H'], [4, 5, 'O=O']], forma: [[4, 0, 'O–H'], [4, 1, 'O–H'], [5, 2, 'O–H'], [5, 3, 'O–H']],
    nota: 'Se desvía muy poco. La entalpía de formación del agua líquida de las tablas, −285,8 kJ/mol, incluye además la condensación.' },
  { id: 'no', chip: 'N₂ + O₂', ec: 'N₂(g) + O₂(g) → 2 NO(g)', reac: 'N₂ + O₂', prod: '2 NO', sueltos: '2 N + 2 O', exp: 182.6,
    atomos: [['N', [100, 160], [78, 128], [100, 150]], ['N', [144, 160], [196, 190], [240, 240]],
             ['O', [240, 230], [214, 262], [144, 150]], ['O', [284, 230], [320, 212], [284, 240]]],
    rompe: [[0, 1, 'N≡N'], [2, 3, 'O=O']], forma: [[0, 2, 'N=O'], [1, 3, 'N=O']],
    nota: 'Endotérmica: romper el triple enlace del N₂ cuesta más de lo que se recupera. Por eso el aire no reacciona solo: hace falta un rayo o un motor muy caliente.' },
  { id: 'nh3', chip: 'Síntesis del amoniaco', ec: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)', reac: 'N₂ + 3 H₂', prod: '2 NH₃', sueltos: '2 N + 6 H', exp: -91.8,
    atomos: [['N', [80, 180], [70, 146], [110, 160]], ['N', [124, 180], [150, 226], [275, 235]],
             ['H', [215, 115], [200, 98], [110, 126]], ['H', [245, 115], [282, 102], [275, 201]],
             ['H', [275, 185], [252, 176], [140, 177]], ['H', [305, 185], [338, 190], [305, 252]],
             ['H', [215, 262], [200, 282], [80, 177]], ['H', [245, 262], [296, 280], [245, 252]]],
    rompe: [[0, 1, 'N≡N'], [2, 3, 'H–H'], [4, 5, 'H–H'], [6, 7, 'H–H']],
    forma: [[0, 2, 'N–H'], [0, 4, 'N–H'], [0, 6, 'N–H'], [1, 3, 'N–H'], [1, 5, 'N–H'], [1, 7, 'N–H']],
    nota: 'Se desvía un poco: 391 kJ/mol es una media del enlace N–H en muchas moléculas, no el valor exacto del amoniaco.' },
  { id: 'eteno', chip: 'Hidrogenación del eteno', ec: 'C₂H₄(g) + H₂(g) → C₂H₆(g)', reac: 'C₂H₄ + H₂', prod: 'C₂H₆', sueltos: '2 CH₂ + 2 H', sueltosRot: 'fragmentos sueltos', tab: 'Fragmentos', exp: -136.4,
    atomos: [['C', [118, 180], [92, 180], [166, 190]], ['C', [162, 180], [192, 180], [214, 190]],
             ['H', [94, 150], [68, 150], [154, 156], 0], ['H', [94, 210], [68, 210], [154, 224], 0], ['H', [186, 150], [216, 150], [226, 156], 1], ['H', [186, 210], [216, 210], [226, 224], 1],
             ['H', [280, 180], [282, 128], [130, 190]], ['H', [310, 180], [324, 232], [250, 190]]],
    fijos: [[0, 2], [0, 3], [1, 4], [1, 5]],
    rompe: [[0, 1, 'C=C'], [6, 7, 'H–H']], forma: [[0, 1, 'C–C'], [0, 6, 'C–H'], [1, 7, 'C–H']],
    nota: 'La cuenta se desvía 12 kJ: el C–H del etano no vale exactamente 413, ni su C–C 348. Los cuatro C–H que no cambian no entran en la cuenta.' }
];
const CE_AGUA = 4.18;          // kJ/(kg·K): 0,1 mol de reacción calientan 1 kg de agua

/* ---------- 2. Ley de Hess ----------
   Una reacción: { r: {especie: coef}, p: {...}, dh }. Las especies se escriben ya con su estado. */
const HESS = [
  { id: 'co', chip: 'C → CO', tipo: 'reacciones',
    obj: { r: { 'C(grafito)': 1, 'O₂(g)': 0.5 }, p: { 'CO(g)': 1 } }, sol: -110.5,
    porque: 'No se puede medir directamente: al quemar carbono siempre se forma también algo de CO₂.',
    datos: [{ r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5 },
            { r: { 'CO(g)': 1, 'O₂(g)': 0.5 }, p: { 'CO₂(g)': 1 }, dh: -283.0 }] },
  { id: 'ch4', chip: 'Formar metano', tipo: 'reacciones',
    obj: { r: { 'C(grafito)': 1, 'H₂(g)': 2 }, p: { 'CH₄(g)': 1 } }, sol: -74.6,
    porque: 'El carbono y el hidrógeno no se combinan limpiamente para dar solo metano, pero las tres combustiones sí se miden bien.',
    datos: [{ r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5 },
            { r: { 'H₂(g)': 1, 'O₂(g)': 0.5 }, p: { 'H₂O(l)': 1 }, dh: -285.8 },
            { r: { 'CH₄(g)': 1, 'O₂(g)': 2 }, p: { 'CO₂(g)': 1, 'H₂O(l)': 2 }, dh: -890.5 }] },
  { id: 'diamante', chip: 'Grafito → diamante', tipo: 'reacciones',
    obj: { r: { 'C(grafito)': 1 }, p: { 'C(diamante)': 1 } }, sol: 1.9,
    porque: 'Hacen falta presiones enormes y es lentísima. Fíjate en la escala: la diferencia entre los dos niveles casi no se ve.',
    datos: [{ r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5 },
            { r: { 'C(diamante)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -395.4 }] },
  { id: 'fmetano', chip: 'Quemar metano', tipo: 'formacion',
    obj: { r: { 'CH₄(g)': 1, 'O₂(g)': 2 }, p: { 'CO₂(g)': 1, 'H₂O(l)': 2 } }, sol: -890.5,
    porque: 'Con las entalpías de formación el camino pasa por los elementos: primero se deshacen los reactivos y luego se forman los productos.',
    datos: [{ r: { 'C(grafito)': 1, 'H₂(g)': 2 }, p: { 'CH₄(g)': 1 }, dh: -74.6, f: 'CH₄(g)' },
            { r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5, f: 'CO₂(g)' },
            { r: { 'H₂(g)': 1, 'O₂(g)': 0.5 }, p: { 'H₂O(l)': 1 }, dh: -285.8, f: 'H₂O(l)' }] },
  { id: 'termita', chip: 'Termita', tipo: 'formacion',
    obj: { r: { 'Al(s)': 2, 'Fe₂O₃(s)': 1 }, p: { 'Al₂O₃(s)': 1, 'Fe(s)': 2 } }, sol: -851.5,
    porque: 'La reacción de la termita se usa para soldar raíles: desprende tanto calor que el hierro sale fundido.',
    datos: [{ r: { 'Fe(s)': 2, 'O₂(g)': 1.5 }, p: { 'Fe₂O₃(s)': 1 }, dh: -824.2, f: 'Fe₂O₃(s)' },
            { r: { 'Al(s)': 2, 'O₂(g)': 1.5 }, p: { 'Al₂O₃(s)': 1 }, dh: -1675.7, f: 'Al₂O₃(s)' }] }
];

/* ---------- 3. Born-Haber ----------
   Valores en kJ por mol de sal, ya redondeados. dis = disociación de todo el no metal que hace falta.
   ei / ae: listas (1.ª, 2.ª…). ae de CaCl₂ es la de los dos cloros. */
const SALES = [
  { id: 'NaCl', M: 'Na', X: 'Cl', nX: 1, q: 1, delM: 'el sodio', delX: 'Cl', X2: 'Cl₂', sub: 108, dis: 121, ei: [496], ae: [-349], hf: -411 },
  { id: 'KCl', M: 'K', X: 'Cl', nX: 1, q: 1, delM: 'el potasio', delX: 'Cl', X2: 'Cl₂', sub: 89, dis: 121, ei: [419], ae: [-349], hf: -437 },
  { id: 'LiF', M: 'Li', X: 'F', nX: 1, q: 1, delM: 'el litio', delX: 'F', X2: 'F₂', sub: 159, dis: 79, ei: [520], ae: [-328], hf: -616 },
  { id: 'MgO', M: 'Mg', X: 'O', nX: 1, q: 2, delM: 'el magnesio', delX: 'O', X2: 'O₂', sub: 147, dis: 249, ei: [738, 1451], ae: [-141, 744], hf: -602 },
  { id: 'CaCl₂', M: 'Ca', X: 'Cl', nX: 2, q: 2, delM: 'el calcio', delX: 'Cl', X2: 'Cl₂', sub: 178, dis: 243, ei: [590, 1145], ae: [-698], hf: -795 }
];

/* ---------- 4. Gibbs ----------  ΔH en kJ, ΔS en J/K, por mol de reacción */
const PROC = [
  { id: 'hielo', chip: 'Fusión del hielo', ec: 'H₂O(s) → H₂O(l)', dh: 6.01, ds: 22.0, dec: 2, tmax: 400,
    modelo: 'Modelo: las moléculas dejan sus sitios fijos', porqueS: 'más libertad de movimiento',
    extra: ['Congelador', 255], nota: 'Cambia a 273 K, es decir, a 0 °C: la temperatura de fusión del hielo.' },
  { id: 'caliza', chip: 'Descomponer caliza', ec: 'CaCO₃(s) → CaO(s) + CO₂(g)', dh: 179, ds: 160, dec: 0, tmax: 1600,
    modelo: 'Modelo: el sólido se descompone y suelta un gas', porqueS: 'aparece un gas',
    extra: ['Horno de cal', 1300], nota: 'Por eso salen 846 °C y no los 900 °C a los que trabaja un horno de cal real.' },
  { id: 'nh3', chip: 'Síntesis de amoniaco', ec: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)', dh: -91.8, ds: -198, dec: 1, tmax: 1000,
    modelo: 'Modelo: cuatro moléculas de gas dan dos', porqueS: 'de 4 moléculas de gas quedan 2',
    extra: ['Reactor industrial', 723], nota: 'La industria usa 450 °C para ir rápido y lo compensa con mucha presión.' },
  { id: 'propano', chip: 'Combustión', ec: 'C₃H₈(g) + 5 O₂(g) → 3 CO₂(g) + 4 H₂O(g)', dh: -2044, ds: 100, dec: 0, tmax: 1600,
    modelo: 'Modelo: de seis moléculas de gas salen siete', porqueS: 'de 6 moléculas de gas salen 7',
    extra: ['Llama', 1500], nota: 'Espontánea siempre, pero no arde sola: hace falta una chispa.' },
  { id: 'ozono', chip: 'Ozono', ec: '3 O₂(g) → 2 O₃(g)', dh: 285, ds: -138, dec: 0, tmax: 1600,
    modelo: 'Modelo: tres moléculas de gas dan dos', porqueS: 'de 3 moléculas de gas quedan 2',
    extra: null, nota: 'Nunca es espontánea: en la estratosfera la energía la pone la luz ultravioleta.' }
];

/* ---------- Piensa y comprueba ----------
   Textos cortos a propósito: pregunta en dos líneas y explicación en tres, para que quepan sin barra. */
const PREG = {
  entalpia: [
    { p: 'Romper un enlace, ¿absorbe o desprende energía?', o: ['Desprende energía', 'Absorbe energía', 'Depende del enlace'], ok: 1,
      e: 'Hay que separar dos átomos que se atraen. La energía se desprende al formarse enlaces nuevos.' },
    { p: 'En una reacción exotérmica, ¿qué es mayor?', o: ['Lo que se absorbe al romper', 'Lo que se desprende al formar'], ok: 1,
      e: 'Formar los enlaces nuevos desprende más de lo que costó romper los viejos. La diferencia es ΔH.' },
    { p: 'El nivel de los átomos sueltos, ¿es la energía de activación?', o: ['Sí, es la barrera que hay que superar', 'No, es solo un camino de cálculo'], ok: 1,
      e: 'Las moléculas no se deshacen del todo. La barrera real es mucho más baja: mírala en Velocidad de reacción.' },
    { p: 'La reacción es exotérmica. ¿Qué le pasa al agua que rodea al recipiente?', o: ['Se enfría', 'Se calienta', 'No cambia'], ok: 1,
      e: 'ΔH es negativa porque el sistema pierde energía. Esa energía la gana el entorno, que se calienta.' },
    { p: 'La cuenta con energías de enlace, ¿da el valor exacto de ΔH?', o: ['Sí, siempre', 'No: usa valores medios'], ok: 1,
      e: 'Un C–H no vale lo mismo en todas las moléculas. Las tablas dan la media: es una buena aproximación.' }
  ],
  hess: [
    { p: 'Si das la vuelta a una reacción, su ΔH…', o: ['No cambia', 'Cambia de signo', 'Se divide entre dos'], ok: 1,
      e: 'Si en un sentido baja 283 kJ, en el contrario tiene que subir esos mismos 283 kJ.' },
    { p: 'Si multiplicas una reacción por 2, su ΔH…', o: ['No cambia', 'Se multiplica por 2'], ok: 1,
      e: 'ΔH va con la ecuación tal como está escrita: el doble de sustancia intercambia el doble de energía.' },
    { p: 'Vas de reactivos a productos por dos caminos distintos. ¿Cambia ΔH?', o: ['Sí, por el largo se desprende más', 'No: solo cuentan principio y final'], ok: 1,
      e: 'La entalpía es una función de estado. Esa es la ley de Hess, y por eso los diagramas se cierran.' },
    { p: 'La entalpía de formación del O₂(g) es…', o: ['Cero, por convenio', 'Negativa', 'Hay que medirla'], ok: 0,
      e: 'Los elementos en su forma más estable son el nivel cero desde el que se mide todo lo demás.' }
  ],
  born: [
    { p: 'Formar los iones sueltos cuesta energía. ¿Por qué se forma la sal?', o: ['Porque los iones «quieren» ocho electrones', 'Porque la red desprende mucho más'], ok: 1,
      e: 'Na⁺ y Cl⁻ sueltos están 376 kJ por encima de los elementos. Lo compensa la energía reticular.' },
    { p: 'En el ciclo del NaCl, ¿qué paso absorbe más energía?', o: ['Sublimar el sodio', 'Disociar el cloro', 'Ionizar el sodio'], ok: 2,
      e: 'Arrancar el electrón al sodio cuesta 496 kJ, más que los otros dos pasos juntos. A escala se ve.' },
    { p: 'La red del MgO es casi cinco veces más fuerte que la del NaCl. ¿Por qué?', o: ['Iones con carga doble y pequeños', 'El oxígeno es un gas', 'El magnesio tiene más masa'], ok: 0,
      e: 'La atracción crece con el producto de las cargas (2 · 2 frente a 1 · 1) y al acercarse los iones.' },
    { p: '¿Por qué la energía reticular se calcula con el ciclo y no se mide?', o: ['Porque es muy pequeña', 'No hay gas de iones que medir'], ok: 1,
      e: 'No se puede preparar un mol de iones gaseosos y dejar que se unan. El ciclo usa datos que sí se miden.' }
  ],
  gibbs: [
    { p: 'A 25 °C, la caliza tiene ΔG = +131 kJ. ¿Qué le pasa en la montaña?', o: ['Se descompone, pero muy despacio', 'No se descompone por sí sola', 'Depende de si hay un catalizador'], ok: 1,
      e: 'Con ΔG positiva no es espontánea. Un catalizador cambia la velocidad, no el signo de ΔG.' },
    { p: 'Quemar papel tiene ΔG muy negativa. ¿Por qué no arde solo tu cuaderno?', o: ['En realidad no es espontánea', 'ΔG no dice nada de la velocidad', 'Falta oxígeno'], ok: 1,
      e: 'Espontánea es que puede ocurrir sola, no que sea rápida. Sin la cerilla, la reacción va lentísima.' },
    { p: '¿Puede ser espontánea una reacción endotérmica?', o: ['No, nunca', 'Sí, con ΔS positiva y T alta'], ok: 1,
      e: 'El hielo se funde a 25 °C absorbiendo calor. Si T · ΔS supera a ΔH, ΔG se hace negativa.' },
    { p: 'ΔH = +179 kJ y ΔS = +160 J/K. Para calcular T · ΔS, ¿qué haces primero?', o: ['Multiplicar T por 160 y restar de 179', 'Pasar 160 J/K a 0,160 kJ/K'], ok: 1,
      e: 'ΔH va en kJ y ΔS en J/K. Sin pasar a las mismas unidades, el resultado sale mil veces mayor.' }
  ]
};
