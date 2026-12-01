# Lote T8 — Perfiles de banderas verificados

**Fecha de entrega:** 29-11-2026
**Responsable:** agente
**Códigos incluidos (16):** JM, JO, JP, KE, KG, KH, KI, KM, KN, KP, KR, KW, KY, KZ, LA, LB

## Qué contiene

- 16 perfiles de banderas en formato Markdown con **8 secciones**, una por país/region, redactados en español e inglés, verificados contra fuentes web reales (HTTPS, consultadas el 29-11-2026) y contra los datos propios del juego Regionle (`/home/user/regionle/public/data/profiles/*.json`).
- Un `TEMPLATE.md` con la plantilla estructural resumida de cada perfil.
- Este README.

## Secciones de cada perfil

1. **Lo que ya muestra la ficha** — estado actual de la página de bandera del juego.
2. **Fuentes comprobadas y afirmaciones** — tabla de 4 URLs HTTPS reales, institución, hecho acreditado y fecha de consulta.
3. **Presentación original para sustituir la entradilla de Wikipedia** — párrafos EN/ES y fuente.
4. **Historia territorial ya publicada: revisión** — conservar/corregir, fuente de cada corrección, discrepancias de fechas, soberanía o nombres.
5. **Bandera que enseña el juego: explicación propia** — estatus, fechas verificadas, explicación ES/EN y significados documentados.
6. **Hitos de sus banderas e imágenes históricas** — tabla de hitos con imágenes de Commons (placeholder `pendiente` cuando no hay imagen verificada).
7. **Fotos existentes y candidatas** — criterio: conservar la galería actual por defecto.
8. **Excepciones y entrega** — chequeo final: ES/EN equivalentes, enlaces, fechas, licencias.

## Método de verificación

- Datos del juego: extracción de `/home/user/regionle/public/data/profiles/{código}.json` (lead, flag.adopted/by, ratio, história) para los 16 códigos T8 → `/home/user/t8-current-data.txt`.
- Fuentes web: cada perfil cita 4 URLs HTTPS reales, consultadas el 29-11-2026 (Wikipedia en, Grokipedia, CRW Flags/FOTW, Maps of World, World Atlas, World Flag, FlagDB, 1001 Flags, Britannica, World Country Flags, Vexillology Fandom, Isolated Traveller, Know Korea, Enchanted Learning, World Flags Explained).
- No se copiaron textos de las fuentes: solo se usaron para verificar fechas, ratios, simbolismo y autoridades.

## Notas generales

- KG, KH, KM, KR, KW: el JSON del juego no incluye `flagHistory` o `flag.lead` completo; los hitos se reconstruyeron a partir del lead del juego y de las fuentes web verificadas.
- KY: territorio británico de ultramar, no Estado soberano; la bandera es una enseña territorial (Blue Ensign con escudo), lo que se refleja explícitamente en el perfil.
- Los perfiles son entregables de revisión, sin alterar ningún dato de la vigencia legal en el juego.
