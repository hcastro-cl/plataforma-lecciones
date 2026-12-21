# Formato de una lección

Las secciones marcadas **(todos los cursos)** valen en cualquier lección; las demás, en el formato nuevo (`instmat`).

Contenido: 1. Estructura · 2. Lo que no se admite · 3. Bloques · 4. Soluciones · 5. Tiempos · 6. Talleres · 7. Desafío y
práctica · 8. Fórmulas · 9. Listas y tablas · 10. Que todo quepa · 11. Estilos · 12. Impresión

## 1. Estructura (todos los cursos)

- Un solo `<div class="slides">` con todas las diapositivas. Cada una es un `<section>` con `id`; no se anidan.
- Todas las etiquetas se cierran y en orden. Los `id` no se repiten.
- El nombre de la lección en el menú sale de `<h1 class="title">`.
- UTF-8, sin formateo automático al guardar.

En el formato nuevo, toda diapositiva lleva la clase `instmat` (en lecciones o paquetes anteriores al 17 dic 2026 puede decir
`mate-verano`, que ya no funciona: reemplácela en todo el archivo):

```html
<section id="title-slide" class="instmat">…</section>                            <!-- portada -->
<section id="contenidos" class="instmat title-slide slide level1">…</section>    <!-- contenidos y tiempos -->
<section id="seccion-1" class="instmat slide level3 frame">                      <!-- las demás -->
  <h3 style="text-align: center;">Término general</h3>
  …
</section>
```

En la portada, la insignia con el nombre del curso y el logo los pone el servidor: en el archivo van solo el `<h1>` y el
párrafo `lesson-style`. El fondo es `portada.svg`, en la carpeta de la unidad (dibujos-interactivos.md, sección 2).

En los otros cursos la clase suele ser `slide level3 frame`, sin `instmat`. Copie el patrón de las lecciones vecinas.

## 2. Lo que no se admite

- `<link>`, `<meta>`, `<form>`, `<object>`, `<embed>`, `<base>`, `<frame>`; atributos `on…`; direcciones `javascript:`.
- `<script>` **sí se puede usar**, por ejemplo para GeoGebra, pero el servidor **elimina todo script que no contenga la
  palabra `GGBApplet`** (dibujos-interactivos.md, sección 3). Excepción: el paquete de la Unidad II de VeranoI no admite
  scripts, porque su importador los rechaza.
- Evite `<style>`: use las clases que ya existen o el atributo `style="…"`.
- **(Todos los cursos)** Recursos de internet o de otro curso en imágenes e `iframe`. Un archivo de otro curso da error a
  quien no tiene ese módulo. Use rutas relativas dentro de la unidad: `recursos/dibujo.svg`, sin `..` ni `/` inicial.

## 3. Bloques (todos los cursos)

`definition`, `theorem`, `proposition`, `lemma`, `corollary`, `facts` (propiedades), `remark`, `example`, `exercises`,
`challenge`, `taller`, `proof`.

- La etiqueta («Definición.», «Ejemplo.») y el número aparecen solos. **No los escriba.** Por eso cada bloque va solo con lo que
  dice su etiqueta: los pasos de un método, por ejemplo, van en una lista sin recuadro, no en `facts` («Propiedades.»).
- `proof` va solo después de un teorema, proposición, lema o propiedad, **justo debajo**. El razonamiento de un ejemplo o
  ejercicio va en su solución.
- `class="fragment"` hace aparecer un elemento con un clic. Los estudiantes pueden avanzar esos pasos y salen impresos: no
  sirve para esconder una respuesta. Excepción: una tabla que el profesor completa en clase, paso a paso.

## 4. Soluciones (todos los cursos)

```html
<div class="example">
  <p>Calcula \(a_{10}\) en \(5,8,11,\ldots\)</p>
  <details id="solucion-210-2" class="solution">
    <summary>Solución</summary>
    <p>Como \(d=3\), resulta \(a_{10}=5+9\cdot3=32\).</p>
  </details>
</div>
```

- El servidor se la quita a los estudiantes automáticamente.
- Un solo bloque, **dentro** de su `example`, `exercises`, `challenge` o `taller`. El botón dice solo `Solución`.
- Sin `open`, sin otro `details` dentro y sin `fragment` dentro.
- **No repita palabra por palabra una línea visible** en la solución: las pruebas lo toman como una filtración. En vez de
  copiar la frase del enunciado, escriba «La primera frase es…».
- `<div class="solution">` es el formato antiguo y **lo ven los estudiantes**. Si lo encuentra en una lección que edita,
  avise. En el formato nuevo no puede quedar ninguno.
- Si la fracción de la primera línea queda pegada al botón, use `\frac` en esa línea o parta con una palabra.

**Desafío o ejemplo cuya solución no cabe:** va en la diapositiva siguiente, con clase `solo-docente` y un `id` terminado en
`-solucion`. Repite el enunciado y lleva la solución en su bloque.

```html
<section id="desafio-ahorro-solucion" class="instmat slide level3 frame solo-docente">
  <h3 style="text-align: center;">Cierre: un desafío (solución)</h3>
  <div class="challenge">
    <p>(enunciado completo)</p>
    <details class="solution"><summary>Solución</summary><p>…</p></details>
  </div>
</section>
```

## 5. Tiempos

**Obligatorios en toda lección.** Van al final de la diapositiva de contenidos, exactamente una vez:

```html
<details id="distribucion-tiempo" class="docente-plegable">
  <summary>Tiempos sugeridos</summary>
  <ul class="two-columns-gap" style="--gap: 0.4em;">
    <li>3 min: inicio y contenidos</li>
    <li>10 min: Taller 1 (trabajo y revisión)</li>
    <!-- … hasta sumar la duración de esta clase (en el ejemplo, 60) -->
  </ul>
  <p><strong>Total: 60 min</strong>.</p>
</details>
```

- **Cada taller es una sola línea,** con el tiempo de trabajo y revisión juntos. El total no separa exposición
  y trabajo. **El desafío no lleva tiempo,** y no hace falta decirlo: no agregue una nota. (Algunas lecciones anteriores los separan: no las cambie sin que se lo pidan.)
- La clase `docente-plegable` y el `id` hacen que los estudiantes no lo reciban: no omita ninguno. No hay que registrarlo.
- El texto del botón no lleva números ni «(docente)». Sin `open`.
- **Ningún texto visible dice «N min» o «N minutos»**, tampoco un problema: las pruebas lo toman por un tiempo filtrado.
  Cambie la unidad o la redacción («un tercio de hora», «1200 segundos»).
- No use `id` que empiecen con `distribucion-`, `tiempo-` o `respuestas-taller-` para otra cosa. Tampoco `solucion-…` ni
  `…-solucion` en algo que los estudiantes ven: son nombres de contenido oculto, y las pruebas lo toman por una filtración.

## 6. Talleres

```html
<section id="taller-210-1" class="instmat slide level3 frame">
  <h3 style="text-align: center;">Taller 1: términos y sumas</h3>
  <details id="tiempo-taller-210-1" class="docente-plegable docente-esquina">
    <summary>Tiempo sugerido</summary>
    <p>10 min, con la revisión.</p>
  </details>
  <div class="taller" data-block-number="1">
    <ol class="spaced-list" style="--spacing: 0.15em;">
      <li>En \(4,7,10,\ldots\), calcula \(a_{20}\).</li>
      <li>Calcula la suma de esos veinte términos.</li>
    </ol>
    <details id="solucion-taller-210-1" class="solution">
      <summary>Solución</summary>
      <ol class="spaced-list" style="--spacing: 0.15em;">
        <li>\(a_{20}=4+19\cdot3=61\).</li>
        <li>\(S_{20}=10\,(4+61)=650\).</li>
      </ol>
    </details>
  </div>
</section>
```

El `id` lleva el número de la lección y el del taller. Hasta 5 talleres por lección; se recomiendan, pero el profesor puede no
querer ninguno. Cada uno lleva su tiempo y **una sola** solución.

**Si la solución abierta cabe, va en la misma diapositiva.** Si le falta poco (menos de 50 de alto), ajústela (sección 10).
Solo si no cabe, quítela de ahí y póngala en la siguiente. Fuera del bloque plegable, esa diapositiva lleva solo el título:

```html
<section id="respuestas-taller-210-1" class="instmat slide level3 frame solo-docente">
  <h3 style="text-align: center;">Respuestas del Taller 1</h3>
  <details class="solution"><summary>Solución</summary>…</details>
</section>
```

## 7. Desafío y práctica

Los dos son opcionales: pregunte antes si van (SKILL.md, sección 2).

- «Cierre: un desafío»: bloque `challenge`, sin tiempo. Se entrega al final de la clase para que lo piensen después.
- «Sigue practicando por tu cuenta (k de n)»: bloque `exercises` (no `taller`), sin tiempo, con sus soluciones plegadas.

## 8. Fórmulas

- En línea `\( … \)`; destacadas `\[ … \]`. Algunos cursos antiguos usan `$ … $`: respete lo que use el archivo.
- En el HTML, `<` se escribe `&lt;`, `>` se escribe `&gt;` y `&`, `&amp;`.
- El signo peso se escribe `\$`. Decimales con coma: `0{,}5`. Miles en fórmulas: `50\,000`.
- `\dfrac` hace más legible una fracción dentro de un texto, y `\displaystyle` una sumatoria. Las dos hacen más alta la
  línea: úselas en enunciados y definiciones, y vuelva a medir. En una solución larga suele bastar `\frac` y `\sum`.
- Una fórmula en línea larga puede partirse entre dos renglones («a₁₀₀» arriba y «= 393» abajo). Se ve en la imagen, no en
  la medida: reordene la frase o pase la fórmula a su propia línea.
- **Intervalos, en el formato nuevo:** un extremo excluido lleva el corchete hacia afuera, nunca paréntesis:
  `\left]a,b\right[`, `\left[a,b\right[`, `\left]-\infty,b\right]`. Los cerrados, `[a,b]`. También en dibujos. En otros
  cursos, use la notación del curso.

## 9. Listas y tablas (todos los cursos)

- **No escriba a mano** «a)», «b)», «1.», «2.». Use `<ol>` anidadas: la hoja de estilos pone números, letras y romanos.

```html
<ol class="spaced-list" style="--spacing: 0.15em;">
  <li>Calcula:
    <ol class="spaced-list two-columns" style="--spacing: 0.15em;">
      <li>\(a_8\)</li>
      <li>\(S_8\)</li>
    </ol>
  </li>
</ol>
```

- Use siempre `spaced-list` con `--spacing`; sin ella los ítems de un ejemplo quedan muy separados.
- Para ítems cortos, `two-columns` o `three-columns`. Se llenan de arriba abajo y luego de izquierda a derecha.
- Texto y figura lado a lado: `<div class="texto-figura" style="--ancho: 44%;">` con el párrafo primero y la figura
  después (`<p><img data-src="..." alt="..."></p>`, sin ancho en la imagen: llena `--ancho`, 40% si no se da).
- Las respuestas repiten la estructura de las preguntas. Para citar un ítem diga «la segunda frase», no una letra.
- Tablas de verdad: `<table class="tv-table">`.

## 10. Que todo quepa (todos los cursos)

La diapositiva mide **1280 × 960** y debe caber **con soluciones y pasos abiertos**, sin barras de desplazamiento. Para
ajustar una, en este orden:

1. Acorte frases para que no sobre una palabra en el último renglón. Suele ahorrar más que achicar la letra, y se lee mejor.
2. Pase ítems cortos a columnas.
3. Junte las listas: `--spacing: 0.1em`.
4. Achique un poco el bloque: `style="font-size: 0.94em;"`. No baje mucho de ahí: se proyecta.
5. Ponga la figura al lado del texto (`texto-figura`) o achíquela.
6. Divida: definición o teorema en una diapositiva, ejemplo con su solución en la siguiente. No separe un mismo concepto
   si cabe en una.

Son ajustes de esa diapositiva, no reglas nuevas de estilo. Si acortó un texto de otra persona, dígalo.

## 11. Estilos (todos los cursos)

Use las clases que ya existen; antes de pelear con la presentación, lea `web/styles/style.css` (si está a mano). Esa hoja
la comparten **todos** los cursos: un estilo nuevo se acuerda antes, debe ser general y nunca para un solo caso.

## 12. Impresión (todos los cursos)

Una solución se imprime solo si el profesor la dejó abierta. Los tiempos nunca se imprimen. Los pasos (`fragment`) salen
todos visibles. No hay que hacer nada especial, salvo con GeoGebra (dibujos-interactivos.md).
