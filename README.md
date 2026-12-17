# Lecciones de la Plataforma, con un asistente de IA

Una **skill**: instrucciones para que un asistente de IA ayude a crear, editar y revisar lecciones y cursos de la Plataforma
del Instituto de Matemáticas. Y un **paquete de ejemplo** para empezar un curso nuevo. No hace falta saber programar.

## Qué hay

| Carpeta | Para quién |
|---|---|
| [`curso-nuevo-plataforma/`](curso-nuevo-plataforma) | Quien va a escribir un **curso nuevo**. Trae la skill, una lección completa, una en blanco y un plan para completar. Se abre con doble clic, sin servidor: empiece por [`LEEME.txt`](curso-nuevo-plataforma/LEEME.txt). |
| [`plataforma-lecciones/`](plataforma-lecciones) | Quien ya trabaja con las lecciones de la Plataforma y solo necesita la skill. |

¿Tiene una copia de un **curso antiguo** y quiere actualizarlo? Vea [más abajo](#si-ya-tiene-un-curso-antiguo).

**Para obtenerlas,** clone el repositorio, o descargue solo la que necesita desde la página de
[Releases](../../releases/latest). Ahí están comprimidas, como `curso-nuevo-plataforma.zip` y `plataforma-lecciones.skill`;
esos dos archivos no están en el repositorio.

Para escribir un curso, copie `curso-nuevo-plataforma/` a otra carpeta y trabaje en la copia.

## Instalar la skill

El paquete de ejemplo ya la trae instalada: basta abrir su carpeta en Claude Code.

- **Claude Code** (terminal o VS Code): copie la carpeta `plataforma-lecciones` dentro de `.claude/skills/` de su carpeta
  personal (en Windows, `C:\Users\SuNombre\.claude\skills\`). Abra una conversación nueva.
- **Aplicación de Claude o claude.ai:** suba `plataforma-lecciones.skill` (de Releases) en la sección de skills de la configuración, si su
  cuenta lo permite.
- **Otro asistente** que pueda leer archivos: deje la carpeta a su alcance y empiece con «Lee completo
  plataforma-lecciones/SKILL.md y síguelo».

## Usar

Abra el asistente en la carpeta de la Plataforma, o en la del paquete sin servidor que le enviaron, y pida lo que necesita:

- «En la clase 209, la diapositiva del término general se desborda con la solución abierta.»
- «Agrega a la clase 205 un taller de dos preguntas sobre trinomios, con su solución.»
- «Revisa la clase 108: matemática, tiempos y que todo quepa.»
- «Pasa la clase 05 de este curso al formato nuevo.»
- «Diseña una portada para la Unidad II.»
- «Dibuja un cuadrado de lado a + b, con las áreas escritas como fórmulas.»
- «Quiero armar un curso nuevo de estadística. ¿Por dónde empezamos?»

## Si ya tiene un curso antiguo

Es decir, la carpeta de un curso de la Plataforma (por ejemplo `Alg`, con `UnidadI`, `UnidadII`…) guardada en su computador. Esas
lecciones no se ven con doble clic, pero se pueden preparar para editarlas y pasarlas al formato nuevo:

1. **Pida la versión actual** del curso al responsable de la Plataforma: su copia puede estar atrasada.
2. Descargue `curso-nuevo-plataforma` y abra esa carpeta en el asistente. Dígale: «Tengo una copia de un curso antiguo en
   `C:\Users\SuNombre\Documents\Alg`. Prepárala para pasarla al formato nuevo.» O hágalo usted, en una terminal abierta en esa carpeta
   (en Windows, `python` en vez de `python3`):

   ```bash
   python3 .claude/skills/plataforma-lecciones/scripts/preparar_curso.py preparar RUTA/Alg RUTA/alg-nuevo --curso "Álgebra" --programa "Ingeniería"
   ```

   Su carpeta original no cambia. En la nueva, las lecciones se abren con doble clic.
3. **Abra la carpeta nueva** en el asistente y empiece por una sola lección: «Pasa la clase 101 al formato nuevo.» Le preguntará
   cuántos minutos dura, cuánto quiere reorganizar y si agrega un desafío y ejercicios de práctica. Revísela antes de seguir con las demás.
4. Al terminar, pida: «Prepara la entrega.» Queda una carpeta con solo lo que cambió, para enviar al responsable.

No hace falta convertir el curso entero: las lecciones antiguas y las nuevas funcionan juntas. El detalle, también para quien recibe
la entrega, está en [curso-antiguo.md](plataforma-lecciones/references/curso-antiguo.md).

## Qué se necesita

- Python 3.8 o posterior, para las comprobaciones y para preparar un curso antiguo.
- Chrome, Chromium o Edge, para medir si las diapositivas caben y para poner fórmulas en los dibujos.

## Cuidado

- El asistente se equivoca: **revise siempre la matemática y recorra las diapositivas** antes de usarlas en clase.
- Las lecciones de un curso traen las soluciones. Cuando escriba el suyo, no entregue su carpeta a estudiantes ni la suba a un
  sitio público. (La de este repositorio es solo una lección de muestra.)

## Licencia

Copyright © 2026 Hernán Castro.

- **Textos y lección de muestra:** [CC BY-NC-SA 4.0](LICENSE). Se pueden usar y adaptar mencionando al autor, sin fines comerciales
  y con la misma licencia.
- **Código y plantillas:** [MIT](LICENSE-MIT).
- **El curso que usted escriba** a partir de las plantillas es suyo, con la licencia que elija.

Los logos del Instituto de Matemáticas y de la Universidad de Talca no están incluidos, y Reveal.js, MathJax y las fuentes
tienen sus propias licencias. El detalle está en [LICENCIA.md](plataforma-lecciones/LICENCIA.md).

## Para quien mantiene este repositorio

```text
plataforma-lecciones/      la skill: SKILL.md, referencias, plantillas y programas de comprobación
curso-nuevo-plataforma/    el paquete de ejemplo, listo para usar (lo genera el programa: no lo edite a mano)
ejemplo/                   LEEME.txt y plan.md del paquete de ejemplo
crear_curso_ejemplo.py     arma el paquete
licencias/                 licencias de terceros que se copian al paquete
```

- **Si cambia una regla de las lecciones** en la Plataforma, actualice también la skill.
- **Si cambian la skill, `ejemplo/` o los estilos de la Plataforma**, rehaga el paquete, que lleva su propia copia de todo.
  Necesita el repositorio de la Plataforma, por omisión en la carpeta de al lado:

  ```bash
  python3 crear_curso_ejemplo.py curso-nuevo-plataforma --actualizar
  ```

- **Un paquete con el nombre de un curso**, en una carpeta nueva fuera de este repositorio:

  ```bash
  python3 crear_curso_ejemplo.py ../mi-curso --curso "Nombre del curso" --programa "Nombre de la carrera"
  ```

- El `.skill` es la carpeta `plataforma-lecciones` comprimida en formato zip.
- `crear_curso_ejemplo.py` deja también un `.zip` del paquete junto a su carpeta. Git lo ignora, igual que el `.skill`: los dos
  se publican en un *release*.
