# Correcciones a mano de las fichas de los países

`scripts/data/profiles-said.mjs` lee lo que dicen Wikidata y Wikipedia de cada país y de su bandera, y
`npm run data:profiles -- --review` enseña lo que ha leído y en qué no coinciden las fuentes. Lo que se
corrige a mano después de mirarlo va en `profiles-fixes.json`, por país; ningún programa escribe ese
archivo, así que una nueva pasada de «Traer datos» no deshace nada. Aquí queda por qué está cada cosa.

## Nombres

- **DK, NL**: la ficha de Wikipedia no da el nombre largo. Se pone el del Estado miembro de la ONU («Reino de
  Dinamarca», «Reino de los Países Bajos»).
- **HU, IE, TM**: la Wikipedia en español da «República de Hungría», «República de Irlanda» y «República de
  Turkmenistán»; el nombre oficial es solo «Hungría» (desde 2012), «Irlanda» y «Turkmenistán», como dice la
  Wikipedia en inglés.
- **NR**: la Wikipedia en inglés da «Republic of Naoero», que es el nombre en nauruano.
- **PS, SD, SO**: faltaba el nombre largo en español.
- **VN**: «Viet Nam» pasa a «Vietnam», que es como lo escribe el juego; y al nombre en vietnamita le faltaba
  un espacio.
- **LK**: el nombre en inglés venía cortado («Democratic Socialist Republic of»).
- **PA**: la ficha en español da solo «Panamá»; el nombre largo es «República de Panamá».
- **TF**: faltaban el nombre en inglés y el francés.
- **Nombre en su idioma**: sale del primer idioma oficial que dan las fuentes, y en estos no era el propio
  del país: **BY** (venía en ruso; se pone en bielorruso), **IE** (en inglés; en irlandés, «Éire»), **SZ** (en
  inglés; en suazi), **PH** (en inglés; en filipino), **BW** (en inglés; en setsuana), **LU** (en francés; en
  luxemburgués) y **NO** (no venía ninguno). De **HT** venía el nombre corto en criollo, «Ayiti»; se pone el
  largo. En los demás países con varios idiomas oficiales se deja el que viene.

## Lemas

Wikidata llama lema a muchos eslóganes de turismo («There's NOTHING like Australia»), así que el lema sale
de la ficha de la Wikipedia en español, con su traducción; la traducción al inglés, de la ficha en inglés
cuando cuenta el mismo lema.

- **Se quitan** (no son el lema del país): AU (no tiene lema oficial; «Advance Australia» lo fue del escudo
  antiguo), AW, AX, PW (eslóganes de turismo), AZ (un apodo: «Tierra de Fuego»), ER (es el nombre del país),
  ET y MD (son palabras del himno), MV (un nombre antiguo del Estado), UA (un saludo, no un lema oficial).
- **Se corrigen**: BM y NL (el lema es el latino «Quo Fata Ferunt» y el francés «Je maintiendrai»; la ficha
  daba su traducción), BI y MG (la ficha en español daba el lema anterior), HT (daba la versión en criollo
  como traducción), KH (le faltaba la última letra), MY (se pone en alfabeto latino, que es como se usa),
  NC (daba el lema de Francia), NF y NU (cortados), VN (una letra equivocada), FK y PN (faltaba el idioma),
  CU (la traducción inglesa decía más que el lema), BR (con sus mayúsculas, «Ordem e Progresso», como va
  escrito en la bandera y en el resto de su ficha).
- **Se añade** PA («Pro Mundi Beneficio»), que la ficha no traía.
- **Se añade la traducción al inglés** donde la ficha en inglés no la da o cuenta otro lema: AF, AL, AM, AO,
  CD, CG, DE, DJ, DO, DZ, GB, GQ, IN, IO, IQ, LT, MA, ME, MK, MZ, NE, NO, RE, RS, RW, SA, SE, SR, TN, TO, UZ,
  WS, YE.

## Himnos

- **ES, PT**: Wikidata no daba nombre al himno (ES) o no daba himno (PT).
- **CN, HK, MO, DZ, TM, MV, ZA**: el nombre venía mal escrito o en broma («national anthem of Mzansi»).
- **DE**: se dice cuál es («Das Lied der Deutschen», tercera estrofa).
- **MX**: Wikidata añade el «Toque de Bandera», que no es un himno.
- **IE**: en español venía «Himno nacional de Irlanda»; se pone su nombre, «Amhrán na bhFiann».

## Banderas

La fecha de adopción solo se da sola cuando Wikidata y una ficha de Wikipedia coinciden. Donde no coinciden
se toma el primer día que dan las dos fichas, y si tampoco, nada. Estos se han puesto a mano:

- **BG**: `changed` se reduce de **1990-11-27** a **`"1990"`**. [Britannica](https://www.britannica.com/topic/flag-of-Bulgaria) atribuye al 27 de noviembre la restitución de la tricolor sin escudo; la [Constitución de 1971 modificada](https://www.parliament.bg/bg/19) consigna en cambio la *Gaceta* del **7 de diciembre** para el artículo de la bandera. No presentar publicación y restitución como un mismo acto. La [ley de 1998](https://www.parliament.bg/bg/21), art. 15 y anexo 2, regló las franjas y la proporción 3:5; no fue la primera adopción de la tricolor. La imagen de 1947 es **posible**, no oficial acreditada: véanse [FOTW](https://www.crwflags.com/fotw/flags/bg_1946.html) y el [expediente BG](profiles-research/BG.md).
- **CH**: `adopted` pasa de **1889-12-12** a **`"1848"`**. [Exteriores suizos](https://www.aboutswitzerland.eda.admin.ch/en/swiss-flag) distingue cruz militar, enseña común de 1840 y adopción federal de 1848. Según la [Cancillería](https://www.bk.admin.ch/de/grundlagen), la decisión de 1889 detalló la cruz **en el escudo**, no adoptó por primera vez la bandera. La [ley vigente](https://www.fedlex.admin.ch/eli/cc/2015/613/en) separa signo, escudo triangular y bandera cuadrada. No fijar el día de 1889 al resumirlo: dos fuentes federales discrepan. Véase [CH](profiles-research/CH.md).
- **FI**: `adopted` pasa de **1918-05-29** a **`"1918"`**. El [Ministerio del Interior](https://intermin.fi/en/flag-and-arms/about-the-flag/history-of-the-flag) sitúa la aprobación parlamentaria el **28 de mayo** y la expedición de la ley dos días después; su [crónica del centenario](https://intermin.fi/en/-/suomen-lippu-tayttaa-sata-vuotta) distingue además la aprobación/firma del proyecto el **29 de mayo**. Esos actos no tienen el mismo significado; no adjudicar uno de sus días a «Adoptada» sin cotejar el texto y la vigencia de la norma. La ley de 1978 no creó otra cruz. Véase [FI](profiles-research/FI.md).
- **IT**: `adopted` corrige **1946-06-18** a **`"1946-06-19"`**, fecha del **decreto provisional n.º 1**, art. 8, que describe el paño republicano sin escudo y 2:3 ([Archivo Central del Estado](https://acs.cultura.gov.it/festa-del-tricolore-2022/)); **no** es una fecha de entrada en vigor comprobada. `changed` baja de **2006-04-14** a **`"2004"`**, el año de la circular de tonos a la que remite expresamente el [art. 31 del decreto firmado en 2006](https://presidenza.governo.it/ufficio_Cerimoniale/normativa/dpcm_20060414_precedenze.pdf). La etiqueta especial **«Tonos especificados en 2004»** (`changedKind: "shades"`) identifica la **especificación cromática**, no la composición, la fecha de primer uso ni una readopción de la bandera; no se atribuye al icono 3:4 del juego fidelidad colorimétrica Pantone. La etapa anterior de 2003 necesita cotejar su circular original; [expediente IT](profiles-research/IT.md).
- **CU** 20-5-1902 · **CX** 26-1-2002 (declaración **territorial**, no adopción federal) ·
  **EC** 26-9-1860 (Wikidata da 1830, la bandera de la Gran Colombia) · **HN** 16-2-1866
  (diseño original con estrellas; normalizado en 1949) · **PR** 24-7-1952 · **RS** 17-8-2004
  (recomendación), estándar vigente desde el 23-11-2010 · **SV** 27-5-1912.
- **BE**: se limita la adopción al **año 1831** y se enumeran los colores de la **bandera dibujada** negro-amarillo-rojo (el orden constitucional de enumeración es diferente), sin presentar como aprobación constitucional del dibujo ni del 13:15 la circular del 12-10-1831 citada por [FOTW](https://www.crwflags.com/fotw/flags/be.html). El [art. 193](https://senlex.senate.be/nl/dia/structure/str_137/article/art_938_nl_2014-01-06/articletext) solo enumera colores; [Belgium.be](https://www.belgium.be/en/about_belgium/country/history/belgium_from_1830) fecha la aprobación de la Constitución el **7-2-1831**, no el 23 de enero que afirma el manuscrito. [Museums in the Park](https://www.museumsinthepark.be/en/anecdotes/the-belgian-flag-hasnt-always-looked-the-way-we-know-it-today/) sitúa el orden final en octubre. Falta abrir el original ministerial para mantener un día de adopción jurídica preciso; el texto propio bilingüe se conserva en la capa editorial y el borrador separado en `sigma-uploads/`.
- **LR**: se da **1847**, no el **26-7-1847** del borrador (declaración de independencia) ni el **24-8-1847** de la ficha anterior (primer despliegue público, no día de adopción acreditado). [FOTW](https://www.crwflags.com/fotw/flags/lr.html) distingue ambas fechas, menciona un anexo de 1847 y recoge una ley de **1961** sobre la proporción 10:19; ninguna de las dos normas se ha cotejado en su original. El [Ministerio de Exteriores liberiano](https://www.mofa.gov.lr/media/press-releases/president-boakai-declares-saturday-august-24-2024-national-flag-day-calls) atribuye la confección al comité de Susannah Lewis y confirma que la ley del **25-10-1915** estableció el **24 de agosto** como Día de la Bandera. Un [estudio de de Graaf publicado por FIAV](https://fiav.org/wp-content/uploads/2021/03/ICV02-19.pdf) nombra a siete mujeres y relata el primer izado; la proclamación no da ni el número ni la fecha de 1847. Véase [revisión por código](profiles-research/LR.md).
- **AF**: el gobierno talibán volvió a usar de facto la bandera blanca con la *shahada* en 2021; la
  tricolor republicana sigue en ciertos contextos internacionales y está en la cronología
  ([Britannica](https://www.britannica.com/topic/flag-of-Afghanistan),
  [FOTW](https://www.crwflags.com/fotw/flags/af2021.html)). A petición del dueño, la **ficha y los juegos**
  sustituyen el icono tricolor de `flag-icons/af.svg` por el original de Commons
  [«Flag of the Taliban.svg»](https://commons.wikimedia.org/wiki/File:Flag_of_the_Taliban.svg), de Lexicon,
  dominio público, sin modificar (SHA-1 `fbfe78dee5dbaefbd21b488c0ae0231f3c5e2c9e`). La copia fuente está
  en `scripts/data/flag-overrides/af.svg`; el servidor y el build la sirven en `flags/af.svg` en vez de
  editar `node_modules`, y `flag.drawing` lleva el crédito y el contexto bilingüe. Se da **1997**, no un
  día exacto: las fuentes discrepan entre el 25 y el 27 de octubre para su introducción; el 15-8-2021 es
  su *retorno*, no una adopción nueva. Se oculta la entradilla inglesa de Wikipedia que lo llama adopción
  y se conserva su enlace; la cronología explica las fechas. En la bandera monárquica, el 1348 equivalente
  a 1929 es **lunar**, no solar: [FOTW 2002](https://www.crwflags.com/fotw/flags/af2002.html#coa) lo precisa;
  [FOTW 1931](https://www.crwflags.com/fotw/flags/af1930.html#des) se contradice al llamarlo solar.
  El 1298 de la tricolor de 2004–2021 sí pertenece al calendario solar (1919).
- **AS**: se deja solo **1960** en «Adoptada». [*Our Flag* (Congreso de EE. UU., 2003)](https://www.govinfo.gov/content/pkg/CDOC-108hdoc97/html/CDOC-108hdoc97.htm) da ese año sin día; [la oficina de la representante territorial (2022)](https://radewagen.house.gov/media-center/press-releases/amata-requests-presidential-proclamation-honor-american-samoa-flag-day) sitúa adopción e izado el **17-04-1960**, mientras [FOTW (2024)](https://www.crwflags.com/fotw/flags/as.html) dice que se izó el **27-04-1960**. La antigua entradilla ES y el borrador Chepin ofrecían el **24** sin acta. El Día de la Bandera del 17 de abril recuerda el izado de la **bandera estadounidense en 1900**, no prueba por sí mismo el día de adopción territorial. Se sustituyeron textos ES/EN y el día afirmado en la cronología; [la revisión independiente](profiles-research/AS.md) registra fuentes, límites y fotos. No se ha visto el acto original.
- **BY**: se conserva **1995-06-07** para la adopción de la enseña roja y verde. Para la ampliación del
  ornamento se muestra solo **2012**: [World Atlas](https://www.worldatlas.com/flags/belarus) cita el
  10-2-2012 como introducción y [FOTW](https://www.crwflags.com/fotw/flags/by.html) sitúa la publicación
  de la modificación del estándar el 20-2-2012; la fuente normativa primaria no quedó disponible para
  resolver qué día corresponde a «como es hoy». La ficha explica la diferencia entre la bandera estatal
  y la blanca-roja-blanca empleada por la oposición; la interpretación de los colores se atribuye a la
  presidencia, no se presenta como un consenso.
- **ES**: la fecha leída del catálogo, **28-5-1785**, corresponde a la elección de los pabellones de guerra
  y mercante para los barcos de Carlos III, **no** a la adopción de la bandera nacional actual. Se muestra
  **13-10-1843** para la unificación de su uso en el Ejército, según
  [La Moncloa](https://www.lamoncloa.gob.es/lang/en/espana/statesymbols/paginas/index.aspx), y se explica
  el origen naval en el texto y los nueve periodos ilustrados. La ley del escudo es de 5-10-1981, pero el
  **modelo oficial** del escudo de la bandera se publicó y entró en vigor el **19-12-1981**
  ([RD 2964/1981](https://www.boe.es/buscar/act.php?id=BOE-A-1981-29376)); esa es la fecha de
  «como es hoy», no el cumpleaños de la tricolor.
- **LK**: la entradilla inglesa de Wikipedia denomina incorrectamente «teal» a la franja **verde**;
  se oculta esa entradilla y se sustituye por la explicación bilingüe en `profiles-editorial.json`,
  contrastada con la [Alta Comisión de Sri Lanka](https://www.hc-wellington.gov.lk/en/country-profile).
  Sobre las hojas bo, [Britannica](https://www.britannica.com/topic/flag-of-Sri-Lanka) da 1972 y la Alta
  Comisión las incluye en su descripción del diseño de 1950; la cronología conserva ambas versiones.
- **UG**: la entradilla española de Wikipedia dice por error «1969», pese a que la fecha que muestra la ficha
  es **9-10-1962**. Se sustituye **solo la explicación de la bandera**, no la del país, por un texto propio
  bilingüe, contrastado con la [ley nacional de símbolos](https://ulii.org/akn/ug/act/ord/1962/64)
  (en vigor desde el día de la independencia; anexo II: seis franjas y grulla sobre blanco) y
  [FOTW](https://www.crwflags.com/fotw/flags/ug.html) (Grace Ibingira, colores y propuesta provisional).
  El dibujo de franjas verticales del catálogo era una propuesta, **no** una etapa de bandera nacional
  adoptada: la ficha no inventa una cronología histórica a partir de él. La foto de la grulla es un ave
  fotografiada **en Uganda**, no en un parque zoológico extranjero.
- **MR**: 25-10-2017, fecha del decreto de la bandera con franjas rojas, según la historia de la bandera de
  Mauritania; las fuentes traídas daban el 15 de agosto, posterior al referéndum pero anterior al decreto.
- **HT**: se quita el día exacto: Britannica fecha la restitución de la bicolor el 25 de febrero de 1986 y
  la ficha de Wikipedia el 26. La cronología de Haití dice solamente «febrero de 1986».
- **JE**: se deja la fecha contrastada del 7-4-1981 en que se izó oficialmente la enseña de Jersey. Se oculta
  la entradilla española de Wikipedia sobre la bandera: da el 1 de abril, mientras la inglesa y la historia
  local citada por ella dan el 7; la cronología explica en español las fechas de aprobación e izado.
- **RW**: 31-12-2001, día en que se izó y adoptó la nueva bandera de Ruanda según Britannica y la historia
  de la bandera en inglés. El 25 de octubre fue la votación parlamentaria sobre los símbolos: se oculta
  la entradilla española, que lo confunde con la adopción, y se explica en la cronología en ambos idiomas.
- **TN**: se quita el 20-10-1827: fue la batalla naval tras la que se decidió crear otra enseña, no su
  adopción. Wikipedia la sitúa en 1831 y Britannica en 1835; se ocultan ambas entradillas de Wikipedia
  sobre la bandera porque afirman sin reservas una de esas fechas. La cronología fecha solo el siglo y
  distingue la ley que precisó el dibujo en 1999 de la creación de la bandera.
- **NF**: se pone solo **1980**. Los [folletos oficiales de símbolos](https://www.pmc.gov.au/resources/australian-symbols-booklet/state-and-territory-symbols/symbols-norfolk-island)
  y [banderas](https://www.pmc.gov.au/resources/australian-flags-booklet/part-3-other-official-flags-australia/state-and-territory-flags)
  atribuyen al **11-1-1980** la proclamación o adopción, respectivamente; la [ley publicada en el
  Registro Federal](https://www.legislation.gov.au/C2015Q00187/asmade/text) anota su entrada en vigor el
  **17-1-1980** y declara la bandera en el artículo 3. El año 1979 del título no es un día de vigencia;
  el supuesto voto del Consejo el 6-6-1979 aún carece de acta original cotejada. Se distinguen los actos
  en dos hitos, se eliminan las fechas erróneas de las antiguas entradillas ES/EN y se documenta la
  normalización 3:4 del icono frente al 1:2 legal. Véase [NF.md](profiles-research/NF.md).
- **GQ**: se oculta la entradilla española, que fecha sin matices el cambio del escudo en 1973:
  [FOTW](https://www.crwflags.com/fotw/flags/gq_1973.html) da ese año, mientras
  [Britannica](https://www.britannica.com/topic/flag-of-Equatorial-Guinea) lo sitúa en 1978. Ambas
  coinciden en el izado de la bandera sin escudo en 1968 y la restauración del escudo del árbol el 21-8-1979;
  no se atribuye una fecha de fin a la imagen de la independencia.
- **HN**: se conserva el 16-2-1866 para la incorporación de las cinco estrellas
  ([transcripción del Decreto 7](https://www.xplorhonduras.com/decreto-7-creacion-de-la-bandera-nacional-de-honduras/));
  `changed` se expresa **solo como 1949**: el 26-1-1949 fue la publicación del decreto aprobado el
  18-1-1949, pero su artículo 2 fijó la entrada en vigor diez días después. La etiqueta de la ficha
  «Como es hoy, desde» no debe presentar el día de publicación como día de vigencia; no se deduce aquí
  un nuevo día preciso, ni se ha cotejado el original de *La Gaceta* n.º 13716.
  La nueva explicación propia ES/EN sustituye la entradilla inglesa antes oculta, que afirmaba sin
  matices que las franjas son azul marino aunque el dibujo del juego sigue la norma turquesa
  ([TSC, texto del decreto](https://www.tsc.gob.hn/index.php/2024/09/01/en-acto-solemne-el-tsc-rindio-tributo-a-la-bandera-nacional-en-su-dia/)).
  En enero de 2026 el Congreso recuperó el azul oscuro, mientras la UNAH izó el turquesa en septiembre;
  ello no acredita una derogación del decreto de 1949
  ([La Prensa, 25-1-2026](https://www.laprensa.hn/fotogalerias/honduras/honduras-congreso-nacional-regresa-color-azul-marino-bandera-nacional-OO29055391);
  [UNAH, 1-9-2026](https://blogs.unah.edu.hn/presencia-universitaria/unah-inicia-el-mes-de-la-patria-honrando-la-bandera-nacional/)).
- **LV**: `changed` se expresa **solo como 1990**: [el registro legal](https://likumi.lv/ta/id/279663-par-latvijas-padomju-socialistiskas-republikas-valsts-karogu)
  fecha la aprobación el 15-2 y la entrada en vigor el 4-3, mientras [la Presidencia](https://www.president.lv/en/national-symbols)
  sitúa la restauración del estatus nacional el 27-2. La etiqueta «Como es hoy, desde» no puede
  reducir esas tres clases de fecha al día de aprobación. La adopción original del 15-6-1921 se conserva;
  la entradilla española antes oculta se sustituye por una explicación propia bilingüe con fuentes.
- **RS**: se corta la entradilla española antes de la anécdota no verificada que sitúa una delegación a
  Rusia antes del primer levantamiento serbio; se conservan la descripción y el enlace a Wikipedia. La
  versión civil sin escudo no es una etapa posterior a la estatal con armas
  ([Britannica](https://www.britannica.com/topic/flag-of-Serbia)).
- **SY**: 13-3-2025 es la adopción *oficial* del diseño de tres estrellas rojas según el
  [artículo 6 de la Declaración Constitucional](https://constitutionnet.org/sites/default/files/2025-03/2025.03.13%20-%20Constitutional%20declaration%20(English).pdf).
  El 8-12-2024 fue su vuelta al uso estatal *de facto*, no la fecha de su definición constitucional;
  la cronología distingue ambas y reutiliza los dibujos de 1930 y 1958 para sus dos etapas históricas.
- **TW**: 28-10-1928 es la adopción de la bandera roja por la República de China en el continente;
  en Taiwán se usa desde 1945, no desde 1928. La entradilla de
  [su bandera](https://en.wikipedia.org/wiki/Flag_of_the_Republic_of_China) atribuye a Lu Haodong el
  sol del cantón y a Sun Yat-sen el campo rojo: se nombran ambos en lugar de atribuirle a uno el conjunto.
- **VE**: 9-3-2006 es la fecha de publicación en la Gaceta Oficial n.º 38.394 de la
  [ley que fija ocho estrellas en arco](https://es.wikisource.org/wiki/Ley_de_Bandera_Nacional,_Himno_Nacional_y_Escudo_de_Armas_de_la_Rep%C3%BAblica_Bolivariana_de_Venezuela),
  aprobada el día 7; no se confunde con su primer izado posterior. Las banderas federalistas de 1859
  fueron enseñas de los rebeldes, no sustituyeron a las del Gobierno
  ([FOTW](https://www.crwflags.com/fotw/flags/ve-hist4.html)).
- **DK**: se quita; la fecha de las fichas (15-6-1219) es la de la leyenda.
- **FO**: `1940-04-25` fue el reconocimiento británico del Merkið **para barcos**, no la adopción de la enseña territorial en tierra. [El portal oficial feroés](https://www.faroeislands.fo/the-big-picture/national-symbols/flag/) distingue ese hito de la ley de autogobierno de **1948**, que reconoció la bandera también en tierra. En `adopted` se muestra solo **1948**; la cronología conserva y clasifica los tres acontecimientos.
- **FR**: se quita el diseñador Jacques-Louis David: [el Elíseo](https://www.elysee.fr/la-presidence/le-drapeau-francais) presenta esa atribución como leyenda, no como hecho acreditado. La corrección se hereda por las fichas que muestran la bandera de Francia.
- **IM**: se quita el 1-12-1932 como día de adopción; no se ha localizado una norma que lo pruebe. [Britannica](https://www.britannica.com/topic/flag-of-the-Isle-of-Man) documenta uso gubernamental desde el 8-7-1929 y normalización en 1966; [FOTW](https://www.crwflags.com/fotw/flags/im.html) cita una adopción terrestre en 1971, pero [su ficha del pabellón civil](https://www.crwflags.com/fotw/flags/im_civen.html) habla de autorización terrestre en 1968 y de un pabellón marítimo diferente en 1971. La historia escrita distingue los hechos sin atribuirles una adopción diaria segura.
- **IS**: `1944-06-17` era la sanción de la ley republicana, **no** el primer reconocimiento pleno de la bandera ni su fecha de vigencia. [La historia oficial](https://www.government.is/topics/governance-and-national-symbols/icelandic-national-flag/history/) explica el permiso limitado de 1915 y el reconocimiento del paño como bandera del reino soberano el **1-12-1918**; la [ley 34/1944](https://www.government.is/library/04-Legislation/Flag%20Act,%20No%20341944%20of%2017th%20June.pdf) se sancionó el 17-6 pero entró en vigor el **24-8-1944**. `adopted` se refiere al reconocimiento nacional de 1918; `changed: 1944` recoge solo el año en que [Britannica](https://www.britannica.com/topic/flag-of-Iceland) sitúa el oscurecimiento del azul, que no aparece descrito como cambio de dibujo en la traducción oficial de la ley. La cronología distingue los tres hechos y la discrepancia sobre el tono.
- **LI**: se corrige `adopted: 1982` a **1937** (solo año): el [informe gubernamental 7/1982](https://bua.regierung.li/bua/Services/pdf/bua1982_007.pdf?nr=7&year=1982), apartado II.2, documenta los acuerdos de junio de 1937 que añadieron el sombrero dorado a la bicolor azul y roja. La [ley 58/1982](https://www.gesetze.li/chrono/html/1982058000?sort_col=lgblid&sort_dir=asc) codifica el dibujo y 3:5, pero no acredita una modificación del sombrero en 1982. Ese hito de la historia se corrige sin borrar los otros.

### Fechas contrastadas del piloto P0 (Sigma; revisión local)

La interfaz rotula `flag.adopted` «Adoptada / Adopted»: no puede presentar una fecha de origen,
una disposición marítima o un primer izado como si fueran el acto de adopción nacional. Las cinco
presentaciones ES/EN, cuatro explicaciones de banderas propias y sus fuentes están en
[`profiles-editorial.json`](profiles-editorial.json); SH explica allí en su introducción la
**Union Flag dibujada** y su historia insular está en [`profiles-history.json`](profiles-history.json),
que también recoge las narraciones y matices de las fechas junto a
[`profiles-times.json`](profiles-times.json).
Los expedientes [`profiles-research/{AD,CA,JP,NZ,SH}.md`](profiles-research/) guardan el
contraste de fuentes, las fotos previas y las advertencias sobre imágenes. Los cinco Markdown
entregados originalmente se cotejaron antes de la revisión; la entrega se ha corregido y aquí
se conserva la versión revisada. Los cinco [originales inalterados](profiles-research/sigma-p0-originals/)
se archivan por separado para auditoría. **Cambios locales no enviados ni fusionados.**

- **AD**: `adopted: 1942-12-22` corresponde a la declaración oficial documentada por el
  [Archivo Nacional](https://www.historia.ad/wp-content/uploads/2025/03/ANA_Monografic_BANDERA_WEB.pdf).
  La tricolor nació en 1866, coexistieron versiones y hacia 1930 se consolidó la disposición vertical
  con escudo; la [Constitución](https://www.consellgeneral.ad/ca/el-consell-dandorra/constitucio-i-reglament/la-constitucio-del-principat-d-andorra)
  reconoció los símbolos tradicionales en 1993 y el [anexo de 1996](https://www.consellgeneral.ad/fitxers/documents/lleis-1989-2002/llei-sobre-la-utilitzacio-dels-signes-destat.pdf)
  los describe **transitoriamente**, sin fijar su dibujo definitivo. No afirmar que la bandera actual
  nació ya completa en 1866 ni que una norma de 1996 la adoptó por primera vez.
- **CA**: `adopted: 1965-01-28` fecha la proclamación por Isabel II; el **primer izado** fue
  el 15-2-1965 ([Patrimonio canadiense](https://www.canada.ca/en/canadian-heritage/services/flag-canada-history.html)).
  Las tres Red Ensigns anteriores se mantienen como **etapas ilustradas** de una enseña muy usada,
  pero no banderas nacionales adoptadas formalmente; la Union Jack desempeñaba el papel oficial.
  La primera imagen `[1868,1921]` tiene muchos emblemas y **no prueba** que ese dibujo existiera en 1868:
  el [IWM](https://www.iwm.org.uk/collections/item/object/30017173) fecha en 1868–1870
  otra variante, de solo cuatro provincias. El [póster oficial](https://www.canada.ca/en/canadian-heritage/services/flags-canada-historical/posters.html)
  muestra composiciones aproximadas de 1871, 1873, 1876 y 1907: la cronología comienza en 1871,
  **advierte en la fecha visible que el dibujo es posterior** y conserva SVG, autoría y cuatro etapas.
  `past` sigue siendo un identificador técnico, no una fecha histórica.
- **JP**: `adopted: 1999-08-13` indica la ley que [declaró bandera nacional](https://laws.e-gov.go.jp/law/411AC0000000127)
  al Nisshōki. La [orden de 1870](https://hourei.ndl.go.jp/simple/detail?lawId=0000000005&current=-1)
  regulaba el **pabellón mercante**, no era esa ley nacional. El 27 de enero del calendario lunisolar
  corresponde al 27 de febrero del gregoriano; el
  [Observatorio Nacional](https://www.nao.ac.jp/faq/a0304.html) fecha el **primer día** de aquel mes
  en el 1-2-1870 gregoriano y explica que el mes avanza día a día: su día 27 equivale al 27-2-1870
  por suma de 26 días. La página no menciona la disposición: la fecha de la orden procede de la
  Biblioteca Nacional. La ley de 1999 permite transitoriamente el dibujo antiguo 7:10 y fija 2:3
  para el principal.
- **NZ**: `adopted: 1902-03-24` indica aprobación real de la ley; la proclamación fue el
  **12-6-1902** ([NZHistory](https://nzhistory.govt.nz/politics/flags-of-new-zealand/maritime-origins)).
  El distintivo marítimo con estrellas existía desde 1869 y ya se veía en tierra. La bandera de las
  Tribus Unidas (1834) y la Union Jack oficial desde 1840 no se borran; la
  [ley de 1981](https://www.legislation.govt.nz/act/public/1981/47/en/latest/), vigente desde
  el 1-1-1982, declara expresamente el pabellón bandera nacional. Aotearoa nombra al país.
- **SH**: `flag.of: GB` significa que el juego enseña la **Union Flag británica**, cuyo diseño
  data de 1801; no presenta una supuesta bandera azul común de las tres partes. La isla de Santa
  Elena tiene su propia enseña y armas publicadas en 1984; Ascensión y Tristán también tienen
  enseñas distintas. No se ha encontrado norma primaria que acredite el día **4-10-1984** para
  la bandera insular; se deja fuera de los datos mostrados y se distingue en la introducción y
  la historia de banderas, sin reescribir `flag.text` compartido con GB.

### Correcciones cotejadas de T2 (Chepin)

La fecha breve de la ficha identifica el hito que puede acreditarse para la **enseña dibujada**; no se
interpreta automáticamente como el primer uso de sus colores. Los expedientes de
[`profiles-research/`](profiles-research/) distinguen además aprobación, publicación, entrada en vigor,
primer izado y variantes históricas. Las claves `past` de `profiles-times.json` son identificadores de
imágenes del catálogo, **no** una datación histórica que se deba copiar a `from` y `to`.

- **AM**: se retira el diseñador único que se atribuía a la bandera restaurada en 1990. La
  [Presidencia armenia](https://www.president.am/en/state-symbols/) da los significados oficiales;
  las [memorias sobre el debate de 1918](https://evnreport.com/raw-unfiltered/the-symbols-of-the-first-republic-of-armenia/)
  describen una decisión colectiva y no prueban una autoría individual del paño final.
- **BT**: se retira `adopted: 1969`. El [estudio de FIAV](https://fiav.org/wp-content/uploads/2021/06/ICV23-18-Lupant-FlagsOverBhutan.pdf)
  sitúa cambios del dibujo **hacia 1968** y normas de uso aprobadas el 8-6-1972, pero no una adopción
  demostrada en 1969; la [Constitución de 2008](https://www.constituteproject.org/constitution/Bhutan_2008.pdf)
  describe una bandera que ya existía.
- **IN**: se quita la atribución conjunta de la bandera aprobada el 22-7-1947. Las
  [actas constituyentes](https://www.constitutionofindia.net/debates/22-jul-1947/) y el
  [portal estatal](https://www.india.gov.in/explore-india/facts-of-india/national-identity/national-flag)
  documentan su aprobación y diseño, pero no acreditan una autoría única o conjunta de la versión final.
  La primera imagen de la cronología es una **enseña colonial hacia 1880**, no una bandera nacional de
  1858; se conserva `past:[1858,1947]` para identificar el SVG, sin convertir sus años en fecha de uso.
- **IQ**: `2008-01-22` era el **voto del Parlamento**, no la fecha de emisión de la ley; se muestra
  solo **2008**. La [gaceta oficial 4059](https://moj.gov.iq/uploaded/4059.pdf) recoge la Ley 9/2008,
  que entra en vigor «desde su emisión», pero la fecha de sesión no se lee con seguridad en su OCR.
  Una [transcripción secundaria](https://wiki.dorar-aliraq.net/iraqilaws/law/21065.html) y
  [FOTW](https://www.fotw.info/flags/iq.html) sitúan la emisión el **29-1-2008**; la publicación y el
  [primer izado público](https://www.reuters.com/article/uk-iraq-flag/iraq-new-flag-raised-over-parliament-for-first-time-idUKL0533656320080205/)
  corresponden al **5-2**. No se asigna falsa precisión a `adopted`.
- **PT**: `1911-06-19` corresponde a la ratificación de la bandera por la Asamblea Constituyente;
  el [museo presidencial](https://www.museu.presidencia.pt/pt/conhecer/simbolos-nacionais/bandeira-nacional/)
  distingue ese acto de las especificaciones publicadas el **30-6-1911** y del acuerdo provisional
  de 1910. La enseña es republicana, no una variante de la monarquía anterior.
- **RS**: se mantiene `adopted: 2004-08-17` como **recomendación** de la bandera estatal con escudo,
  no como primer uso de la tricolor civil. El [Gobierno serbio](https://www.srbija.gov.rs/tekst/en/130128/national-symbols.php)
  distingue ambas enseñas; el [decreto del modelo vigente](https://pravno-informacioni-sistem.rs/eli/rep/sgrs/vlada/uredba/2010/85/1)
  fue acordado el **11-11-2010**, publicado el **15-11** y entró en vigor ocho días después, el
  **23-11-2010**: esa es la fecha de `changed`.
- **SM**: `2011-08-09` es la **entrada en vigor calculada** de la norma constitucional que define
  el dibujo actual, no la primera vez que se usaron blanco y azul. La
  [ley y sus anexos](https://www.consigliograndeegenerale.sm/on-line/home/in-evidenza-in-home-page/documento17044527.html)
  se aprobaron el **20-7**, promulgaron el **22-7**, publicaron el **25-7** y su art. 5 manda contar
  quince días desde la publicación.
- **VA**: se reduce `adopted` al año **1929**: la
  [historia oficial](https://www.vaticanstate.va/en/state-and-government/general-informations/flag.html)
  documenta el **primer izado el 8-6-1929**, pero no una adopción separada y comprobable el **7-6**.
  Las leyes fundamentales posteriores regulan el símbolo existente, no crean una bandera nueva.
- **CX**: se mantiene el **26-1-2002** solo como declaración de la bandera insular por el
  administrador; la [publicación federal](https://www.pmc.gov.au/resources/australian-symbols-booklet/state-and-territory-symbols/symbols-other-territories-australia)
  no la presenta como adopción formal por el Gobierno australiano.

- **AR**: proporción 9:14, la oficial (Wikidata y la ficha en inglés dan 5:8).
- **KP**: se quita el diseñador (atribución discutida). La proporción 20:33 es la de las dos fichas, que
  cuentan el cambio de marzo de 2026; Wikidata aún da 1:2.
- **NP**: se quita la proporción; la bandera no es un rectángulo.
- **ID, KR, MM**: se quita el diseñador (un imperio, un rey al que se le atribuye, un gobierno).
- **DO**: nombres de las diseñadoras mal escritos en inglés.
- **PE**: se quita el diseñador; Wikidata da a San Martín, que ideó la primera bandera y no la de hoy, y la
  ficha en español dice «autor anónimo».
- **TH**: el diseñador es el rey Vajiravudh; se le nombra como se le conoce, Rama VI.
- Gobernantes como diseñadores: se dejan **PH** (Aguinaldo), **UY** (Joaquín Suárez), **QA** (el emir
  Abdullah bin Jassim Al Thani) y **KE** (el ministro Tom Mboya), porque los nombran Wikidata y la ficha de la
  Wikipedia en inglés. Queda apuntado como dudoso en los dos últimos, por si al escribir su ficha se ve que
  solo mandaban cuando se adoptó.
- **NC**: Wikidata nombra primero la bandera de Francia, y de ella salían la fecha (1794), los colores y el
  diseñador. El juego dibuja la bandera canaca, que ondea junto a la tricolor desde julio de 2010: se ponen
  su año, su proporción (1:2, la de las dos fichas), sus colores y sus páginas de Wikipedia.

### Banderas de las que las fuentes no traían nada

De tres no vino ningún dato de la bandera, y se han puesto a mano leyendo la ficha de su página de Wikipedia:

- **PS**: el elemento de Wikidata que el juego tiene de Palestina es el de la región, que no nombra bandera.
  De «Bandera de Palestina» y «Flag of Palestine»: adoptada el 28 de mayo de 1964 (por la OLP; el Estado la
  hizo suya el 15 de noviembre de 1988), proporción 1:2, y sus cuatro colores.
- **EH**: el juego dibuja la de la República Saharaui. De «Flag of Western Sahara»: adoptada el 27 de febrero
  de 1976, proporción 1:2. No se nombra diseñador: la página dice que «se cuenta» que fue El Uali.
- **AQ**: la Antártida no tiene bandera oficial. El juego dibuja la propuesta de Graham Bartram (1996), que es
  la de flag-icons y la del emoji; se dice de quién es y que no es oficial, y no se da fecha de adopción.

### Territorios representados con la bandera de otro país

El juego dibuja con la bandera de su país a **BL, GF, GP, MF, PM, RE, WF, YT** (Francia), **BV, SJ**
(Noruega), **BQ** (Países Bajos), **HM** (Australia) y **SH** (Reino Unido): es una elección de
representación del juego (`SAME_FLAG`, en `src/lib/pairs.ts`), **no** una prueba de que ninguno de esos
territorios tenga otra bandera oficial. En cada ficha, `flag.of` identifica la enseña **mostrada**;
fecha, proporción, colores, diseñador y enlace a Wikipedia se copian de la ficha del país cuya bandera se
muestra. Las cronologías locales se investigan por separado. Una prueba (`src/lib/profiles.test.ts`)
comprueba que coinciden los códigos del juego.

En particular, [el Gobierno de Santa Elena](https://www.sainthelena.gov.sh/st-helena/history-and-heritage/)
califica de **oficial** el pabellón azul de la *isla* de Santa Elena con su escudo autorizado en 1984;
[actualizó su dibujo en 2019](https://www.sainthelena.gov.sh/st-helena-government-adopts-updated-coat-of-arms/).
[Ascensión](https://www.ascension.gov.ac/first-ever-ascension-flag-to-fly) estrenó el suyo en 2013 y
[Tristán de Acuña](https://www.tristandc.com/government.php) recibió el suyo en 2002. **SH sigue
mostrando la Union Flag**, que no es ninguna de esas tres enseñas insulares. Otros símbolos locales,
como el paño de San Pedro y Miquelón, pueden carecer de reconocimiento oficial: cada caso se describe
y documenta sin generalizar su estatus.

## Textos contrastados de los territorios polares

El JSON aportado para **AQ, BV, GS, HM y TF** contenía explicaciones útiles, pero también 20 fotografías
ficticias con autor «Placeholder», efemérides que no son banderas y fechas y símbolos mezclados. Se
incorporan los datos contrastados como `about` y, donde hay bandera propia o propuesta, `flag.text` y
`flag.parts` en `profiles-fixes.json`: son **resúmenes redactados para el juego**, no extractos de Wikipedia.
`sources.about` y `sources.flag` enlazan los documentos a partir de los que se escribieron. El generador
mantiene la fotografía de cabecera original acreditada de Commons (y los escudos de GS y TF), añade dos
fotografías reales por ficha tras comprobar sus páginas de Commons, conserva los enlaces a Wikipedia para
ampliar información y no inventa imágenes ni etapas de banderas. Las cinco fichas se ofrecen en español e
inglés; las cronologías del resto de países permanecen intactas.

- **AQ**: el dibujo que usa `flag-icons` es la [propuesta de Graham Bartram de
  1996](https://www.crwflags.com/fotw/flags/aq!.html#gb), una silueta blanca sobre azul ONU, **no** el
  [emblema del Tratado](https://www.ats.aq/devAS/e/Meetings/Measure?id=289) aprobado el 20-9-2002.
  Antártida no tiene bandera oficial ni, por tanto, día de adopción de la propuesta. El
  [Tratado Antártico](https://www.ats.aq/e/antarctictreaty.html) se firmó en 1959, entró en vigor en
  1961 y conserva las posiciones de los Estados sobre reivindicaciones anteriores; no las anula.
  La capa de hielo y el clima se contrastaron con el
  [British Antarctic Survey](https://www.bas.ac.uk/about/where-we-work/antarctica/).
- **BV**: la [ficha del Instituto Polar Noruego](https://npolar.no/en/themes/bouvetoya/) confirma que
  está al **norte de 60° S** (fuera de la Antártida del Tratado), que 89 % de su superficie está cubierta
  de glaciares, la izada noruega de 1927 y la reserva natural de 1971. El año 1930 es el de la
  dependencia, **no** el de adopción de su bandera: el generador sigue tomando esta última de NO (1821).
  Se añade «Bouvetøya» como nombre local, sin atribuirle un himno propio.
- **GS**: el [gobierno territorial](https://gov.gs/about-sgssi/) documenta la reclamación de Cook en
  1775, la ocupación argentina de 1982 y la separación de las Dependencias de las Malvinas en 1985;
  no se convierten esas fechas en supuestos períodos de banderas. [FOTW](https://www.crwflags.com/fotw/flags/gs.html)
  documenta el escudo concedido el 14-2-1992 y el pabellón inicial con disco blanco, luego sustituido
  por el dibujo sin disco. **1992 es el año del escudo, no una fecha acreditada para el pabellón actual**:
  se oculta la fecha heredada, y tampoco se da por verificada la adopción el 1-1-1999 del adjunto.
  El lobo marino y el pingüino son nativos; el reno del escudo fue [introducido por
  balleneros](https://gov.gs/eradication-projectsreindeer/). Se conserva el escudo acreditado.
- **HM**: el [Programa Antártico Australiano](https://www.antarctica.gov.au/antarctic-operations/stations-and-field-locations/heard-island/)
  confirma que es un territorio exterior deshabitado y protegido; [documenta](https://www.antarctica.gov.au/about-antarctica/history/stations/heard-island-and-mcdonald-islands/research-expeditions/)
  la estación científica de Atlas Cove **de diciembre de 1947 a marzo de 1955**. No sigue existiendo una
  estación estacional: hoy hay expediciones ocasionales. La bandera mostrada es la de AU, con la fecha
  de esa bandera (1901), no la de la transferencia de las islas en 1947.
- **TF**: la [administración de las TAAF](https://taaf.fr/collectivites/presentation/) enumera sus
  cinco distritos, con las islas Dispersas incorporadas **en 2007, no en 1960**, y la sede en Saint-Pierre.
  [FOTW](https://www.crwflags.com/fotw/flags/tf.html#fla) transcribe el decreto que oficializa el
  emblema el **23-2-2007**: monograma TAAF y **cinco estrellas**. Su proporción habitual 2:3 no está
  prescrita en el decreto ni este explica el significado de las estrellas; relacionarlas con los
  distritos es una interpretación. La enseña anterior del administrador tenía tres estrellas y no es
  la del juego. Suzanne Gauthier diseñó el **escudo** original registrado en 1958, no el pabellón;
  no se le atribuye su autoría. El lema y el himno de Francia tampoco se adjudican al territorio.

## Fotografías adicionales de AQ, BV, GS, HM y TF

Las diez imágenes proceden de archivos reales de Wikimedia Commons, **no** de los 20 `Placeholder` del
JSON recibido. `profiles-gallery.json` guarda los pies en español e inglés y, donde los metadatos breves
no dan el crédito completo, el autor (`by`); `outside.mjs` pide esos mismos archivos en la fuente `photos`.
El flujo dejó sus metadatos y versiones a 1920 px en la rama `datos` (commit
`45642b58bfed8394088b056eaa54e85f44a61179`); `photos-pinned.mjs` fija cada archivo por su hash y
`profiles.mjs` crea WebP de 640 y, cuando la resolución lo permite, 1280 px. Los **cinco pies de cabecera,
sus créditos y sus imágenes anteriores siguen iguales**. La ficha enlaza cada fotografía a su página
original de Commons, atribuye al autor y dice su licencia; si la licencia es de dominio público, su
justificación se consulta en esa página, pues no hay una URL de licencia independiente.

| Ficha | Archivo y lugar contrastados en Commons | Autor/crédito | Licencia indicada por Commons |
| --- | --- | --- | --- |
| AQ | [Canal Lemaire, Antártida](https://commons.wikimedia.org/wiki/File:Lemaire_Channel,_Antarctica.jpg) | Liam Quinn | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| AQ | [Estación McMurdo, isla de Ross](https://commons.wikimedia.org/wiki/File:McMurdo_Station.jpg) | Gaelen Marsden | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| BV | [Lobos finos antárticos en Nyrøysa](https://commons.wikimedia.org/wiki/File:Antarktisk_pelssel_p%C3%A5_Bouvet%C3%B8ya,_Nyr%C3%B8ysa.jpg) | Audun Narvestad | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| BV | [Costa sureste, fotografía de 1898 coloreada a mano](https://commons.wikimedia.org/wiki/File:Bouvet_island_0.jpg) | Carl Chun; acuarela de F. Winter | Dominio público según Commons (publicación de 1903) |
| GS | [Grytviken y la antigua estación ballenera](https://commons.wikimedia.org/wiki/File:Grytviken_Harbour,_Island_of_South_Georgia,_United_Kingdom.jpg) | Lexaxis7 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| GS | [Glaciares y playa de Gold Harbour](https://commons.wikimedia.org/wiki/File:GoldHarbour.JPG) | BluesyPete | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| HM | [Instalaciones de la antigua estación de Heard](https://commons.wikimedia.org/wiki/File:Heard2.jpg) | NOAA | Dominio público en EE. UU. según Commons (NOAA) |
| HM | [Heard y vórtices de nubes vistos desde el espacio en 2005](https://commons.wikimedia.org/wiki/File:Heard_Island_2005-08.jpg) | NASA / MODIS | Dominio público en EE. UU. según Commons (obra de NASA) |
| TF | [Pingüinos rey en la isla de la Posesión, Crozet](https://commons.wikimedia.org/wiki/File:Vagues_et_manchots_%C3%A0_l%27assaut_de_la_plage.jpg) | franek2 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| TF | [Isla de Ámsterdam desde el mar](https://commons.wikimedia.org/wiki/File:Amsterdam_vue_du_large_-_panoramio.jpg) | franek2 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

El archivo de McMurdo ofrece varias licencias: los metadatos de Commons señalan la alternativa CC BY-SA
3.0 que se muestra en la ficha. Las dos fotografías de `franek2` tienen revisión de la licencia original
de Panoramio; la del canal Lemaire también fue verificada desde Flickr. Ni las fotos de dominio público
ni sus autores se presentan como fotos sin procedencia. El pie de la imagen NASA identifica correctamente
el instrumento MODIS y **no** atribuye esa imagen a NOAA; el de la antigua base identifica a NOAA y
no afirma que la estación siga abierta.

## Fotografías adicionales de Uganda, Kenia y Tanzania

Se conservan las cabeceras elegidas (tumbas de Kasubi, jirafas del Masái Mara y sabana del Serengueti) y
se añaden **dos fotografías por país**, elegidas y cotejadas con sus originales de Commons, sus autores,
lugares y licencias. El flujo `photos` dejó los seis archivos a 1920 px y sus metadatos en `datos`, commit
`ffbd398d94e886c87af4a39d2330ad27e6e8b8c2`; `photos-pinned.mjs` fija los hashes y
`profiles-gallery.json`, los pies bilingües. Se generan dos WebP por foto; cada ficha acredita autor,
licencia y página de Commons sin alterar su cabecera ni la cronología ya existente de Tanzania.

| Ficha | Archivo y lugar contrastados en Commons | Autor/crédito | Licencia indicada por Commons |
| --- | --- | --- | --- |
| UG | [Cataratas Murchison vistas desde el Nilo](https://commons.wikimedia.org/wiki/File:Murchison_Falls_view_from_Nile.jpg) | Yakov Fedorov | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| UG | [Grulla coronada gris, cerca del lago Bunyonyi](https://commons.wikimedia.org/wiki/File:Grey_crowned_crane_(Balearica_regulorum_gibbericeps).jpg) | Charles J. Sharp | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| KE | [Monte Kenia desde Nanyuki](https://commons.wikimedia.org/wiki/File:MtKenya.jpg) | Don Elvis Muraya | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| KE | [Frente marítimo de Lamu](https://commons.wikimedia.org/wiki/File:Lamu_town_on_Lamu_Island_in_Kenya.JPG) | Magnus Kjaergaard | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| TZ | [Kilimanjaro desde Moshi](https://commons.wikimedia.org/wiki/File:Mlima_Kilimanjaro.jpg) | Alfred Shauri | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| TZ | [Bandera de Tanzania ante Ciudad de Piedra, Zanzíbar](https://commons.wikimedia.org/wiki/File:Stone_Town-2.jpg) | Fanny Schertzer | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/) |

La foto de la grulla muestra el ave en Uganda, y la de Ciudad de Piedra lleva la bandera nacional en
primer plano. Sus pies no confunden esos motivos con imágenes del dibujo de la bandera.

## Fotografías adicionales de Ruanda y Burundi

A petición del dueño, estas dos fichas muestran **cinco fotografías cada una**, contando la cabecera
original: cuatro añadidas por país. Las ocho imágenes se contrastaron con sus archivos y previsualizaciones
de Commons, y con los archivos descargados, no con miniaturas de búsquedas de otras fotos. El flujo
`photos` guardó sus metadatos y versiones de 1920 px en `datos`, commit
`f1e444b60212812640af3dc442ac811978f063f2`; `photos-pinned.mjs` fija sus hashes y
`profiles-gallery.json` sus pies bilingües. De cada foto nueva se generan WebP de 640 y 1280 px, con
autor, licencia y enlace a Commons. **Las cabeceras de Kigali y del lago Tanganica siguen intactas**;
Ruanda conserva sus tres etapas contrastadas y Burundi no recibe una cronología sin contrastar.

| Ficha | Archivo y lugar contrastados en Commons | Autor/crédito | Licencia indicada por Commons |
| --- | --- | --- | --- |
| RW | [Gorila del grupo Susa en el parque de los Volcanes](https://commons.wikimedia.org/wiki/File:A_mountain_gorilla_from_Susa_Group_in_Karisimbi_thicket_of_Volcanoes_National_Park_in_Rwanda._Emmanuel_Kwizera.jpg) | Emmanuelkwizera | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| RW | [Pasarela del bosque de Nyungwe](https://commons.wikimedia.org/wiki/File:Nyungwe_Canopy_Walk.jpg) | Alex Niragira | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| RW | [Lago Kivu al amanecer, desde Cyangugu](https://commons.wikimedia.org/wiki/File:Lake_Kivu_at_dawn.jpg) | Kisambira | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| RW | [Reconstrucción del palacio tradicional en Nyanza](https://commons.wikimedia.org/wiki/File:Rwanda_Nyanza_Mwami_Palace.jpg) | Amakuru | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| BI | [Cascada Nyakayi 1 de Karera, Rutana](https://commons.wikimedia.org/wiki/File:La_chute_de_karera_nyakayi_1_%C3%A0_Rutana.jpg) | Zamennest | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| BI | [Bosque de Teza, parque nacional de Kibira](https://commons.wikimedia.org/wiki/File:For%C3%AAt_de_Teza_%28Kibira%29.jpg) | NIHEREWENIMANA Richard | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| BI | [Tamborileros en Gishora, región de Gitega](https://commons.wikimedia.org/wiki/File:Les_tambourinaires_de_Gitega.jpg) | NSENGIYUMVA Joseph | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| BI | [Hipopótamos del parque nacional de Rusizi](https://commons.wikimedia.org/wiki/File:Rusizi_NP_hippopotamus.jpg) | d_proffer | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

El palacio de Nyanza es una **reconstrucción**, no el edificio histórico original. La licencia de la
fotografía de los hipopótamos fue revisada en Commons a partir de Flickr; la fotografía se atribuye a
`d_proffer`, no al usuario que la subió a Commons.

## Fotografías adicionales de la República Democrática del Congo y Zambia

Ambas fichas muestran **cinco fotografías contando la cabecera**: cuatro nuevas por país, sin cambiar la
cascada de Virunga ni las cataratas Victoria. Se comprobaron en las páginas de cada archivo de Commons el
lugar, autor y licencia, y se cotejaron los ocho JPEG descargados con sus imágenes y hashes. El flujo
`photos` guardó sus metadatos y versiones de hasta 1920 px en `datos`, commit
`025d53ff39e02d8fb4cc446006aeeaef768193d0`; `photos-pinned.mjs` fija los hashes y
`profiles-gallery.json` los pies bilingües. La ficha del Congo **conserva sus seis etapas** y Zambia no
recibe ninguna cronología inventada. Todas las fotos tienen autor, licencia y enlace a Commons en la ficha.

| Ficha | Archivo y lugar contrastados en Commons | Autor/crédito | Licencia indicada por Commons |
| --- | --- | --- | --- |
| CD | [Lago de lava del Nyiragongo, parque nacional de Virunga](https://commons.wikimedia.org/wiki/File:Lava_Lake_Nyiragongo_2.jpg) | Cai Tjeenk Willink (Caitjeenk) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| CD | [Ribera del río Congo y rápidos cerca de Kinsasa](https://commons.wikimedia.org/wiki/File:Fleuve_Congo_Kinshasa_7.JPG) | Serein | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| CD | [Plaza de Lubumbashi](https://commons.wikimedia.org/wiki/File:Square_in_Lubumbashi,_2011.jpg) | T. Thielemans | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| CD | [Madre bonobo y cría en el santuario Lola ya Bonobo, Kinsasa](https://commons.wikimedia.org/wiki/File:Bonobo_%28Pan_paniscus%29_at_Lola_Ya_Bonobo_-_3.JPG) | Christina Bergey | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| ZM | [Elefantes cruzando el Luangwa en el parque nacional de Luangwa Sur](https://commons.wikimedia.org/wiki/File:Loxodonta_africana_South_Luangwa_National_Park_%281%29.jpg) | Geoff Gallice | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| ZM | [Rotonda de Kafue y centro de Lusaka](https://commons.wikimedia.org/wiki/File:Lusaka,_Zambia_CBD_Kafue_Roundabout.jpg) | Lupali | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| ZM | [Barcas en el puerto del lago Kariba, Siavonga](https://commons.wikimedia.org/wiki/File:Boats_Harbor,_Kairba_Lake,_Siavonga_Zambia.jpg) | Mulengac | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| ZM | [Ceremonia Kuomboka del pueblo lozi, oeste de Zambia](https://commons.wikimedia.org/wiki/File:Kuomboka_ceremony_in_Zambia_13.jpg) | Jae zambia | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

La fotografía de Kuomboka tiene solo **1080 px de ancho en Commons**, así que se genera un WebP de 640,
no se amplía artificialmente a 1280; las otras siete tienen ambos tamaños. El título del archivo del lago
Kariba escribe «Kairba»; la ficha emplea el nombre correcto. Commons revisó las licencias originales de
las fotografías de los elefantes (Flickr) y la plaza de Lubumbashi (Panoramio).

## Fotografías adicionales de Angola y Namibia

Cada ficha conserva su cabecera (las cataratas de Kalandula y la llanura arcillosa de Deadvlei,
respectivamente) y añade **cuatro fotografías**, hasta cinco con la cabecera. Se contrastaron el
lugar, autor y licencia en las páginas de Commons y se cotejaron los ocho JPEG descargados con los hashes
de Git. La solicitud 57 del flujo `photos`
guardó los metadatos y las imágenes en `datos`, commit `08f8066d31261e24d8f4735f000444da3b3bbbf3`;
`photos-pinned.mjs` fija sus versiones y `profiles-gallery.json` los pies en español e inglés. No se
inventan cronologías para Angola ni Namibia; el resto de ambas fichas queda igual.

| Ficha | Archivo y lugar contrastados en Commons | Autor/crédito | Licencia indicada por Commons |
| --- | --- | --- | --- |
| AO | [La Baixa, centro de Luanda](https://commons.wikimedia.org/wiki/File:Panorama_baixa_Luanda.JPG) | Fabio Vanin | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| AO | [Garganta de Tundavala, sierra de Leba](https://commons.wikimedia.org/wiki/File:Tundavala_Gap.jpg) | tim kubacki | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| AO | [Capilla del Museo Nacional de la Esclavitud, Luanda](https://commons.wikimedia.org/wiki/File:Museu_da_Escravatura_Luanda.JPG) | Fabio Vanin | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| AO | [Barca de pescadores en Cabo Ledo](https://commons.wikimedia.org/wiki/File:Barco_com_pescadores_em_uma_praia_de_Cabo_Ledo,_Angola.jpg) | Felipe Miguel | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| NA | [Windhoek y el ferrocarril TransNamib](https://commons.wikimedia.org/wiki/File:Windhoek-Skyline.jpg) | Bries | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) |
| NA | [Elefante en el parque nacional de Etosha](https://commons.wikimedia.org/wiki/File:Elephant_waterhole.jpg) | Bibitono | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| NA | [Cañón del río Fish](https://commons.wikimedia.org/wiki/File:Fish_River_Canyon_-_Namibie_-_panoramio_%288%29.jpg) | Pavel Špindler | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| NA | [Grabados rupestres de Twyfelfontein](https://commons.wikimedia.org/wiki/File:San_-_Khoekhoen_rock_art_-_Namibia.jpg) | Hans Hillewaert | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

Los ocho archivos producen dos WebP cada uno (640 y 1280 px); la foto de Windhoek procede de un original
de 1840 px y no se amplía. Las páginas de Commons de Cabo Ledo, Tundavala y el cañón del río Fish registran
la revisión de la licencia de sus fuentes originales (Flickr o Panoramio).

## El texto de Wikipedia

Desde la 1.49.0 las fichas sin texto redactado para el juego cuentan cómo empieza el artículo de Wikipedia
del país y el de su bandera (`scripts/data/profiles-text.mjs`), abreviado. El texto no se corrige: se corta
o no se enseña. Lo que se ha decidido a mano (`leads`, o la página de la que sale):

- **PS**: la ficha llevaba al artículo de la región histórica («Palestina (región)»), porque ese es el
  elemento de Wikidata que el juego tiene. La ficha es la del Estado de Palestina: se cambian sus páginas
  por las del Estado, «Palestina» y «Palestine», y de ellas sale el texto.
- **AQ**: el comienzo del artículo en español sobre la bandera habla de la del Tratado Antártico, que no es
  la que el juego dibuja: se ocultó. Ahora ambas entradillas dejan lugar al texto contrastado de arriba,
  sin atribuírselo a Wikipedia; el enlace al artículo se mantiene.
- **BO**: la segunda frase del artículo en español tiene una errata («ciento doce provincias. trescientos
  cuarenta municipios»): se deja la primera, que dice lo que es el país.
- **AM**: en el artículo en español sobre la bandera, la segunda frase sigue tras un punto con minúscula
  («1990. la Ley de la Bandera…»): se deja la primera. La fecha de adopción está entre los datos.

Lo que es de Wikipedia y se queda como está, porque quitarlo dejaría la ficha sin lo que cuenta: «es el
bandera» (Japón, en español) o una coma por una conjunción en la de Costa Rica. En Uganda, en cambio, el
«1969» y «(símbolo Estado)» de la entradilla de su **bandera** se sustituyen por una explicación propia,
contrastada con la ley y acreditada como tal (véase «Banderas»); su texto sobre el país sigue siendo el
de Wikipedia. Las erratas en el artículo original se arreglan en Wikipedia, no atribuyendo texto
reescrito a sus autores.

## El escudo

Desde la 1.51.0 cada ficha enseña el escudo del país: el dibujo de Wikimedia Commons que Wikidata da como
su escudo (propiedad P94), que trae la fuente `arms` de «Traer datos». Wikidata no siempre da el vigente ni
el oficial, y Commons no siempre dice en pocas palabras de quién es el dibujo, así que se miraron los 238
uno por uno. Lo que se ha decidido a mano (`arms`):

- **Otro archivo** (`file`):
  - **ES**: Wikidata da «Escudo de España (variant).svg», que es una copia retocada por otro usuario. Se pone
    el archivo del que sale, «Escudo de España (mazonado).svg», dibujado según el modelo oficial (Real
    Decreto 2964/1981); dominio público.
  - **BF**: Wikidata da el escudo de 1997 a 2025. En 2025 cambió el lema; se pone «Coat of arms of Burkina
    Faso (2025-present).svg».
  - **LA**: Wikidata da el emblema de 1991 a 2025. Se modificó en 2025; se pone «Emblem of Laos (2025-).svg».
  - **PS**: el elemento de Wikidata que el juego tiene es el de la región histórica, que no tiene escudo. La
    ficha es la del Estado de Palestina: se pone el suyo, «Coat of arms of Palestine.svg».
- **Qué es** (`kind`): la ficha lo llama «escudo», «emblema» o «sello» según el nombre del archivo («Emblem
  of…», «Seal of…», «…國徽», «…kamon»). En dos el nombre dice «Arms of…» y no lo es: **AF** (el emblema del
  Emirato) y **FR** (el emblema de la República: Francia no tiene escudo oficial).
- **De quién es el dibujo** (`by`): Commons no lo decía en un nombre («See File history», «Own work», una
  lista de archivos de los que sale…) y la licencia pide nombrarlo. Se leyó la página de cada archivo:
  **BB** Neville C. Connell; **BF** Gobierno de Burkina Faso, sobre el dibujo de F l a n k e r; **CA**
  Sodacan; **DK** Galico, con elementos de Sodacan; **GB** Sodacan, retocado por Colohisto; **JE** PaD;
  **LA** Hlticgh; **LI** Added Ramos; **MC** Denelson83 y Echando una mano; **NI** C records; **SG** Fry1989
  y Ahk Heraldry; **SL** Yuma, a partir de archivos de Bluebear2, Rinaldum, S@m, Zigeuner y Thommy9. El de
  **ES** es de dominio público y no hace falta nombrar a nadie, pero su página lo dice y se pone: Gobierno
  de España, con los gráficos vectoriales de SanchoPanzaXXI.
- **Ninguno** (`null`):
  - **CC**: Wikidata da las armas de la familia Clunies-Ross, que fue dueña de las islas; no son las del
    territorio.
  - **NU**: lo que da es una fotografía, no un dibujo.
  - **TG**: el archivo tiene abierta una petición de borrado en Commons. Cuando se resuelva, se quita esta
    línea o se elige otro.

Lo que no se enseña sin que nadie lo haya decidido a mano, porque lo dice una regla del programa
(`scripts/data/profiles.mjs`):

- Solo se enseña un dibujo de dominio público, CC0, CC BY, CC BY-SA o «Attribution» (uso libre nombrando al
  autor). **OM** queda fuera: su emblema está en Commons con la licencia abierta del Gobierno de Omán
  (OGL-om 1.0), que la ficha no sabe citar.
- Si la licencia pide nombrar al autor y no hay a quién nombrar, no se enseña. **DM** queda fuera: su página
  remite al historial del archivo.
- Los trece territorios que el juego dibuja con la bandera de su país (`flag.of`) no enseñan escudo, y nadie
  puede elegirles uno. De los ocho franceses Wikidata da armas locales que rara vez son oficiales (las de
  la Guayana Francesa son las de Cayena); de los otros cinco no da nada.
- De **AQ**, **CX**, **EH**, **MQ** y **TR** Wikidata no da ninguno. Turquía no tiene escudo oficial.

El dibujo no se toca: se le quita el margen, se reduce a 264 px y se guarda en WebP con su transparencia.
Bajo él van su autor, cuando se conoce, su licencia y el enlace a su página de Commons.
