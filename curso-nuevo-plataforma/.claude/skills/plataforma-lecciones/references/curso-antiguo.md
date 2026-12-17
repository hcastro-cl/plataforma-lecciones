# Tengo una copia de un curso antiguo y quiero pasarlo al formato nuevo

Para quien recibió o guardó la carpeta de un curso (`UnidadI/`, `UnidadII/`… con archivos `claseNNN.html`) y **no tiene la
Plataforma ni su servidor**. Esas lecciones no se ven al abrirlas con doble clic: les falta lo que el servidor agrega. El programa
`preparar_curso.py` hace una copia de trabajo que sí se abre, y al final separa lo que cambió para enviarlo.

Si tiene el repositorio completo (`app/`, `web/`, `data/`), no necesita nada de esto: use [convertir.md](convertir.md) ahí mismo.

Contenido: 1. Antes de empezar · 2. Preparar la copia · 3. Qué se ve distinto sin servidor · 4. Convertir · 5. Entregar ·
6. Para el responsable de la Plataforma

## 1. Antes de empezar

1. **Pregunte de cuándo es la copia** y recomiende pedir la versión actual al responsable de la Plataforma. Si alguien corrigió
   después una lección, trabajar sobre la copia vieja puede deshacer esa corrección. Si no la consigue, se puede seguir: la sección 6
   detecta esos choques, pero habrá que resolverlos a mano.
2. **Acuerde qué lecciones** va a cambiar y avise al responsable, para que nadie edite las mismas a la vez.
3. **El original no se toca.** Todo se hace en la copia de trabajo.

## 2. Preparar la copia

Hacen falta Python 3.8 o posterior y el paquete `curso-nuevo-plataforma`, que trae el programa. Desde la carpeta de
ese paquete (en Windows, `python` en vez de `python3`, y las rutas con espacios entre comillas):

```bash
python3 .claude/skills/plataforma-lecciones/scripts/preparar_curso.py preparar RUTA/Alg RUTA/alg-nuevo --curso "Álgebra" --programa "Ingeniería"
```

Si usa la skill sin estar en el paquete, agregue `--paquete RUTA/curso-nuevo-plataforma`.

Queda así:

| En la carpeta nueva | Qué es |
|---|---|
| `UnidadI/`, `UnidadII/`… | Las lecciones, con tres líneas al comienzo que permiten verlas sin servidor. Consérvelas |
| `plan.md` | La lista de lecciones, para anotar los minutos, el estado y cada decisión |
| `assets/`, `origen.json` | Lo necesario para verlas, y el registro de cómo eran. No los cambie |
| `.claude/`, `CLAUDE.md`, `AGENTS.md` | Esta skill, para el asistente |

Se copian solo las unidades. `guias/`, `talleres/`, `evaluaciones/`, `lecciones.json` y la planificación se quedan en el original,
que también conviene consultar: las guías muestran la notación del curso y qué ejercicios ya existen.

**Compruebe** abriendo con doble clic una lección de cada unidad. Después, abra la carpeta nueva en el asistente y trabaje ahí.

## 3. Qué se ve distinto sin servidor

No son errores de la lección, y no hay que «arreglarlos»:

- **GeoGebra** necesita internet. Los que cargan un archivo `.ggb` (`filename:`) pueden no abrirse con doble clic ni con internet:
  consérvelos tal cual y compruébelos en la Plataforma.
- **Íconos** de Font Awesome (`<i class="fa …">`): no aparecen.
- **Enlaces** a otras partes de la Plataforma: no funcionan.
- Una lección que aún está en el **formato antiguo** se ve con su aspecto de siempre, sin portada nueva ni cuadro de revisión.

## 4. Convertir

**Una lección primero, completa y revisada por la persona; después las demás.** En la primera se deciden el aspecto de la portada, el
trato, la notación y cuánto se reorganiza; corregirlo en una es fácil y en veinte, no. Anote lo decidido en `plan.md`.

Para cada lección siga [convertir.md](convertir.md): ahí se pregunta la duración, si se quiere la conversión completa o solo el formato, y si van
un desafío de cierre y práctica por cuenta propia. Además:

1. Una lección del curso antiguo puede ser una **página completa** (`<html>`, `<head>`, `<body>`, scripts de Reveal.js). La nueva es solo
   las tres líneas del comienzo y `<div class="slides">…</div>`. Quite el resto, salvo los scripts de GeoGebra que use.
2. El **nombre del archivo no cambia**, aunque sea `clase01.html`: la Plataforma lo enlaza por su nombre.
3. Haga un `portada.svg` por unidad al convertir su primera lección. Las antiguas de esa unidad no lo usan, así que no se
   alteran.
4. Los dibujos nuevos van en `UnidadX/recursos/`. Las imágenes antiguas están en `UnidadX/claseNNN/` junto a los PDF de soluciones:
   **no borre nada** sin comprobar que ninguna otra lección, guía o enlace lo use. Ante la duda, déjelo.
5. Actualice la fila de la lección en `plan.md` al terminar.

Puede detenerse cuando quiera: un curso con lecciones en los dos formatos funciona. Si solo quiere corregir algo de una lección sin
convertirla, también sirve esta copia: edite y entregue igual.

## 5. Entregar

```bash
python3 .claude/skills/plataforma-lecciones/scripts/preparar_curso.py entregar . ../alg-entrega
```

Se corre desde la carpeta de trabajo. Crea una carpeta con **solo los archivos que cambiaron**, sin las tres líneas del comienzo, más
`INFORME.txt` (cambiados, nuevos y quitados) y el plan. Lea el informe: si aparece una lección que no quiso cambiar, revísela. Comprímala y
envíela al responsable; para otra entrega, use una carpeta con otro nombre.

No copie los archivos a mano desde la carpeta de trabajo: llevarían las tres líneas. No entregue ninguna de las dos carpetas a
estudiantes ni las suba a un sitio público: traen las soluciones.

## 6. Para el responsable de la Plataforma

1. **Busque choques antes de copiar.** Necesita la carpeta de trabajo completa, no solo la entrega:

   ```bash
   python3 preparar_curso.py entregar RUTA/alg-nuevo RUTA/entrega --contra RUTA/Plataforma/data/Ingenieria/Alg
   ```

   En «CHOQUES» quedan los archivos que también cambiaron en la Plataforma desde que se hizo la copia. Compárelos y una los dos
   cambios a mano; los demás se copian sin riesgo.
2. Lea lo que cambió, y con cuidado los scripts: corren con la sesión de quien abra la lección. Después copie las carpetas
   `UnidadX/` de la entrega sobre las del curso. No copie `INFORME.txt` ni `plan-conversion.md`.
3. Los «Quitados» no se borran solos: búsquelos antes en las demás lecciones.
4. Si cambió un título `<h1>` o hay lecciones nuevas, siga [modulos.md](modulos.md).
5. Corra las pruebas ([repositorio.md](repositorio.md)) y recorra las lecciones en el servidor, sobre todo las que usan GeoGebra, como
   profesor y como estudiante.
