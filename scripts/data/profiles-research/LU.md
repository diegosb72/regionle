# LU — Luxemburgo · revisión de presentación y bandera (Sigma T1)

**Estado:** propuesta local ES/EN no aprobada ni publicada; [borrador Sigma](sigma-uploads/batch-07/LU.md) no importado. **Consulta:** fuentes enlazadas abajo; la fecha exacta de acceso no consta en este expediente. No se dan por verificadas las fechas declaradas por Sigma.

## Fuentes, dibujo y texto

La presentación original explica el gran ducado de 1815, partición de 1839, neutralidad de 1867 y geografía de Éislek. La explicación propia de la enseña, en dos párrafos ES/EN con sus partes, está en [`profiles-editorial.json`](../profiles-editorial.json); conserva [historia e hitos](../profiles-history.json) del siglo XIX y 1972, las **seis fotografías** y el SVG. No se proponen dibujos de banderas anteriores ni fotos nuevas.

| Fuente abierta | Dato acreditado / discrepancia |
| --- | --- |
| [Gobierno luxemburgués: Éislek/Ardenas](https://luxembourg.public.lu/en/visit/regions/ardennes.html) | Mesetas, valles y lago del Alto Sûre al norte del país; fuente de la introducción, no de la bandera. |
| [Legilux: ley original de símbolos de 23-06-1972, arts. 3–4](https://data.legilux.public.lu/filestore/eli/etat/leg/loi/1972/06/23/n1/jo/fr/html/eli-etat-leg-loi-1972-06-23-n1-jo-fr-html.html) y [ficha de la misma norma](https://legilux.public.lu/eli/etat/leg/loi/1972/06/23/n1/jo) | **Art. 3 ya admite DOS proporciones** largo:alto: **5:3 o 2:1**, con tres franjas iguales rojo-blanco-azul. Art. 4 separa el pabellón del león para navegación fluvial y aviación. FOTW atribuye en otra síntesis las dos proporciones a 1993; el texto primario consultado lo desmiente para el original de 1972. |
| [Legilux: reglamento cromático de 27-07-1993](https://data.legilux.public.lu/filestore/eli/etat/leg/rgd/1993/07/27/n2/jo/fr/html/eli-etat-leg-rgd-1993-07-27-n2-jo-fr-html.html) | Pantone **032C** rojo y **299C** azul; regula tonos, no crea la tricolor ni introduce por primera vez sus dos proporciones. |
| [Gobierno: símbolos nacionales](https://luxembourg.public.lu/en/society-and-culture/political-system/national-symbols.html) y [historia](https://luxembourg.public.lu/en/society-and-culture/history/renaissance-dun-pays.html) | Uso decimonónico del paño y diferencia con azul neerlandés; 1815, 1839, 1867 y fin de unión dinástica en 1890. |
| [Commons: Abadía Neumünster, Luxemburgo](https://commons.wikimedia.org/wiki/File:Abad%C3%ADa_Neum%C3%BCnster,_ciudad_de_Luxemburgo,_Luxemburgo,_2023-12-17,_DD_22-24_HDR.jpg) | Vista del Grund y la abadía; **Diego Delso**, **CC BY-SA 4.0**. El autor pide literalmente nombre, `delso.photo` enlazado y licencia legibles junto a la imagen. |

## Decisiones y comprobación fotográfica

`flag.adopted` mantiene **1972-06-23** como fecha de la ley, sin afirmar que fuese el primer uso de la tricolor. El campo `flag.ratio` **3:5** (alto:ancho) representa **una** de las proporciones legales, no la única; la otra es **1:2** alto:ancho. El icono del juego **3:4** es un formato normalizado, no un tercer estándar legal. La ley de 1993 solo precisó colores y el pabellón del león no suplanta el paño nacional. Se mantienen dos hitos **textuales**, sin añadir imágenes cuya procedencia no se haya verificado.

La cabecera conserva el mismo archivo y ahora propone el crédito visible **«Diego Delso, delso.photo»**, enlazado a `https://delso.photo/`, más el enlace directo a **CC BY-SA 4.0** y la fuente Commons en el pie contiguo. El WebP local de 1280 px concuerda con el JPEG reescalado de caché (diferencia media 3,38/255 por canal), sin prueba byte a byte del original Commons; se consultaron por API de Commons SHA-1 actuales, autores, licencias, descripciones y restricciones de las cinco fotos de galería (5/5 prefijos y créditos/licencias concordantes), y sus WebP locales coinciden con los SHA-256 de la release (5/5). No se descargaron ni compararon los originales de Commons con los derivados. **Candidatas nuevas: ninguna.**

## Inspección visual de la copia local

Se inspeccionaron las miniaturas locales de las **seis** fotos, una captura de la bandera y sus fuentes en **escritorio ES** (1280 × 860) y otra de la cabecera en **móvil EN** (412 × 915). Junto a la foto móvil se leen «Diego Delso, delso.photo», CC BY-SA 4.0 y Commons; el diálogo no desborda horizontalmente (998/998 y 412/412 px). La muestra no demuestra licencia ni correspondencia byte a byte con los originales.

**PENDIENTE:** contrastar las páginas y originales de las cinco fotos adicionales y pedir revisión humana final de ES/EN y de la ficha completa. No repetir la datación errónea de FOTW para las proporciones de 1972.
