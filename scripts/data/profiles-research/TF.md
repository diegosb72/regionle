# TF — Tierras Australes y Antárticas Francesas: discrepancia bloqueante

**Asignación:** Sigma T7. **Estado:** manuscrito [batch-11/TF.md](sigma-uploads/batch-11/TF.md) **sin integrar ni aprobar**; las capas y el dibujo existentes se preservan. Fecha de referencia: **15-11-2026**. El manuscrito dice que consultó sus fuentes el **29-11-2026**, una fecha futura para esta sesión; no se presenta como acceso acreditado.

## 1. Qué enseña realmente el juego

`public/data/profiles/TF.json` dice `flag.adopted: 2007-02-23`, **`flag.of` ausente**; sus `flag.text.es/en` describen un **emblema territorial en forma de pabellón**: campo azul, tricolor francesa en el cantón, monograma TAAF y cinco estrellas. `node_modules/flag-icons/flags/4x3/tf.svg` y `docs/flags/tf.svg` muestran ese paño azul, **no** el tricolor azul-blanco-rojo de `fr.svg`. La relación francesa se expresa mediante el cantón, no haciendo que el juego dibuje solo la bandera de Francia.

## 2. Fuentes cotejadas y límites

| Enlace | Resultado | Acceso individual |
| --- | --- | --- |
| https://taaf.fr/collectivites/presentation/ | Administración de las TAAF: territorio francés, cinco distritos y dependencia administrativa; no afirma que el icono `tf.svg` de este juego sea la bandera francesa. | No registrada |
| https://www.crwflags.com/fotw/flags/tf.html#fla | FOTW distingue visualmente **Francia** de **TAAF** y cita el arrêté n.º 2007-18 del 23-2-2007: arts. 1–2 hablan de un **emblema en forma de pabellón**, con letras TAAF y cinco estrellas; no fijan proporciones. Es una transcripción secundaria; no equivale a leer el texto promulgado. | No registrada |
| https://taaf.fr/content/uploads/2019/09/JO-33_1er-trim-2007.pdf | Se localizó y abrió el **boletín oficial territorial n.º 33**, publicado el **15-3-2007**. El extractor de este PDF devuelve caracteres ilegibles justamente en torno al arrêté de la p. 16: su texto **no quedó cotejado directamente** y se sigue atribuyendo a FOTW, no a una lectura de la norma. | No registrada |
| `node_modules/flag-icons/flags/4x3/tf.svg` y `public/data/profiles/TF.json` | Fuentes **locales** para qué dibujo y explicación muestra el juego; comprobación de contenido, no una prueba legal de estatus. | Auditoría local |

La fecha de referencia (**15-11-2026**) no acredita una fecha individual de acceso a estas URL. **Pendiente:** lectura legible de la p. 16 del boletín oficial, relación entre fecha de firma (23-2) y publicación (15-3), y comprobar si existe una aprobación ministerial adicional del emblema tras el decreto estatal de 2008. No llamar «bandera oficial de Francia dibujada por el juego» a ese SVG ni sustituirlo por `fr.svg`.

## 3. Texto ES/EN del borrador

El §3 tiene frases aprovechables sobre historia y geografía, pero atribuye el **paño que se dibuja en la ficha** al tricolor francés. En ES y EN debe distinguirse el emblema TAAF que ve el usuario, del emblema nacional que lleva en el cantón. El texto actual ya hace esa distinción; **no** copiar el párrafo recibido ni presentarlo como historia corregida.

## 4. Historia del territorio

Las capas existentes mencionan la ley de 1955, los cinco distritos y la ley de 2007. La fuente institucional de TAAF corrobora ese marco; no se ha hecho una auditoría completa de todas las frases o fechas de esta ficha.

## 5. Bandera y proporciones

El §1 recibido dice «la bandera de Francia» y el §5 dice «bandera de uso general = bandera de Francia», mientras la ficha muestra el **emblema territorial**. El decreto citado en FOTW usa *emblème*, no fija **2:3** ni convierte el gráfico 4:3 del juego en norma. Esa contradicción **bloquea** cualquier importación automática del §5, del hito y del `flag.of` que se pudiera derivar de él. El perfil local existente ya dice que 2:3 es habitual, no obligatorio.

## 6. Hitos e imágenes

El perfil actual tiene un hito textual de 2007 con las cinco estrellas y el cantón; no se añade un SVG histórico sin fuente, archivo y licencia cotejados. El tricolor francés no se introduce como si hubiera reemplazado a ese emblema el 23-2-2007.

## 7. Fotografías

Se abrieron **las siete páginas individuales de Commons** y se compararon título, autor, licencia y pie ES/EN con la ficha local; los siete metadatos concuerdan. Los WebP y créditos anteriores permanecen intactos. Las fotos se inspeccionaron como miniaturas y cargaron en la vista ES de escritorio y EN de móvil (una cabecera y seis en la galería); no se compararon byte por byte con los originales remotos.

| WebP conservado | Página de Commons cotejada | Autor / licencia en ficha y Commons | Pie compatible |
| --- | --- | --- | --- |
| `270696928b` | [Monte Ross](https://commons.wikimedia.org/wiki/File:Mont_Ross_-_Archipel_des_Kerguelen.jpg) | Cousin jf · CC BY-SA 4.0 | Ross, Kerguelen |
| `db364ec3cb` | [Pingüinos en la playa](https://commons.wikimedia.org/wiki/File:Vagues_et_manchots_%C3%A0_l'assaut_de_la_plage.jpg) | franek2 · CC BY-SA 3.0 | Pingüinos rey, Posesión |
| `6e7f24b9b6` | [Isla de Ámsterdam](https://commons.wikimedia.org/wiki/File:Amsterdam_vue_du_large_-_panoramio.jpg) | franek2 · CC BY-SA 3.0 | Ámsterdam desde el mar |
| `921d07fe15` | [Lago de las Sternes](https://commons.wikimedia.org/wiki/File:Le_lac_des_Sternes_(dans_le_fond%2C_Port_aux_Fran%C3%A7ais)_-_panoramio.jpg) | franek2 · CC BY-SA 3.0 | Lago en Kerguelen |
| `876c2dc8d9` | [Colonia Crozet](https://commons.wikimedia.org/wiki/File:2020-11_Crozet_Islands_-_King_Penguin_colony_07.jpg) | Antoine Lamielle · CC BY-SA 4.0 | Colonia de pingüinos rey |
| `4b11e656cf` | [Pingüino Crozet](https://commons.wikimedia.org/wiki/File:2020-11_Crozet_Islands_-_King_Penguin_11.jpg) | Antoine Lamielle · CC BY-SA 4.0 | Pingüino rey |
| `32e32972e0` | [Vista satelital de Kerguelen](https://commons.wikimedia.org/wiki/File:Kerguelen_Islands_satfoto.jpg) | NASA Earth Observatory · dominio público según la página | Islas desde satélite |

## 8. Decisión

**Bloqueado para integración editorial:** hay una discrepancia demostrable entre lo que Sigma afirma que enseña el juego y `tf.svg`. El boletín primario está accesible pero su pasaje relevante **no fue legible** con la herramienta; falta cotejarlo en forma fiable y resolver el alcance legal de la fecha. Las siete fotos sí tienen cotejo individual de **metadatos y pie**, pero eso no valida los demás hechos ni demuestra identidad de bytes. Mantener la ficha local previa y el manuscrito separado. La inspección de escritorio/móvil no mostró desbordamientos ni fotos rotas, la E2E focalizada pasó y la suite global de **911 E2E** pasó en dos mitades sobre la compilación local. Nada de eso aprueba el contenido legal de TF; no enviar, publicar ni fusionar a partir de este borrador.
