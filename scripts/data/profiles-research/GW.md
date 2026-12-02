# GW — Guinea-Bisáu · contraste independiente

**Tanda:** Chepin T4; **estado:** propuesta integrada solo en la rama local, no aprobada ni publicada. No se importó [GW-2.md](chepin-uploads/batch-02/GW-2.md). El corte editorial general del inventario Chepin es **15-11-2026**; las fechas de consulta declaradas por el adjunto no son evidencia de acceso en esta revisión. Las páginas citadas abajo se abrieron para esta corrección; no se conserva hora de consulta individual.

## 1–2. Problema, dibujo y fuentes

La ficha generada ya decía `flag.adopted: "1973"` e incluía una historia que separaba proclamación (1973) y reconocimiento portugués (1974), pero la **entradilla de Wikipedia en español de la bandera decía 1974** como adopción. Al incorporar explicación propia ES/EN, el generador deja de mostrar **ambas** entradillas; no reescribe una cita ajena. `gw.svg` es el icono del juego, normalizado a 3:4; `flag.ratio: "1:2"` procede de FOTW, no del artículo constitucional.

| Referencia abierta | Qué sustenta | Límite |
| --- | --- | --- |
| [Presidencia de Guinea-Bisáu, perfil y «National Flag»](https://www.presidencia.gw/en/sobre-a-guin%C3%A9-bissau-1) | Geografía, Bijagós, Kaabu; proclamación **24-09-1973**, reconocimiento en **1974**; adopción de la bandera en **1973** y simbolismo explicado por Presidencia. | Página institucional con enlaces y material de Wikipedia; no reproduce el acto original. No utilizar sus cifras de población como actuales. |
| [Constitución fechada 24-09-1973, art. 2, reproducción de NOVA School of Law](https://cedis.novalaw.unl.pt/wp-content/uploads/2021/01/Const-Guine-73.pdf) | Tres bandas de **igual superficie**; roja vertical con estrella negra, amarilla superior, verde inferior. | Reproducción académica, no ejemplar contemporáneo ni plano con medidas de paño. La fecha del documento no certifica por sí sola la hora de primer izado. |
| [FOTW, «Guinea Bissau», construcción y adopción](https://www.crwflags.com/fotw/flags/gw.html), y [bandera del PAIGC](https://www.crwflags.com/fotw/flags/gw%7Dpaigc.html) | Dibujo **aproximado 1:2** y antecedentes del PAIGC: sus siglas aparecen en la enseña partidaria bajo la estrella y **no** en la nacional. | En su relato atribuye la proclamación al **23-09-1973**, frente al **24** del documento y de Presidencia; no dirimir qué acto/día quiso fechar sin registro original. La variante partidaria 2:3 también existe; no atribuirla al paño nacional. |
| [ONU, fotografía de izado en Nueva York de 18-09-1974](https://media.un.org/photo/en/asset/oun7/oun7733155) | Uso posterior al reconocimiento. | No es una fotografía de 1973 ni prueba primera adopción; **no se incorpora** por sus condiciones de uso. |

## 3–6. Cambio local y reservas

Se añadieron **dos párrafos originales por idioma** sobre ubicación e historia de la proclamación en `profiles-editorial.json`, y una explicación bilingüe del artículo 2, la estrella y la genealogía partidaria, con enlaces por sección y dos notas de partes. `profiles-history.json` ahora atribuye el diseño constitucional a 1973 sin convertir el reconocimiento en adopción, y adjunta fuentes del hecho; no se añadió una imagen de bandera histórica sin cotejo del dibujo y licencia. **No se precisa día para `flag.adopted`**: el 23/24, la fecha del documento, la proclamación y un posible izado deben distinguirse. El PDF respalda el texto del artículo, no un ratio legal 1:2.

## 7. Galería existente: cinco fotos, sin nuevas incorporaciones

Se abrieron las páginas de los archivos de Commons y se comprobó el rótulo de autor/licencia, pero **no se descargaron ni compararon los originales con los WebP locales**. Los hashes del manifiesto de release solo permiten verificar esas copias locales si se ejecuta su comprobador; cabecera fuera del manifiesto.

| Archivo Commons | Identificación, autor y licencia en su página | Decisión sobre el pie |
| --- | --- | --- |
| [Lagoa com hipopótamos 03 (cropped).jpg](https://commons.wikimedia.org/wiki/File:Lagoa_com_hipop%C3%B3tamos_03_(cropped).jpg) (cabecera) | Laguna en **isla de Orango**, Joehawkins, **CC BY-SA 4.0**; recorte/aclarado por DarwIn en historial. | Se retiró «Parque Nacional» del pie: la página abierta solo sitúa la imagen en la isla. |
| [Palácio Presidencial em Bissau (2).jpg](https://commons.wikimedia.org/wiki/File:Pal%C3%A1cio_Presidencial_em_Bissau_(2).jpg) | Palacio en Bisáu, Joehawkins, **CC BY-SA 4.0**; historial con retoque de terceros. | Se conserva la identificación general. |
| [20130611-DSC 9018 (9290631541) (2).jpg](https://commons.wikimedia.org/wiki/File:20130611-DSC_9018_(9290631541)_(2).jpg) | Paisaje georreferenciado en Guinea-Bisáu, jbdodane, **CC BY 2.0**; revisión de licencia Flickr registrada en Commons. | Pie genérico; no se inventa un nombre de localidad. |
| [Gvineja Bisau u ožujku 2026.jpg](https://commons.wikimedia.org/wiki/File:Gvineja_Bisau_u_o%C5%BEujku_2026.jpg) | Paisaje con geolocalización próxima a Bisáu, August Dominus, **CC0**. | Pie conservado, no se identifica la plantación. |
| [Banco Centra Da Guine Bissau.JPG](https://commons.wikimedia.org/wiki/File:Banco_Centra_Da_Guine_Bissau.JPG) | Edificio identificado en el texto original como **banco nacional**, Mailsonribeiro, **dominio público según Commons**. | «Banco central» no está demostrado por esa descripción: pie ES/EN corregido a identificación atribuida a Commons. |

**Pendiente antes de aprobar:** cotejar gaceta original/acta de adopción e izado, confirmar dimensiones del paño si se quiere rotularlas como oficiales, verificar los WebP frente a originales Commons y las condiciones de reutilización de cada derivado. Esta revisión **no certifica** las otras fichas ni aprueba el adjunto.
