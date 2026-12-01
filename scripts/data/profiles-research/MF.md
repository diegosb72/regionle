# MF — San Martín (Francia): enseña nacional, símbolos de la colectividad y Sint Maarten

**Tanda:** Chepin T6. **Estado:** propuesta integrada **solo localmente**, **no aprobada ni publicada**. Se inspeccionó [MF-2.md](chepin-uploads/batch-02/MF-2.md); no se importaron sus párrafos, ni se atribuyen al agente sus visitas futuras (30-11-2026 frente al corte 15-11-2026).

## Fuentes y distinciones

| Referencia abierta | Sustenta | Límite |
| --- | --- | --- |
| [Ministerio francés de Ultramar: Saint-Martin](https://www.outre-mer.gouv.fr/territoires/saint-martin) | Parte francesa de la isla, islotes próximos, organización mediante consejo territorial desde **2007**, convivencia con Sint Maarten. | Su página no data una bandera particular de San Martín. |
| [Gobierno neerlandés: partes caribeñas del Reino](https://www.government.nl/themes/government-and-democracy/caribbean-parts-of-the-kingdom) | Sint Maarten pasó a ser **país autónomo del Reino** en 2010; no es una parte administrada directamente por los Países Bajos europeos. | No describe los símbolos de la colectividad francesa. |
| [FOTW: Saint-Martin](https://www.crwflags.com/fotw/flags/mf.html) | Tricolor como bandera nacional oficial que se muestra en el juego; enseñas locales con emblema/logotipo y división de la isla en 1648. | Su edición de septiembre de 2026 relata un **proceso en curso** de bandera territorial: no prueba su desenlace o adopción futura, por lo que el juego no incorpora un diseño no acreditado. Fuente secundaria para 1648. |
| [El Elíseo: tricolor francesa](https://www.elysee.fr/la-presidence/le-drapeau-francais) y [Constitución, arts. 2 y 72-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019241095/2026-04-25) | El diseño nacional fue fijado en **1794** y la Constitución distingue el emblema del Estado de la organización de ultramar. | Ni **1794** ni el cambio administrativo de **2007** son fecha de adopción de una bandera local nueva. El artículo 2 se comprueba aparte en [Légifrance](https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000006527453/). |

**Decisión:** dos párrafos originales ES/EN en `profiles-editorial.json`, con fuentes de la presentación. Se mantiene `flag.of: "FR"` y la explicación de la tricolor ya heredada de la ficha de Francia; escribir de nuevo el significado de cada franja duplicaría el contenido. `flag.adopted: "1794-02-15"` y 2:3 corresponden a **Francia**, no al año 2007 ni a Sint Maarten. Se añaden fuentes territoriales explícitas a la historia original de 1648/2007 en `profiles-history.json`; no se inventan nuevas ilustraciones de bandera. El borrador [MF-2.md](chepin-uploads/batch-02/MF-2.md) llamaba «introducción propia» a la entradilla aún extraída de Wikipedia y decía que no hay bandera «propia» sin matizar los símbolos de uso local; sus referencias terciarias no sustituyen estos contrastes.

## Fotografías conservadas: tres

Se abrieron las páginas de los **tres** archivos en Commons y se inspeccionó la copia local de la cabecera. Los dos WebP de release coincidían con su SHA-256 fijado en `scripts/data/release-gallery.json` antes de esta edición; la cabecera no está en ese manifiesto. **No se comparó ningún JPEG original con WebP derivado.**

| Archivo de Commons | Sujeto, autor y licencia indicados | Decisión |
| --- | --- | --- |
| [Marigot, Saint Martin (51332436871).jpg](https://commons.wikimedia.org/wiki/File:Marigot%2C_Saint_Martin_(51332436871).jpg) — cabecera | Puerto de Marigot con colina de Fort Louis al fondo; Larry Syverson, CC BY-SA 2.0 (revisión Flickr en Commons). | Pie de puerto mantenido. La descripción de Commons atribuye erróneamente una orden de construcción a Luis XVI en 1767: **no se repite** ese dato ni se fecha el fuerte. |
| [Grand Case-Catholic Church-St-Martin-France.jpg](https://commons.wikimedia.org/wiki/File:Grand_Case-Catholic_Church-St-Martin-France.jpg) | Iglesia católica de Grand Case; Gilbert Bochenek, CC BY-SA 3.0. | Se conserva el nombre del templo usado por la ficha. |
| [Air Caraïbes ATR 72-500 (F-OIJK) at L'Espérance Airport.jpg](https://commons.wikimedia.org/wiki/File:Air_Cara%C3%AFbes_ATR_72-500_(F-OIJK)_at_L'Esp%C3%A9rance_Airport.jpg) | Avión ATR de Air Caraïbes en Grand Case-L'Espérance; Maxime ✈, CC BY-SA 2.0 (revisión Flickr en Commons). | Pie general del aeropuerto conservado. |

**Por resolver antes de aprobar:** verificar el resultado del proceso territorial de 2026 y sus eventuales instrumentos/dibujo con licencia si se pretende cambiar la bandera mostrada, cotejar los originales Commons y las atribuciones de derivados y obtener revisión editorial humana. La [suite amplia de fichas](../../../ESTADO-249-FICHAS.md) pasó **108/108 en serie**; el intento paralelo anterior no concluyó limpiamente. Ninguna cronología de la bandera francesa se presenta como una adopción particular de San Martín.
