#!/usr/bin/env python3
r"""Escribe fórmulas de LaTeX dentro de un dibujo SVG, con la misma letra de las diapositivas.

Uso:
  python3 formulas_svg.py DIBUJO.svg [OTRO.svg …] [--revisar]

Donde debe ir una fórmula, escriba en el dibujo:

  <g data-tex="\frac{a}{b}" data-tamano="30" data-ancla="middle" transform="translate(120 80)" fill="#193958"></g>

  data-tex      la fórmula, sin \( \)                       transform  translate(x y): el punto donde se apoya el texto
  data-tamano   alto de letra, como font-size               fill       el color
  data-ancla    start (si no se pone), middle o end: qué parte de la fórmula queda en ese x

El programa la convierte en trazos y los pone dentro de ese <g>. La fórmula queda escrita en data-tex: para cambiarla, edítela y
vuelva a correrlo. El resultado es un dibujo común, sin scripts: se ve en las lecciones y en la portada, sin internet, y se imprime.
Con --revisar no modifica nada; devuelve 1 si falta convertir alguna.

Necesita Python 3.8+ y Chrome, Chromium o Edge. Usa el MathJax de la Plataforma o del paquete sin servidor. En el archivo,
& se escribe &amp; y < se escribe &lt;, también dentro de data-tex.
"""
import argparse
import hashlib
import html
import json
import re
import subprocess
import sys
import tempfile
import xml.dom.minidom
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
from medir_diapositivas import navegador   # noqa: E402

FIN = "<!--fin-->"
# Un <g> vacío, o uno ya convertido (lo generado termina en FIN)
FORMULA = re.compile(r'<g\b(?=[^>]*\bdata-tex=")([^>]*?)(?:/>|>(\s*|<!--tex [0-9a-f]{8}-->.*?' + re.escape(FIN) + r')</g>)', re.S)
PAGINA = """<!DOCTYPE html><meta charset="utf-8"><pre id="salida"></pre><script>
const salida = document.getElementById('salida');
window.MathJax = {loader: {load: ['input/tex', 'output/svg', '[tex]/cancel', '[tex]/color'],
    dependencies: {'[tex]/enclose': ['input/tex'], '[tex]/cancel': ['input/tex', '[tex]/enclose'], '[tex]/color': ['input/tex']},
    paths: {mathjax: '__RAIZ__/mathjax', fonts: '__RAIZ__/mathjax-fonts'}},
  tex: {packages: {'[+]': ['cancel', 'color']}, macros: {RR: '{\\\\mathbb{R}}', NN: '{\\\\mathbb{N}}', ZZ: '{\\\\mathbb{Z}}', QQ: '{\\\\mathbb{Q}}', CC: '{\\\\mathbb{C}}'}},
  output: {font: 'mathjax-stix2'}, svg: {fontCache: 'none'},
  startup: {typeset: false, pageReady: async () => {
    const r = [];
    try {
      for (const t of __FORMULAS__) {
        const s = (await MathJax.tex2svgPromise(t, {display: true})).querySelector('svg');
        const mal = s.querySelector('[data-mjx-error], [data-mml-node="merror"]');
        r.push({ancho: s.viewBox.baseVal.width, trazos: s.innerHTML, error: mal ? (mal.getAttribute('data-mjx-error') || 'no se entiende') : ''});
      }
      salida.textContent = JSON.stringify(r);
    } catch (e) { salida.textContent = JSON.stringify({error: String(e)}); }
  }}};
</script><script src="__RAIZ__/mathjax/startup.js"></script>"""


def raiz_mathjax(dibujo):
    for carpeta in [*dibujo.resolve().parents, *Path(__file__).resolve().parents]:
        for nombre in ("web", "assets", "curso-nuevo-plataforma/assets"):
            if (carpeta / nombre / "mathjax/startup.js").is_file() and (carpeta / nombre / "mathjax-fonts").is_dir():
                return (carpeta / nombre).resolve()
    sys.exit("No encontré MathJax: el dibujo debe estar dentro de la Plataforma o del paquete sin servidor.")


def convertir(formulas, raiz):
    pagina = PAGINA.replace("__RAIZ__", raiz.as_uri()).replace("__FORMULAS__", json.dumps(formulas).replace("</", "<\\/"))
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) if sys.version_info >= (3, 10) else tempfile.TemporaryDirectory() as t:
        archivo = Path(t) / "formulas.html"
        archivo.write_text(pagina, encoding="utf-8")
        dom = subprocess.run([navegador(), "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={t}/perfil",
                              "--allow-file-access-from-files", "--virtual-time-budget=30000", "--dump-dom", archivo.as_uri()],
                             stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=120).stdout.decode("utf-8")
    datos = re.search(r'<pre id="salida">(.*?)</pre>', dom, re.S)
    if not datos or not datos.group(1).strip():
        sys.exit("MathJax no respondió. Pruebe de nuevo.")
    resultado = json.loads(html.unescape(datos.group(1)))
    if isinstance(resultado, dict):
        sys.exit("MathJax falló: " + resultado["error"])
    return resultado


def atributo(atributos, nombre, otro):
    m = re.search(rf'\b{nombre}="([^"]*)"', atributos)
    return html.unescape(m.group(1)) if m else otro


def marca(atributos):
    """Identifica la fórmula y su tamaño: si cambian, hay que convertir de nuevo."""
    return hashlib.sha256("|".join(atributo(atributos, n, "") for n in ("data-tex", "data-tamano", "data-ancla")).encode()).hexdigest()[:8]


def buscar(texto):
    """Todas las fórmulas del dibujo y las que falta convertir. None si alguna está mal puesta."""
    hay = list(FORMULA.finditer(texto))
    if len(hay) != len(re.findall(r'\bdata-tex="', texto)):
        return None
    return hay, [m for m in hay if f"<!--tex {marca(m.group(1))}-->" not in (m.group(2) or "")]


def trazos(atributos, r):
    ancla = atributo(atributos, "data-ancla", "start")
    corrimiento = {"start": 0, "middle": -r["ancho"] / 2, "end": -r["ancho"]}[ancla]
    escala = float(atributo(atributos, "data-tamano", "30")) / 1000
    dibujo = re.sub(r'\s(?:data-[\w-]+|class|style|aria-[\w-]+|role|focusable)="[^"]*"', "", r["trazos"])
    dibujo = re.sub(r'\s(?:fill|stroke)="currentColor"', "", dibujo).replace(' stroke-width="0"', "")
    return f'<!--tex {marca(atributos)}--><g transform="scale({escala:g}) translate({corrimiento:g} 0)">{dibujo}</g>{FIN}'


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("dibujos", nargs="+", type=Path)
    p.add_argument("--revisar", action="store_true")
    o = p.parse_args()
    faltan = 0
    for dibujo in o.dibujos:
        texto = dibujo.read_bytes().decode("utf-8")
        if buscar(texto) is None:
            sys.exit(f"{dibujo}: cada data-tex va en un <g> vacío; no escriba nada dentro de él.")
        hay, pendientes = buscar(texto)
        if o.revisar:
            faltan += len(pendientes)
            print(f"{dibujo}: {len(hay)} fórmula(s), {len(pendientes)} por convertir")
            continue
        if not pendientes:
            print(f"{dibujo}: nada que convertir ({len(hay)} fórmula(s))")
            continue
        for m in pendientes:
            if atributo(m.group(1), "data-ancla", "start") not in ("start", "middle", "end"):
                sys.exit(f"{dibujo}: data-ancla debe ser start, middle o end.")
        resultados = convertir([atributo(m.group(1), "data-tex", "") for m in pendientes], raiz_mathjax(dibujo))
        for m, r in zip(pendientes, resultados):
            if r["error"]:
                sys.exit(f"{dibujo}: «{atributo(m.group(1), 'data-tex', '')}»: {r['error']}. No se cambió nada.")
        for m, r in reversed(list(zip(pendientes, resultados))):
            texto = texto[:m.start()] + f"<g{m.group(1).rstrip()}>{trazos(m.group(1), r)}</g>" + texto[m.end():]
        xml.dom.minidom.parseString(texto.encode("utf-8"))   # no guardar un archivo roto
        dibujo.write_bytes(texto.encode("utf-8"))
        print(f"{dibujo}: {len(pendientes)} fórmula(s) convertida(s); {len(texto) // 1024} KB")
    sys.exit(1 if faltan else 0)


if __name__ == "__main__":
    main()
