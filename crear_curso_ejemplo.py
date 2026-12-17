#!/usr/bin/env python3
"""Crea el paquete de ejemplo para quien escribirá un curso nuevo: se abre con doble clic, sin servidor.

Uso (para el responsable; necesita el repositorio de la Plataforma):
  python3 crear_curso_ejemplo.py CARPETA [--curso "Nombre del curso"] [--programa "Nombre del programa"]
                                 [--plataforma RUTA_DEL_REPOSITORIO]
  python3 crear_curso_ejemplo.py curso-nuevo-plataforma --actualizar     # la copia de este repositorio

Toma los programas de presentación del repositorio y las lecciones y la skill de esta carpeta. Vuelva a crearlo si cambian
los estilos de la Plataforma o la skill. Crea también CARPETA.zip. No modifica el repositorio de la Plataforma.
--actualizar escribe sobre un paquete que ya existe: no lo use en uno donde alguien esté escribiendo su curso.
"""
import argparse
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SKILL = AQUI / "plataforma-lecciones"
GEOGEBRA = "https://www.geogebra.org/apps/deployggb.js"


def cambiar(texto, viejo, nuevo):
    if texto.count(viejo) != 1:
        sys.exit(f"No encontré una sola vez «{viejo[:70]}»: la Plataforma cambió y hay que actualizar este programa.")
    return texto.replace(viejo, nuevo)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("carpeta", type=Path)
    p.add_argument("--curso", default="Curso de ejemplo")
    p.add_argument("--programa", default="Programa")
    p.add_argument("--plataforma", type=Path, default=AQUI.parent / "Plataforma")
    p.add_argument("--actualizar", action="store_true")
    o = p.parse_args()
    final = o.carpeta.resolve()
    if final.exists() and not o.actualizar:
        sys.exit(f"{final} ya existe. Para rehacer el paquete de ejemplo, agregue --actualizar.")
    if o.actualizar and not (final / "assets/offline.js").is_file():
        sys.exit(f"{final} no es un paquete de ejemplo.")
    with tempfile.TemporaryDirectory() as temporal:
        armar(o, Path(temporal) / final.name)
        shutil.copytree(Path(temporal) / final.name, final, dirs_exist_ok=True)
    shutil.make_archive(str(final), "zip", final.parent, final.name)
    peso = sum(f.stat().st_size for f in final.rglob("*") if f.is_file()) / 1048576
    print(f"Listo: {final} ({peso:.1f} MB) y {final.name}.zip")


def armar(o, destino):
    sys.path.insert(0, str(o.plataforma.resolve() / "tools"))
    sys.dont_write_bytecode = True
    import offline_package   # el que arma el paquete de VeranoI: se aprovecha su carpeta assets/

    with tempfile.TemporaryDirectory() as temporal:
        offline_package.create(Path(temporal) / "base", ["clase210"])
        shutil.copytree(Path(temporal) / "base/assets", destino / "assets")

    shutil.copyfile(AQUI / "licencias/reveal-LICENSE.txt", destino / "assets/reveal/LICENSE")
    shutil.copyfile(SKILL / "LICENCIA.md", destino / "LICENCIA.md")

    cargador = destino / "assets/offline.js"
    texto = cargador.read_text(encoding="utf-8")
    insignia = json.dumps(f"{o.curso} - {o.programa}", ensure_ascii=False)
    texto, n = re.subn(r"const COVER_BADGE = .*?;", lambda _: f"const COVER_BADGE = {insignia};", texto)
    if n != 1:
        sys.exit("No encontré COVER_BADGE en offline.js.")
    # En un curso nuevo se admiten scripts; la Plataforma solo conserva los que nombran GGBApplet.
    texto = cambiar(texto, "slides.querySelectorAll('script').forEach(() => problems.push('Las lecciones no pueden llevar <script>.'));",
                    "slides.querySelectorAll('script').forEach((node) => {\n"
                    "            if (!node.textContent.includes('GGBApplet')) problems.push('Hay un <script> sin la palabra GGBApplet: la Plataforma lo eliminará.');\n"
                    "        });")
    texto = cambiar(texto, "        const problems = findProblems(slides);\n",
                    "        const current = Boolean(slides.querySelector('#title-slide.instmat'));   // las antiguas se muestran sin revisar\n"
                    "        const problems = current ? findProblems(slides) : [];\n"
                    "        if ([...slides.querySelectorAll('script')].some((node) => node.textContent.includes('GGBApplet'))) {\n"
                    f"            document.body.appendChild(element('script', {{ src: '{GEOGEBRA}' }}));   // necesita internet\n"
                    "        }\n")
    # Lecciones antiguas (preparar_curso.py): algunas son páginas completas, con su propio contenedor «reveal».
    texto = cambiar(texto, "        slides.parentNode.insertBefore(reveal, slides);\n        reveal.appendChild(slides);\n",
                    "        const wrapper = slides.closest('.reveal');\n"
                    "        document.body.insertBefore(reveal, document.body.firstChild);\n"
                    "        reveal.appendChild(slides);\n"
                    "        if (wrapper) wrapper.remove();\n")
    texto = cambiar(texto, "        if (!cover) return;\n", "        if (!cover || !cover.classList.contains('instmat')) return;\n")
    cargador.write_text(texto, encoding="utf-8")

    cabecera = "\n".join(offline_package.HEADER) + "\n"
    unidad = destino / "UnidadI"
    (unidad / "recursos").mkdir(parents=True)
    ejemplo = (SKILL / "assets/clase999.html").read_text(encoding="utf-8")
    (unidad / "clase101.html").write_text(cabecera + ejemplo.replace("999", "101"), encoding="utf-8")
    blanco = (SKILL / "assets/clase-en-blanco.html").read_text(encoding="utf-8")
    blanco = blanco.replace("NNN", "102")
    (unidad / "clase102.html").write_text(cabecera + blanco, encoding="utf-8")
    shutil.copyfile(SKILL / "assets/portada.svg", unidad / "portada.svg")
    for dibujo in re.findall(r'"recursos/([^"]+)"', ejemplo):
        shutil.copyfile(SKILL / "assets/recursos" / dibujo, unidad / "recursos" / dibujo)

    shutil.copytree(SKILL, destino / ".claude/skills/plataforma-lecciones", ignore=shutil.ignore_patterns("__pycache__", "evals"))
    for archivo in (AQUI / "ejemplo").iterdir():
        shutil.copyfile(archivo, destino / archivo.name)
    for nombre in ("CLAUDE.md", "AGENTS.md"):
        (destino / nombre).write_text(
            "Este es un curso nuevo para la Plataforma, en un paquete sin servidor.\n"
            "Antes de crear o cambiar una lección, lea .claude/skills/plataforma-lecciones/SKILL.md y siga sus reglas.\n"
            "Lea también plan.md: ahí están el programa, la duración de las clases y las decisiones del curso.\n", encoding="utf-8")


if __name__ == "__main__":
    main()
