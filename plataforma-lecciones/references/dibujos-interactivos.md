# Dibujos, portada, scripts e interactivos

Contenido: 1. Dibujos · 2. Portada del curso · 3. Scripts y GeoGebra · 4. Interactivos aparte

## 1. Dibujos (todos los cursos)

Cuando se pueda, llevan un dibujo las motivaciones, los ejemplos, los ejercicios y los talleres.

- **Toda imagen nueva es SVG**, escrita a mano, legible y con comentarios: otra persona tiene que poder corregirla.
- Va en `recursos/` de la unidad y se enlaza con ruta relativa, `data-src` y `alt`:

```html
<p style="text-align: center;"><img data-src="recursos/mi-dibujo.svg" style="width: 45%;" alt="Describe lo que muestra el dibujo."></p>
```

- Colores: `#193958` (líneas y letras) y `#9dc3e6` (relleno); como relleno claro, `#e3eefa`. Letras de 24 o más en un ancho
  de 640: se leen desde el fondo de la sala.
- Con `<title>`. Dentro del SVG, `<` se escribe `&lt;`. No entiende LaTeX: use texto y símbolos (`x²`, `√2`).
- Sin scripts, atributos `on…`, `foreignObject`, `DOCTYPE` ni enlaces externos.
- Ejemplo: [../assets/recursos/notas-ana.svg](../assets/recursos/notas-ana.svg).

**No debe delatar la respuesta**, ni en el dibujo, ni en el `<title>`, ni en el `alt`. Ponga «?» en lo que se pregunta. Si la
figura es la respuesta, va dentro de la solución. Los esquemas «antes → después» son los que más fallan.

**Mírelo siempre** con `medir_diapositivas.py --ver`. Fallas frecuentes: texto más ancho que su caja, rótulos encimados,
objetos que no se apoyan donde corresponde (un auto hundido en el camino), espacio vacío que agranda la diapositiva.

Si el mismo objeto aparece en dos dibujos, dibújelo igual. Si se repite dentro de uno, defínalo una vez con `<g id>` y
`<use href="#…">`.

Antes de borrar o cambiar un dibujo, busque qué lecciones lo usan. Si deja de usarse, avise o bórrelo con el cambio.

## 2. Portada del curso (formato nuevo)

Cada curso puede tener su portada, con colores y un dibujo que evoquen sus contenidos: barras y un promedio en estadística,
una curva y su tangente en cálculo, sólidos en geometría. La distribución (insignia, título, logo) es común y no se cambia.
VeranoI conserva la suya, que está en la hoja de estilos.

Copie la portada de [../assets/clase999.html](../assets/clase999.html) y cambie solo:

- los **colores** del fondo en el `<style>`. Que sean oscuros: el título es blanco y la insignia, casi blanca;
- el **dibujo**, un `<svg class="portada-dibujo" aria-hidden="true">` escrito dentro de la diapositiva, en tonos claros.

Reglas:

- **La misma en todas las lecciones del curso.** Acuérdela con el profesor en la primera lección, anótela en `plan.md` y
  cópiela idéntica; si cambia después, cámbiela en todas.
- El dibujo va en la esquina inferior derecha. Pruebe con el **título más largo** del curso: no deben tocarse.
- Conserve `@media screen` y `html:not(.reveal-print)`: gracias a eso la portada se imprime en blanco con letras oscuras.
- Va como `<svg>` dentro de la lección y no como imagen, porque las imágenes se amplían con un clic.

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
- `style.css` limita el alto de los SVG del interactivo a 155px. Para uno más alto, use en ese SVG
  `style="max-height: none; height: 340px;"`.
- Pruebe los extremos de cada control.
- En un paquete sin servidor, la hoja de estilos no se carga desde ese enlace: para verlo bien, ponga temporalmente
  `../../assets/styles/style.css`, y avise al entregar que hay que volver al enlace original.
- **GeoGebra no funciona dentro de un `iframe` con `sandbox`**: va en la lección (sección 3).

**Dibujos en 3D:** se pueden hacer con SVG y JavaScript (proyectar los vértices, dibujar las caras de atrás hacia
adelante). `interactivos/cubo-binomio.html` de `VeranoI/UnidadII` es un ejemplo que se gira y se separa en piezas.
