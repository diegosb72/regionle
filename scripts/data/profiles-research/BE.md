# BE — Bélgica: revisión parcial del manuscrito Sigma T1

**Estado:** integración local **parcial y pendiente de revisión**, no aprobación del [adjunto original](sigma-uploads/batch-01/BE.md). Fecha de referencia de esta auditoría: **15-11-2026**. El adjunto declara accesos el **29-11-2026**, todavía futuro en esta sesión: se conserva literalmente, pero no se considera prueba de consulta ni se importa su texto.

## 1. Ficha previa

`#/banderas/paises/BE` / `#/flags/countries/BE`: ocho fotos (una cabecera y siete de galería), dos hitos **textuales** y el icono `flag-icons/flags/4x3/be.svg`, con `viewBox="0 0 640 480"`. Antes de esta revisión los metadatos decían `flag.adopted: 1831-10-12` y `flag.ratio: 13:15`; la entradilla venía de Wikipedia. El SVG se **encuadra en 4:3**, no reproduce el 13:15. No se han cambiado ni la imagen ni sus WebP ni el dato 13:15; la fecha de adopción mostrada se reduce al **año 1831** por falta de lectura del acto original que pruebe un día jurídico preciso.

## 2. Fuentes abiertas y alcance comprobado

| Enlace | Prueba o límite | Acceso individual |
| --- | --- | --- |
| https://www.belgium.be/en/about_belgium/country/history/belgium_from_1830 | Gobierno federal: independencia declarada **4-10-1830**, Constitución aprobada **7-2-1831**, ocupaciones y federalización. El 23-1-1831 **no** fue la aprobación constitucional. | No registrada |
| https://senlex.senate.be/nl/dia/structure/str_137/article/art_938_nl_2014-01-06/articletext | Senado, art. 193: enumera **rojo, amarillo y negro** y el león con lema; no dice día de adopción del dibujo, disposición, sentido de cada color ni proporción. La versión del Senado abierta es el pasaje, no el decreto ministerial de 1831. | No registrada |
| https://www.monarchie.be/en/for-children/symbols | Monarquía: franjas actuales verticales y los tres colores de las armas de Brabante (león amarillo, campo negro, lengua y garras rojas). No fecha ni mide la bandera. | No registrada |
| https://www.museumsinthepark.be/en/anecdotes/the-belgian-flag-hasnt-always-looked-the-way-we-know-it-today/ | Museo: franjas horizontales rojo-amarillo-negro en 1830; cambio a vertical en enero de 1831, orden negro-amarillo-rojo en **octubre de 1831**. No ofrece día exacto. | No registrada |
| https://www.crwflags.com/fotw/flags/be.html | FOTW: **reproduce** una orden de 23-1-1831 para el pabellón mercante, menciona instrucción naval del **15-9** y circular de Interior del **12-10** para negro al asta; atribuye 13:15 a una directriz diplomática del siglo XIX, cuya fecha exacta no ofrece, y registra 2:3 como uso habitual. Es fuente secundaria: no sustituye los originales del decreto o circular. | No registrada |
| https://commons.wikimedia.org/wiki/File:Edificios_en_la_Grand-Place,_Bruselas,_B%C3%A9lgica,_2021-12-15,_DD_184-186_HDR.jpg | Página de la foto de cabecera: autor **Diego Delso**, **CC BY-SA 4.0**, pie de edificios en la Grand-Place; solicita nombre, enlace a `delso.photo` y licencia legibles junto a la imagen. Se añade `byUrl` a la cabecera, sin descargar ni cambiar el WebP. | No registrada |

La fecha de referencia de la sesión (**15-11-2026**) no es una fecha individual de acceso certificada para cada URL; se deja expresamente «No registrada» cuando no hay un registro fiable.

No se utilizó como prueba histórica la versión de Britannica que la herramienta sirve con **fecha de actualización 27-11-2026**, posterior a la fecha de referencia de esta sesión. Faltan el original de la circular ministerial del 12-10-1831 y la directriz diplomática de medidas: **no** llamar «proporción constitucional/legal» al 13:15 ni confundir el 23 de enero (orden del pabellón) con la aprobación constitucional (7 de febrero).

## 3. Presentación propia ES/EN incorporada para revisión

**ES:** Bélgica se separó de los Países Bajos en 1830. El Congreso Nacional aprobó su Constitución el 7 de febrero de 1831 y las reformas posteriores transformaron el Estado unitario en uno federal.

Su bandera actual combina tres franjas verticales negras, amarillas y rojas. Los colores proceden de las armas de Brabante; durante la revolución de 1830 también se usaron tricolores horizontales.

**EN:** Belgium separated from the Netherlands in 1830. The National Congress adopted its constitution on 7 February 1831, and later reforms turned the unitary state into a federal one.

Its present flag has three vertical stripes of black, yellow and red. The colours come from Brabant's arms; horizontal tricolours were also flown during the 1830 revolution.

## 4. Historia del territorio

La narración bilingüe anterior sobre independencia, guerras mundiales y federalización se mantiene. Se añade como referencia la historia institucional de Belgium.be, **sin** aceptar por defecto la frase «no hay discrepancias» del adjunto. La información de símbolos se explica por separado.

## 5. Bandera que muestra el juego

Tres franjas verticales iguales negro-amarillo-rojo. El artículo 193 solo nombra los colores, en otro orden de **enumeración**, que no describe la secuencia del paño. FOTW permite explicar **con atribución** la secuencia de enero y otoño de 1831 y el uso de 13:15 frente al común 2:3; ninguna fuente primaria abierta establece que 13:15 sea mandato constitucional, y el dibujo `4:3` es una normalización visual. El texto bilingüe y dos partes sobre colores/franjas están en `profiles-editorial.json`; `flag.adopted` queda en `1831` y `flag.colours` se ordena negro-amarillo-rojo en `profiles-fixes.json`, por prudencia, no porque se niegue que la circular citada exista.

## 6. Hitos e imágenes históricas

Se conservan **dos hitos textuales**. El de 1830 distingue el tricolor horizontal rojo-amarillo-negro; el de 1831 separa disposición vertical del pabellón en enero, Constitución de febrero y circulares que FOTW fecha en septiembre/octubre. No se añade una imagen de Commons sin comprobar dibujo, periodo, autor y licencia; el SVG actual del borrador **no** es una fotografía histórica.

## 7. Fotos y derechos

Se conservan **las ocho fotos** y sus WebP. Las ocho páginas de archivo de Commons se abrieron individualmente y se compararon **título, autor, licencia y pie descriptivo** con `public/data/profiles/BE.json`; los ocho metadatos coinciden. La cabecera de [Grand-Place](https://commons.wikimedia.org/wiki/File:Edificios_en_la_Grand-Place,_Bruselas,_B%C3%A9lgica,_2021-12-15,_DD_184-186_HDR.jpg) pide enlazar `delso.photo`: `profiles-heads.json` incorpora `byUrl: https://delso.photo/` y la vista lo muestra junto a la licencia.

| WebP conservado | Página de Commons cotejada | Autor / licencia en ficha y Commons | Pie compatible |
| --- | --- | --- | --- |
| `ab8ec3a93d` | [Grand-Place](https://commons.wikimedia.org/wiki/File:Edificios_en_la_Grand-Place,_Bruselas,_B%C3%A9lgica,_2021-12-15,_DD_184-186_HDR.jpg) | Diego Delso · CC BY-SA 4.0 | Casas de los gremios |
| `856e589c33` | [Palais de la Nation](https://commons.wikimedia.org/wiki/File:Palais_de_la_Nation_(DSC01812).jpg) | Trougnouf (Benoit Brummer) · CC BY 4.0 | Parlamento belga |
| `627845ae04` | [Berlaymont](https://commons.wikimedia.org/wiki/File:Belgique_-_Bruxelles_-_Schuman_-_Berlaymont_-_01.jpg) | EmDee · CC BY-SA 4.0 | Edificio Berlaymont |
| `979a5f9b7e` | [Puerto de Zeebrugge](https://commons.wikimedia.org/wiki/File:Port_cranes_at_Zeebr%C3%BCgge%2C_Belgium_2.JPG) | Akinom · dominio público | Grúas del puerto |
| `65baa56253` | [Mont des Arts](https://commons.wikimedia.org/wiki/File:00_Bruxelles_-_Mont_des_Arts.jpg) | Jean-Pol GRANDMONT · CC BY 3.0 (entre dos licencias ofrecidas) | Vista de Bruselas |
| `8ad2fe4305` | [Basílica de Koekelberg](https://commons.wikimedia.org/wiki/File:Bruxelles_-_Basilique_Nationale_du_Sacr%C3%A9-C%C5%93ur_%C3%A0_Koekelberg_(5).jpg) | Fred Romero · CC BY 2.0 | Basílica de Bruselas |
| `2549ddf96a` | [Sinagoga de Bruselas](https://commons.wikimedia.org/wiki/File:De_Hoofdsynagoog_van_Brussel_(1874-1878)%2C_n.o.v._arch._D._de_Keyzer_-_interieur%2C_koor_-_355610_-_onroerenderfgoed.jpg) | Stemgée, Daan · CC BY 4.0 | Interior de la sinagoga |
| `03442627ed` | [Gran Mezquita](https://commons.wikimedia.org/wiki/File:Great_Mosque_of_Brussels.jpg) | William Murphy · CC BY-SA 2.0 | Mezquita de Bruselas |

Los WebP locales se repasaron visualmente en miniaturas, pero **no se cotejaron sus bytes con los originales remotos**; las licencias son las declaradas en esas páginas, no una garantía nueva del manuscrito. El SVG de bandera propuesto como foto no aporta una escena y no se importa.

## 8. Bloqueos y pruebas

**No está validada por completo:** faltan el original de la circular para fechar el diseño exactamente, la directriz primaria de 13:15, fechas de acceso por URL registradas de modo fiable y la revisión del usuario. La comparación de los ocho créditos y pies de Commons **no** homologa los manuscritos ni constituye un cotejo byte a byte de los WebP. La corrección prudente y texto apoyado por las fuentes abiertas se integran solo localmente; no se cambian Chepin, Brasil ni los P0. `npm run data:profiles` (249 fichas), `npm test` (2495/2495), `npm run build:pages`, auditoría de hashes y E2E focalizadas BE/TF (3/3) pasaron. Las vistas BE de escritorio ES y móvil EN se inspeccionaron: cabecera, bandera, enlaces y fotos cargan, sin desbordamiento horizontal; la suite E2E global pasó **911/911 en dos mitades (456 + 455)** sobre el sitio compilado, después de corregir una expectativa E2E antigua de TW contra la fuente del museo. Pasar pruebas no sustituye la revisión editorial y legal de BE.
