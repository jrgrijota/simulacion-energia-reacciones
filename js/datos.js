/* Datos de «Energía de las reacciones».
   Fuente única de entalpías de formación, entropías, energías de ionización y afinidades:
   CRC Handbook of Chemistry and Physics, 97.ª ed. (25 °C, 1 bar), redondeadas.
   Energías de enlace: las de las moléculas diatómicas salen de las ΔHf de los átomos gaseosos
   de esas mismas tablas (H 218,0; Cl 121,3; O 249,2; N 472,7; HCl −92,3; NO +91,3);
   las demás son los valores medios habituales en los libros de Bachillerato. */

/* Energías de enlace, kJ/mol */
const EB = { 'H–H': 436, 'Cl–Cl': 243, 'H–Cl': 432, 'O=O': 498, 'N≡N': 945, 'N=O': 631,
  'C–H': 413, 'O–H': 463, 'C=O': 799, 'N–H': 391, 'C–C': 348, 'C=C': 614 };

const NOMBRE_EL = { H: i18n.t("hidrógeno"), C: i18n.t("carbono"), O: i18n.t("oxígeno"), N: i18n.t("nitrógeno"), Cl: i18n.t("cloro") };

/* ---------- 1. Entalpía y enlaces ----------
   atomos: [elemento, R, L, P, ancla?]  posiciones en el visor (400 × 360) como reactivo, suelto y producto.
   rompe / forma: [átomo i, átomo j, enlace]; fijos: enlaces que no cambian y no entran en la cuenta.
   exp: ΔH experimental con todo gas (de las ΔHf); cond: kJ que se desprenden si el agua se condensa. */
const REAC = [
  { id: 'hcl', chip: 'H₂ + Cl₂', ec: i18n.t("H₂(g) + Cl₂(g) → 2 HCl(g)"), reac: 'H₂ + Cl₂', prod: '2 HCl', sueltos: '2 H + 2 Cl', exp: -184.6,
    atomos: [['H', [120, 160], [70, 125], [100, 160]], ['H', [150, 160], [175, 262], [255, 250]],
             ['Cl', [240, 190], [215, 128], [140, 160]], ['Cl', [290, 190], [322, 240], [295, 250]]],
    rompe: [[0, 1, 'H–H'], [2, 3, 'Cl–Cl']], forma: [[0, 2, 'H–Cl'], [1, 3, 'H–Cl']],
    nota: i18n.t("Casi coincide: en moléculas de dos átomos la energía de enlace es la de esa molécula, no una media.") },
  { id: 'metano', chip: i18n.t("Combustión del metano"), ec: i18n.t("CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(g)"), reac: 'CH₄ + 2 O₂', prod: 'CO₂ + 2 H₂O(g)', prodL: 'CO₂ + 2 H₂O(l)', sueltos: 'C + 4 H + 4 O', exp: -802.5, cond: -88, nAgua: 2,
    atomos: [['C', [110, 180], [112, 184], [140, 160]],
             ['H', [83, 153], [42, 110], [266, 285]], ['H', [137, 153], [190, 100], [281, 160]], ['H', [83, 207], [42, 262], [314, 285]], ['H', [137, 207], [190, 278], [329, 160]],
             ['O', [240, 140], [238, 112], [96, 160]], ['O', [284, 140], [334, 124], [305, 140]], ['O', [250, 240], [250, 292], [184, 160]], ['O', [294, 240], [338, 240], [290, 265]]],
    rompe: [[0, 1, 'C–H'], [0, 2, 'C–H'], [0, 3, 'C–H'], [0, 4, 'C–H'], [5, 6, 'O=O'], [7, 8, 'O=O']],
    forma: [[0, 5, 'C=O'], [0, 7, 'C=O'], [6, 2, 'O–H'], [6, 4, 'O–H'], [8, 1, 'O–H'], [8, 3, 'O–H']],
    nota: i18n.t("Aquí la cuenta acierta casi de lleno, pero es casualidad: los valores de C–H y O–H son medias de muchas moléculas. Tu libro da −890 kJ porque el agua acaba líquida.") },
  { id: 'agua', chip: i18n.t("Formación de agua"), ec: '2 H₂(g) + O₂(g) → 2 H₂O(g)', reac: '2 H₂ + O₂', prod: '2 H₂O(g)', prodL: '2 H₂O(l)', sueltos: '4 H + 2 O', exp: -483.6, cond: -88, nAgua: 2,
    atomos: [['H', [90, 140], [56, 112], [106, 180]], ['H', [120, 140], [168, 118], [154, 180]], ['H', [90, 240], [56, 262], [246, 250]], ['H', [120, 240], [165, 258], [294, 250]],
             ['O', [240, 190], [240, 146], [130, 160]], ['O', [284, 190], [318, 236], [270, 230]]],
    rompe: [[0, 1, 'H–H'], [2, 3, 'H–H'], [4, 5, 'O=O']], forma: [[4, 0, 'O–H'], [4, 1, 'O–H'], [5, 2, 'O–H'], [5, 3, 'O–H']],
    nota: i18n.t("Se desvía muy poco. La entalpía de formación del agua líquida de las tablas, −285,8 kJ/mol, incluye además la condensación.") },
  { id: 'no', chip: 'N₂ + O₂', ec: 'N₂(g) + O₂(g) → 2 NO(g)', reac: 'N₂ + O₂', prod: '2 NO', sueltos: '2 N + 2 O', exp: 182.6,
    atomos: [['N', [100, 160], [78, 128], [100, 150]], ['N', [144, 160], [196, 190], [240, 240]],
             ['O', [240, 230], [214, 262], [144, 150]], ['O', [284, 230], [320, 212], [284, 240]]],
    rompe: [[0, 1, 'N≡N'], [2, 3, 'O=O']], forma: [[0, 2, 'N=O'], [1, 3, 'N=O']],
    nota: i18n.t("Endotérmica: romper el triple enlace del N₂ cuesta más de lo que se recupera. Por eso el aire no reacciona solo: hace falta un rayo o un motor muy caliente.") },
  { id: 'nh3', chip: i18n.t("Síntesis del amoniaco"), ec: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)', reac: 'N₂ + 3 H₂', prod: '2 NH₃', sueltos: '2 N + 6 H', exp: -91.8,
    atomos: [['N', [80, 180], [70, 146], [110, 160]], ['N', [124, 180], [150, 226], [275, 235]],
             ['H', [215, 115], [200, 98], [110, 126]], ['H', [245, 115], [282, 102], [275, 201]],
             ['H', [275, 185], [252, 176], [140, 177]], ['H', [305, 185], [338, 190], [305, 252]],
             ['H', [215, 262], [200, 282], [80, 177]], ['H', [245, 262], [296, 280], [245, 252]]],
    rompe: [[0, 1, 'N≡N'], [2, 3, 'H–H'], [4, 5, 'H–H'], [6, 7, 'H–H']],
    forma: [[0, 2, 'N–H'], [0, 4, 'N–H'], [0, 6, 'N–H'], [1, 3, 'N–H'], [1, 5, 'N–H'], [1, 7, 'N–H']],
    nota: i18n.t("Se desvía un poco: 391 kJ/mol es una media del enlace N–H en muchas moléculas, no el valor exacto del amoniaco.") },
  { id: 'eteno', chip: i18n.t("Hidrogenación del eteno"), ec: 'C₂H₄(g) + H₂(g) → C₂H₆(g)', reac: 'C₂H₄ + H₂', prod: 'C₂H₆', sueltos: '2 CH₂ + 2 H', sueltosRot: i18n.t("fragmentos sueltos"), tab: i18n.t("Fragmentos"), exp: -136.4,
    atomos: [['C', [118, 180], [92, 180], [166, 190]], ['C', [162, 180], [192, 180], [214, 190]],
             ['H', [94, 150], [68, 150], [154, 156], 0], ['H', [94, 210], [68, 210], [154, 224], 0], ['H', [186, 150], [216, 150], [226, 156], 1], ['H', [186, 210], [216, 210], [226, 224], 1],
             ['H', [280, 180], [282, 128], [130, 190]], ['H', [310, 180], [324, 232], [250, 190]]],
    fijos: [[0, 2], [0, 3], [1, 4], [1, 5]],
    rompe: [[0, 1, 'C=C'], [6, 7, 'H–H']], forma: [[0, 1, 'C–C'], [0, 6, 'C–H'], [1, 7, 'C–H']],
    nota: i18n.t("La cuenta se desvía 12 kJ: el C–H del etano no vale exactamente 413, ni su C–C 348. Los cuatro C–H que no cambian no entran en la cuenta.") }
];
const CE_AGUA = 4.18;          // kJ/(kg·K): 0,1 mol de reacción calientan 1 kg de agua

/* ---------- 2. Ley de Hess ----------
   Una reacción: { r: {especie: coef}, p: {...}, dh }. Las especies se escriben ya con su estado. */
const HESS = [
  { id: 'co', chip: 'C → CO', tipo: 'reacciones',
    obj: { r: { 'C(grafito)': 1, 'O₂(g)': 0.5 }, p: { 'CO(g)': 1 } }, sol: -110.5,
    porque: i18n.t("No se puede medir directamente: al quemar carbono siempre se forma también algo de CO₂."),
    datos: [{ r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5 },
            { r: { 'CO(g)': 1, 'O₂(g)': 0.5 }, p: { 'CO₂(g)': 1 }, dh: -283.0 }] },
  { id: 'ch4', chip: i18n.t("Formar metano"), tipo: 'reacciones',
    obj: { r: { 'C(grafito)': 1, 'H₂(g)': 2 }, p: { 'CH₄(g)': 1 } }, sol: -74.6,
    porque: i18n.t("El carbono y el hidrógeno no se combinan limpiamente para dar solo metano, pero las tres combustiones sí se miden bien."),
    datos: [{ r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5 },
            { r: { 'H₂(g)': 1, 'O₂(g)': 0.5 }, p: { 'H₂O(l)': 1 }, dh: -285.8 },
            { r: { 'CH₄(g)': 1, 'O₂(g)': 2 }, p: { 'CO₂(g)': 1, 'H₂O(l)': 2 }, dh: -890.5 }] },
  { id: 'diamante', chip: i18n.t("Grafito → diamante"), tipo: 'reacciones',
    obj: { r: { 'C(grafito)': 1 }, p: { 'C(diamante)': 1 } }, sol: 1.9,
    porque: i18n.t("Hacen falta presiones enormes y es lentísima. Fíjate en la escala: la diferencia entre los dos niveles casi no se ve."),
    datos: [{ r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5 },
            { r: { 'C(diamante)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -395.4 }] },
  { id: 'fmetano', chip: i18n.t("Quemar metano"), tipo: 'formacion',
    obj: { r: { 'CH₄(g)': 1, 'O₂(g)': 2 }, p: { 'CO₂(g)': 1, 'H₂O(l)': 2 } }, sol: -890.5,
    porque: i18n.t("Con las entalpías de formación el camino pasa por los elementos: primero se deshacen los reactivos y luego se forman los productos."),
    datos: [{ r: { 'C(grafito)': 1, 'H₂(g)': 2 }, p: { 'CH₄(g)': 1 }, dh: -74.6, f: 'CH₄(g)' },
            { r: { 'C(grafito)': 1, 'O₂(g)': 1 }, p: { 'CO₂(g)': 1 }, dh: -393.5, f: 'CO₂(g)' },
            { r: { 'H₂(g)': 1, 'O₂(g)': 0.5 }, p: { 'H₂O(l)': 1 }, dh: -285.8, f: 'H₂O(l)' }] },
  { id: 'termita', chip: i18n.t("Termita"), tipo: 'formacion',
    obj: { r: { 'Al(s)': 2, 'Fe₂O₃(s)': 1 }, p: { 'Al₂O₃(s)': 1, 'Fe(s)': 2 } }, sol: -851.5,
    porque: i18n.t("La reacción de la termita se usa para soldar raíles: desprende tanto calor que el hierro sale fundido."),
    datos: [{ r: { 'Fe(s)': 2, 'O₂(g)': 1.5 }, p: { 'Fe₂O₃(s)': 1 }, dh: -824.2, f: 'Fe₂O₃(s)' },
            { r: { 'Al(s)': 2, 'O₂(g)': 1.5 }, p: { 'Al₂O₃(s)': 1 }, dh: -1675.7, f: 'Al₂O₃(s)' }] }
];

/* ---------- 3. Born-Haber ----------
   Valores en kJ por mol de sal, ya redondeados. dis = disociación de todo el no metal que hace falta.
   ei / ae: listas (1.ª, 2.ª…). ae de CaCl₂ es la de los dos cloros. */
const SALES = [
  { id: 'NaCl', M: 'Na', X: 'Cl', nX: 1, q: 1, delM: i18n.t("el sodio"), delX: 'Cl', X2: 'Cl₂', sub: 108, dis: 121, ei: [496], ae: [-349], hf: -411 },
  { id: 'KCl', M: 'K', X: 'Cl', nX: 1, q: 1, delM: i18n.t("el potasio"), delX: 'Cl', X2: 'Cl₂', sub: 89, dis: 121, ei: [419], ae: [-349], hf: -437 },
  { id: 'LiF', M: 'Li', X: 'F', nX: 1, q: 1, delM: i18n.t("el litio"), delX: 'F', X2: 'F₂', sub: 159, dis: 79, ei: [520], ae: [-328], hf: -616 },
  { id: 'MgO', M: 'Mg', X: 'O', nX: 1, q: 2, delM: i18n.t("el magnesio"), delX: 'O', X2: 'O₂', sub: 147, dis: 249, ei: [738, 1451], ae: [-141, 744], hf: -602 },
  { id: 'CaCl₂', M: 'Ca', X: 'Cl', nX: 2, q: 2, delM: i18n.t("el calcio"), delX: 'Cl', X2: 'Cl₂', sub: 178, dis: 243, ei: [590, 1145], ae: [-698], hf: -795 }
];

/* ---------- 4. Gibbs ----------  ΔH en kJ, ΔS en J/K, por mol de reacción */
const PROC = [
  { id: 'hielo', chip: i18n.t("Fusión del hielo"), ec: 'H₂O(s) → H₂O(l)', dh: 6.01, ds: 22.0, dec: 2, tmax: 400,
    modelo: i18n.t("Modelo: las moléculas dejan sus sitios fijos"), porqueS: i18n.t("más libertad de movimiento"),
    extra: [i18n.t("Congelador"), 255], nota: i18n.t("Cambia a 273 K, es decir, a 0 °C: la temperatura de fusión del hielo.") },
  { id: 'caliza', chip: i18n.t("Descomponer caliza"), ec: i18n.t("CaCO₃(s) → CaO(s) + CO₂(g)"), dh: 179, ds: 160, dec: 0, tmax: 1600,
    modelo: i18n.t("Modelo: el sólido se descompone y suelta un gas"), porqueS: i18n.t("aparece un gas"),
    extra: [i18n.t("Horno de cal"), 1300], nota: i18n.t("Por eso salen 846 °C y no los 900 °C a los que trabaja un horno de cal real.") },
  { id: 'nh3', chip: i18n.t("Síntesis de amoniaco"), ec: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)', dh: -91.8, ds: -198, dec: 1, tmax: 1000,
    modelo: i18n.t("Modelo: cuatro moléculas de gas dan dos"), porqueS: i18n.t("de 4 moléculas de gas quedan 2"),
    extra: [i18n.t("Reactor industrial"), 723], nota: i18n.t("La industria usa 450 °C para ir rápido y lo compensa con mucha presión.") },
  { id: 'propano', chip: i18n.t("Combustión"), ec: 'C₃H₈(g) + 5 O₂(g) → 3 CO₂(g) + 4 H₂O(g)', dh: -2044, ds: 100, dec: 0, tmax: 1600,
    modelo: i18n.t("Modelo: de seis moléculas de gas salen siete"), porqueS: i18n.t("de 6 moléculas de gas salen 7"),
    extra: [i18n.t("Llama"), 1500], nota: i18n.t("Espontánea siempre, pero no arde sola: hace falta una chispa.") },
  { id: 'ozono', chip: i18n.t("Ozono"), ec: '3 O₂(g) → 2 O₃(g)', dh: 285, ds: -138, dec: 0, tmax: 1600,
    modelo: i18n.t("Modelo: tres moléculas de gas dan dos"), porqueS: i18n.t("de 3 moléculas de gas quedan 2"),
    extra: null, nota: i18n.t("Nunca es espontánea: en la estratosfera la energía la pone la luz ultravioleta.") }
];

/* ---------- Piensa y comprueba ----------
   Textos cortos a propósito: pregunta en dos líneas y explicación en tres, para que quepan sin barra. */
const PREG = {
  entalpia: [
    { p: i18n.t("Romper un enlace, ¿absorbe o desprende energía?"), o: [i18n.t("Desprende energía"), i18n.t("Absorbe energía"), i18n.t("Depende del enlace")], ok: 1,
      e: i18n.t("Hay que separar dos átomos que se atraen. La energía se desprende al formarse enlaces nuevos.") },
    { p: i18n.t("En una reacción exotérmica, ¿qué es mayor?"), o: [i18n.t("Lo que se absorbe al romper"), i18n.t("Lo que se desprende al formar")], ok: 1,
      e: i18n.t("Formar los enlaces nuevos desprende más de lo que costó romper los viejos. La diferencia es ΔH.") },
    { p: i18n.t("El nivel de los átomos sueltos, ¿es la energía de activación?"), o: [i18n.t("Sí, es la barrera que hay que superar"), i18n.t("No, es solo un camino de cálculo")], ok: 1,
      e: i18n.t("Las moléculas no se deshacen del todo. La barrera real es mucho más baja: mírala en Velocidad de reacción.") },
    { p: i18n.t("La reacción es exotérmica. ¿Qué le pasa al agua que rodea al recipiente?"), o: [i18n.t("Se enfría"), i18n.t("Se calienta"), i18n.t("No cambia")], ok: 1,
      e: i18n.t("ΔH es negativa porque el sistema pierde energía. Esa energía la gana el entorno, que se calienta.") },
    { p: i18n.t("La cuenta con energías de enlace, ¿da el valor exacto de ΔH?"), o: [i18n.t("Sí, siempre"), i18n.t("No: usa valores medios")], ok: 1,
      e: i18n.t("Un C–H no vale lo mismo en todas las moléculas. Las tablas dan la media: es una buena aproximación.") }
  ],
  hess: [
    { p: i18n.t("Si das la vuelta a una reacción, su ΔH…"), o: [i18n.t("No cambia"), i18n.t("Cambia de signo"), i18n.t("Se divide entre dos")], ok: 1,
      e: i18n.t("Si en un sentido baja 283 kJ, en el contrario tiene que subir esos mismos 283 kJ.") },
    { p: i18n.t("Si multiplicas una reacción por 2, su ΔH…"), o: [i18n.t("No cambia"), i18n.t("Se multiplica por 2")], ok: 1,
      e: i18n.t("ΔH va con la ecuación tal como está escrita: el doble de sustancia intercambia el doble de energía.") },
    { p: i18n.t("Vas de reactivos a productos por dos caminos distintos. ¿Cambia ΔH?"), o: [i18n.t("Sí, por el largo se desprende más"), i18n.t("No: solo cuentan principio y final")], ok: 1,
      e: i18n.t("La entalpía es una función de estado. Esa es la ley de Hess, y por eso los diagramas se cierran.") },
    { p: i18n.t("La entalpía de formación del O₂(g) es…"), o: [i18n.t("Cero, por convenio"), i18n.t("Negativa"), i18n.t("Hay que medirla")], ok: 0,
      e: i18n.t("Los elementos en su forma más estable son el nivel cero desde el que se mide todo lo demás.") }
  ],
  born: [
    { p: i18n.t("Formar los iones sueltos cuesta energía. ¿Por qué se forma la sal?"), o: [i18n.t("Porque los iones «quieren» ocho electrones"), i18n.t("Porque la red desprende mucho más")], ok: 1,
      e: i18n.t("Na⁺ y Cl⁻ sueltos están 376 kJ por encima de los elementos. Lo compensa la energía reticular.") },
    { p: i18n.t("En el ciclo del NaCl, ¿qué paso absorbe más energía?"), o: [i18n.t("Sublimar el sodio"), i18n.t("Disociar el cloro"), i18n.t("Ionizar el sodio")], ok: 2,
      e: i18n.t("Arrancar el electrón al sodio cuesta 496 kJ, más que los otros dos pasos juntos. A escala se ve.") },
    { p: i18n.t("La red del MgO es casi cinco veces más fuerte que la del NaCl. ¿Por qué?"), o: [i18n.t("Iones con carga doble y pequeños"), i18n.t("El oxígeno es un gas"), i18n.t("El magnesio tiene más masa")], ok: 0,
      e: i18n.t("La atracción crece con el producto de las cargas (2 · 2 frente a 1 · 1) y al acercarse los iones.") },
    { p: i18n.t("¿Por qué la energía reticular se calcula con el ciclo y no se mide?"), o: [i18n.t("Porque es muy pequeña"), i18n.t("No hay gas de iones que medir")], ok: 1,
      e: i18n.t("No se puede preparar un mol de iones gaseosos y dejar que se unan. El ciclo usa datos que sí se miden.") }
  ],
  gibbs: [
    { p: i18n.t("A 25 °C, la caliza tiene ΔG = +131 kJ. ¿Qué le pasa en la montaña?"), o: [i18n.t("Se descompone, pero muy despacio"), i18n.t("No se descompone por sí sola"), i18n.t("Depende de si hay un catalizador")], ok: 1,
      e: i18n.t("Con ΔG positiva no es espontánea. Un catalizador cambia la velocidad, no el signo de ΔG.") },
    { p: i18n.t("Quemar papel tiene ΔG muy negativa. ¿Por qué no arde solo tu cuaderno?"), o: [i18n.t("En realidad no es espontánea"), i18n.t("ΔG no dice nada de la velocidad"), i18n.t("Falta oxígeno")], ok: 1,
      e: i18n.t("Espontánea es que puede ocurrir sola, no que sea rápida. Sin la cerilla, la reacción va lentísima.") },
    { p: i18n.t("¿Puede ser espontánea una reacción endotérmica?"), o: [i18n.t("No, nunca"), i18n.t("Sí, con ΔS positiva y T alta")], ok: 1,
      e: i18n.t("El hielo se funde a 25 °C absorbiendo calor. Si T · ΔS supera a ΔH, ΔG se hace negativa.") },
    { p: i18n.t("ΔH = +179 kJ y ΔS = +160 J/K. Para calcular T · ΔS, ¿qué haces primero?"), o: [i18n.t("Multiplicar T por 160 y restar de 179"), i18n.t("Pasar 160 J/K a 0,160 kJ/K")], ok: 1,
      e: i18n.t("ΔH va en kJ y ΔS en J/K. Sin pasar a las mismas unidades, el resultado sale mil veces mayor.") }
  ]
};
