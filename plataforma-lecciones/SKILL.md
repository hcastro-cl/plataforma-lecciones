---
name: plataforma-lecciones
description: Crear, editar y revisar lecciones y módulos de la Plataforma del Instituto de Matemáticas (archivos claseNNN.html con diapositivas Reveal.js en data/Facultad/Modulo/UnidadX, o un paquete sin servidor con carpetas assets/ y UnidadX/, o la copia suelta de un curso antiguo). Úsela siempre que alguien pida cambiar, escribir, acortar, unir, dividir, renumerar, revisar o pasar al formato nuevo una clase, lección, diapositiva, taller, desafío, ejercicio, solución, tiempo de clase, dibujo SVG, portada o interactivo de un curso (VeranoI, IntroMate, Álgebra, CalcI, MatI, MatII, MatIII, etc.), diga que una diapositiva se desborda o no cabe, o quiera agregar un curso nuevo, aunque no nombre la Plataforma. No es para la aplicación PHP, los usuarios ni el despliegue.
license: CC BY-NC-SA 4.0 (textos) y MIT (código y plantillas). Ver LICENCIA.md
---

# Lecciones de la Plataforma

Las lecciones son archivos HTML que se proyectan en clase. Las usan un profesor (que ve tiempos y soluciones) y sus
estudiantes (que no deben recibirlos). Casi todas las reglas protegen una de estas tres cosas: que la lección **se
muestre**, que **no se filtre una solución** y que la clase **se pueda dictar en su tiempo**.

Escriba el contenido en **español**. Converse con la persona en el idioma que ella use.

## 1. Reconozca dónde está

| Señal | Caso | Qué cambia |
|---|---|---|
| Hay `app/`, `web/` y `data/` | **Repositorio** | Hay Git y pruebas. Lea [references/repositorio.md](references/repositorio.md). |
| Hay `assets/`, `UnidadI/` y `plan.md` | **Paquete de un curso nuevo** | Lea `plan.md`: ahí están el programa, la duración y las decisiones. Puede crear lecciones y unidades. |
| Hay `paquete.json`, `assets/` y `UnidadII/` | **Paquete de VeranoI** | Lea su `GUIA_LECCIONES.md`. Edite solo dentro de `UnidadII/`, sin lecciones nuevas ni scripts en ellas. |
| Hay `assets/`, `origen.json` y `plan.md` | **Curso antiguo ya preparado** | Lea `plan.md` y [references/curso-antiguo.md](references/curso-antiguo.md), desde la sección 3. |
| Hay `UnidadI/`… con lecciones, sin `assets/` ni `app/` | **Copia suelta de un curso antiguo** | No edite ahí: las lecciones no se pueden ver. Prepare primero una copia de trabajo: [references/curso-antiguo.md](references/curso-antiguo.md). |

En los paquetes y en el curso preparado, cada lección empieza con tres líneas (`<!DOCTYPE html>`, `<meta …>` y `<script src="../assets/offline.js">`)
que permiten verla sin servidor: consérvelas, póngalas en cada lección nueva y no cambie nada en `assets/`.

Después mire el **formato** de la lección:

- **Formato nuevo:** la portada es `<section id="title-slide" class="instmat">`. Valen todas las reglas de esta skill.
  Es el punto de partida de los cursos nuevos.
- **Otro formato** (la mayoría de los cursos): valen las reglas marcadas «todos los cursos» en las referencias. En lo
  demás, siga a las lecciones vecinas del mismo curso. No la convierta al formato nuevo sin que se lo pidan;
  si se lo piden, siga [references/convertir.md](references/convertir.md): ahí la estructura completa se recomienda, pero
  la persona puede querer solo el formato. Los tiempos sugeridos van siempre.

## 2. Qué leer

Lea lo que corresponda a la tarea **antes** de editar:

| Tarea | Referencia |
|---|---|
| Cualquier cambio en el HTML de una lección | [references/formato.md](references/formato.md): código de cada elemento, fórmulas, listas, tamaño |
| Escribir o rehacer contenido; talleres, desafíos, tiempos | [references/redaccion.md](references/redaccion.md) |
| Dibujos, fórmulas dentro de un dibujo, portada de la unidad (`portada.svg`), scripts, GeoGebra, interactivos | [references/dibujos-interactivos.md](references/dibujos-interactivos.md) |
| Pasar una lección antigua al formato nuevo | [references/convertir.md](references/convertir.md), y también formato, redacción y dibujos |
| Alguien tiene la carpeta de un curso antiguo, sin la Plataforma, y quiere editarlo o actualizarlo | [references/curso-antiguo.md](references/curso-antiguo.md), y después convertir |
| Curso nuevo; agregar, quitar, unir o renumerar lecciones; guías y evaluaciones | [references/modulos.md](references/modulos.md) |
| Pruebas, Git, paquete para otra persona | [references/repositorio.md](references/repositorio.md) |

**Duración de la clase: pregúntela siempre**, antes de escribir, rehacer o convertir una lección: «¿Cuántos minutos durará esta
clase?». No la suponga ni la copie de otra: en un mismo curso, una puede durar 60 y otra, 120. De ella dependen cuántos temas y
talleres caben.

- Pregunte **por cada lección**. Si `plan.md` trae una duración, propóngala, pero confírmela.
- **El máximo es 120 minutos.** Si le piden más, avise que lo supera y proponga dividirla en dos lecciones. Siga con más de 120
  solo si la persona lo confirma después del aviso.
- En un cambio puntual no hace falta preguntar: se mantiene la duración escrita en «Tiempos sugeridos», salvo que el cambio
  altere los tiempos.

**Desafío y práctica: pregunte si van.** El desafío de cierre y «Sigue practicando por tu cuenta» son **opcionales**, y los decide la
persona. Pregunte por cada uno en el mismo mensaje que la duración: «¿Quiere cerrar con un desafío? ¿Y agregar ejercicios para que
practiquen por su cuenta?». Ninguno de los dos ocupa tiempo de la clase. Puede recomendarlos en una frase, pero no los
agregue sin respuesta ni insista si dice que no.

- Si la persona dice que su respuesta vale para todo el curso, o `plan.md` ya dice sí o no, no repita la pregunta: diga qué hará.
  Anote la decisión en `plan.md`, si lo hay.
- En un cambio puntual, deje los que la lección ya tiene y no agregue los que no tiene.

Para una lección nueva, mire [assets/clase999.html](assets/clase999.html) (un ejemplo corto y completo, con GeoGebra) y
parta de [assets/clase-en-blanco.html](assets/clase-en-blanco.html), cambiando cada `NNN` y borrando el desafío o la práctica si no van. Los dos archivos vienen con esta
skill, no con la Plataforma. Si el curso ya tiene lecciones, use una de ellas como modelo. Para una
diapositiva nueva, copie una parecida de la misma unidad y cambie **todos** sus `id`.

## 3. Cómo trabajar

1. **Mida el alcance.** Un cambio puntual y claro se hace directamente. Antes de rehacer una lección, cambiar varias, o
   tocar algo compartido (estilos, `portada.svg`, listas de lecciones), explique qué hará y espere la aprobación. Si le preguntan si
   algo es posible, responda sin cambiar archivos.
2. **Pregunte** antes de quitar contenidos del programa, agregar, eliminar o renumerar lecciones, o cambiar el título
   `<h1>`: son decisiones del profesor y afectan a otros archivos.
3. **Lea la lección completa**, no solo la diapositiva pedida: un cambio suele repetirse en la diapositiva que vuelve
   sobre la motivación, en la solución o en los tiempos. Vuelva a leer el archivo si pasó un rato: la persona puede
   estar editándolo a la vez, y sus cambios se conservan.
4. **Edite lo justo.** No reformatee ni regenere el archivo: los cambios se revisan línea por línea.
5. **Revise la matemática** de enunciados y soluciones. Recalcule cada resultado; si hay Python con `sympy`, úselo.
   Compruebe dominios, casos borde y que el problema tenga la respuesta que dice la solución.
6. **Compruebe** (sección 4) y **cuente** qué cambió, qué verificó y qué no pudo verificar.

## 4. Comprobar

Los programas están en `scripts/` de esta skill. Estos dos no modifican archivos.

```bash
python3 scripts/revisar_leccion.py --minutos N RUTA/claseNNN.html   # reglas; N es la duración que dijo la persona
python3 scripts/medir_diapositivas.py RUTA/claseNNN.html     # ¿caben las diapositivas con todo abierto?
python3 scripts/medir_diapositivas.py RUTA/claseNNN.html --ver ID_DIAPOSITIVA salida.png   # ver una
python3 scripts/medir_diapositivas.py RUTA/claseNNN.html --ver-todas CARPETA               # verlas todas
```

- Revise siempre las reglas. Un `ERROR` se corrige; un `AVISO` se mira, porque puede ser intencional. Si el error ya
  estaba en una parte que no le pidieron, infórmelo en vez de arreglarlo.
- Mida cada lección cuyo texto, fórmulas o figuras cambiaron. El máximo es 960; **apunte a 945 o menos**, porque una que
  llega justa a 960 ya se ve desbordada.
- Para ver varias use `--ver-todas`, que abre un solo navegador: repetir `--ver` tarda minutos y carga el computador. Guarde las
  imágenes fuera de la carpeta del curso.
- Vea la imagen de cada diapositiva nueva o con figuras cambiadas: medir no detecta textos encimados, una fórmula partida
  entre dos líneas ni un dibujo que delata la respuesta.
- `medir_diapositivas.py` necesita Chrome, Chromium o Edge. Sin ellos, en un paquete abra la lección con `?revisar` al
  final de la dirección; en el repositorio, pida a la persona que la recorra con las soluciones abiertas. No diga que
  algo cabe o se ve bien si no lo midió o no lo vio.
- En el repositorio corra además las pruebas que cubren el cambio ([references/repositorio.md](references/repositorio.md)).

Un tercer programa, `scripts/formulas_svg.py DIBUJO.svg`, **sí** modifica: pone fórmulas de LaTeX dentro de un dibujo o una portada
([references/dibujos-interactivos.md](references/dibujos-interactivos.md), sección 1). Córralo cada vez que cambie un `data-tex`.

## 5. Errores que cuestan caro

- **Una solución a la vista.** Solo `<details class="solution">` se oculta a los estudiantes. `<div class="solution">`,
  `fragment`, un comentario HTML o un estilo **no ocultan nada**.
- **Un tiempo o una diapositiva de respuestas mal marcados.** Se ocultan solos, por su clase (`docente-plegable`,
  `solo-docente`) y su `id` reservado. Escriba los dos, como en los ejemplos de formato.md: `revisar_leccion.py` avisa si falta uno.
- **Una etiqueta sin cerrar.** La presentación se detiene ahí o el servidor no entrega la lección a los estudiantes.
- **Un dibujo que responde la pregunta.** Pasa sobre todo en motivaciones y esquemas de resumen: use «?».
- **Commit o push sin que lo pidan.** El repositorio es compartido y una rama se despliega.

## 6. Al terminar

Informe breve: archivos y diapositivas que cambió, decisiones que tomó por su cuenta (por ejemplo, un texto acortado para
que cupiera), resultado de las comprobaciones y lo que quedó pendiente o sin comprobar.
