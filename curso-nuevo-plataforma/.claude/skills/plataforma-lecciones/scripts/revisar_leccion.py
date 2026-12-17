#!/usr/bin/env python3
"""Revisa lecciones de la Plataforma sin abrir un navegador (solo biblioteca estándar de Python 3.8+).

Uso:
  python3 revisar_leccion.py [--minutos N] data/InstMat/VeranoI/UnidadI/clase104.html [más archivos o carpetas]

ERROR: hay que corregirlo. AVISO: conviene mirarlo; puede ser intencional.
Las lecciones cuya portada lleva la clase «instmat» se revisan con las reglas completas de ese formato; las demás,
solo con las comunes a todos los cursos. No mide si las diapositivas caben (medir_diapositivas.py) ni revisa la
matemática. --minutos N es la duración planeada de la clase (máximo recomendado: 120); sin ella, solo comprueba que los
tiempos sumen el total que dice la propia lección. Devuelve 1 si hay algún ERROR.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ANTIGUA = "mate-verano"   # nombre del estilo hasta el 17 dic 2026
MAXIMO = 120   # minutos de una clase
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
PROHIBIDAS = {"link", "meta", "form", "object", "embed", "base", "frame", "frameset", "applet"}
ANFITRIONES = {"example", "examples", "exercise", "exercises", "challenge", "taller", "solo-docente"}
RESERVADO = re.compile(r"^(distribucion-|tiempo-|respuestas-taller-)")
CONOCIDO = re.compile(r"^(distribucion-tiempo|tiempo-taller-\d+-\d+|respuestas-taller-\d+-\d+(-continuacion(-\d+)?)?)$")
DE_SOLUCION = re.compile(r"^[a-z0-9-]+-solucion$")
CABECERA_PAQUETE = re.compile(r'\A\ufeff?<!DOCTYPE html>\s*<meta charset="utf-8">\s*<script src="\.\./assets/offline\.js"></script>', re.I)


class Nodo:
    def __init__(self, tag, attrs, linea, padre):
        self.tag, self.linea, self.padre, self.hijos = tag, linea, padre, []
        self.attrs = {k: (v or "") for k, v in attrs}
        self.clases = set(self.attrs.get("class", "").split())
        self.id = self.attrs.get("id", "")

    def todos(self):
        for hijo in self.hijos:
            if isinstance(hijo, Nodo):
                yield hijo
                yield from hijo.todos()

    def ancestros(self):
        nodo = self.padre
        while nodo is not None:
            yield nodo
            nodo = nodo.padre

    def texto(self, omitir=None):
        partes = []
        for hijo in self.hijos:
            if isinstance(hijo, str):
                partes.append(hijo)
            elif hijo.tag in ("script", "style"):
                continue
            elif omitir is None or not omitir(hijo):
                partes.append(hijo.texto(omitir))
        return re.sub(r"\s+", " ", " ".join(partes)).strip()


class Arbol(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.raiz = Nodo("raiz", [], 0, None)
        self.actual, self.problemas = self.raiz, []

    def handle_starttag(self, tag, attrs):
        nodo = Nodo(tag, attrs, self.getpos()[0], self.actual)
        self.actual.hijos.append(nodo)
        if tag not in VOID:
            self.actual = nodo

    def handle_startendtag(self, tag, attrs):
        self.actual.hijos.append(Nodo(tag, attrs, self.getpos()[0], self.actual))

    def handle_data(self, data):
        self.actual.hijos.append(data)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        linea = self.getpos()[0]
        if self.actual.tag == tag:
            self.actual = self.actual.padre
            return
        abiertas = [self.actual] + list(self.actual.ancestros())
        coincide = next((n for n in abiertas if n.tag == tag), None)
        if coincide is None:
            self.problemas.append((linea, f"</{tag}> sin su apertura"))
            return
        self.problemas.append((linea, f"aparece </{tag}> pero sigue abierta <{self.actual.tag}> (línea {self.actual.linea})"))
        self.actual = coincide.padre


def es_docente(nodo):
    return (nodo.tag == "details" and nodo.clases & {"solution", "docente-plegable"}) or "solo-docente" in nodo.clases \
        or nodo.id == "distribucion-tiempo"


def revisar(ruta, minutos=None):
    errores, avisos = [], []
    error = lambda linea, texto: errores.append((linea, texto))
    aviso = lambda linea, texto: avisos.append((linea, texto))
    try:
        fuente = ruta.read_bytes().decode("utf-8")
    except UnicodeDecodeError:
        return "?", [(0, "el archivo no está en UTF-8")], []
    en_paquete = bool(CABECERA_PAQUETE.match(fuente))
    if en_paquete:   # las tres líneas del paquete sin servidor se quitan al integrar; se conserva el número de línea
        fuente = CABECERA_PAQUETE.sub(lambda m: "\n" * m.group(0).count("\n"), fuente)
    # El paquete de la Unidad II de VeranoI lleva paquete.json: al integrarlo no se aceptan scripts ni estilos.
    paquete_verano = (ruta.resolve().parent.parent / "paquete.json").is_file()
    arbol = Arbol()
    arbol.feed(fuente)
    arbol.close()
    nodos = list(arbol.raiz.todos())
    portada = next((n for n in nodos if n.id == "title-slide"), None)
    antiguas = [n for n in nodos if n.clases & {ANTIGUA, ANTIGUA + "-interactivo"}]
    if antiguas:
        error(antiguas[0].linea, f"la clase «{ANTIGUA}» ahora se llama «instmat»: reemplácela en todo el archivo ({len(antiguas)} diapositivas)")
        for n in antiguas:   # se revisa el resto como si ya estuviera cambiada
            n.clases = {c.replace(ANTIGUA, "instmat") for c in n.clases}
    nuevo = bool(portada and "instmat" in portada.clases)

    # ---- comunes a todos los cursos ----
    for linea, texto in arbol.problemas:
        error(linea, texto)
    if arbol.actual is not arbol.raiz:
        for n in [arbol.actual] + [a for a in arbol.actual.ancestros() if a.padre]:
            error(n.linea, f"<{n.tag}> sin cerrar")
    if sum("slides" in n.clases for n in nodos) != 1:
        error(0, 'debe haber exactamente un <div class="slides">')
    vistos = {}
    for n in nodos:
        if n.id:
            if n.id in vistos:
                error(n.linea, f"el id «{n.id}» está repetido (línea {vistos[n.id]})")
            vistos.setdefault(n.id, n.linea)
    secciones = [n for n in nodos if n.tag == "section"]
    for s in secciones:
        if any(a.tag == "section" for a in s.ancestros()):
            error(s.linea, f"la diapositiva «{s.id or 'sin id'}» quedó dentro de otra")
    if not any(n.tag == "h1" for n in nodos):
        error(0, "falta el título <h1 class=\"title\"> (de él sale el nombre en el menú)")

    for n in nodos:
        if n.tag in ("img", "iframe"):
            origen = n.attrs.get("data-src") or n.attrs.get("src", "")
            camino = origen.split("#")[0].split("?")[0]
            if n.tag == "img" and not n.attrs.get("alt", "").strip():
                (error if nuevo else aviso)(n.linea, f"la imagen «{origen}» no tiene alt")
            if re.match(r"([a-z][a-z0-9+.-]*:|//)", origen, re.I):
                if not origen.startswith("data:"):
                    (error if nuevo else aviso)(n.linea, f"recurso externo: «{origen}»")
            elif origen.startswith("/") or ".." in camino.split("/"):
                (error if nuevo else aviso)(n.linea, f"use una ruta relativa dentro de la unidad: «{origen}»")
            elif camino and not (ruta.parent / camino).is_file():
                error(n.linea, f"no existe el archivo «{camino}»")
            elif n.tag == "img" and camino and not camino.lower().endswith(".svg"):
                aviso(n.linea, f"«{camino}» no es SVG: las imágenes nuevas van en SVG")
            elif n.tag == "img" and nuevo and camino:
                revisar_svg(ruta.parent / camino, n.linea, error)
        if n.tag == "iframe" and nuevo and ("sandbox" not in n.attrs or "allow-same-origin" in n.attrs["sandbox"]):
            error(n.linea, 'el iframe necesita sandbox="allow-scripts", sin allow-same-origin')

    for n in nodos:
        if n.tag == "details" and "solution" in n.clases:
            boton = next((h for h in n.hijos if isinstance(h, Nodo) and h.tag == "summary"), None)
            if boton is None or boton.texto() != "Solución":
                error(n.linea, "el botón de una solución dice solo «Solución»")
            if "open" in n.attrs:
                error(n.linea, "la solución no lleva el atributo open")
            if not any(a.clases & ANFITRIONES for a in n.ancestros()):
                error(n.linea, "la solución va dentro de su ejemplo, ejercicio, desafío o taller")
            if any("fragment" in h.clases for h in n.todos()):
                error(n.linea, "no ponga pasos (fragment) dentro de una solución")
        if n.tag == "details" and any(a.tag == "details" for a in n.ancestros()):
            error(n.linea, "hay un <details> dentro de otro")
        if n.tag == "div" and "solution" in n.clases:
            aviso(n.linea, '<div class="solution"> SÍ lo ven los estudiantes: use <details class="solution">')
        if n.tag in ("p", "li") and re.match(r"(\(?[a-hA-H]\)|\(?\d{1,2}\))\s", n.texto()):
            aviso(n.linea, f"parece un inciso escrito a mano («{n.texto()[:25]}»): use <ol> anidadas")

    for n in nodos:
        if n.tag == "script":
            codigo = " ".join(h for h in n.hijos if isinstance(h, str))
            if paquete_verano:
                error(n.linea, "este paquete no admite <script> en una lección: no se podría integrar")
            elif "GGBApplet" not in codigo:
                error(n.linea, "la Plataforma elimina este <script>: solo ejecuta los que contienen la palabra GGBApplet")
        if n.tag == "style" and paquete_verano:
            error(n.linea, "este paquete no admite <style> en una lección: no se podría integrar")
        if n.id.startswith("ggb-element-") and not any("ggb-print-img" in h.clases for h in (n.padre.todos() if n.padre else [])):
            aviso(n.linea, f"«{n.id}» no tiene imagen para imprimir (class=\"ggb-print-img\")")
    privados = [n for n in nodos if CONOCIDO.match(n.id) or (DE_SOLUCION.match(n.id) and (nuevo or "solo-docente" in n.clases))]
    if not nuevo:
        return "otro", errores, avisos

    # ---- formato nuevo (instmat) ----
    fondo = ruta.parent / "portada.svg"
    if fondo.is_file():
        revisar_svg(fondo, 0, error)
        if not re.search(r"viewBox\s*=\s*[\"']0 0 1280 640[\"']", fondo.read_text(encoding="utf-8", errors="replace")):
            aviso(0, 'portada.svg debería tener viewBox="0 0 1280 640": con otra forma se recorta')
    else:
        aviso(0, "la unidad no tiene portada.svg: se verá la portada general")
    for n in nodos:
        if n.tag == "style":
            aviso(n.linea, "evite <style>: el fondo de la portada va en portada.svg y lo demás, con las clases que ya existen")
    for n in nodos:
        if n.tag in PROHIBIDAS:
            error(n.linea, f"no se admite <{n.tag}> en una lección")
        for nombre, valor in n.attrs.items():
            if nombre.startswith("on"):
                error(n.linea, f"no se admite el atributo «{nombre}»")
            if re.sub(r"\s", "", valor).lower().startswith("javascript:"):
                error(n.linea, f"dirección no admitida en «{nombre}»")
        if n.id.startswith("solucion-") and not any(es_docente(a) for a in [n, *n.ancestros()]):
            error(n.linea, f"«{n.id}» está a la vista, pero los id «solucion-…» son de contenido oculto: use otro nombre")
        mal_escritas = {c for c in n.clases - {"docente-plegable", "docente-esquina", "solo-docente"} if "docente" in c.lower()}
        if mal_escritas:
            error(n.linea, f"clase del docente mal escrita: «{', '.join(mal_escritas)}»")
        if CONOCIDO.match(n.id) and not n.clases & {"docente-plegable", "solo-docente"}:
            clase = "solo-docente" if n.tag == "section" else "docente-plegable"
            error(n.linea, f"a «{n.id}» le falta la clase {clase}")
        if "docente-plegable" in n.clases and not CONOCIDO.match(n.id):
            error(n.linea, "un bloque de tiempo necesita su id: distribucion-tiempo o tiempo-taller-NNN-k")
        if n.tag == "section" and DE_SOLUCION.match(n.id) and "solo-docente" not in n.clases:
            error(n.linea, f"a la diapositiva «{n.id}» le falta la clase solo-docente")
        if RESERVADO.match(n.id) and not CONOCIDO.match(n.id):
            error(n.linea, f"el id «{n.id}» usa un comienzo reservado")
        if n.tag == "div" and "proof" in n.clases and n.padre:
            previos = [h for h in n.padre.hijos if isinstance(h, Nodo)]
            anterior = previos[previos.index(n) - 1] if previos.index(n) else None
            dentro = any("solution" in a.clases for a in n.ancestros())
            if not dentro and not (anterior and anterior.clases & {"theorem", "proposition", "lemma", "corollary", "facts", "fact"}):
                aviso(n.linea, "proof va justo debajo de un teorema, proposición, lema o propiedad")
    for s in secciones:
        if not s.id:
            error(s.linea, "hay una diapositiva sin id")
        if "instmat" not in s.clases:
            error(s.linea, f"a la diapositiva «{s.id}» le falta la clase instmat")

    numero = re.search(r"\d+", ruta.stem)
    talleres = 0
    for s in secciones:
        if not any("taller" in n.clases for n in s.todos()):
            continue
        talleres += 1
        m = re.match(r"^taller-(\d+)-(\d+)$", s.id)
        if not m:
            error(s.linea, f"la diapositiva de un taller necesita el id «taller-NNN-k» (tiene «{s.id}»)")
            continue
        if numero and m.group(1) != numero.group(0):
            error(s.linea, f"«{s.id}» no lleva el número de esta lección ({numero.group(0)})")
        sufijo = s.id[len("taller-"):]
        if not any(n.id == f"tiempo-taller-{sufijo}" for n in s.todos()):
            error(s.linea, f"al taller {sufijo} le falta «tiempo-taller-{sufijo}»")
        soluciones = sum(n.tag == "details" and "solution" in n.clases for n in s.todos())
        soluciones += any(x.id == f"respuestas-taller-{sufijo}" for x in secciones)
        if soluciones != 1:
            error(s.linea, f"el taller {sufijo} debe tener una sola solución (tiene {soluciones})")
    if talleres == 0:
        aviso(0, "no hay talleres: se recomiendan, pero es decisión del profesor")
    elif talleres > 5:
        aviso(0, f"la lección tiene {talleres} talleres (lo normal es entre 1 y 5)")
    for s in secciones:
        if "solo-docente" in s.clases and s.id not in {n.id for n in privados}:
            error(s.linea, f"la diapositiva solo del profesor «{s.id}» debe llamarse respuestas-taller-NNN-k o terminar en -solucion")
    if talleres and any(n.tag == "div" and "solution" in n.clases for n in nodos):
        error(0, 'una lección con talleres no puede tener <div class="solution">')
    if not any("challenge" in n.clases for n in nodos):
        aviso(0, "no hay desafío de cierre: es opcional, lo decide el profesor")

    tiempos = next((n for n in nodos if n.id == "distribucion-tiempo"), None)
    if tiempos is None:
        error(0, "faltan los tiempos sugeridos en la diapositiva de contenidos (id=\"distribucion-tiempo\"): son obligatorios")
    else:
        total = re.search(r"Total: (\d+) min", tiempos.texto())
        if total is None:
            error(tiempos.linea, "falta «Total: N min» en los tiempos")
        elif minutos and int(total.group(1)) != minutos:
            error(tiempos.linea, f"la lección dice que dura {total.group(1)} min, no {minutos}")
        minutos = minutos or (int(total.group(1)) if total else 0)
        if minutos > MAXIMO:
            aviso(tiempos.linea, f"la clase dura {minutos} min, más del máximo de {MAXIMO}: confírmelo con el profesor o divídala en dos")
        partes = [int(m.group(1)) for n in tiempos.todos() if n.tag == "li" for m in [re.match(r"(\d+) min", n.texto())] if m]
        if minutos and partes and sum(partes) != minutos:
            error(tiempos.linea, f"los tiempos suman {sum(partes)}, no {minutos}")
        for n in nodos:   # el tiempo de cada taller es el mismo en la lista y en su diapositiva (en una línea, o trabajo y revisión aparte)
            taller = re.match(r"tiempo-taller-.*-(\d+)$", n.id or "")
            if taller:
                lista = [int(m.group(1)) for x in tiempos.todos() if x.tag == "li"
                         for m in [re.match(rf"(\d+) min: Taller {taller.group(1)}\b", x.texto())] if m]
                propio = sum(map(int, re.findall(r"(\d+) min\b", n.texto())))
                if lista and sum(lista) != propio:
                    error(n.linea, f"el Taller {taller.group(1)} dura {propio} min en su diapositiva y {sum(lista)} en los tiempos sugeridos")
        reparto = re.search(r"(\d+) (?:min )?de exposición.*?(\d+) (?:min )?de trabajo", tiempos.texto())
        if reparto:
            expo, trabajo = int(reparto.group(1)), int(reparto.group(2))
            if minutos and expo + trabajo != minutos:
                error(tiempos.linea, f"exposición ({expo}) y trabajo ({trabajo}) no suman {minutos}")
            desde, hasta = round(minutos * 0.62), round(minutos * 0.75)   # de 50 a 60 en una clase de 80
            if minutos and not desde <= expo <= hasta:
                aviso(tiempos.linea, f"la exposición dura {expo} min (lo normal es de {desde} a {hasta}, salvo clases de ejercitación)")
    for n in nodos:
        if n.tag == "details" and "docente-plegable" in n.clases:
            boton = next((h for h in n.hijos if isinstance(h, Nodo) and h.tag == "summary"), None)
            if boton is None or re.search(r"\d", boton.texto()):
                error(n.linea, "el botón de un bloque de tiempo no lleva números")
            if "open" in n.attrs:
                error(n.linea, "el bloque de tiempo no lleva el atributo open")

    visible = arbol.raiz.texto(omitir=es_docente)
    m = re.search(r"\b\d+\s*min(?:utos?)?\b", visible)
    if m:
        error(0, f"el texto visible dice «{m.group(0)}»: los minutos van solo en los bloques de tiempo")
    for n in nodos:
        if n.tag in ("p", "li") and any(es_docente(a) for a in n.ancestros()):
            linea = n.texto()
            repite_enunciado = any("solo-docente" in a.clases for a in n.ancestros()) and \
                not any(a.tag == "details" for a in n.ancestros())
            if len(linea) > 12 and linea in visible and not repite_enunciado:
                error(n.linea, f"una línea de la solución repite texto visible: «{linea[:60]}»")
    sin_codigo = re.sub(r"<(script|style)\b.*?</\1>", lambda m: "\n" * m.group(0).count("\n"), fuente, flags=re.S | re.I)
    for i, linea in enumerate(sin_codigo.split("\n"), 1):
        if re.search(r"(?<!\\)\$", re.sub(r"<[^>]*>", "", linea)):
            aviso(i, "hay un $ sin \\: abre una fórmula; el signo peso se escribe \\$ y las fórmulas, \\( … \\)")
        if re.search(r"\\in\s*(\\left)?\([^(),{}]*,[^(),{}]*\)|\\left\([^)]*,[^)]*\\right\]|\\left\[[^\]]*,[^\]]*\\right\)", linea):
            aviso(i, "¿intervalo con paréntesis? En este formato un extremo excluido lleva el corchete hacia afuera")
    return "instmat", errores, avisos


def revisar_svg(archivo, linea, error):
    original = archivo.read_text(encoding="utf-8", errors="replace")
    if "data-tex=" in original:
        sys.dont_write_bytecode = True
        from formulas_svg import buscar
        formulas = buscar(original)
        if formulas is None or formulas[1]:
            error(linea, f"el dibujo {archivo.name} tiene fórmulas sin convertir: corra formulas_svg.py")
    texto = original.lower()
    for que, patron in (("<script>", r"<\s*script"), ("atributos on…", r"\son[a-z]+\s*="), ("<foreignObject>", r"<\s*foreignobject"),
                        ("DOCTYPE", r"<!(doctype|entity)"), ("enlaces externos", r"(href|src)\s*=\s*[\"']\s*(?!#)[a-z]*:?//")):
        if re.search(patron, texto):
            error(linea, f"el dibujo {archivo.name} no puede llevar {que}")


def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        sys.exit(__doc__)
    nombres, minutos = sys.argv[1:], None
    if nombres[0] == "--minutos":
        minutos, nombres = int(nombres[1]), nombres[2:]
    archivos = []
    for nombre in nombres:
        ruta = Path(nombre)
        archivos += sorted(ruta.rglob("clase*.html")) if ruta.is_dir() else [ruta]
    total = 0
    for ruta in archivos:
        if not ruta.is_file():
            sys.exit(f"No existe {ruta}")
        formato, errores, avisos = revisar(ruta, minutos)
        total += len(errores)
        print(f"{ruta} [formato: {formato}] {len(errores)} error(es), {len(avisos)} aviso(s)")
        for etiqueta, lista in (("ERROR", errores), ("AVISO", avisos)):
            for linea, texto in sorted(lista, key=lambda x: x[0]):
                print(f"  {etiqueta}{f' línea {linea}' if linea else ''}: {texto}")
    sys.exit(1 if total else 0)


if __name__ == "__main__":
    main()
