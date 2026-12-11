# Regionle ∞

### El mapa del mundo, pieza a pieza.

[![Jugar](https://img.shields.io/badge/Jugar-ahora-0F6B70?style=for-the-badge)](https://diegosb72.github.io/regionle/)
[![CI](https://img.shields.io/github/actions/workflow/status/diegosb72/regionle/pruebas.yml?branch=main&label=CI&style=for-the-badge)](https://github.com/diegosb72/regionle/actions/workflows/pruebas.yml)
[![PWA](https://img.shields.io/badge/PWA-sin%20conexi%C3%B3n-7257C8?style=for-the-badge)](https://diegosb72.github.io/regionle/)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-263238?style=for-the-badge)](LICENSE)

[![Regionle: el mapa del mundo, pieza a pieza](./public/social-es.png)](https://diegosb72.github.io/regionle/)

**Regionle** es un juego web gratuito para aprender geografía con mapas interactivos, retos y partidas a tu ritmo. Explora países y territorios, sus regiones, ciudades, capitales, banderas y geografía física. Está en **español e inglés**; no pide cuenta ni muestra anuncios y guarda el progreso en tu navegador.

**[Jugar](https://diegosb72.github.io/regionle/)** · [Español](https://diegosb72.github.io/regionle/es.html) · [English](https://diegosb72.github.io/regionle/en.html)

## Qué puedes hacer

- **Explorar el mundo:** mapas de países, regiones, ciudades, ríos, mares, montañas y más.
- **Descubrir banderas:** miles de enseñas de países, regiones, ciudades, organizaciones y pueblos, además de banderas históricas y señales, con galería y créditos.
- **Aprender jugando:** mapas mudos, siluetas, capitales, cifras, parejas, puzles, juegos de palabras y muchos otros modos.
- **Practicar a tu manera:** elige continentes, países o listas propias; repasa lo que te cuesta con repetición espaciada.
- **Aceptar retos:** juega retos diarios y semanales y comparte resultados mediante enlaces.
- **Llevarlo contigo:** diseño adaptable, instalación como aplicación y funcionamiento sin conexión después de la primera visita.
- **Ajustar la experiencia:** tema claro u oscuro, controles de teclado, tamaño de texto, alto contraste, paleta para daltonismo y tipografía de lectura.

## Stack

**React · TypeScript · Vite · D3 · Zustand**

Pruebas con **Vitest** y **Playwright**.

## Desarrollo local

Necesitas **Node.js 22** (la versión que utiliza la integración continua).

```bash
git clone https://github.com/diegosb72/regionle.git
cd regionle
npm ci
npm run dev
```

Comprobaciones habituales:

```bash
npm test            # pruebas unitarias
npm run typecheck   # comprobación de tipos
npm run build       # compilación de producción en dist/
```

Para las pruebas de navegador, instala Chromium una vez y ejecuta Playwright:

```bash
npx playwright install chromium
npm run e2e
```

`npm run build:pages` compila la versión para GitHub Pages en `docs/`.

## Proyecto y atribuciones

- [Documentación funcional y técnica detallada](DOCUMENTACION-DETALLADA.md)
- [Fuentes y licencias de datos e imágenes](DOCUMENTACION-DETALLADA.md#fuentes-y-licencias)
- [Novedades](CHANGELOG.md)
- [Incidencias e ideas](https://github.com/diegosb72/regionle/issues)

El **código** se distribuye bajo [MIT](LICENSE). Los mapas, datos, banderas, fotografías y otros recursos pueden tener licencias distintas: consulta los créditos que muestra el juego y la documentación de fuentes antes de reutilizarlos.

Inspirado en [regionle.xyz](https://regionle.xyz); este proyecto es una implementación independiente. Mantenido por [diegosb72](https://github.com/diegosb72).
