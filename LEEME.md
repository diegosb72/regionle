# Datos de fuera

Esta rama no es el juego: guarda datos que el juego necesita y que no están en GitHub, npm ni PyPI.
La escribe el flujo «Traer datos» (pestaña *Actions*), cuando alguien pulsa su botón o cuando una rama del
juego cambia la lista de lo que pide (`scripts/data/pedido.txt`); nadie más escribe aquí.
Qué se trae y de dónde lo dice `scripts/data/outside.mjs`, en la rama del juego.

## Última descarga: 2026-12-16

Hecha con `arena/baec5cdd-regionle@617d8b9`. Lo que no se pidió esta vez sigue en la rama `datos` como estaba.

| Archivo | Qué es | De dónde | Licencia | Resultado |
| --- | --- | --- | --- | --- |
| `geoboundaries/adm1.json` | Divisiones de primer nivel de Kenia, Sudán del Sur, Ghana y Marruecos | geoBoundaries (https://www.geoboundaries.org), gbOpen | La de cada país, que su entrada dice: dominio público, CC0, CC BY, CC BY-SA u ODbL (nunca NC ni ND) | 1,4 kB · KEN 47, SSD 10, GHA 16, MAR 12 |
| `wikidata/iso-3166-2.json` | Códigos ISO 3166-2 de las divisiones de Kenia, Ghana, Marruecos y Sudán del Sur | Wikidata (https://www.wikidata.org) | CC0 1.0 | 16 kB · 186 códigos (KE 55, GH 17, MA 104, SS 10) |
