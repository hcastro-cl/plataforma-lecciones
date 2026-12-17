#!/usr/bin/env python3
"""Crea el paquete de ejemplo para quien escribirá un curso nuevo: se abre con doble clic, sin servidor.

Uso (para el responsable; necesita el repositorio de la Plataforma):
  python3 crear_curso_ejemplo.py CARPETA [--curso "Nombre del curso"] [--programa "Nombre del programa"]
                                 [--plataforma RUTA_DEL_REPOSITORIO]

Toma los programas de presentación del repositorio y las lecciones y la skill de esta carpeta. Vuelva a crearlo si cambian
los estilos de la Plataforma o la skill. Crea también CARPETA.zip. No modifica el repositorio.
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
    o = p.parse_args()
    destino = o.carpeta.resolve()
    if destino.exists():
        sys.exit(f"{destino} ya existe.")
    sys.path.insert(0, str(o.plataforma.resolve() / "tools"))
    sys.dont_write_bytecode = True
    import offline_package   # el que arma el paquete de VeranoI: se aprovecha su carpeta assets/

    with tempfile.TemporaryDirectory() as temporal:
        offline_package.create(Path(temporal) / "base", ["clase210"])
        shutil.copytree(Path(temporal) / "base/assets", destino / "assets")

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
                    "        const problems = findProblems(slides);\n"
                    "        if ([...slides.querySelectorAll('script')].some((node) => node.textContent.includes('GGBApplet'))) {\n"
                    f"            document.body.appendChild(element('script', {{ src: '{GEOGEBRA}' }}));   // necesita internet\n"
                    "        }\n")
    cargador.write_text(texto, encoding="utf-8")

    cabecera = "\n".join(offline_package.HEADER) + "\n"
    unidad = destino / "UnidadI"
    (unidad / "recursos").mkdir(parents=True)
    ejemplo = (SKILL / "assets/clase999.html").read_text(encoding="utf-8")
    portada = re.search(r"  <!-- Portada\..*?</section>\n", ejemplo, re.S).group(0)
    (unidad / "clase101.html").write_text(cabecera + ejemplo.replace("999", "101"), encoding="utf-8")
    blanco = (SKILL / "assets/clase-en-blanco.html").read_text(encoding="utf-8")
    propia = re.sub(r'(<h1 class="title">).*?(</h1>\s*<p class="lesson-style">).*?(</p>)',
                    r"\1Título de la lección\2Qué podrá hacer el estudiante al terminar.\3", portada, flags=re.S)
    blanco = re.sub(r"  <!-- Copie aquí.*?</section>\n", lambda _: propia, blanco, count=1, flags=re.S).replace("NNN", "102")
    (unidad / "clase102.html").write_text(cabecera + blanco, encoding="utf-8")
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
    shutil.make_archive(str(destino), "zip", destino.parent, destino.name)
    peso = sum(f.stat().st_size for f in destino.rglob("*") if f.is_file()) / 1048576
    print(f"Listo: {destino} ({peso:.1f} MB) y {destino.name}.zip")


if __name__ == "__main__":
    main()
