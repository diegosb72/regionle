# Apuntes técnicos de Chepin T3

Estos tres módulos se conservaron desde borradores temporales para dejar trazabilidad de cómo se prepararon las 17 fichas T3. **No son pasos de la compilación ni deben ejecutarse de nuevo sin revisión:**

- `chepin-t3-data.mjs`: fuentes, borradores bilingües y auditorías de eventos. Una corrección posterior en el expediente de Omán elimina una falsa referencia a una independencia colonial británica; el cotejo posterior de la ley turcomana documenta su artículo 2 y el desacuerdo de Britannica.
- `chepin-t3-apply.mjs`: **aplicación única ya ejecutada**. Añade claves y rechaza que existan; volver a ejecutarla puede interrumpir una tanda a mitad de escritura. Los resultados vivos están en las capas JSON de `scripts/data/`.
- `chepin-t3-markdown.mjs`: generador de la **primera versión** de los 17 expedientes, también ya ejecutado. Sobrescribe Markdown y borraría correcciones editoriales posteriores. Los expedientes vivos están en `scripts/data/profiles-research/<CÓDIGO>.md`.

Para cambiar una ficha, editar la capa de entrada correspondiente y el expediente, ejecutar `npm run data:profiles` y comprobar pruebas y paridad. Nunca editar los JSON generados de `public/data/profiles/` o `docs/` a mano.
