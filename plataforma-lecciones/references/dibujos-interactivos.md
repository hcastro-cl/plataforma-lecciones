# Dibujos, portada, scripts e interactivos

Contenido: 1. Dibujos · 2. Portada de la unidad · 3. Scripts y GeoGebra · 4. Interactivos aparte

## 1. Dibujos (todos los cursos)

Cuando se pueda, llevan un dibujo las motivaciones, los ejemplos, los ejercicios y los talleres.

- **Toda imagen nueva es SVG**, escrita a mano, legible y con comentarios: otra persona tiene que poder corregirla.
- Va en `recursos/` de la unidad y se enlaza con ruta relativa, `data-src` y `alt`:

```html
<p style="text-align: center;"><img data-src="recursos/mi-dibujo.svg" style="width: 45%;" alt="Describe lo que muestra el dibujo."></p>
```

- Colores: `#193958` (líneas y letras) y `#9dc3e6` (relleno); como relleno claro, `#e3eefa`. Letras de 24 o más en un ancho
  de 640: se leen desde el fondo de la sala.
- Con `<title>`. Dentro del SVG, `<` se escribe `&lt;`.
- Sin scripts, atributos `on…`, `foreignObject`, `DOCTYPE` ni enlaces externos.
- Ejemplo: [../assets/recursos/notas-ana.svg](../assets/recursos/notas-ana.svg).

**Fórmulas dentro de un dibujo.** Un SVG no entiende `\( … \)`, y los scripts no corren dentro de una imagen: MathJax no sirve ahí. Se
escribe el LaTeX en un `<g>` vacío y un programa lo convierte en trazos, con la misma letra de las diapositivas:

```html
<g data-tex="\frac{a}{b}" data-tamano="30" data-ancla="middle" transform="translate(120 80)" fill="#193958"></g>
```

```bash
python3 scripts/formulas_svg.py RUTA/recursos/mi-dibujo.svg
```

- `transform` dice dónde se apoya el texto; `data-ancla`, qué parte queda en ese punto (`start`, `middle` o `end`), y `data-tamano`,
  el tamaño de la letra. Necesita Chrome, Chromium o Edge.
- El LaTeX queda en el archivo. Para cambiar la fórmula, edite `data-tex` (no los trazos) y **vuelva a correrlo**: mientras no lo haga, se
  ve la anterior, o nada si es nueva. `revisar_leccion.py` avisa si falta.
- Úselo para fracciones, raíces, sumatorias, potencias y letras de una fórmula. Las palabras y los números sueltos pueden ir en `<text>`.
- Cada fórmula agrega unos 4 KB, menos si es corta. No hace falta convertir los dibujos que ya se leen bien.
- El LaTeX se puede leer en el archivo: tampoco ahí escriba la respuesta de una pregunta.

**No debe delatar la respuesta**, ni en el dibujo, ni en el `<title>`, ni en el `alt`. Ponga «?» en lo que se pregunta. Si la
figura es la respuesta, va dentro de la solución. Los esquemas «antes → después» son los que más fallan.

**Mírelo siempre** con `medir_diapositivas.py --ver`. Fallas frecuentes: texto más ancho que su caja, rótulos encimados,
objetos que no se apoyan donde corresponde (un auto hundido en el camino), espacio vacío que agranda la diapositiva.

Si el mismo objeto aparece en dos dibujos, dibújelo igual. Si se repite dentro de uno, defínalo una vez con `<g id>` y
`<use href="#…">`.

Antes de borrar o cambiar un dibujo, busque qué lecciones lo usan. Si deja de usarse, avise o bórrelo con el cambio.

## 2. Portada de la unidad: `portada.svg` (formato nuevo)

El fondo de la portada es **un solo archivo, `portada.svg`, en la carpeta de la unidad**, junto a las lecciones. Vale para todas
ellas: cambiarlo las cambia todas. No se menciona en el HTML: la Plataforma lo encuentra por su nombre. En la lección queda solo el
título:

```html
<section id="title-slide" class="instmat">
  <h1 class="title">Promedio</h1>
  <p class="lesson-style">Qué podrá hacer el estudiante al terminar.</p>
</section>
```

Cada curso, o cada unidad, puede tener el suyo, con colores y un dibujo que evoquen sus contenidos: barras y un promedio en
estadística, una curva y su tangente en cálculo, sólidos en geometría. La distribución (insignia, título, logo) es común.

**Antes de crear uno, mire si la unidad ya lo tiene**: si está, no lo cambie por una sola lección. Para una unidad nueva de un
curso que ya tiene portada, proponga copiar la de la otra unidad. Si no hay ninguno, la
lección muestra una portada general de matemáticas: funciona, pero conviene que cada unidad tenga la suya.

Parta de [../assets/portada.svg](../assets/portada.svg):

- `viewBox="0 0 1280 640"`. Cubre toda la portada y se ajusta desde la esquina inferior derecha; lo que sobra se corta arriba o a
  la izquierda.
- **Fondo oscuro** en todo el ancho: el título es blanco y la insignia, casi blanca.
- **Dibujo abajo a la derecha**, en tonos claros, dentro de x ≥ 750, y ≥ 330. Pruebe con el **título más largo** de la
  unidad: no deben tocarse.
- Las reglas de los dibujos de la sección 1: escrito a mano, con comentarios, sin scripts ni enlaces. También puede llevar fórmulas. Puede llevar animación
  suave con CSS, que se detenga con `prefers-reduced-motion`.
- Al imprimir no sale: la portada va en blanco con letras oscuras. No hay que hacer nada.

Acuérdela con el profesor en la primera lección y anótela en `plan.md`, si lo hay. Mírela con
`medir_diapositivas.py LECCION --ver title-slide salida.png`.

## 3. Scripts y GeoGebra

Una lección puede llevar scripts. Lo que hay que saber:

- **El servidor elimina los `<script>` que no contienen la palabra `GGBApplet`**, sin avisar. Los de GeoGebra la tienen; en
  otro script que haga falta, póngala en un comentario (`// GGBApplet: …`).
- Se ejecutan después de cargar la lección, y no en la vista de impresión.
- Corren con la sesión de quien abre la lección: no pegue código que no entienda ni de origen dudoso.

Para GeoGebra copie el ejemplo completo de [../assets/clase999.html](../assets/clase999.html) (diapositiva `explorar-notas` y el
script del final), o el de otra lección del mismo curso:

```html
<div class="ggb-wrapper" style="width: 900px; height: 430px; margin-bottom: 0;">
  <div id="ggb-element-101" style="width: 900px; height: 430px;"></div>
  <img id="ggb-imagen-101" class="ggb-print-img" src="recursos/grafico.svg" alt="Qué muestra" style="width: 70%;">
</div>
```

- **Siempre con su imagen** `ggb-print-img`: es la que se imprime y la que se ve si no hay internet.
- `id` distintos en cada lección y applet. Tamaño fijo, para que la diapositiva se pueda medir.
- El script espera a que exista `GGBApplet` antes de usarlo; si no llega, muestra la imagen y desactiva los controles.
- Construya con comandos (`api.evalCommand('…')`), que otra persona puede leer y corregir, mejor que con un archivo `.ggb`.
- Controles HTML (`<input type="range">`) para lo que se mueve: se leen mejor que los deslizadores de GeoGebra. Detenga la
  propagación de `keydown`, o las flechas cambiarán de diapositiva.
- La posición inicial no debe mostrar la respuesta de una pregunta de la lección.
- Mírelo con `medir_diapositivas.py --ver`, con internet. Un script con errores deja el espacio en blanco.
- Si le dan un enlace como inspiración, use la idea matemática y haga su propia construcción.

## 4. Interactivos aparte

Sirven para algo hecho con JavaScript propio, sin GeoGebra ni internet. Son una **página aparte** en `interactivos/`:

```html
<iframe data-src="interactivos/mi-interactivo.html" title="Qué es" sandbox="allow-scripts" style="width: 100%; height: 350px; border: 1px solid #ccd5de; border-radius: 8px;"></iframe>
```

- `sandbox="allow-scripts"` y **nunca** `allow-same-origin`: con los dos, el programa actuaría con la sesión de quien abre
  la lección.
- Parta de [../assets/interactivos/interactivo-ejemplo.html](../assets/interactivos/interactivo-ejemplo.html): JavaScript
  simple y SVG, sin bibliotecas, con la hoja de estilos del curso, `<output aria-live>`, `<noscript>` y
  controles con `<label>`.
- Debe mostrar algo útil antes de mover nada, porque no todos lo tocarán.
- **Fórmulas:** puede usar el MathJax local de la Plataforma (no es internet). En el `<head>`, antes de cargarlo:
  `window.MathJax = { loader: { paths: { fonts: 'RAIZ/mathjax-fonts' } }, output: { font: 'mathjax-stix2', linebreaks: { inline: false } }, options: { menuOptions: { settings: { enrich: false, speech: false, braille: false, collapsible: false } } }, startup: { typeset: false, ready: … } }`
  y `<script defer src="RAIZ/mathjax/tex-svg.js">`, con `RAIZ` igual que en el enlace a `style.css`. Componga solo la
  lectura: `MathJax.typesetClear([el])`, cambie el contenido y `MathJax.typesetPromise([el])`, en cadena y solo con el
  último cambio. Muestre una versión en texto mientras MathJax no carga, y no componga en cada cuadro de una animación.
  **Apague la lectura por voz** (`menuOptions` de arriba): usa un *worker*, que no arranca en el iframe con `sandbox`, y
  `typesetPromise` queda sin resolver: la primera fórmula se ve, pero ya no cambia. Avise cuando MathJax esté listo con
  `startup.ready` (`defaultReady()` y luego `MathJax.startup.promise.then(…)`), no desde `pageReady`. Pruébelo moviendo
  los controles, no solo mirando la primera imagen.
  Ejemplos: `funciones-trig.html` y `ecuaciones-trig.html` de `IntroMate/UnidadIII/interactivos`.
- `style.css` limita el alto de los SVG del interactivo a 155px. Para uno más alto, use en ese SVG
  `style="max-height: none; height: 340px;"`.
- Pruebe los extremos de cada control.
- En un paquete sin servidor, la hoja de estilos no se carga desde ese enlace: para verlo bien, ponga temporalmente
  `../../assets/styles/style.css`, y avise al entregar que hay que volver al enlace original.
- **GeoGebra no funciona dentro de un `iframe` con `sandbox`**: va en la lección (sección 3).

**Dibujos en 3D:** se pueden hacer con SVG y JavaScript (proyectar los vértices, dibujar las caras de atrás hacia
adelante). `interactivos/cubo-binomio.html` de `VeranoI/UnidadII` es un ejemplo que se gira y se separa en piezas.
