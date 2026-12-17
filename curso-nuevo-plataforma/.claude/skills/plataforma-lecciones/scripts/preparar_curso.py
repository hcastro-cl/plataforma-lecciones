#!/usr/bin/env python3
"""Para quien tiene una copia de un curso antiguo (carpetas UnidadI, UnidadII…) y no tiene la Plataforma ni su servidor.

Uso:
  python3 preparar_curso.py preparar CURSO_ANTIGUO CARPETA_NUEVA [--curso "Nombre"] [--programa "Carrera"]
      Copia las unidades a una carpeta nueva que se abre con doble clic, con la skill adentro. No modifica el original.
  python3 preparar_curso.py entregar CARPETA_NUEVA CARPETA_DE_ENTREGA [--contra CURSO_ACTUAL]
      Copia solo lo que cambió, listo para la Plataforma, con un informe. Con --contra (lo usa el responsable, con la carpeta
      del curso en la Plataforma) avisa qué archivos cambiaron también allá desde que se hizo la copia.

Necesita el paquete curso-nuevo-plataforma, de donde toma lo necesario para ver las lecciones. Lo encuentra solo si este
programa está dentro de él; si no, indíquelo con --paquete CARPETA. Solo usa la biblioteca estándar de Python 3.8+.
"""
import argparse
import hashlib
import html
import json
import re
import shutil
import sys
from datetime import date
from pathlib import Path

CABECERA = '<!DOCTYPE html>\n<meta charset="utf-8">\n<script src="../assets/offline.js"></script>\n'
CON_CABECERA = re.compile(r'\A﻿?<!DOCTYPE html>\s*<meta charset="utf-8">\s*<script src="\.\./assets/offline\.js"></script>\r?\n?', re.I)
LECCION = re.compile(r"^clase\d+(-\d+)?\.html$", re.I)
ESTILOS = ("../../assets/styles/style.css", "../../../../../../../styles/style.css")   # en el paquete, en la Plataforma
IGNORAR = shutil.ignore_patterns(".*", "__pycache__", "Thumbs.db", "desktop.ini", "*~")
ORIGEN = "origen.json"


def huella(datos):
    """Ignora los finales de línea de Windows y la marca BOM: no son cambios."""
    return hashlib.sha256(re.sub(rb"\A\xef\xbb\xbf", b"", datos).replace(b"\r\n", b"\n")).hexdigest()


def unidades(curso):
    return sorted(d for d in curso.glob("Unidad*") if d.is_dir() and any(LECCION.match(f.name) for f in d.iterdir()))


def archivos(curso):
    return {f.relative_to(curso).as_posix(): f for u in sorted(curso.glob("Unidad*")) if u.is_dir()
            for f in sorted(u.rglob("*")) if f.is_file() and not any(p.startswith(".") or p == "__pycache__" for p in f.relative_to(curso).parts)}


def limpio(relativo, datos):
    """El archivo como va en la Plataforma: sin las tres líneas que permiten verlo sin servidor."""
    partes = relativo.split("/")
    if len(partes) == 2 and LECCION.match(partes[1]):
        return CON_CABECERA.sub("", datos.decode("utf-8"), count=1).encode("utf-8")
    if len(partes) == 3 and partes[1] == "interactivos" and relativo.endswith(".html"):
        return datos.replace(ESTILOS[0].encode(), ESTILOS[1].encode())
    return datos


def buscar_paquete(indicado):
    aqui = Path(__file__).resolve()
    candidatos = [indicado] if indicado else [*aqui.parents, *(p / "curso-nuevo-plataforma" for p in aqui.parents)]
    for carpeta in candidatos:
        if (carpeta / "assets/offline.js").is_file() and (carpeta / ".claude/skills/plataforma-lecciones").is_dir():
            return carpeta.resolve()
    sys.exit("No encontré el paquete curso-nuevo-plataforma: indíquelo con --paquete CARPETA.")


def preparar(o):
    curso, destino = o.curso_antiguo.resolve(), o.carpeta_nueva.resolve()
    if not curso.is_dir() or not unidades(curso):
        sys.exit(f"{curso} no tiene carpetas UnidadI, UnidadII… con lecciones claseNNN.html.")
    if destino.exists():
        sys.exit(f"{destino} ya existe: use una carpeta nueva.")
    if curso in destino.parents:
        sys.exit("La carpeta nueva no puede estar dentro del curso antiguo.")
    paquete = buscar_paquete(o.paquete)
    originales = archivos(curso)
    for relativo, archivo in originales.items():   # antes de copiar nada
        if LECCION.match(archivo.name) and relativo.count("/") == 1:
            try:
                archivo.read_bytes().decode("utf-8")
            except UnicodeDecodeError:
                sys.exit(f"{relativo} no está en UTF-8: ábralo en un editor, guárdelo en UTF-8 y repita.")
    shutil.copytree(paquete / "assets", destino / "assets")
    shutil.copytree(paquete / ".claude", destino / ".claude", ignore=shutil.ignore_patterns("__pycache__"))
    if (paquete / "LICENCIA.md").is_file():
        shutil.copyfile(paquete / "LICENCIA.md", destino / "LICENCIA.md")
    cargador = destino / "assets/offline.js"
    insignia = json.dumps(f"{o.curso or curso.name} - {o.programa}", ensure_ascii=False)
    cargador.write_text(re.sub(r"const COVER_BADGE = .*?;", lambda _: f"const COVER_BADGE = {insignia};",
                               cargador.read_text(encoding="utf-8"), count=1), encoding="utf-8")
    filas = []
    for unidad in sorted(d for d in curso.glob("Unidad*") if d.is_dir()):
        shutil.copytree(unidad, destino / unidad.name, ignore=IGNORAR)
    for relativo in originales:
        archivo = destino / relativo
        if relativo.count("/") == 1 and LECCION.match(archivo.name):
            texto = archivo.read_bytes().decode("utf-8-sig")
            visible = re.sub(r"<!--.*?-->", "", texto, flags=re.S)
            titulo = re.search(r"<h1[^>]*>(.*?)</h1>", visible, re.S)
            titulo = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", titulo.group(1))).split()) if titulo else "(sin título)"
            nuevo = bool(re.search(r'id="title-slide"[^>]*\binstmat\b', visible))
            if not CON_CABECERA.match(texto):
                archivo.write_bytes((CABECERA + texto).encode("utf-8"))
            filas.append(f"| {relativo} | {titulo.replace('|', '/')} |  | {'Formato nuevo' if nuevo else 'Antiguo'} |")
        elif relativo.count("/") == 2 and "/interactivos/" in relativo and relativo.endswith(".html"):
            archivo.write_bytes(archivo.read_bytes().replace(ESTILOS[1].encode(), ESTILOS[0].encode()))
    (destino / ORIGEN).write_text(json.dumps({"preparado": date.today().isoformat(), "curso": curso.name,
        "originales": {r: huella(limpio(r, f.read_bytes())) for r, f in originales.items()}}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    if (curso / "plan.md").is_file():
        shutil.copyfile(curso / "plan.md", destino / "plan-anterior.md")
    (destino / "plan.md").write_text(f"""# {o.curso or curso.name}: paso al formato nuevo

## Datos

- **Trato y notación:** [los del curso: «Determine» o «Determina», sin o sen, intervalos…]
- **Desafío al cierre de cada clase:** [sí, no o según la lección]
- **Ejercicios para practicar por su cuenta:** [sí, no o según la lección]
- **Portadas:** un `portada.svg` por unidad. [colores y dibujo de cada una]

## Lecciones

Los minutos se deciden al convertir cada lección (hasta 120). Estado: Antiguo, En curso, Por revisar o Listo.

| Archivo | Título | Minutos | Estado |
|---|---|---|---|
{chr(10).join(filas)}

## Decisiones y correcciones

Anote aquí, con fecha, lo que se acuerde y cada error corregido.

- [Fecha: decisión]
""", encoding="utf-8")
    for nombre in ("CLAUDE.md", "AGENTS.md"):
        (destino / nombre).write_text(
            "Este es un curso antiguo de la Plataforma, preparado para pasarlo al formato nuevo sin servidor.\n"
            "Antes de cambiar una lección, lea .claude/skills/plataforma-lecciones/SKILL.md y siga sus reglas, en especial\n"
            "references/curso-antiguo.md y references/convertir.md. Lea también plan.md. No cambie assets/ ni origen.json.\n", encoding="utf-8")
    print(f"Listo: {destino}\n{len(filas)} lecciones en {len(unidades(curso))} unidad(es). El curso original no cambió.")
    otras = sorted(d.name for d in curso.iterdir() if not d.name.startswith((".", "Unidad")))
    if otras:
        print("No se copió, porque no hace falta para editar las lecciones: " + ", ".join(otras))
    print("Abra con doble clic una lección de UnidadI para comprobar que se ve.")


def entregar(o):
    trabajo, salida = o.carpeta_nueva.resolve(), o.entrega.resolve()
    if not (trabajo / ORIGEN).is_file():
        sys.exit(f"{trabajo} no tiene {ORIGEN}: no la creó «preparar».")
    if salida.exists() or trabajo in salida.parents:
        sys.exit("La carpeta de entrega debe ser nueva y estar fuera de la carpeta de trabajo.")
    originales = json.loads((trabajo / ORIGEN).read_text(encoding="utf-8"))["originales"]
    actuales = {r: limpio(r, f.read_bytes()) for r, f in archivos(trabajo).items()}
    cambiados = [r for r, d in actuales.items() if r in originales and huella(d) != originales[r]]
    nuevos = [r for r in actuales if r not in originales]
    quitados = [r for r in originales if r not in actuales]
    if not (cambiados or nuevos or quitados):
        print("No hay cambios que entregar.")
        return
    choques = []
    if o.contra:
        if not unidades(o.contra):
            sys.exit(f"{o.contra} no parece la carpeta de un curso.")
        for r in cambiados + nuevos + quitados:
            alla = o.contra / r
            ahora = huella(limpio(r, alla.read_bytes())) if alla.is_file() else None
            if ahora != originales.get(r) and (r not in actuales or ahora != huella(actuales[r])):
                choques.append(r)
    for r in cambiados + nuevos:
        (salida / r).parent.mkdir(parents=True, exist_ok=True)
        (salida / r).write_bytes(actuales[r])
    salida.mkdir(parents=True, exist_ok=True)
    informe = []
    for titulo, lista in (("Cambiados", cambiados), ("Nuevos", nuevos), ("Quitados: revise si otra lección los usa antes de borrarlos", quitados),
                          ("CHOQUES: también cambiaron en la Plataforma desde que se hizo la copia; compárelos a mano", choques)):
        if lista:
            informe += [f"{titulo} ({len(lista)})"] + [f"  {r}" for r in lista]
    (salida / "INFORME.txt").write_text("\n".join(informe) + "\n", encoding="utf-8")
    if (trabajo / "plan.md").is_file():
        shutil.copyfile(trabajo / "plan.md", salida / "plan-conversion.md")
    print("\n".join(informe) + f"\nListo: {salida}")
    sys.exit(1 if choques else 0)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    acciones = p.add_subparsers(dest="accion", required=True)
    a = acciones.add_parser("preparar")
    a.add_argument("curso_antiguo", type=Path)
    a.add_argument("carpeta_nueva", type=Path)
    a.add_argument("--curso", help="nombre que se verá en la portada mientras edita")
    a.add_argument("--programa", default="Programa")
    a.add_argument("--paquete", type=Path)
    b = acciones.add_parser("entregar")
    b.add_argument("carpeta_nueva", type=Path)
    b.add_argument("entrega", type=Path)
    b.add_argument("--contra", type=Path)
    o = p.parse_args()
    preparar(o) if o.accion == "preparar" else entregar(o)


if __name__ == "__main__":
    main()
