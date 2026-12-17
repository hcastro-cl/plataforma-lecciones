# Pasar una lección antigua al formato nuevo

Hay dos maneras de hacerlo, y **la elige la persona**:

| | **Conversión completa** (la recomendada) | **Solo formato** |
|---|---|---|
| Contenido y orden | Se reorganiza: motivación → definición → ejemplos → taller, y un desafío al cierre | Se conserva como está |
| Se agrega | Motivación, talleres, desafío, soluciones de todos los ejercicios | Nada que no pidan |
| **Siempre, en las dos** | **«Tiempos sugeridos» en la diapositiva de contenidos.** Formato nuevo, errores matemáticos y de redacción, etiquetas, listas, que todo quepa | Lo mismo |

Los **tiempos sugeridos son obligatorios** en toda lección. El resto de la estructura, incluidos los talleres, se recomienda pero
no se impone.

Contenido: 1. Antes de escribir · 2. Dónde va cada cosa · 3. Conversión completa · 4. Solo formato · 5. Respetar el curso ·
6. Al terminar

## 1. Antes de escribir

1. **Lea la lección** y las vecinas. Corra los dos programas sobre la versión antigua: muestran qué no cabe y qué etiquetas están
   mal.
2. **Proponga la conversión completa y pregunte**, en un solo mensaje, junto con la duración de la clase (SKILL.md, sección 2).
   Recomiéndela con convicción y con ejemplos **de esa lección**, no en general: qué problema podría motivarla, qué ejercicios
   quedarían en talleres, cuáles no tienen solución. Las razones:
   - con un problema al comienzo, las definiciones responden a algo;
   - volver sobre ese problema muestra para qué sirvió la clase;
   - los talleres le dan al estudiante tiempo para practicar durante la clase;
   - las soluciones de todos los ejercicios quedan a mano del profesor y ocultas para el estudiante;
   - el desafío cierra con algo que obliga a pensar, no a repetir.
3. **Si no la quiere, no insista**: haga «solo formato» (sección 4). También puede elegir partes: «agregue las
   soluciones, pero no talleres». Los tiempos sugeridos van en todo caso: dígalo al preguntar, no después.
4. Diga que solo cambia esta lección: las demás del curso quedan en el formato anterior y se verá la diferencia, también en la
   portada.
5. **Haga una lista de todo su contenido:** cada definición, ejemplo y ejercicio. Le servirá para comprobar que no falte nada.
6. **Revise la matemática de todo**, también la de los ejercicios sin solución. Los errores son frecuentes: un índice o una
   prima que falta, una condición que el punto no cumple, una explicación copiada de otro caso. Con `sympy` se comprueban
   rápido. Corríjalos y **anótelos uno por uno** para el informe: el profesor decide si está de acuerdo.

## 2. Dónde va cada cosa

Las filas con ★ son de la conversión completa; las demás, de las dos.

| En la lección antigua | En la nueva |
|---|---|
| ★ Varias diapositivas con el mismo título («Definiciones») | Un título propio en cada una, que diga de qué trata |
| ★ Definición con muchos casos en una lista | La definición, y los casos en una tabla si se pueden cruzar |
| ★ Ejemplo que afirma la respuesta («… es lineal») | La pregunta a la vista («¿es lineal?») y la respuesta en su `<details class="solution">` |
| ★ Respuesta en color o en `fragment` | Dentro de la solución: si no, la ven los estudiantes |
| `<div class="solution">` | `<details class="solution">`. Avise: los estudiantes dejarán de verla |
| ★ Ítems marcados «(Ejercicio)» | Práctica por cuenta propia |
| ★ Lista larga de ejercicios | 1 o 2 rápidos a cada taller; los demás a «Siga practicando», en las diapositivas que hagan falta |
| Numeración escrita a mano, `margin-bottom` en cada ítem | `<ol class="spaced-list">` |
| `<span class="math inline">` | Solo la fórmula: `\( … \)` |
| `\label`, `aligned` con una llave a la izquierda | Sin `\label`; `\begin{cases} … \end{cases}` |
| Imagen PNG | SVG en `recursos/` |

**No quite contenidos ni ejercicios sin preguntar.** En la conversión completa, los que no
caben en el tiempo de la clase van a la práctica.

## 3. Conversión completa

Se agrega:

- **Una motivación** por tema, con datos y una pregunta que la lección responda, y su «De vuelta a…». Conviene que un mismo
  problema acompañe toda la lección. Que no repita uno de otra lección del curso.
- **Frases de entrada, soluciones** de todos los ejercicios y el **desafío** (redaccion.md).
- **Un taller después de cada tema**, y los **tiempos**. Una lección antigua puede traer más de lo que cabe en la clase: avise si
  queda justa.
- **Portada:** si es la primera lección del curso que se convierte, diséñela (dibujos-interactivos.md, sección 2); si no, copie
  la de las ya convertidas.
- **El registro** de los tiempos en `lesson-audience.json` (repositorio.md, sección 2). Sin él, los estudiantes los ven.

## 4. Solo formato

El contenido, su orden y sus títulos son los del profesor. Usted se ocupa de que la lección funcione, se vea bien y tenga sus
tiempos:

- las clases del formato nuevo, la portada y la diapositiva de contenidos;
- errores matemáticos, de ortografía y de redacción, cada uno anotado para el informe;
- etiquetas mal cerradas, listas, tablas y fórmulas (sección 2);
- que todo quepa: si hay que dividir una diapositiva, avise;
- las imágenes antiguas, en SVG, si se pueden rehacer con fidelidad;
- **los tiempos**, según la duración que le dijeron: el bloque «Tiempos sugeridos» de la diapositiva de contenidos, con lo que dura
  cada parte;
- lo que la persona pida además: más soluciones, un dibujo, acortar un texto, un ejercicio nuevo.

**Los tiempos:** si la diapositiva de contenidos no existe, agréguela. Calcúlelos con el contenido real y muéstrele las cuentas a la
persona si no alcanza la clase. Regístrelos en `lesson-audience.json` (repositorio.md, sección 2): sin eso, los estudiantes los
ven.

**Talleres:**

- Si la lección no tiene, está bien: es decisión del profesor. No los agregue ni insista. La distribución termina entonces en
  «Total: N min», sin separar exposición y trabajo, y el aviso de `revisar_leccion.py` es esperable.
- Si ya los tiene, conserve sus preguntas y agregue a cada uno su tiempo y su solución: con los tiempos registrados, las pruebas
  de la Plataforma exigen los dos. Escriba la solución si falta, y dígalo en el informe.

**Respuestas que hoy se ven** en los ejemplos: déjelas a la vista y pregunte si el profesor quiere ocultarlas.

Puede mencionar en el informe, en una línea, qué ganaría con la conversión completa. Nada más.

## 5. Respetar el curso

- **No cambie** el nombre del archivo ni el `<h1>`.
- Los `id` llevan el número tal como está en el archivo: en `clase01.html`, `taller-01-1`.
- Siga el trato («Determine» o «Determina») y la notación del curso (`\sin` o `\operatorname{sen}`, intervalos, decimales).
  Búsquelos en las lecciones vecinas.

## 6. Al terminar

- [ ] Cada elemento de la lista de la sección 1 está en la lección nueva.
- [ ] En la completa: la motivación se resuelve, con su enunciado repetido.
- [ ] La diapositiva de contenidos tiene los tiempos sugeridos, y suman la duración de la clase. Si hay talleres, cada uno tiene su
      tiempo y su solución.
- [ ] `revisar_leccion.py --minutos N` sin errores (y los avisos, explicados), todo cabe, y vio la imagen de **cada** diapositiva.
- [ ] En el repositorio pasan `test-f7-render.py` y `test-verano-audience.py`.
- [ ] El informe dice qué errores corrigió, qué agregó o dividió, qué ejercicios pasó a talleres (si los hay), y si la clase queda justa de tiempo.
