# Recepción y revisión de los cuatro lotes Chepin T4–T7

**Estado: 4/4 envíos recibidos, pero NO aprobados ni integrados.** Son **76 adjuntos**: **68 expedientes `-2.md`** (17 por tanda) y ocho guías (cuatro README + cuatro TEMPLATE). Sus copias se guardan en [`batch-01/`](batch-01/), [`batch-02/`](batch-02/), [`batch-03/`](batch-03/) y [`batch-04/`](batch-04/), sin renombrar los originales. Los [76 SHA-256](MANIFEST-LOCAL-SHA256.txt) verifican las **copias locales**, no la veracidad del contenido ni la procedencia externa.

El inventario coincide exactamente con la columna Chepin de T4–T7 en `scripts/data/profiles-completion-batches.json`: 68 códigos distintos, ninguno repetido o ausente. No se confunden con los códigos Sigma anteriores.

| Ronda | Lote 1 | Lote 2 | Lote 3 | Lote 4 | Total |
| --- | --- | --- | --- | --- | ---: |
| Chepin T4 | AO, BW, CF, CG, CI, EG, ET, GM | GN, GW, KE, LR, LS, LY, MG, ML, MR | — | — | 17 |
| Chepin T5 | BB, BM, CL, CO, CR, CU | — | MW, NA, SC, SD, SL, SN, SS, ST, TN | YT, ZA | 17 |
| Chepin T6 | DM, EC, GD, GF | GP, GT, GY, LC, MF, MQ, MS | PA, PR, PY, SR, SX, TC | — | 17 |
| Chepin T7 | AS, FJ | GS, HM, KI, MH | NC, NF, PF, PW, SB | TO, TT, US, UY, VI, WF | 17 |

**Resultado de la revisión conjunta:** [REVISION-CONJUNTA.md](REVISION-CONJUNTA.md) separa comprobaciones de estructura/Commons, cotejos puntuales con fuentes y bloqueos editoriales. El comprobador local reproducible es `node scripts/data/research-tools/chepin-audit.mjs`; **no** abre fuentes remotas ni modifica fichas. Ninguno de estos `-2.md` ha sustituido manuscritos o cambiado fichas `public/` y `docs/`.

**Siguiente paso condicionado:** subsanar los errores de identidad, diseño, estatus, fechas y cronologías del informe; después contrastar por expediente fuentes y textos ES/EN, imágenes y licencias antes de proponer cambios. No publicar, subir ni fusionar cambios para aprobación sin mostrar antes diferencias y pruebas.
