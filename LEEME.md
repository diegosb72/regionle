# Datos de fuera

Esta rama no es el juego: guarda datos que el juego necesita y que no están en GitHub, npm ni PyPI.
La escribe el flujo «Traer datos» (pestaña *Actions*), cuando alguien pulsa su botón o cuando una rama del
juego cambia la lista de lo que pide (`scripts/data/pedido.txt`); nadie más escribe aquí.
Qué se trae y de dónde lo dice `scripts/data/outside.mjs`, en la rama del juego.

## Última descarga: 2026-12-21

Hecha con `arena/8a02e2a6-regionle@c9a8e39`. Lo que no se pidió esta vez sigue en la rama `datos` como estaba.

| Archivo | Qué es | De dónde | Licencia | Resultado |
| --- | --- | --- | --- | --- |
| `countries/countries.json` | Lo que Wikidata y Wikipedia dicen de cada país y de su bandera | Wikidata (https://www.wikidata.org) y Wikipedia (https://www.wikipedia.org) | CC0 1.0 lo que dice Wikidata; CC BY-SA 4.0 las fichas de Wikipedia, cada una bajo el título de su página | 4140 kB · nombre oficial de 241 de 251 países, lema de 187, himno de 234, bandera de 243; 235 banderas con fecha; 974 fichas de Wikipedia |
| `countries/texts.json` | Cómo empieza Wikipedia a hablar de cada país y de su bandera | Wikipedia (https://www.wikipedia.org) | CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/): cada texto es de los autores de su página, que es la que le da nombre | 1873 kB · el comienzo de 970 de 970 páginas, de 249 fichas (en: 485, es: 485) |
| `photos/photos.json` | Fotografías de las fichas de los países | Wikimedia Commons (https://commons.wikimedia.org) | La de cada archivo, que su entrada dice: dominio público o una licencia libre | 162 kB · 300 fotografías de 249 fichas: 300 traídas (199.547 kB) |
| `arms/arms.json` | Escudo de cada país | Wikidata (https://www.wikidata.org) y Wikimedia Commons (https://commons.wikimedia.org) | Lo de Wikidata, CC0; cada imagen, la licencia que dice su entrada: dominio público o una licencia libre | 130 kB · escudo de 239 de 251 países: 241 imágenes traídas (21.466 kB); 4 elegidos a mano |
