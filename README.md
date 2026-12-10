# Energía de las reacciones

Simulación de [SimulaCiencia](https://simulaciencia.es) para 1.º y 2.º de Bachillerato: la energía de una reacción vista como niveles y caminos, con diagramas a escala.

## Modos

- **Entalpía y enlaces** (1.º Bach): se rompen y se forman los enlaces uno a uno y la escalera de entalpía se dibuja a escala. Al cerrar el balance aparece ΔH, el termómetro del entorno y la comparación con el dato experimental.
- **Ley de Hess** (1.º y 2.º Bach): reacciones dato que se invierten y se multiplican hasta sumar la reacción objetivo, también con entalpías de formación.
- **Born-Haber** (2.º Bach): el ciclo paso a paso para NaCl, KCl, LiF, MgO y CaCl₂, con la energía reticular o la afinidad electrónica como incógnita.
- **Gibbs** (2.º Bach): un mando de temperatura y las flechas ΔH, −T·ΔS y ΔG, con la gráfica ΔG-T y el punto donde cambia la espontaneidad.

En todos: subir absorbe (naranja) y bajar desprende (azul). «La cuenta» y «Piensa y comprueba» acompañan a la derecha y se pueden ocultar.

## Enlace para clase

El botón de enlace copia una dirección que abre la simulación tal como está. Parámetros:

| Parámetro | Valores |
|---|---|
| `modo` | `entalpia`, `hess`, `born`, `gibbs` |
| Entalpía | `r` (`hcl`, `metano`, `agua`, `no`, `nh3`, `eteno`), `paso`, `cond=1`, `comp=1` |
| Hess | `p` (`co`, `ch4`, `diamante`, `fmetano`, `termita`), `c` (coeficientes, negativo = invertida), `o` (orden de uso) |
| Born-Haber | `sal` (`NaCl`, `KCl`, `LiF`, `MgO`, `CaCl2`), `inc=AE`, `paso` |
| Gibbs | `p` (`hielo`, `caliza`, `nh3`, `propano`, `ozono`), `T` (en K) |
| Comunes | `cuenta=0`, `preguntas=0` |

## Datos

Valores termodinámicos del CRC Handbook of Chemistry and Physics (97.ª ed.), a 25 °C y en condiciones estándar, redondeados. Energías de enlace medias de las tablas habituales de Bachillerato. Todas las energías se escriben como ΔH del proceso tal como está escrito.

## Archivos

Página estática, sin compilación: `index.html`, `css/estilo.css` y `js/` (`datos.js`, `dibujo.js`, un archivo por modo, `app.js`, `sello.js`, `estadisticas.js`).

De momento solo en español.

## Licencia

Código bajo licencia MIT ([LICENSE](LICENSE)). Contenidos didácticos bajo CC BY-NC-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
