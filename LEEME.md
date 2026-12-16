# Datos de fuera

Esta rama no es el juego: guarda datos que el juego necesita y que no están en GitHub, npm ni PyPI.
La escribe el flujo «Traer datos» (pestaña *Actions*), cuando alguien pulsa su botón o cuando una rama del
juego cambia la lista de lo que pide (`scripts/data/pedido.txt`); nadie más escribe aquí.
Qué se trae y de dónde lo dice `scripts/data/outside.mjs`, en la rama del juego.

## Última descarga: 2026-12-16

Hecha con `arena/baec5cdd-regionle@a3e612c`. Lo que no se pidió esta vez sigue en la rama `datos` como estaba.

| Archivo | Qué es | De dónde | Licencia | Resultado |
| --- | --- | --- | --- | --- |
| `geoboundaries/adm1.json` | Divisiones de primer nivel de Kenia, Sudán del Sur, Ghana y Marruecos | geoBoundaries (https://www.geoboundaries.org), gbOpen | La de cada país, que su entrada dice; solo se guarda si es dominio público, CC0 o CC BY | 1 kB · KEN 47, SSD 10; sin licencia admitida: GHA, MAR |
