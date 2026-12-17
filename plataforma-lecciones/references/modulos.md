# Módulos y lista de lecciones

Contenido: 1. Cómo se arma un curso · 2. Curso nuevo · 3. Lección nueva · 4. Renumerar, unir o eliminar · 5. Guías, talleres y
evaluaciones · 6. Cursos existentes · 7. Paquete de un curso nuevo

Las secciones 1 a 5 son para el **repositorio**. En el paquete de un curso nuevo se aplican las decisiones de la sección 2 y
la 7. En el de VeranoI no se agregan ni quitan lecciones.

## 1. Cómo se arma un curso

El menú sale de las carpetas, no de una lista:

```text
data/<Facultad>/<Modulo>/
  UnidadI/  UnidadII/ …     claseNNN.html, portada.svg, recursos/, interactivos/
  guias/UnidadI/            solo profesores
  talleres/UnidadI/         solo profesores
  evaluaciones/
```

- `claseNNN.html` (o `claseNNN-MMM.html`): la primera cifra es la unidad y el número da el orden (`clase101`, `clase201`).
- El nombre en el menú es el `<h1 class="title">`.
- `lecciones.json` no lo usa el menú, pero se mantiene al día donde existe.

## 2. Curso nuevo

Acuerde primero con el profesor y con el responsable de la Plataforma:

1. **Programa y lista de lecciones:** contenidos mínimos, número y título de cada una, y una de ejercitación por unidad.
2. **Duración:** la habitual de las clases del curso, hasta 120 minutos. Es solo un punto de partida: se pregunta otra vez en cada
   lección (SKILL.md, sección 2).
3. **Desafío de cierre y práctica por cuenta propia:** son opcionales. Pregunte si los quiere en todas las lecciones, en ninguna o según cada
   una, y anótelo en `plan.md`.
4. **Formato:** el nuevo (`instmat`), con su propio `portada.svg` en cada unidad (dibujos-interactivos.md, sección 2). La
   Plataforma agrega el nombre del curso.
5. **Quién lo verá:** facultad, carreras y clave del módulo.

Después:

1. Cree las carpetas. Use un nombre corto, sin espacios ni tildes; no se cambia después, porque es parte de las
   direcciones.
2. Agregue el módulo en `data/carreras.json`: la entrada en `modulos_comunes` y su clave en `modulos` de cada carrera.

```json
"MiClave": {
  "nombre": "Nombre del curso",
  "enlace": "curso.html?base=Facultad/Modulo&titulo=Nombre del curso"
}
```

   `planning_url` y `syllabus_url` son opcionales y nombran archivos de la carpeta del módulo (`planificacion.docx`,
   `programa.docx`). Conserve el formato del archivo y compruebe que sigue siendo JSON válido.
3. Escriba **una** lección completa, con su portada, y hágala revisar antes de
   seguir con las demás. Corregir el estilo de una cuesta poco; el de diez, mucho.
4. Los tiempos, las respuestas y las soluciones se ocultan a los estudiantes solos, por sus etiquetas (formato.md). Con el curso
   en `carreras.json`, `tools/test-verano-audience.py` lo comprueba.
5. El acceso de cada usuario depende de su carrera y sus módulos: lo configura un administrador.

## 3. Lección nueva en un curso existente

1. Pida número, título, **duración** y lugar en el programa. Lea la anterior y la siguiente para no repetir ni adelantar contenidos.
2. Siga el formato del curso.
3. Actualice `lecciones.json` y `plan.md` si existen. En VeranoI, también la cantidad de lecciones
   (`VERANO_LESSONS`) en `tools/test-verano-audience.py`.

## 4. Renumerar, unir o eliminar lecciones

Es fácil dejar algo a medias. Antes de empezar, muestre la tabla «número antiguo → nuevo» y espere la aprobación. Si hay un
paquete fuera con otra persona, no lo haga: sus cambios no se podrían integrar.

- [ ] Mover con `git mv`, en un orden que no pise archivos.
- [ ] En cada lección movida, los `id` con número: `taller-NNN-k`, `tiempo-taller-…`, `respuestas-taller-…`,
      `solucion-…`, `practica-…`.
- [ ] Menciones a otras lecciones en el texto.
- [ ] `lecciones.json` (conserve su formato) y `plan.md`.
- [ ] Pruebas que nombran una lección o cuentan cuántas hay: busque el número en `tools/`.
- [ ] Dibujos o interactivos que ya nadie usa: compruébelo con una búsqueda en todo el curso.
- [ ] La lección de ejercitación de la unidad, si cambió el contenido.
- [ ] Documentos que nombran las lecciones (`docs/`, guía del paquete). Las notas con fecha son historia: no se tocan.
- [ ] Avise al responsable qué archivos hay que **borrar a mano en el servidor**. El despliegue no borra, y el menú
      mostraría las lecciones antiguas junto a las nuevas.

Al **unir** lecciones, no las pegue: elija qué cabe en la clase, pase el resto a «Sigue practicando por tu cuenta», si la lección lo lleva, y
diga qué quitó.

## 5. Guías, talleres y evaluaciones

| Qué | Dónde y cómo se llama |
|---|---|
| Guía | `guias/UnidadI/Guia1-logica.pdf` |
| Respuestas de los talleres de una clase | `talleres/UnidadI/solucion-taller-101.pdf` |
| Evaluación | `evaluaciones/prueba1_2026-s1.pdf` |

Evaluaciones: `tipoNúmero_año-periodo`. Tipos: `prueba`, `certamen`, `control`, `taller`, `examen`. Periodo: `s1`, `s2`
(semestre) o `t1` a `t4` (trimestre). Los estudiantes con acceso al curso pueden abrirlas: no suba una que aún no se rinde
ni una pauta que no deban ver.

## 6. Cursos existentes

- **Modelo del formato nuevo:** `InstMat/VeranoI` (80 minutos), sobre todo `clase101` a `clase103`, y la Unidad I de `FEN/MatI` (120
  minutos, con los tiempos como se escriben ahora).
- Para ver cómo se escriben lecciones en otros cursos, en el formato anterior: `Ingenieria/IntroMate`, `Alg`, `CalcI`, `FEN/MatII`,
  `MatIII`. No use `EDO` ni las lecciones antiguas de `EDO-16` de modelo.
- `EDO-16`: `clase01` y `clase02` están en el formato nuevo y las demás, en el anterior. Convierta otras solo si se lo piden
  ([convertir.md](convertir.md)).
- `FEN/Matematicas` no se actualiza.
- Varias lecciones antiguas guardan versiones anteriores dentro de comentarios HTML: edite la que se muestra.
- Las de otros cursos pueden tener errores de etiquetas anteriores a su cambio. Corrija los de la diapositiva que edita e
  informe el resto.

## 7. Paquete de un curso nuevo

Trae `plan.md`, una lección de ejemplo (`clase101`), una en blanco (`clase102`), el `portada.svg` de la unidad y `assets/`.

**Quien escribe el curso:**

1. Complete `plan.md` antes de escribir lecciones: programa, lista, duración de cada una, notación y portada.
2. Haga primero la portada y una lección completa, y pida que las revisen.
3. Para otra lección, copie la lección en blanco, cámbiele el número y todos los `id`, y anótela en
   `plan.md`. Otra unidad es una carpeta `UnidadII/` junto a `UnidadI/`, con su propio `portada.svg` (puede partir de una
   copia).
4. La insignia de la portada muestra un nombre provisorio; el verdadero lo pone la Plataforma.

**Quien lo lleva al repositorio** (no hay un programa para esto; `offline_package.py importar` es solo para VeranoI):

1. Lea las lecciones, y con cuidado sus scripts: corren con la sesión de quien abra la lección.
2. Copie `plan.md` y las carpetas `UnidadX/` a `data/Facultad/Modulo/`. No copie `assets/` ni `.claude/`.
3. Quite de cada lección las tres primeras líneas.
4. Siga la sección 2: `carreras.json` y pruebas.
