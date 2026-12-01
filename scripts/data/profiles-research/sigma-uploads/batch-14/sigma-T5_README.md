# sigma-T5 — Perfiles de bandera (CK–EH)

**Tanda:** T5 · **Fecha:** 29-11-2026 · **Responsable:** agente · **Estado:** entregado para revisión

Entrega editorial de **17 perfiles de bandera**, extraídos de los datos de la ficha del juego (`regionle/public/data/profiles/*.json`) y verificados con fuentes web HTTPS externas.

## Códigos incluidos

CK · CL · CM · CN · CO · CR · CU · CV · CW · CX · DJ · DM · DO · DZ · EC · EG · EH

## Contenido

- `scripts/data/profiles-research/<CC>.md` — perfil de 8 secciones por país/territorio (ver TEMPLATE.md para el esquema).
- `scripts/data/profiles-research/TEMPLATE.md` — esquema (no es un perfil).

## Datos verificados del juego

| Código | Nombre | Adopción (juego) | Ratio |
| --- | --- | --- | --- |
| CK | Islas Cook | 1979-08-04 | 1:2 |
| CL | Chile | 1817-10-18 | 2:3 |
| CM | Camerún | 1975-05-20 | 2:3 |
| CN | China | 1949-09-27 | 2:3 |
| CO | Colombia | 1861-11-26 | 2:3 |
| CR | Costa Rica | 1848-09-29 | 3:5 |
| CU | Cuba | 1902-05-20 | 1:2 |
| CV | Cabo Verde | 1992-09-25 | 2:3 |
| CW | Curazao | 1984-07-02 | 2:3 |
| CX | Isla de Navidad | 2002-01-26 | 1:2 |
| DJ | Yibuti | 1977-06-27 | 2:3 |
| DM | Dominica | 1978-11-03 | 1:2 |
| DO | República Dominicana | — (sin fecha) | 2:3 |
| DZ | Argelia | 1962-07-03 | 2:3 |
| EC | Ecuador | 1860-09-26 | 2:3 |
| EG | Egipto | 1984-10-04 | 2:3 |
| EH | Sáhara Occidental | 1976-02-27 | 1:2 |

## Notas y excepciones

- **DO** — el juego no da fecha de adopción ni diseñador; las fechas verificadas son primer alzamiento (1844-02-27) y constitución (1844-11-06). Existe discrepancia sobre el diseño (Juan Pablo Duarte vs. María Trinidad Sánchez/Concepción Bona) y sobre la ratio (juego 2:3 vs. fuentes 5:8).
- **CX** — el gobierno australiano declara que la bandera **no ha sido adoptada formalmente**; se usó extraoficialmente desde 1986 y se hizo oficial el 26-01-2002.
- **EH** — bandera de la SADR, de **uso no oficial** en el territorio.
- **CV** — ratio 2:3 de facto (10:17 de jure).
- **CR** — bandera civil (sin escudo) y versión de Estado (con escudo, 1906).
- **EC** — bandera civil (sin escudo) y versión de Estado (con escudo, 1900).

## Proceso

1. Extracción de datos de cada perfil del juego → `t5-current-data.txt`.
2. Verificación web de adopción, ratio, diseño y significado con 3–4 fuentes HTTPS por país.
3. Redacción de los 17 perfiles en el esquema de 8 secciones.
4. Copia de los markdowns a `regionle/scripts/data/profiles-research/`.
5. Empaquetado (`sigma-T5.zip`) y comprobación (`unzip -l`).
