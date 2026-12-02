# sigma-T7 — Perfiles de bandera (GQ–IR)

**Tanda:** T7 · **Fecha:** 29-11-2026 · **Responsable:** agente · **Estado:** entregado para revisión

Entrega editorial de **16 perfiles de bandera**, extraídos de los datos de la ficha del juego (`regionle/public/data/profiles/*.json`) y verificados con fuentes web HTTPS externas.

## Códigos incluidos

GQ · GS · GT · GU · GW · GY · HK · HM · HN · HT · ID · IL · IN · IO · IQ · IR

## Contenido

- `scripts/data/profiles-research/<CC>.md` — perfil de 8 secciones por país/territorio (ver TEMPLATE.md para el esquema).
- `scripts/data/profiles-research/TEMPLATE.md` — esquema (no es un perfil).

## Datos verificados del juego

| Código | Nombre | Adopción (juego) | Ratio |
| --- | --- | --- | --- |
| GQ | Guinea Ecuatorial | 1979-08-21 | 2:3 |
| GS | Georgias del Sur y Sandwich del Sur | (sin fecha en el juego) | 1:2 |
| GT | Guatemala | 1871-08-17 | 5:8 |
| GU | Guam | 1948-02-09 | 22:41 |
| GW | Guinea-Bisáu | 1973 | 1:2 |
| GY | Guyana | 1966-05-26 | 3:5 |
| HK | Hong Kong | 1990-04-04 | 2:3 |
| HM | Heard y McDonald | 1901-09-03 (bandera de Australia) | 1:2 |
| HN | Honduras | 1866-02-16 | 1:2 |
| HT | Haití | (sin fecha en el juego) | 3:5 |
| ID | Indonesia | 1945-08-17 | 2:3 |
| IL | Israel | 1948-10-28 | 8:11 |
| IN | India | 1947-07-22 | 2:3 |
| IO | Territorio Británico del Océano Índico | 1990-11-08 | 1:2 |
| IQ | Irak | 2008-01-22 | 2:3 |
| IR | Irán | 1980-07-29 | 4:7 |

## Notas y excepciones

- **GQ** — primera versión 12-10-1968 (sin escudo); versión actual restablecida 21-08-1979 con escudo.
- **GS** — **no tiene bandera propia** como tal en la ficha del juego con fecha de adopción; el Blue Ensign con Union Jack y escudo se adoptó en **1992** (con disco blanco) y se modificó en **1999**. La ficha indica ratio 1:2.
- **GT** — ratio **5:8** (altamente inusual); adopción 17-08-1871; escudo diseñado por Antonio E. Molina.
- **GU** — ratio **22:41** (muy inusual); diseñada por Helen L. Paul; borde rojo añadido en 1948.
- **GW** — adoptada el 24-09-1973, coincidente con la proclamación unilateral de independencia; Portugal reconoció en 1974.
- **GY** — diseñada por Whitney Smith; las fimbriaciones blanca y negra son adiciones posteriores del Colegio de Armas.
- **HK** — aprobada 4-04-1990; primera izada 1-07-1997; diseñada por Tao Ho.
- **HM** — **no tiene bandera oficial propia**; el juego muestra la bandera de Australia (adoptada 1901, nacional por ley 1954).
- **HN** — adoptada 16-02-1866 (Decreto Legislativo No. 7); estrellas incorporadas en 1898.
- **HT** — la ficha indica adopción 1986-02-25; primera versión azul-rojo de 1803/1804; versión negra-roja de Duvalier 1964–1986.
- **ID** — izada por primera vez 17-08-1945; reconocida formalmente 27-12-1949; colores de Majapahit.
- **IL** — diseñada por David Wolffsohn; adoptada como bandera sionista en 1897 y como bandera del Estado 28-10-1948.
- **IN** — diseñada por Pingali Venkayya; adoptada 22-07-1947; izada en el Fuerte Rojo el 15-08-1947.
- **IO** — bandera del comisionado, semioficial; otorgada 8-11-1990.
- **IQ** — adoptada 22-01-2008; «Allahu Akbar» añadido en 1991 y rediseñado en 2004; estrellas eliminadas en 2008.
- **IR** — adoptada 29-07-1980; emblema diseñado por Hamid Nadimi; colores paniraníes del siglo XVIII.

## Proceso

1. Extracción de datos de cada perfil del juego → `t7-current-data.txt`.
2. Verificación web de adopción, ratio, diseño y significado con 3–4 fuentes HTTPS por país.
3. Redacción de los 16 perfiles en el esquema de 8 secciones.
4. Copia de los markdowns a `regionle/scripts/data/profiles-research/`.
5. Empaquetado (`sigma-T7.zip`) y comprobación (`unzip -l`).
