#!/usr/bin/env python3
"""Mide si las diapositivas de una lección caben (1280 x 960) con todas las soluciones y pasos abiertos.

Uso:
  python3 medir_diapositivas.py LECCION.html [--ver ID_DIAPOSITIVA SALIDA.png | --ver-todas CARPETA]

Necesita Python 3.8+ y Google Chrome, Chromium o Edge (o la ruta en la variable CHROME). Sirve dentro del repositorio de
la Plataforma y en el paquete sin servidor. Usa un servidor propio, solo en este computador, que se cierra al terminar;
no necesita PHP ni la base de datos. Muestra la vista del profesor. Solo usa internet al ver (--ver) una lección con GeoGebra.

--ver guarda una imagen de una diapositiva con todo abierto, para mirar figuras, cortes de línea y superposiciones;
--ver-todas, una de cada diapositiva, numeradas, con un solo navegador: úsela en vez de repetir --ver.
Devuelve 1 si alguna diapositiva no cabe. No reemplaza recorrer la lección en el navegador.
"""
import argparse
import base64
import json
import mimetypes
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ALTO, ANCHO, HOLGURA = 960, 1280, 945   # sobre HOLGURA cabe, pero tan justo que puede verse desbordada
CABECERA = re.compile(r'\A\ufeff?<!DOCTYPE html>\s*<meta charset="utf-8">\s*<script src="\.\./assets/offline\.js"></script>', re.I)

PAGINA = """<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><base href="__BASE__">
<link rel="stylesheet" href="__WEB__/reveal/dist/reset.css"><link rel="stylesheet" href="__WEB__/reveal/dist/reveal.css">
<link rel="stylesheet" href="__WEB__/reveal/dist/theme/white.css"><link rel="stylesheet" href="__WEB__/styles/style.css">
<link rel="stylesheet" href="__WEB__/styles/lesson-shell.css">
<script>window.OFFLINE_ASSETS = location.origin + '__WEB__/'; window.fallas = [];
addEventListener('error', e => { if (e.message) fallas.push(e.message); });
addEventListener('unhandledrejection', e => fallas.push(String(e.reason)));</script>
<script src="__WEB__/scripts/mathjax-config.js"></script>__GEOGEBRA__</head><body class="lesson-enhanced">
<main class="reveal" id="reveal-container">__LECCION__</main>
<script src="__WEB__/reveal/dist/reveal.js"></script>
<script>
const VER = __VER__;
const enviar = datos => fetch('/__resultado', {method: 'POST', body: JSON.stringify(datos)});
const pausa = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  try {
    // Algunas lecciones antiguas son páginas completas: como el servidor, se usa solo su bloque «slides».
    const laminas = document.querySelector('.slides');
    if (!laminas) throw new Error('falta <div class="slides">');
    document.getElementById('reveal-container').replaceChildren(laminas);
    const portada = document.querySelector('#title-slide.instmat');   // la arma el servidor: insignia, título y logo
    if (portada) {
      portada.querySelectorAll('p.subtitle, p.lesson-style').forEach(n => n.remove());
      if (__PORTADA__) portada.style.setProperty('--portada', 'url("' + new URL('portada.svg', document.baseURI).href + '") right bottom / cover no-repeat #193958');
      portada.insertAdjacentHTML('afterbegin', '<p class="cover-badge">Nombre del curso - Programa</p>');
      portada.insertAdjacentHTML('beforeend', '<p class="main-logo"><img src="__WEB__/images/logoINSTMAT-color.png" alt=""></p>');
    }
    document.querySelectorAll('[data-src]').forEach(n => { if (!n.hasAttribute('src')) n.setAttribute('src', n.dataset.src); });
    for (let i = 0; i < 400 && !window.MathJax?.startup?.promise; i++) await pausa(50);
    if (!window.MathJax?.startup?.promise) throw new Error('MathJax no cargó');
    await MathJax.startup.promise;
    await MathJax.typesetPromise();
    await Reveal.initialize({width: 1280, height: 960, margin: VER ? 0 : 0.1, minScale: 0.25, maxScale: 1.5, center: false,
      hash: false, controls: false, progress: false, transition: 'none', viewDistance: 100});
    const salida = [];
    const todas = Reveal.getSlides();
    for (const s of VER && VER !== '*' ? todas.filter(x => x.id === VER) : todas) {
      const donde = Reveal.getIndices(s);
      Reveal.slide(donde.h, donde.v || 0);
      s.querySelectorAll('details').forEach(d => { d.open = true; });
      s.querySelectorAll('.fragment').forEach(f => f.classList.add('visible'));
      await Promise.all([...s.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 2000); })));
      const applet = VER && s.querySelector('[id^="ggb-element-"]');   // con internet, espera a que GeoGebra dibuje
      for (let i = 0; applet && typeof GGBApplet !== 'undefined' && i < 400 && !window.ggbApplet?.evalCommand; i++) await pausa(100);
      await pausa(applet ? 4000 : VER ? 300 : 80);
      if (VER) await fetch('/__captura', {method: 'POST', body: JSON.stringify({id: s.id})});   // responde cuando la imagen está guardada
      salida.push({id: s.id || '(sin id)', alto: Math.round(s.offsetTop + Math.max(s.scrollHeight, s.offsetHeight)), sobra: s.scrollWidth - s.clientWidth,
        rotas: [...s.querySelectorAll('img')].filter(i => !i.naturalWidth && !i.closest('[id^="ggb-element-"]')).map(i => i.getAttribute('src')),
        formulas: s.querySelectorAll('mjx-merror, [data-mjx-error]').length});
    }
    if (VER && !salida.length) throw new Error('no existe la diapositiva «' + VER + '»');
    await enviar({diapositivas: salida, fallas: [...new Set(fallas)]});
  } catch (e) { await enviar({error: String(e)}); }
})();
</script></body></html>"""


GEOGEBRA = '<script src="https://www.geogebra.org/apps/deployggb.js"></script>'


def navegador():
    nombres = [os.environ.get("CHROME"), "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "msedge",
               "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
               "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
               r"C:\Program Files\Google\Chrome\Application\chrome.exe",
               r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
               r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"]
    for nombre in filter(None, nombres):
        ruta = shutil.which(nombre) or (nombre if Path(nombre).is_file() else None)
        if ruta:
            return ruta
    sys.exit("No encontré Chrome, Chromium ni Edge. Indique su ruta en la variable CHROME, o revise la lección a mano.")


def capturar(perfil):
    """Pide la imagen de la página al navegador, por su canal de control (WebSocket, solo en este computador)."""
    puerto = int((perfil / "DevToolsActivePort").read_text().split()[0])
    with urllib.request.urlopen(f"http://127.0.0.1:{puerto}/json", timeout=10) as respuesta:
        pagina = next(p for p in json.load(respuesta) if p["type"] == "page")
    canal = socket.create_connection(("127.0.0.1", puerto), timeout=30)
    flujo = canal.makefile("rb")
    canal.sendall((f"GET {urlsplit(pagina['webSocketDebuggerUrl']).path} HTTP/1.1\r\nHost: 127.0.0.1:{puerto}\r\nUpgrade: websocket\r\n"
                   f"Connection: Upgrade\r\nSec-WebSocket-Key: {base64.b64encode(os.urandom(16)).decode()}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
    while flujo.readline().strip():
        pass
    pedido = json.dumps({"id": 1, "method": "Page.captureScreenshot",
                         "params": {"format": "png"}}).encode()
    clave = os.urandom(4)
    canal.sendall(bytes([0x81, 0x80 | len(pedido)]) + clave + bytes(b ^ clave[i % 4] for i, b in enumerate(pedido)))
    while True:
        texto, final = b"", False
        while not final:
            uno, dos = flujo.read(2)
            final, largo = bool(uno & 0x80), dos & 0x7F
            if largo > 125:
                largo = int.from_bytes(flujo.read(2 if largo == 126 else 8), "big")
            texto += flujo.read(largo)
        mensaje = json.loads(texto)
        if mensaje.get("id") == 1:
            canal.close()
            return base64.b64decode(mensaje["result"]["data"])


def ubicar(leccion):
    """(carpetas que se sirven, prefijo de los programas, dirección de la carpeta de la lección)"""
    for raiz in leccion.parents:
        if (raiz / "web/reveal/dist/reveal.js").is_file() and (raiz / "data") in leccion.parents:
            return [raiz / "web", raiz], "", "/" + leccion.parent.relative_to(raiz).as_posix() + "/"
        if (raiz / "assets/reveal/dist/reveal.js").is_file():
            return [raiz], "/assets", "/" + leccion.parent.relative_to(raiz).as_posix() + "/"
    sys.exit("La lección no está dentro del repositorio de la Plataforma ni de un paquete sin servidor.")


def main():
    opciones = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    opciones.add_argument("leccion", type=Path)
    ver = opciones.add_mutually_exclusive_group()
    ver.add_argument("--ver", nargs=2, metavar=("ID", "SALIDA.png"))
    ver.add_argument("--ver-todas", type=Path, metavar="CARPETA")
    args = opciones.parse_args()
    leccion = args.leccion.resolve()
    if not leccion.is_file():
        sys.exit(f"No existe {args.leccion}")
    carpetas, web, base = ubicar(leccion)
    texto = CABECERA.sub("", leccion.read_text(encoding="utf-8"))
    pagina = (PAGINA.replace("__BASE__", base).replace("__WEB__", web)
              .replace("__PORTADA__", json.dumps((leccion.parent / "portada.svg").is_file()))
              .replace("__GEOGEBRA__", GEOGEBRA if (args.ver or args.ver_todas) and "GGBApplet" in texto else "")
              .replace("__VER__", json.dumps("*" if args.ver_todas else args.ver[0] if args.ver else None)).replace("__LECCION__", texto))
    resultado, listo, imagenes = {}, threading.Event(), []
    if args.ver_todas:
        args.ver_todas.mkdir(parents=True, exist_ok=True)

    class Servidor(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def responder(self, datos, tipo, codigo=200):
            self.send_response(codigo)
            self.send_header("Content-Type", tipo)
            self.send_header("Content-Length", str(len(datos)))
            self.end_headers()
            self.wfile.write(datos)

        def do_GET(self):
            camino = unquote(urlsplit(self.path).path)
            if camino == "/__leccion":
                return self.responder(pagina.encode("utf-8"), "text/html; charset=utf-8")
            for carpeta in carpetas:
                archivo = (carpeta / camino.lstrip("/")).resolve()
                # Nada fuera de las carpetas servidas, ni la configuración o los registros del repositorio.
                if archivo.is_file() and carpeta in archivo.parents and (carpeta.name != leccion_raiz or camino.startswith("/data/")):
                    tipo = mimetypes.guess_type(archivo.name)[0] or "application/octet-stream"
                    return self.responder(archivo.read_bytes(), tipo)
            self.responder(b"", "text/plain", 404)

        def do_POST(self):
            datos = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            if self.path == "/__captura":
                nombre = re.sub(r"[^\w-]", "_", datos["id"] or "sin-id")
                imagen = args.ver_todas / f"{len(imagenes) + 1:02}-{nombre}.png" if args.ver_todas else Path(args.ver[1])
                imagen.write_bytes(capturar(Path(perfil)))
                imagenes.append(imagen)
                return self.responder(b"", "text/plain")
            resultado.update(datos)
            self.responder(b"", "text/plain")
            listo.set()

    leccion_raiz = carpetas[-1].name if len(carpetas) == 2 else None
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Servidor)
    servidor.daemon_threads = True
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(prefix="medir-", ignore_cleanup_errors=True) if sys.version_info >= (3, 10) \
            else tempfile.TemporaryDirectory(prefix="medir-") as perfil:
        orden = [navegador(), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", f"--user-data-dir={perfil}",
                 f"--window-size={ANCHO},{ALTO + 60}"]
        orden.append("--remote-debugging-port=0")   # mantiene abierto el navegador, y por ahí se pide la captura
        proceso = subprocess.Popen(orden + [f"http://127.0.0.1:{servidor.server_port}/__leccion"],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            a_tiempo = listo.wait(300 if args.ver_todas else 120)
        finally:
            if proceso.poll() is None:
                proceso.terminate()
                try:
                    proceso.wait(10)
                except subprocess.TimeoutExpired:
                    proceso.kill()
            servidor.shutdown()
    if not a_tiempo or "error" in resultado:
        sys.exit("No se pudo medir: " + resultado.get("error", "el navegador no respondió a tiempo"))

    malas = 0
    for d in resultado["diapositivas"]:
        notas = []
        if d["alto"] > ALTO:
            notas.append(f"NO CABE: sobran {d['alto'] - ALTO} de alto")
        elif d["alto"] > HOLGURA:
            notas.append("muy justa")
        if d["sobra"] > 0:
            notas.append(f"NO CABE: sobresale {d['sobra']} a lo ancho")
        if d["rotas"]:
            notas.append("imagen que no carga: " + ", ".join(map(str, d["rotas"])))
        if d["formulas"]:
            notas.append(f"{d['formulas']} fórmula(s) con error")
        malas += any(n.startswith(("NO CABE", "imagen")) or "error" in n for n in notas)
        print(f"{d['alto']:5}  {d['id']}" + (f"   <- {'; '.join(notas)}" if notas else ""))
    for falla in resultado.get("fallas", []):
        print(f"AVISO: error en un script de la lección: {falla}")
    if imagenes:
        print(f"{len(imagenes)} imagen(es) en {args.ver_todas or args.ver[1]}")
    print(f"{malas} diapositiva(s) con problemas." if malas else "Todas las diapositivas medidas caben.")
    sys.exit(1 if malas else 0)


if __name__ == "__main__":
    main()
