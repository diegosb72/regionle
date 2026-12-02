# Revisión conjunta de Chepin T4–T7 · cuatro lotes

**Nota posterior (15-11-2026):** a petición del usuario se usaron los manuscritos pertinentes **solo para cubrir textos faltantes como borradores locales**, sin aprobación editorial ni importación de sus fotos, fechas o cronologías. Los errores conocidos de YT, ZA, NC, TN, LR y AS no reemplazaron las correcciones selectivas ya publicadas en la capa local; la nueva cobertura se describe en [ESTADO-249-FICHAS.md](../../../../ESTADO-249-FICHAS.md). El dictamen y los recuentos que siguen reflejan **la revisión de entrada anterior**.

**Dictamen de entrada: inventario completo, integración NO aprobada.** Se recibieron 76 Markdown en cuatro entregas físicas (`20 + 20 + 20 + 16`): **68 expedientes** de Chepin, exactamente **17 por cada tanda T4–T7**, y ocho guías (`README`/`TEMPLATE`). No falta ni se repite ningún código del reparto en `scripts/data/profiles-completion-batches.json`. Cada adjunto se archivó con su nombre, se cotejó byte a byte con la copia recibida y se verificaron **76/76 SHA-256 locales**. Eso acredita la copia, **no** los hechos ni la procedencia externa. Los originales no se han corregido, aplicado ni enviado. **Actualización posterior al inventario:** se prepararon **solo en local** correcciones independientes para `NC`, `NF`, `TN`, `YT`, `ZA`, `LR` y `AS`, sin importar sus `-2.md`; no están aprobadas ni publicadas. Véanse las capas fuente y las revisiones específicas de [LR](../LR.md), [NF](../NF.md) y [AS](../AS.md). El inventario de entrada y las copias originales conservan su alcance propio.

## Alcance y límites de la revisión

- Leídos los encabezados, descripción de la bandera del juego, tabla de fuentes, estatus/fecha, hitos y compromisos editoriales de **los 68** expedientes. Comparados sus códigos y adopciones explícitas con `public/data/profiles/*.json`, `flag.of` y los SVG locales pertinentes. La [matriz al final](#matriz-de-los-68-expedientes) da el inventario por expediente y los avisos **mecánicos**, no una aprobación histórica.
- Las 68 fichas tienen apartados 1–8; sus §2 enumeran **234 URL HTTPS** (escritura válida, no apertura certificada). Los §6 proponen **142 referencias a 107 URL de archivos Commons**. Se consultó **la API de Commons en seis grupos** (con redirecciones y `LicenseShortName`; las consultas se pueden reconstruir con `node scripts/data/research-tools/chepin-audit.mjs --commons-api-urls`). Las 107 URL resolvieron a un archivo y **las etiquetas de licencia de las 142 filas concuerdan con ese metadato abreviado**: 126 «Public domain», seis CC0 y diez CC BY-SA (2.5/3.0/4.0). Esto **no verifica** identidad visual de cada variante, fechas de uso, autores/atribuciones exigibles ni condiciones de reutilización fuera de ese campo API. Ya se han localizado imágenes anacrónicas o de otro tipo pese a que sus URL existen.
- Abiertas y contrastadas fuentes **puntuales** sobre YT, ZA, NC, LR, TN, AS y FJ, además de los expedientes y guías. **No se han abierto ni cotejado una a una las 234 URL de §2**, ni probado todas sus afirmaciones; no se han certificado los textos ES/EN de los 68 como equivalentes. Las **412 fotos** de las galerías existentes se contaron en el JSON local; **este inventario** no revalidó sus bytes, pies, autoría ni licencias. La revisión parcial posterior de las galerías de `NC`, `NF`, `TN`, `YT`, `ZA`, `LR` y `AS` tampoco certifica las 412 ni compara todas sus miniaturas con originales de Commons. Los expedientes no proponen reemplazarlas.
- La fecha de referencia fijada para esta revisión es **15-11-2026**. Todas las 234 filas §2 declaran consultas **29-11-2026 (132)** o **30-11-2026 (102)**, posteriores a esa referencia. No se trasladan como accesos reales; incluso fuera del problema temporal, una fecha escrita no demuestra la apertura ni el alcance de cada fuente. No modificar los adjuntos originales para «arreglar» ese registro.

## Bloqueos de contenido con evidencia directa

| Prioridad | Expediente | Hallazgo y contraste | Acción antes de cualquier integración |
| --- | --- | --- | --- |
| **P0** | [YT](batch-04/YT-2.md), T5 | El código `YT` es **Mayotte** en el juego (`flag.of: FR`, `yt.svg` tricolor); el manuscrito y el README T5 lo llaman **Yibuti/Djibouti**, describen su independencia y bandera de 1977, y enlazan en §6 una ilustración de **Mayotte** que Commons redirige a «[Flag of Mayotte (unofficial)](https://commons.wikimedia.org/wiki/File:Flag_of_Mayotte.svg)». Ni siquiera describe bien a Yibuti: su bandera tiene banda **azul y verde y triángulo blanco**, no dos bandas azules y otra blanca [1](https://www.worldatlas.com/flags/djibouti). | **Rehacer íntegramente** YT para Mayotte; no copiar ese texto ni esa cronología a YT o DJ. Conservar el SVG/`flag.of` actual hasta un cotejo específico. |
| **P0** | [ZA](batch-04/ZA-2.md), T5 | §3/§5 dibujan «seis franjas horizontales», una **barra verde inferior** y omiten el **triángulo negro**. Atribuyen el diseño a «Pida» y asignan a cada color significados universales. La comunicación gubernamental sudafricana describe la **Y verde central**, con azul abajo, acredita a **Fred Brownell** y señala que **no existe significado universal de los colores** [2](https://www.sanews.gov.za/south-africa/our-flag-our-national-pride). | Reescribir la descripción ES/EN, autoría y simbolismo según fuente gubernamental; comparar con `za.svg`. No salvar por mera corrección de estilo. |
| **P0** | [NC](batch-03/NC-2.md), T7 | Asegura que la canaca y la francesa son **«dos banderas oficiales»** y que la canaca fue «adoptada oficialmente» en 2010. El Gobierno francés respondió en 2025 que el voto de 2010 es **no vinculante**, el signo identitario de bandera no se ha adoptado por ley y la **tricolor es el único emblema oficial**, aunque muchas instituciones izan además la del FLNKS [5](https://questions.assemblee-nationale.fr/q17/17-3732QE.htm). El juego sí dibuja la canaca (`nc.svg`): imagen mostrada ≠ estatus jurídico. | Distinguir con cuidado uso conjunto, emblema FLNKS, posición estatal y dibujo del juego. No sustituir el SVG ni declarar cooficialidad legal sin fundamento. |
| **P0** | [TN](batch-03/TN-2.md), T5 | §6 fecha el artículo constitucional el **31-06-1959**, día inexistente. El texto de la Constitución promulgada el **1-06-1959**, art. 4, está disponible en el Ministerio de Justicia [1](https://www.justice.gov.tn/fileadmin/medias/ministere/musee/repertoire_musee/Constitution_de_la_republique_tunisiennefr.pdf). §2 atribuye a World Atlas «adopción 30-09-1956», pero la página abierta afirma **20-10-1827** en su cabecera y **1831** en su historia, **no** respalda esa fecha; esa página secundaria también discrepa consigo misma [1](https://www.worldatlas.com/flags/tunisia). | Eliminar fecha imposible y no sustituirla por otra adopción supuestamente cierta: separar primera enseña, independencia, definición constitucional y forma moderna con fuente primaria de cada hito. |

## Incidencias adicionales y guías

- **Fechas no resueltas:** [LR](batch-02/LR-2.md) fija 26-07-1847 para la bandera, mientras el JSON anterior al cotejo consignaba 24-08-1847; **ahora se deja solo 1847**. La [proclamación liberiana](https://www.mofa.gov.lr/media/press-releases/president-boakai-declares-saturday-august-24-2024-national-flag-day-calls) cita la ley de 1915 que estableció el **24 de agosto** como fiesta anual; [de Graaf](https://fiav.org/wp-content/uploads/2021/03/ICV02-19.pdf) relata el izado de 1847. Separar independencia, primer izado y fecha de adopción normativa (original sin cotejar; [revisión LR](../LR.md)). [AS](batch-01/AS-2.md) propone 24 o 27-04-1960; la ficha anterior daba **17-04-1960** y una entradilla ES decía **24**. [El Congreso](https://www.govinfo.gov/content/pkg/CDOC-108hdoc97/html/CDOC-108hdoc97.htm) atestigua solo **1960**; [la oficina de la representante territorial](https://radewagen.house.gov/media-center/press-releases/amata-requests-presidential-proclamation-honor-american-samoa-flag-day) fecha adopción e izado el **17**, frente al izado del **27** según [FOTW](https://www.crwflags.com/fotw/flags/as.html). La ficha local consigna **solo el año** y distingue el feriado del 17-04-1900 del primer izado de la enseña propia. Falta documento coetáneo para elegir día: [revisión AS](../AS.md). Las dudas declaradas en [MS](batch-02/MS-2.md), [UY](batch-04/UY-2.md) y [ST](batch-03/ST-2.md) no se convierten en fechas «seguras» por el «no faltan fuentes» de §8. [SC](batch-03/SC-2.md) dice «conservar» aunque el JSON local combina `flag.adopted: 1996-06-18` con una entradilla EN que afirma **08-01-1996**; la guía T5 llama a esta última «fecha del juego» sin distinguir campos.
- **NF — fechas de actos distintos:** el [Registro Federal](https://www.legislation.gov.au/C2015Q00187/asmade/text) anota **17-01-1980** para la entrada en vigor de la ley que declara la bandera; los [folletos gubernamentales](https://www.pmc.gov.au/resources/australian-symbols-booklet/state-and-territory-symbols/symbols-norfolk-island) emplean **11-01-1980** para proclamación o adopción. La ficha local da **solo 1980** en «adoptada» y explica ambas fechas. El aviso original de la *Gazette* y el acta de supuesta aprobación del diseño en junio de 1979 siguen sin cotejar; véase la [revisión NF](../NF.md). La fila mecánica de la matriz indica que el día del manuscrito no se valida **como fecha inequívoca de adopción**, no niega la fecha comprobada de vigencia legal.
- **La ilustración no demuestra el periodo o la clase de bandera:** [FJ](batch-01/FJ-2.md) coloca la **bandera vigente** en la fila «propuesta de cambio rechazada 2013–2016»; el Ministerio de Exteriores confirma que la enseña de 1970 **siguió sin cambios** [1](https://www.foreignaffairs.gov.fj/fiji-embassy-in-brussels-belgium/fiji-flag/). [GT](batch-02/GT-2.md) pone el SVG actual con **escudo** en la fila 17-08-1871 pese a fechar ese escudo en **18-11-1871**. [PY](batch-03/PY-2.md) usa el **mismo** SVG moderno en 1842 y 2013 aunque relata una modificación de 2013; [GS](batch-02/GS-2.md) muestra el SVG de su pabellón actual en **1985** aunque el propio texto lo fecha en **1999**. [KI](batch-02/KI-2.md) y [TC](batch-03/TC-2.md) enlazan **escudos** en filas de §6: no son dibujos de una bandera de esa etapa. La existencia y licencia de estos archivos no acreditan su aplicación histórica.
- **Guías contradictorias:** el [README T6](batch-04/chepin-T6_README.md) llama **Blue Ensign** a [SX](batch-03/SX-2.md); el `sx.svg` es rojo/azul con triángulo blanco y escudo, **no** el pabellón azul británico con Union Jack (sí se aplica a MS/TC). [T6](batch-04/chepin-T6_README.md) y [T7](batch-04/chepin-T7_README.md) describen imágenes §6 como «pendiente, a no insertar» y luego aseguran que están «ya incluidas y verificadas». [T4](batch-04/chepin-T4_README.md) dice que todas las imágenes son dominio público/CC0, pero [CO](batch-01/CO-2.md) y [LS](batch-02/LS-2.md) **etiquetan correctamente** al menos una CC BY-SA 3.0 cada uno; la API lo confirma. Las diez referencias CC BY-SA exigen su atribución y condiciones, no tratarlas como PD.
- **Avisos de revisión individual, sin equipararlos a falsedad ya probada:** [CO](batch-01/CO-2.md) ilustra «20-08-1815» con `Flag_of_Gran_Colombia.svg` y requiere una fuente histórica que vincule esa imagen exacta al año; [US](batch-04/US-2.md) atribuye valores a todos los colores con portales comerciales y no acredita que sean intención oficial; otros casos requieren la misma distinción entre simbolismo popular y diseño documentado. Las guías y §8 afirman «fuentes que abren» sin acta de accesos individual.

## Indicadores transversales (no puntuaciones de calidad)

Los **68** dicen «conservar» la historia en §4, «no añadir fotos» en §7 y «no faltan fuentes/derechos/traducción» en §8 pese a las incidencias anteriores. **50/68** citan al menos una página de Wikipedia, Wikiwand, Grokipedia o Fandom en §2; **siete** usan Grokipedia (AS, KI, MF, ML, PA, PF, SR). Solo **una** URL §2 tiene un dominio gubernamental `.gov.*` (FJ), aunque el dominio por sí solo tampoco acredita cada frase. **46/68** repiten el encabezado erróneo «Fotos existentes y candidatas, solo si aportan nada». Las cuatro plantillas son **idénticas byte a byte**: su presencia no significa cuatro verificaciones independientes. Existen puntos aprovechables (estructura completa y, por ejemplo, enseñas prestadas de Francia en GF/GP/MF/WF y de Australia en HM bien identificadas como tales), pero eso **no habilita copiar textos sin cotejo**.

## Decisión y continuación

1. **No integrar ni reemplazar en bloque** ningún `-2.md`; los borradores YT/ZA/NC/TN/LR/NF/AS siguen bloqueados como fuente de importación. Las correcciones independientes preparadas en local para esos siete códigos no son una aprobación de los borradores. Las cinco P0 Sigma cotejadas siguen independientes.
2. Pedir una revisión corregida **por código**: fuente primaria u obra especializada con apartado para estatus/adopción, afirmación ES/EN rastreable, periodo/tipo de cada ilustración, URL de archivo y autor/licencia real. Anotar las fechas de consulta **solo tras accesos documentados**, sin editar retrospectivamente las copias del usuario.
3. Para los demás expedientes, seguir con el cotejo de las **234 URL** y de las **412 fotos** existentes si se van a declarar verificadas. Preparar integraciones solo por código, preservando datos/fotos y mostrando diferencias y vista previa; **no enviar ni publicar** sin el visto bueno del usuario y la validación correspondiente. El inventario inicial no modificó `public/data/profiles/` ni `docs/data/profiles/`; pasadas selectivas **posteriores** regeneraron esas carpetas en local para siete códigos. Los SVG del juego no se cambiaron.

## Matriz de los 68 expedientes

En esta matriz «—» significa **sin alerta detectada por el comprobador local**, **NO** «fuente abierta», «fecha validada» ni «ficha aprobada». «Día propuesto sin corroborar» indica que el borrador ofrece una fecha completa y la ficha local da solo el año o deja el campo vacío; **no** implica que ese día se haya probado o refutado. Las incidencias de lectura y contraste están en las tablas anteriores. Ninguna fila tiene aprobación editorial. El comando `node scripts/data/research-tools/chepin-audit.mjs --matrix` reproduce la matriz con los datos locales actuales.

| Tanda | Código | Archivo original | URL §2 | Commons §6 | Observación local (no es validación histórica) |
| --- | --- | --- | ---: | ---: | --- |
| T4 | AO | [batch-01/AO-2.md](batch-01/AO-2.md) | 4 | 1 | — |
| T4 | BW | [batch-01/BW-2.md](batch-01/BW-2.md) | 4 | 1 | — |
| T4 | CF | [batch-01/CF-2.md](batch-01/CF-2.md) | 4 | 2 | — |
| T4 | CG | [batch-01/CG-2.md](batch-01/CG-2.md) | 4 | 3 | — |
| T4 | CI | [batch-01/CI-2.md](batch-01/CI-2.md) | 4 | 2 | — |
| T4 | EG | [batch-01/EG-2.md](batch-01/EG-2.md) | 4 | 2 | — |
| T4 | ET | [batch-01/ET-2.md](batch-01/ET-2.md) | 4 | 3 | — |
| T4 | GM | [batch-01/GM-2.md](batch-01/GM-2.md) | 4 | 2 | — |
| T4 | GN | [batch-02/GN-2.md](batch-02/GN-2.md) | 4 | 1 | — |
| T4 | GW | [batch-02/GW-2.md](batch-02/GW-2.md) | 4 | 3 | día propuesto sin corroborar: 24-09-1973 / 1973 |
| T4 | KE | [batch-02/KE-2.md](batch-02/KE-2.md) | 4 | 1 | — |
| T4 | LR | [batch-02/LR-2.md](batch-02/LR-2.md) | 4 | 1 | día propuesto sin corroborar: 26-07-1847 / 1847 |
| T4 | LS | [batch-02/LS-2.md](batch-02/LS-2.md) | 4 | 3 | — |
| T4 | LY | [batch-02/LY-2.md](batch-02/LY-2.md) | 4 | 4 | — |
| T4 | MG | [batch-02/MG-2.md](batch-02/MG-2.md) | 4 | 2 | — |
| T4 | ML | [batch-02/ML-2.md](batch-02/ML-2.md) | 4 | 3 | Grokipedia |
| T4 | MR | [batch-02/MR-2.md](batch-02/MR-2.md) | 4 | 4 | — |
| T5 | BB | [batch-01/BB-2.md](batch-01/BB-2.md) | 4 | 1 | — |
| T5 | BM | [batch-01/BM-2.md](batch-01/BM-2.md) | 3 | 1 | — |
| T5 | CL | [batch-01/CL-2.md](batch-01/CL-2.md) | 4 | 1 | — |
| T5 | CO | [batch-01/CO-2.md](batch-01/CO-2.md) | 3 | 2 | — |
| T5 | CR | [batch-01/CR-2.md](batch-01/CR-2.md) | 3 | 1 | — |
| T5 | CU | [batch-01/CU-2.md](batch-01/CU-2.md) | 3 | 2 | — |
| T5 | MW | [batch-03/MW-2.md](batch-03/MW-2.md) | 4 | 3 | — |
| T5 | NA | [batch-03/NA-2.md](batch-03/NA-2.md) | 4 | 1 | — |
| T5 | SC | [batch-03/SC-2.md](batch-03/SC-2.md) | 4 | 3 | — |
| T5 | SD | [batch-03/SD-2.md](batch-03/SD-2.md) | 4 | 2 | — |
| T5 | SL | [batch-03/SL-2.md](batch-03/SL-2.md) | 4 | 2 | — |
| T5 | SN | [batch-03/SN-2.md](batch-03/SN-2.md) | 4 | 2 | — |
| T5 | SS | [batch-03/SS-2.md](batch-03/SS-2.md) | 4 | 2 | — |
| T5 | ST | [batch-03/ST-2.md](batch-03/ST-2.md) | 4 | 1 | día propuesto sin corroborar: 12-07-1975 / sin fecha |
| T5 | TN | [batch-03/TN-2.md](batch-03/TN-2.md) | 4 | 2 | fecha imposible: 31-06-1959; día propuesto sin corroborar: 30-09-1956 / sin fecha |
| T5 | YT | [batch-04/YT-2.md](batch-04/YT-2.md) | 4 | 1 | adopción §5 / local: 27-06-1977 / 1794-02-15 |
| T5 | ZA | [batch-04/ZA-2.md](batch-04/ZA-2.md) | 4 | 1 | — |
| T6 | DM | [batch-01/DM-2.md](batch-01/DM-2.md) | 3 | 4 | — |
| T6 | EC | [batch-01/EC-2.md](batch-01/EC-2.md) | 3 | 4 | — |
| T6 | GD | [batch-01/GD-2.md](batch-01/GD-2.md) | 3 | 2 | — |
| T6 | GF | [batch-01/GF-2.md](batch-01/GF-2.md) | 3 | 2 | — |
| T6 | GP | [batch-02/GP-2.md](batch-02/GP-2.md) | 3 | 2 | — |
| T6 | GT | [batch-02/GT-2.md](batch-02/GT-2.md) | 3 | 3 | — |
| T6 | GY | [batch-02/GY-2.md](batch-02/GY-2.md) | 3 | 1 | — |
| T6 | LC | [batch-02/LC-2.md](batch-02/LC-2.md) | 3 | 2 | — |
| T6 | MF | [batch-02/MF-2.md](batch-02/MF-2.md) | 3 | 2 | Grokipedia |
| T6 | MQ | [batch-02/MQ-2.md](batch-02/MQ-2.md) | 3 | 2 | — |
| T6 | MS | [batch-02/MS-2.md](batch-02/MS-2.md) | 3 | 2 | — |
| T6 | PA | [batch-03/PA-2.md](batch-03/PA-2.md) | 3 | 2 | Grokipedia |
| T6 | PR | [batch-03/PR-2.md](batch-03/PR-2.md) | 3 | 3 | — |
| T6 | PY | [batch-03/PY-2.md](batch-03/PY-2.md) | 3 | 4 | — |
| T6 | SR | [batch-03/SR-2.md](batch-03/SR-2.md) | 3 | 2 | Grokipedia |
| T6 | SX | [batch-03/SX-2.md](batch-03/SX-2.md) | 3 | 2 | — |
| T6 | TC | [batch-03/TC-2.md](batch-03/TC-2.md) | 3 | 3 | — |
| T7 | AS | [batch-01/AS-2.md](batch-01/AS-2.md) | 3 | 1 | día propuesto sin corroborar: 24-04-1960 / 1960; Grokipedia |
| T7 | FJ | [batch-01/FJ-2.md](batch-01/FJ-2.md) | 3 | 3 | — |
| T7 | GS | [batch-02/GS-2.md](batch-02/GS-2.md) | 3 | 3 | — |
| T7 | HM | [batch-02/HM-2.md](batch-02/HM-2.md) | 3 | 2 | — |
| T7 | KI | [batch-02/KI-2.md](batch-02/KI-2.md) | 3 | 2 | Grokipedia |
| T7 | MH | [batch-02/MH-2.md](batch-02/MH-2.md) | 3 | 2 | — |
| T7 | NC | [batch-03/NC-2.md](batch-03/NC-2.md) | 3 | 2 | — |
| T7 | NF | [batch-03/NF-2.md](batch-03/NF-2.md) | 3 | 2 | día propuesto sin corroborar: 17-01-1980 / 1980 |
| T7 | PF | [batch-03/PF-2.md](batch-03/PF-2.md) | 3 | 1 | Grokipedia |
| T7 | PW | [batch-03/PW-2.md](batch-03/PW-2.md) | 3 | 2 | — |
| T7 | SB | [batch-03/SB-2.md](batch-03/SB-2.md) | 3 | 2 | — |
| T7 | TO | [batch-04/TO-2.md](batch-04/TO-2.md) | 3 | 2 | — |
| T7 | TT | [batch-04/TT-2.md](batch-04/TT-2.md) | 3 | 1 | — |
| T7 | US | [batch-04/US-2.md](batch-04/US-2.md) | 3 | 2 | — |
| T7 | UY | [batch-04/UY-2.md](batch-04/UY-2.md) | 3 | 3 | — |
| T7 | VI | [batch-04/VI-2.md](batch-04/VI-2.md) | 3 | 2 | — |
| T7 | WF | [batch-04/WF-2.md](batch-04/WF-2.md) | 3 | 2 | — |
