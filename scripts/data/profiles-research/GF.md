# GF — Guayana Francesa: tricolor nacional y símbolos territoriales

**Tanda:** Chepin T6. **Estado:** propuesta integrada solo localmente, **no aprobada ni publicada**. Se leyó [GF-2.md](chepin-uploads/batch-01/GF-2.md) para identificar posibles errores, **sin importar el manuscrito**. Sus fechas de visita futuras respecto del corte editorial del 15-11-2026 no se atribuyen a esta revisión.

## Alcance y fuentes contrastadas

Antes de esta corrección, la ficha tenía una introducción de Wikipedia, una historia territorial original y `flag.of: "FR"`. La explicación de la tricolor ES/EN, las partes y las fuentes **ya se heredan de FR**; escribir otra explicación aquí crearía una versión duplicada y potencialmente contradictoria. `flag.adopted: "1794-02-15"` y `flag.ratio: "2:3"` son atributos **de la bandera francesa**, no una adopción particular de Guayana ni una geometría promulgada por su colectividad.

| Fuente examinada | Aporta | Reserva |
| --- | --- | --- |
| [Ministerio de Ultramar: Guyane](https://www.outre-mer.gouv.fr/territoires/guyane) | Territorio entre Surinam y Brasil, selva amazónica, departamento desde 1946 y colectividad que reúne competencias de departamento y región. | Página ministerial de 2022; no usar sus proyecciones demográficas como cifras actuales. En un enlace de su texto aparece por error la prefectura de Guadalupe: no se reutiliza. |
| [FOTW: French Guiana](https://www.crwflags.com/fotw/flags/gf.html) | Separa tricolor **nacional** del paño verde/amarillo con estrella roja; señala su adopción por el antiguo consejo departamental en **2010** y la creación de la colectividad única en **2016**. | Fuente vexilológica secundaria; no se cotejó aquí el acta original. Registra cambios de uso posteriores, por lo que **no** cabe decir que Guayana «no tiene bandera propia». Sus menciones de días de enero difieren de otras reseñas: la presentación da solo el año. |
| [El Elíseo: historia de la tricolor](https://www.elysee.fr/la-presidence/le-drapeau-francais) y [Constitución francesa, art. 2](https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000006527453/) | Decreto nacional de **1794**; el artículo 2 reconoce la tricolor como emblema nacional. | No fechan un acto particular de adopción por Guayana; tampoco sustituyen la investigación sobre las enseñas locales. |

**Decisión editorial:** `profiles-editorial.json` añade dos párrafos originales por idioma y fuentes propias de la presentación; `flag.of`, su explicación compartida, la historia y los hitos textuales se conservan. El antiguo [GF-2.md](chepin-uploads/batch-01/GF-2.md) afirma categóricamente que el territorio «no tiene bandera propia»: se **rechaza** esa generalización por la evidencia del uso y la adopción de la enseña local. No se añade una bandera histórica al catálogo: ni el acto de 2010 ni un dibujo/archivo con licencia se han contrastado al nivel requerido para ilustrar un nuevo hito.

## Galería existente: ocho fotografías, sin sustituciones

Las ocho páginas de archivo se abrieron para verificar la descripción y los campos de autor/licencia de Commons. Esta comprobación de **metadatos publicados** no compara los JPEG originales con las copias locales WebP ni certifica por sí misma cada derivado. Los **7 WebP** de la release coincidían con los SHA-256 de `scripts/data/release-gallery.json` antes del cambio de texto; la **cabecera** procede de `profiles-heads.json` y no está en ese manifiesto.

| Archivo Commons existente | Qué acredita Commons y atribución declarada | Decisión |
| --- | --- | --- |
| [Cayenne av Général-de-Gaulle.jpg](https://commons.wikimedia.org/wiki/File:Cayenne_av_G%C3%A9n%C3%A9ral-de-Gaulle.jpg) — cabecera | Avenida en Cayena; Cayambe, CC BY-SA 3.0. | Pie genérico conservado. |
| [Panorama depuis l'île Royale.jpg](https://commons.wikimedia.org/wiki/File:Panorama_depuis_l'%C3%AEle_Royale.jpg) | Puerto de Île Royale e isla Saint-Joseph vistos desde Île Royale; Tylda, CC BY-SA 3.0. | Pie ES/EN precisado para nombrar punto de vista y objetos. |
| [Ile du Diable depuis île Royale.jpg](https://commons.wikimedia.org/wiki/File:Ile_du_Diable_depuis_%C3%AEle_Royale.jpg) | Isla del Diablo desde Île Royale; Cayambe, CC BY-SA 4.0. | Se conserva. |
| [Parc amazonien de Guyane, une balade à Saül.jpg](https://commons.wikimedia.org/wiki/File:Parc_amazonien_de_Guyane%2C_une_balade_%C3%A0_Sa%C3%BCl.jpg) | Excursión en Saül; Melanie Dinane, CC BY-SA 4.0. | Pie general del parque conservado; sin atribuir un punto exacto no documentado. |
| [Cayenne hôtel de ville 2013.jpg](https://commons.wikimedia.org/wiki/File:Cayenne_h%C3%B4tel_de_ville_2013.jpg) | Ayuntamiento de Cayena; Cayambe, CC BY-SA 3.0. | Se conserva. |
| [Ariane 5ES rolls out.jpg](https://commons.wikimedia.org/wiki/File:Ariane_5ES_rolls_out.jpg) | Ariane 5ES saliendo de edificio; Commons indica autor «DLR German Aerospace Center» y descripción «Credit: DLR/Thilo Kranz»; bloque de licencia CC BY 2.0 revisado desde Flickr. | Se precisa el sujeto y se añade **Thilo Kranz** al crédito. **Pendiente**: la descripción original menciona CC BY 3.0 mientras la licencia de Commons es CC BY 2.0; contrastar licencia/atribución con fuente primaria antes de aprobar. |
| [Pont depuis l' Oyapock.jpg](https://commons.wikimedia.org/wiki/File:Pont_depuis_l'_Oyapock.jpg) | Puente sobre el Oyapock, Loljules, CC BY-SA 3.0. | Se conserva; no inferir fecha de apertura de la fecha de foto. |
| [Cayenne (46853854301).jpg](https://commons.wikimedia.org/wiki/File:Cayenne_(46853854301).jpg) | Cayena, mike (Flickr), CC BY-SA 2.0 revisada por Commons. | Pie genérico conservado. |

**Pendiente para aprobación:** instrumento original del paño local si se va a fechar más que por año, cotejo de originales Commons frente a WebP (incluida cabecera fuera del manifiesto), resolución de la discrepancia de licencia/crédito DLR y revisión editorial humana. La [suite amplia de fichas](../../../ESTADO-249-FICHAS.md) pasó **108/108 en serie** tras esta propuesta; el intento paralelo anterior no terminó limpiamente y las pruebas no certifican fuentes ni derechos. La ficha no se presenta como cerrada ni avala las otras 248.
