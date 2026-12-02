# sigma-T6 — Perfiles de bandera (AD–GP)

**Tanda:** T6 · **Fecha:** 29-11-2026 · **Responsable:** agente · **Estado:** entregado para revisión

Entrega editorial de **16 perfiles de bandera**, extraídos de los datos de la ficha del juego (`regionle/public/data/profiles/*.json`) y verificados con fuentes web HTTPS externas.

## Códigos incluidos

AD · CA · ER · ET · FJ · FK · FM · GA · GD · GE · GF · GH · GL · GM · GN · GP

## Contenido

- `scripts/data/profiles-research/<CC>.md` — perfil de 8 secciones por país/territorio (ver TEMPLATE.md para el esquema).
- `scripts/data/profiles-research/TEMPLATE.md` — esquema (no es un perfil).

## Datos verificados del juego

| Código | Nombre | Adopción (juego) | Ratio |
| --- | --- | --- | --- |
| AD | Andorra | 1866 | 7:10 |
| CA | Canadá | 1965-02-15 | 1:2 |
| ER | Eritrea | 1995-12-05 | 1:2 |
| ET | Etiopía | 1996-10-31 | 1:2 |
| FJ | Fiyi | 1970-10-10 | 1:2 |
| FK | Islas Malvinas | 1999-01-25 | 1:2 |
| FM | Estados Federados de Micronesia | 1978-11-30 | 10:19 |
| GA | Gabón | 1960-08-09 | 3:4 |
| GD | Granada | 1974-02-07 | 3:5 |
| GE | Georgia | 2004-01-14 | 2:3 |
| GF | Guayana Francesa | 1794-02-15 | 2:3 |
| GH | Ghana | 1957 | 2:3 |
| GL | Groenlandia | 1985-06-21 | 2:3 |
| GM | Gambia | 1965-02-18 | 2:3 |
| GN | Guinea | 1958-11-10 | 2:3 |
| GP | Guadalupe | 1794-02-15 | 2:3 |

## Notas y excepciones

- **AD** — la ficha indica «adoptada en 1942» en la introducción; la adopción del tricolor es **1866** (regulacición 1993/1996). Diseñador: Guillem d'Areny-Plandolit.
- **GF / GP** — **no tienen bandera propia**; el juego muestra la tricolor de Francia. Existe una bandera regional no oficial en Guadalupe y una no oficial en Guayana.
- **GH** — adoptada 6-03-1957 (el juego da solo el año); variante 1964-1966 con banda central blanca, readoptada en 1966.
- **ET** — la primera adopción del tricolor data de 1897 (6 o 11 de octubre, según la fuente).
- **FJ** — la bandera se mantuvo tras la república de 1987; un cambio anunciado en 2013 fue abandonado en 2016.
- **FK** — versión previa de 1948 con escudo sobre disco blanco; la actual es de 1999.
- **FM** — deriva del Territorio en Tutela del Pacífico (6 estrellas, 1965), reducido a 4 en 1978.

## Proceso

1. Extracción de datos de cada perfil del juego → `t6-current-data.txt`.
2. Verificación web de adopción, ratio, diseño y significado con 3–4 fuentes HTTPS por país.
3. Redacción de los 16 perfiles en el esquema de 8 secciones.
4. Copia de los markdowns a `regionle/scripts/data/profiles-research/`.
5. Empaquetado (`sigma-T6.zip`) y comprobación (`unzip -l`).
