# Matriz de cotejo de los 15 lotes Sigma

**Alcance de esta matriz:** auditoría reproducible de los archivos locales y de las URL escritas en su tabla §2. **No** prueba que una página abra, su autoría/licencia, el día declarado de consulta ni la veracidad de fechas y banderas. Nunca autoriza a importar un manuscrito. Los SHA-256 del manifiesto son de **esta copia local**, no del ZIP de GitHub (no descargable aquí).

**Cobertura:** 283 Markdown = 124 Sigma + 124 Chepin + BR + 34 auxiliares. Los 124 Sigma dejan algo `PENDIENTE`; Wikipedia está en 104 tablas §2 y Grokipedia en 34. URL por ficha Sigma: 7 con 1, 10 con 2, 4 con 3, 103 con 4. Estos son indicadores de riesgo, **no notas de calidad ni accesos certificados**.

**Anacronismo de procedencia:** la fecha declarada de consulta es 29-11-2026 en los 124 expedientes Sigma; al 2026-11-15 (fecha de referencia de esta sesión) **está en el futuro**. No atribuir esa fecha a accesos reales ni a esta auditoría. Los originales se mantienen intactos.

**Comparación con las fichas generadas locales:** 10 expedientes afirman en §1 un número de fotos distinto al visible en `public/data/profiles/` (NL, AZ, BD, LA, BI, NG, ZW, AR, BL, NI); otros 9 no indican allí un número detectable. El número puede reflejar una versión anterior: no reemplazar la galería actual a partir de ese texto.

## Archivos por lote físico

| Lote | Sigma | Chepin | BR | Auxiliares | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| batch-01 | 12 | 8 | 0 | 0 | 20 |
| batch-02 | 14 | 5 | 1 | 0 | 20 |
| batch-03 | 8 | 12 | 0 | 0 | 20 |
| batch-04 | 9 | 11 | 0 | 0 | 20 |
| batch-05 | 10 | 10 | 0 | 0 | 20 |
| batch-06 | 10 | 10 | 0 | 0 | 20 |
| batch-07 | 11 | 9 | 0 | 0 | 20 |
| batch-08 | 7 | 13 | 0 | 0 | 20 |
| batch-09 | 13 | 7 | 0 | 0 | 20 |
| batch-10 | 7 | 13 | 0 | 0 | 20 |
| batch-11 | 11 | 9 | 0 | 0 | 20 |
| batch-12 | 7 | 13 | 0 | 0 | 20 |
| batch-13 | 5 | 4 | 0 | 11 | 20 |
| batch-14 | 0 | 0 | 0 | 20 | 20 |
| batch-15 | 0 | 0 | 0 | 3 | 3 |

Los lotes físicos son alfabéticos: un T1 editorial aparece en varios lotes; `batch-14` y `batch-15` solo contienen auxiliares. Chepin y BR están **fuera de esta revisión de integración Sigma**.

## Estado por código de la columna Sigma

«P0 revisado» significa cinco **versiones locales cotejadas**, no aprobación del `-2` recibido. Las 9 revisiones parciales (AT, AX, BE, BG, CH, FI, IE, IT, LU) no cierran sus fichas ni aprueban los manuscritos. Los otros 110 aún no se han integrado selectivamente desde sus borradores; TF tiene una discrepancia documentada, pero sigue en ese grupo. Cada uno requiere cotejo individual de fuentes, historia y **todas** sus imágenes.

### P0 · 5 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| AD | [batch-01/AD-2.md](batch-01/AD-2.md) | 4 | Wikipedia, Grokipedia | Sí | 5 / 5 | [P0 revisado, sin aprobar](../AD.md) |
| CA | [batch-02/CA-2.md](batch-02/CA-2.md) | 4 | Wikipedia | Sí | 8 / 8 | [P0 revisado, sin aprobar](../CA.md) |
| JP | [batch-06/JP-2.md](batch-06/JP-2.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | [P0 revisado, sin aprobar](../JP.md) |
| SH | [batch-10/SH-2.md](batch-10/SH-2.md) | 4 | Wikipedia | Sí | 6 / 6 | [P0 revisado, sin aprobar](../SH.md) |
| NZ | [batch-09/NZ-2.md](batch-09/NZ-2.md) | 4 | Wikipedia | Sí | 6 / 6 | [P0 revisado, sin aprobar](../NZ.md) |

### T1 · 17 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| AT | [batch-01/AT.md](batch-01/AT.md) | 2 | Wikipedia | Sí | 7 / 7 | [Revisión parcial](../AT.md) |
| AX | [batch-01/AX.md](batch-01/AX.md) | 1 | Wikipedia | Sí | 4 / 4 | [Revisión parcial](../AX.md) |
| BE | [batch-01/BE.md](batch-01/BE.md) | 2 | Wikipedia | Sí | 8 / 8 | [Revisión parcial](../BE.md) |
| BG | [batch-02/BG.md](batch-02/BG.md) | 2 | Wikipedia | Sí | 5 / 5 | [Revisión parcial](../BG.md) |
| CH | [batch-03/CH.md](batch-03/CH.md) | 1 | Wikipedia | Sí | 8 / 8 | [Revisión parcial](../CH.md) |
| CY | [batch-03/CY.md](batch-03/CY.md) | 2 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| FI | [batch-04/FI.md](batch-04/FI.md) | 2 | Wikipedia | Sí | 6 / 6 | [Revisión parcial](../FI.md) |
| GB | [batch-04/GB.md](batch-04/GB.md) | 1 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| GG | [batch-05/GG.md](batch-05/GG.md) | 1 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| GR | [batch-05/GR.md](batch-05/GR.md) | 1 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| HU | [batch-05/HU.md](batch-05/HU.md) | 2 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| IE | [batch-06/IE.md](batch-06/IE.md) | 1 | Wikipedia | Sí | 8 / 8 | [Revisión parcial](../IE.md) |
| IT | [batch-06/IT.md](batch-06/IT.md) | 2 | Wikipedia | Sí | 8 / 8 | [Revisión parcial](../IT.md) |
| LT | [batch-07/LT.md](batch-07/LT.md) | 1 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| LU | [batch-07/LU.md](batch-07/LU.md) | 2 | Wikipedia | Sí | 6 / 6 | [Revisión parcial](../LU.md) |
| LV | [batch-07/LV.md](batch-07/LV.md) | 2 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| MD | [batch-07/MD.md](batch-07/MD.md) | 2 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |

### T2 · 17 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| ME | [batch-07/ME.md](batch-07/ME.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| MK | [batch-08/MK.md](batch-08/MK.md) | 4 | Wikipedia | Sí | 5 / 5 | Sin cotejo individual |
| NL | [batch-09/NL.md](batch-09/NL.md) | 4 | Wikipedia, Grokipedia | Sí | 4 / 8 ⚠ | Sin cotejo individual |
| PL | [batch-09/PL.md](batch-09/PL.md) | 4 | — | Sí | 8 / 8 | Sin cotejo individual |
| RU | [batch-10/RU.md](batch-10/RU.md) | 4 | — | Sí | 8 / 8 | Sin cotejo individual |
| SI | [batch-10/SI.md](batch-10/SI.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| SJ | [batch-11/SJ.md](batch-11/SJ.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| SK | [batch-11/SK.md](batch-11/SK.md) | 4 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| XK | [batch-13/XK.md](batch-13/XK.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| AE | [batch-01/AE.md](batch-01/AE.md) | 4 | Grokipedia | Sí | 6 / 6 | Sin cotejo individual |
| AF | [batch-01/AF.md](batch-01/AF.md) | 4 | Grokipedia | Sí | 7 / 7 | Sin cotejo individual |
| AZ | [batch-01/AZ.md](batch-01/AZ.md) | 4 | Grokipedia | Sí | 6 / 8 ⚠ | Sin cotejo individual |
| BD | [batch-01/BD.md](batch-01/BD.md) | 4 | Wikipedia, Grokipedia | Sí | 6 / 5 ⚠ | Sin cotejo individual |
| BH | [batch-02/BH.md](batch-02/BH.md) | 4 | Wikipedia, Grokipedia | Sí | 6 / 6 | Sin cotejo individual |
| CC | [batch-02/CC.md](batch-02/CC.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| CN | [batch-03/CN.md](batch-03/CN.md) | 4 | Wikipedia | Sí | — / 8 | Sin cotejo individual |
| HK | [batch-05/HK.md](batch-05/HK.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |

### T3 · 17 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| IO | [batch-06/IO.md](batch-06/IO.md) | 4 | Wikipedia, Grokipedia | Sí | 4 / 4 | Sin cotejo individual |
| IR | [batch-06/IR.md](batch-06/IR.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| JO | [batch-06/JO.md](batch-06/JO.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| KG | [batch-06/KG.md](batch-06/KG.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| KR | [batch-07/KR.md](batch-07/KR.md) | 4 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| KW | [batch-07/KW.md](batch-07/KW.md) | 4 | Wikipedia | Sí | 5 / 5 | Sin cotejo individual |
| KZ | [batch-07/KZ.md](batch-07/KZ.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| LA | [batch-07/LA.md](batch-07/LA.md) | 4 | Wikipedia, Grokipedia | Sí | 4 / 8 ⚠ | Sin cotejo individual |
| MM | [batch-08/MM.md](batch-08/MM.md) | 4 | Wikipedia, Grokipedia | Sí | 6 / 6 | Sin cotejo individual |
| MV | [batch-08/MV.md](batch-08/MV.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| NP | [batch-09/NP.md](batch-09/NP.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| PH | [batch-09/PH.md](batch-09/PH.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| SG | [batch-10/SG.md](batch-10/SG.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| TH | [batch-11/TH.md](batch-11/TH.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| TJ | [batch-11/TJ.md](batch-11/TJ.md) | 3 | Wikipedia, Grokipedia | Sí | 4 / 4 | Sin cotejo individual |
| TR | [batch-12/TR.md](batch-12/TR.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| VN | [batch-12/VN.md](batch-12/VN.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |

### T4 · 17 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| BF | [batch-02/BF.md](batch-02/BF.md) | 4 | — | Sí | 5 / 5 | Sin cotejo individual |
| BI | [batch-02/BI.md](batch-02/BI.md) | 4 | Wikipedia, Grokipedia | Sí | 5 / 8 ⚠ | Sin cotejo individual |
| BJ | [batch-02/BJ.md](batch-02/BJ.md) | 4 | Wikipedia, Grokipedia | Sí | 6 / 6 | Sin cotejo individual |
| CD | [batch-02/CD.md](batch-02/CD.md) | 4 | Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| CM | [batch-03/CM.md](batch-03/CM.md) | 4 | Wikipedia | Sí | — / 5 | Sin cotejo individual |
| CV | [batch-03/CV.md](batch-03/CV.md) | 4 | Wikipedia | Sí | — / 7 | Sin cotejo individual |
| DJ | [batch-03/DJ.md](batch-03/DJ.md) | 4 | Wikipedia | Sí | — / 3 | Sin cotejo individual |
| DZ | [batch-04/DZ.md](batch-04/DZ.md) | 4 | Wikipedia | Sí | — / 7 | Sin cotejo individual |
| EH | [batch-04/EH.md](batch-04/EH.md) | 4 | Wikipedia | Sí | — / 6 | Sin cotejo individual |
| ER | [batch-04/ER.md](batch-04/ER.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| GA | [batch-04/GA.md](batch-04/GA.md) | 4 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| GH | [batch-05/GH.md](batch-05/GH.md) | 4 | Wikipedia | Sí | 4 / 4 | Sin cotejo individual |
| GQ | [batch-05/GQ.md](batch-05/GQ.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| KM | [batch-06/KM.md](batch-06/KM.md) | 4 | Wikipedia | Sí | 4 / 4 | Sin cotejo individual |
| MA | [batch-07/MA.md](batch-07/MA.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| MU | [batch-08/MU.md](batch-08/MU.md) | 4 | Wikipedia | Sí | 5 / 5 | Sin cotejo individual |
| MZ | [batch-08/MZ.md](batch-08/MZ.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |

### T5 · 17 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| NE | [batch-09/NE.md](batch-09/NE.md) | 4 | Wikipedia, Grokipedia | Sí | 4 / 4 | Sin cotejo individual |
| NG | [batch-09/NG.md](batch-09/NG.md) | 4 | Wikipedia | Sí | 4 / 6 ⚠ | Sin cotejo individual |
| RE | [batch-10/RE.md](batch-10/RE.md) | 4 | — | Sí | 8 / 8 | Sin cotejo individual |
| RW | [batch-10/RW.md](batch-10/RW.md) | 4 | Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| SO | [batch-11/SO.md](batch-11/SO.md) | 4 | Wikipedia | Sí | 4 / 4 | Sin cotejo individual |
| SZ | [batch-11/SZ.md](batch-11/SZ.md) | 4 | Wikipedia | Sí | 5 / 5 | Sin cotejo individual |
| TD | [batch-11/TD.md](batch-11/TD.md) | 3 | Wikipedia | Sí | 5 / 5 | Sin cotejo individual |
| TG | [batch-11/TG.md](batch-11/TG.md) | 4 | Wikipedia, Grokipedia | Sí | 4 / 4 | Sin cotejo individual |
| TZ | [batch-12/TZ.md](batch-12/TZ.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| ZM | [batch-13/ZM.md](batch-13/ZM.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| ZW | [batch-13/ZW.md](batch-13/ZW.md) | 3 | Wikipedia | Sí | 8 / 6 ⚠ | Sin cotejo individual |
| AG | [batch-01/AG.md](batch-01/AG.md) | 4 | — | Sí | 8 / 8 | Sin cotejo individual |
| AI | [batch-01/AI.md](batch-01/AI.md) | 4 | — | Sí | 4 / 4 | Sin cotejo individual |
| AR | [batch-01/AR.md](batch-01/AR.md) | 4 | Grokipedia | Sí | 7 / 8 ⚠ | Sin cotejo individual |
| AW | [batch-01/AW.md](batch-01/AW.md) | 4 | — | Sí | 7 / 7 | Sin cotejo individual |
| BL | [batch-02/BL.md](batch-02/BL.md) | 4 | Wikipedia | Sí | 4 / 6 ⚠ | Sin cotejo individual |
| BO | [batch-02/BO.md](batch-02/BO.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |

### T6 · 17 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| BQ | [batch-02/BQ.md](batch-02/BQ.md) | 4 | Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| BS | [batch-02/BS.md](batch-02/BS.md) | 4 | — | Sí | 6 / 6 | Sin cotejo individual |
| BZ | [batch-02/BZ.md](batch-02/BZ.md) | 4 | — | Sí | 3 / 3 | Sin cotejo individual |
| CW | [batch-03/CW.md](batch-03/CW.md) | 4 | Wikipedia | Sí | — / 8 | Sin cotejo individual |
| DO | [batch-04/DO.md](batch-04/DO.md) | 4 | Wikipedia | Sí | — / 8 | Sin cotejo individual |
| FK | [batch-04/FK.md](batch-04/FK.md) | 4 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| GL | [batch-05/GL.md](batch-05/GL.md) | 4 | Wikipedia | Sí | 5 / 5 | Sin cotejo individual |
| HN | [batch-05/HN.md](batch-05/HN.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| HT | [batch-05/HT.md](batch-05/HT.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| JM | [batch-06/JM.md](batch-06/JM.md) | 4 | Wikipedia | Sí | 7 / 7 | Sin cotejo individual |
| KN | [batch-06/KN.md](batch-06/KN.md) | 4 | Wikipedia, Grokipedia | Sí | 5 / 5 | Sin cotejo individual |
| KY | [batch-07/KY.md](batch-07/KY.md) | 4 | Wikipedia | Sí | 4 / 4 | Sin cotejo individual |
| MX | [batch-08/MX.md](batch-08/MX.md) | 4 | Wikipedia, Grokipedia | Sí | 8 / 8 | Sin cotejo individual |
| NI | [batch-09/NI.md](batch-09/NI.md) | 4 | Wikipedia | Sí | 4 / 8 ⚠ | Sin cotejo individual |
| PE | [batch-09/PE.md](batch-09/PE.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| PM | [batch-09/PM.md](batch-09/PM.md) | 4 | — | Sí | 8 / 8 | Sin cotejo individual |
| SV | [batch-11/SV.md](batch-11/SV.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |

### T7 · 17 códigos

| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |
| --- | --- | ---: | --- | --- | ---: | --- |
| VC | [batch-12/VC.md](batch-12/VC.md) | 4 | Wikipedia, Grokipedia | Sí | 3 / 3 | Sin cotejo individual |
| VE | [batch-12/VE.md](batch-12/VE.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| VG | [batch-12/VG.md](batch-12/VG.md) | 4 | Wikipedia, Grokipedia | Sí | 5 / 5 | Sin cotejo individual |
| CK | [batch-03/CK.md](batch-03/CK.md) | 4 | Wikipedia | Sí | — / 4 | Sin cotejo individual |
| FM | [batch-04/FM.md](batch-04/FM.md) | 4 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| GU | [batch-05/GU.md](batch-05/GU.md) | 4 | Wikipedia | Sí | 5 / 5 | Sin cotejo individual |
| MP | [batch-08/MP.md](batch-08/MP.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| NR | [batch-09/NR.md](batch-09/NR.md) | 3 | Wikipedia | Sí | 6 / 6 | Sin cotejo individual |
| NU | [batch-09/NU.md](batch-09/NU.md) | 4 | — | Sí | 8 / 8 | Sin cotejo individual |
| PG | [batch-09/PG.md](batch-09/PG.md) | 4 | — | Sí | 4 / 4 | Sin cotejo individual |
| PN | [batch-10/PN.md](batch-10/PN.md) | 4 | — | Sí | 4 / 4 | Sin cotejo individual |
| TK | [batch-11/TK.md](batch-11/TK.md) | 4 | Wikipedia, Grokipedia | Sí | 6 / 6 | Sin cotejo individual |
| TV | [batch-12/TV.md](batch-12/TV.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| VU | [batch-13/VU.md](batch-13/VU.md) | 4 | Wikipedia | Sí | 8 / 8 | Sin cotejo individual |
| WS | [batch-13/WS.md](batch-13/WS.md) | 4 | Wikipedia, Grokipedia | Sí | 6 / 6 | Sin cotejo individual |
| BV | [batch-02/BV.md](batch-02/BV.md) | 4 | Wikipedia | Sí | 4 / 4 | Sin cotejo individual |
| TF | [batch-11/TF.md](batch-11/TF.md) | 4 | Wikipedia | Sí | 7 / 7 | [Incidencia cotejada; sin integrar](../TF.md) |

## Pendientes antes de llamar a una ficha «validada»

1. Abrir y contrastar las fuentes de cada afirmación controvertida, en particular adopción, proporción, estatus y uso de una enseña; registrar URL, apartado y fecha de acceso verificable. La fecha 29-11-2026 de §2 es posterior al 2026-11-15.
2. Comprobar cada hito frente a la historia y al dibujo del juego; no cambiar automáticamente los `-2`, las fichas Chepin ni BR. No añadir SVG de bandera como foto sin procedencia y licencia.
3. Cotejar autor, licencia, pie y derechos de cabecera y fotos una por una. Conservar WebP y datos previos hasta justificar un cambio concreto.
4. Regenerar **solo** las capas cotejadas, comparar fichas en ES/EN y desktop/móvil, y pasar unidades, tipos, build y E2E completos. Mostrar diferencias antes de enviar o publicar.

Ver [revisión de entrada](REVISION-DE-ENTRADA.md) y [manifiesto de esta copia local](MANIFEST-LOCAL-SHA256.txt).
