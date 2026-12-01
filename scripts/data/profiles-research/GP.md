# GP — Guadalupe: distinguir la tricolor de las enseñas locales

**Tanda:** Chepin T6. **Estado:** propuesta integrada solo en la rama local, **no aprobada ni publicada**. Se contrastó [GP-2.md](chepin-uploads/batch-02/GP-2.md) con la ficha, pero no se importaron sus párrafos ni sus accesos declarados con fecha posterior al corte editorial 15-11-2026.

## Contraste y decisión

La ficha ya tenía `flag.of: "FR"`, historia territorial ES/EN, dos hitos textuales de la tricolor y explicación/simbolismo **heredados de Francia**. Lo que faltaba era sustituir una presentación de Wikipedia por prosa propia y fuentes que distingan **esta región** de **la bandera nacional que muestra el juego**. `flag.adopted: "1794-02-15"` y `flag.ratio: "2:3"` describen la tricolor de Francia; no se ha identificado un acto local de adopción en ese día.

| Fuente abierta | Qué acredita | Límite |
| --- | --- | --- |
| [Ministerio francés de Ultramar: Guadeloupe](https://www.outre-mer.gouv.fr/territoires/guadeloupe) | Archipiélago de las Antillas Menores, islas principales Basse-Terre y Grande-Terre y otras islas habitadas; organización de departamento y región de ultramar. | La página incluye apartados y cifras contextuales con antigüedad: la presentación no incorpora números demográficos ni fechas no contrastadas. |
| [FOTW: Guadeloupe](https://www.crwflags.com/fotw/flags/gp.html) | Identifica la tricolor como enseña nacional, documenta emblemas de la región y el departamento y otros paños usados en deporte y cultura. | No equipara las enseñas de uso local a una bandera nacional ni acredita fechas de creación de cada diseño como adopción nacional. |
| [El Elíseo: tricolor](https://www.elysee.fr/la-presidence/le-drapeau-francais) y [Constitución, art. 2](https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000006527453/) | Orden azul-blanco-rojo fijado en **1794**, reconocimiento constitucional de la bandera nacional. | Hablan de Francia, no de la adopción de un paño propio de Guadalupe. |

Se escribieron **dos párrafos bilingües originales** para `profiles-editorial.json`, con las referencias de geografía/estatus y de enseñas locales en `sources.about`. No se copiaron los párrafos de [GP-2.md](chepin-uploads/batch-02/GP-2.md): en particular, una de sus fuentes titulada como «Guadeloupe» dirige a una página sobre **Guayana Francesa**, así que no sustenta el texto. Tampoco se repite su tesis «no tiene bandera propia»: hay símbolos territoriales y de uso cultural aunque el juego represente la tricolor **nacional**. Historia, cronología y explicación francesa compartida se conservan sin inventar nuevos hitos visuales.

## Las ocho fotos conservadas

Se examinaron las ocho fichas de archivo de Commons para el título, descripción, autor y licencia. Las siete fotos de la release tenían SHA-256 local coincidente con `scripts/data/release-gallery.json` antes de editar los pies; la cabecera no está en ese manifiesto. **No se cotejaron los JPEG originales de Commons con los WebP locales.**

| Archivo Commons (cabecera primero) | Metadatos y sujeto declarados | Decisión |
| --- | --- | --- |
| [Guadeloupe Iles de la PetiteTerre 1.jpg](https://commons.wikimedia.org/wiki/File:Guadeloupe_Iles_de_la_PetiteTerre_1.jpg) | Islas de Petite-Terre; Gilaime, CC BY-SA 3.0. | Cabecera conservada. |
| [Panorama Chutes du Carbet.jpg](https://commons.wikimedia.org/wiki/File:Panorama_Chutes_du_Carbet.jpg) | Bosque desde el sendero hacia las cascadas; Kouakou ph, CC BY-SA 4.0. | Se conserva: no afirma que las cascadas estén dentro del encuadre. |
| [Plage de la Grande Anse à Deshaies 2.jpg](https://commons.wikimedia.org/wiki/File:Plage_de_la_Grande_Anse_%C3%A0_Deshaies_2.jpg) | Playa de Grande Anse, Deshaies; ROLLAND POMARET, CC BY 2.0 verificada en Commons. | Se conserva. |
| [Sommet de la Soufrière.jpg](https://commons.wikimedia.org/wiki/File:Sommet_de_la_Soufri%C3%A8re.jpg) | Bocas y fumarolas en la cima, **no un cráter identificado inequívocamente**; Guilhem Pouxviel, CC BY-SA 4.0. | Se cambia el pie ES/EN de «cráter» a «fumarolas en la cima». |
| [Mairie de Goyave.jpg](https://commons.wikimedia.org/wiki/File:Mairie_de_Goyave.jpg) | Ayuntamiento de Goyave; Filo gèn', CC BY-SA 4.0 (entre varias opciones). | Se conserva. |
| [Caroline-6.jpg](https://commons.wikimedia.org/wiki/File:Caroline-6.jpg) | Playa Pompierre en Les Saintes vista desde batería Caroline; Les Saintes-résa.fr, CC BY-SA 3.0. | Pie general conservado. |
| [Cathédrale Notre - Dame de Guadeloupe.jpg](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_Notre_-_Dame_de_Guadeloupe.jpg) | Catedral Notre-Dame-de-Guadeloupe; Filo gèn', CC BY-SA 4.0 (entre varias opciones). | Pie existente conservado. |
| [Marché de la Darse (épices).jpg](https://commons.wikimedia.org/wiki/File:March%C3%A9_de_la_Darse_(%C3%A9pices).jpg) | Especias en mercado de La Darse, Pointe-à-Pitre; Filo gèn', CC BY-SA 4.0 (entre varias opciones). | Pie existente conservado. |

**Límites pendientes:** cotejo de originales y licencias de derivados y aprobación humana de textos y pies antes de presentar la ficha como cerrada. La [suite amplia de fichas](../../../ESTADO-249-FICHAS.md) pasó **108/108 en serie** tras estos cambios; la pasada paralela anterior no concluyó limpiamente y las pruebas no aprueban contenido. No se han sustituido la cabecera, los WebP ni sus contenidos.
