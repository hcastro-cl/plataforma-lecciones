# Cómo se escribe una lección

Contenido: 1. Cada tema · 2. Motivación · 3. Frase de entrada · 4. Ejemplos · 5. Talleres, desafío y práctica · 6. Tiempos ·
7. Lenguaje · 8. Matemática · 9. Al cambiar algo

## 1. Cada tema (todos los cursos, cuando tenga sentido)

**motivación → definición o teorema → ejemplos que resuelven la motivación → taller**

El estudiante primero encuentra un problema que le falta saber resolver y después la herramienta. Sin motivación, la
definición aparece sin razón.

## 2. Motivación

- Una diapositiva normal, **sin recuadro**, con un título que plantea el problema: «¿Quién tiene descuento?» en vez de
  «Introducción a los conectivos».
- Una situación concreta, con **datos y una pregunta** que la lección responda después. «Muchas cosas crecen de forma
  constante» no es una motivación; «Abonas $10.000 el primer mes y cada mes $3.000 más: ¿cuánto llevas al año?» sí.
- No suponga contenidos que el estudiante quizá no ha visto.
- Las situaciones deben ser creíbles: revise que los números tengan sentido en la vida real.

## 3. Frase de entrada (todos los cursos)

Antes de cada definición, teorema, propiedad, herramienta o tabla, **una frase corta** que la conecta con la motivación:
«Para responder a la cafetería, hay que precisar qué significan «y» y «o»:». Basta un renglón.

## 4. Ejemplos

- Vuelven sobre el problema de la motivación y lo resuelven.
- Esa diapositiva («De vuelta a…») **repite el enunciado**: situación, datos y pregunta, a la vista, junto a la solución
  plegable. Debe entenderse sin retroceder. Si cambia los datos de la motivación, cámbielos también aquí.
- Si cambia la motivación, revise también su dibujo. Si uno deja de usarse, busque si otra lección lo necesita; si no,
  avise que se puede borrar.
- Que la motivación se resuelva en alguna parte es una comprobación útil al terminar.

## 5. Talleres, desafío y práctica

- **Talleres:** 1 o 2 preguntas (3 si son rápidas), intercalados justo después de lo que practican.
- **Desafío de cierre (opcional):** **una** pregunta desafiante que use lo aprendido de un modo nuevo: demostrar, decidir si una afirmación es
  cierta, comparar dos modelos. No un ejercicio más largo. **No suma tiempo:** se entrega al final, para que lo piensen después de la
  clase. Debe entenderse sin explicación.
- **Práctica por cuenta propia (opcional):** todo lo demás. Si un taller tiene demasiadas preguntas, las que sobran van aquí.

**El desafío y la práctica van solo si la persona los quiere: pregúnteselo** (SKILL.md, sección 2). Ninguno
de los dos aparece en «Tiempos sugeridos». Sin práctica, no quedan ejercicios sueltos: si sobran, pregunte
si van a una guía o se quitan.

## 6. Tiempos (formato nuevo)

Primero, la duración que dijo la persona (SKILL.md, sección 2). El reparto es proporcional; algunos casos:

| | 60 minutos | 80 minutos | 120 minutos |
|---|---|---|---|
| **Exposición:** inicio, motivaciones, definiciones, ejemplos, exploradores, **revisión de los talleres** | 37 a 45 | 50 a 60 | 75 a 90 |
| **Trabajo de los estudiantes:** talleres | el resto | el resto | el resto |
| Lo que suele caber | 1 o 2 temas, 1 o 2 talleres | 2 o 3 temas, 2 o 3 talleres | 3 o 4 temas, 3 o 4 talleres |

Para otra duración: exposición, entre 62 % y 75 %.

- La tabla es para planificar; el reparto no se escribe en la lección. En «Tiempos sugeridos», **cada taller es una sola línea**, con el
  trabajo y la revisión juntos («11 min: Taller 1 (trabajo y revisión)»). El desafío no va en la lista.
- Estime 2 a 5 minutos por pregunta, y 5 a 10 para revisar un taller de 4 preguntas.
- Si no cabe, **quite preguntas; no achique los tiempos**: un tiempo irreal no le sirve al profesor.
- Una clase de ejercitación puede tener más trabajo que exposición. Acuérdelo con el profesor.
- Si agrega o quita contenido, ajuste la distribución, el total y el tiempo del taller, que deben coincidir. Compruébelo
  con `revisar_leccion.py --minutos N`.

## 7. Lenguaje

- Español claro, al alcance de quien recién empieza. «Prueba con ejemplos y propón una condición» en vez de «conjetura».
- En general se tutea al estudiante («Calcula», «Demuestra»); algunos cursos usan «usted». Siga al curso.
- Frases cortas: el texto se proyecta y alguien lo explica en voz alta.
- Las cuantificaciones de un desafío, en palabras y en símbolos.
- Al presentar un término por primera vez, explíquelo. Si una definición usa algo ya definido, dígalo («Sea \(P(x)\) una
  expresión abierta…»).

## 8. Matemática

- Recalcule **todo** resultado, también los que no escribió, si su cambio los toca.
- **Los naturales comienzan en 1** en todos los cursos: \(\mathbb N=\{1,2,3,\ldots\}\). Si hace falta el 0, escriba \(\mathbb N_0\).
- Escriba las restricciones (denominadores, raíces, \(n\ge1\), \(r\ne1\)) y trate los casos borde.
- «Los primeros términos son 2, 4, 8» no determina una sucesión: diga qué regla se supone.
- Una solución muestra el camino, no solo el resultado.
- No use contenidos de una lección posterior ni temas fuera del programa. Mire las lecciones vecinas y el plan del curso.

## 9. Al cambiar algo

Busque en toda la lección dónde más aparece: «De vuelta a…», la solución, el texto `alt` de la figura, la lista de
contenidos, la distribución de tiempos, la lección de ejercitación de la unidad.
