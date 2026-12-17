# Trabajar en el repositorio

## 1. Antes de editar

- `git status` y `git branch --show-current`: puede haber cambios de otra persona sin guardar. No los mezcle ni los revierta.
- ¿Hay un paquete de esa unidad fuera? Si se edita la unidad mientras tanto, sus cambios no se podrán importar. Pregunte.
- Documentos que mandan sobre esta skill si la contradicen: `docs/manual-lecciones-dinamicas.md` (secciones 16 y 17) y
  `docs/guia_trabajo_veranoI.md` (sección 3).

## 2. Contenido solo del profesor

El servidor se lo quita a los estudiantes por sus etiquetas, en cualquier curso: `<details class="solution">`, la clase
`docente-plegable` (tiempos), la clase `solo-docente` (diapositivas de respuestas) y sus `id` reservados. No hay nada que registrar.

`app/config/lesson-audience.json` queda para casos especiales, como algo que vean solo los estudiantes o una imagen restringida
(manual, sección 16). Normalmente está vacío: no agregue ahí tiempos ni respuestas.

**Compruebe que la copia esté al día:** si `app/lib/lesson-audience.php` no contiene `lesson_audience_is_private`, es anterior al
17 dic 2026 y **no oculta los tiempos** por sus etiquetas. Pida actualizarla antes de publicar una lección.

## 3. Pruebas

Desde la raíz del repositorio, solo las que cubren el cambio:

| Prueba | Cuándo | Necesita |
|---|---|---|
| `python3 tools/test-f7-render.py` | Cualquier lección | PHP |
| `python3 tools/test-verano-audience.py` | Cualquier lección del estilo `instmat` | PHP y PostgreSQL local |
| `python3 tools/test-h2-docs.py` | Cambios en `docs/` o los README | — |

Si una no se puede correr en ese computador, dígalo para que la corra otra persona. No corra todas las de `tools/` sin
preguntar: tardan y cargan el computador. Cierre los servidores o navegadores que haya abierto, y solo esos.

## 4. Ver la lección como se publica

Con el servidor local en marcha (`docs/instalacion_servidor_local.md`):
`http://127.0.0.1:8000/leccion/<Facultad>/<Modulo>/<Unidad>/claseNNN`. Con «Ver como → estudiante», un administrador
comprueba que no aparezcan soluciones ni tiempos. Conviene hacerlo con toda lección nueva.

## 5. Git

- **Commit y push solo cuando la persona lo pide.**
- Quien no es el responsable trabaja en **su propia rama** y abre un Pull Request hacia la rama de despliegue (vea
  `docs/instalacion_servidor_local.md`, sección 12).
- `git status` antes del commit: los dibujos nuevos hay que agregarlos (`git add -u` los deja fuera). Incluya solo lo del
  cambio.
- Mensaje en español, que diga la lección y qué cambió: «clase209: «Término general» cabe con la solución abierta».
- Nunca suba `.env`, claves ni listas de usuarios.
- `web/styles/style.css` usa finales de línea CRLF: consérvelos.

Publicar en el servidor es tarea del responsable (`docs/despliegue.md`).

## 6. Paquete para que otra persona edite la Unidad II de VeranoI

```bash
python3 tools/offline_package.py crear CARPETA                     # fuera del repositorio; comprimir y enviar
python3 tools/offline_package.py importar CARPETA --solo-revisar   # ver qué cambió, sin copiar
python3 tools/offline_package.py importar CARPETA                  # copia y corre las pruebas; si fallan, deja todo igual
```

- Cree el paquete con los cambios ya en un commit. Trae las soluciones: no es para estudiantes.
- Al importar, **lea los cambios** (`git diff`), mida las lecciones cambiadas y mire los dibujos. La revisión automática no
  ve un dibujo que delata la respuesta ni una diapositiva que dejó de caber.
- `--aceptar-interactivos` solo después de leer el código del interactivo: ejecuta programas en el navegador.
- Si cambió una regla de las lecciones, actualice también `tools/offline/GUIA_LECCIONES.md`.
