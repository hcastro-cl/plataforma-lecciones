// Paquete sin servidor: arma en el navegador la página que en la Plataforma arma el servidor, alrededor de las
// diapositivas de la lección. Lo carga la tercera línea de cada lección. No modifica ningún archivo.
// Después usa los mismos programas de presentación de la Plataforma (assets/scripts/).
(() => {
    'use strict';

    const ASSETS = new URL('.', document.currentScript.src).href;
    window.OFFLINE_ASSETS = ASSETS;
    const COVER_BADGE = "Curso de ejemplo - Programa";   // lo escribe tools/offline_package.py a partir de data/carreras.json

    function addStyle(path) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = ASSETS + path;
        document.head.appendChild(link);
    }

    function addScript(path) {
        const script = document.createElement('script');
        script.src = ASSETS + path;
        script.async = false;   // en orden, como los «defer» de la página del servidor
        document.body.appendChild(script);
        return script;
    }

    function element(tag, attributes) {
        const node = document.createElement(tag);
        Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
        return node;
    }

    // Portada del estilo instmat, como en app/lib/lesson-render.php: insignia, el <h1> de la lección y el logo.
    function buildCover(slides) {
        const cover = slides.querySelector('#title-slide');
        if (!cover || !cover.classList.contains('instmat')) return;
        cover.querySelectorAll('p.subtitle, p.lesson-style').forEach((node) => node.remove());
        const badge = element('p', { class: 'cover-badge' });
        badge.textContent = COVER_BADGE;
        cover.insertBefore(badge, cover.firstChild);
        let logo = cover.querySelector('p.main-logo');
        if (!logo) {
            logo = element('p', { class: 'main-logo' });
            cover.appendChild(logo);
        }
        const width = logo.querySelector('img') ? '20%' : '40%';
        logo.replaceChildren(element('img', {
            src: ASSETS + 'images/logoINSTMAT-color.png', style: `width: ${width};`, alt: 'Logo Instituto de Matemáticas',
        }));
        // Fondo propio de la unidad: portada.svg, junto a las lecciones. Si no existe, queda el general, de la hoja de estilos.
        const background = new Image();
        background.onload = () => cover.style.setProperty('--portada', `url("${background.src}") right bottom / cover no-repeat #193958`);
        background.src = new URL('portada.svg', window.location.href).href;
        const title = cover.querySelector('h1.title');
        if (title) document.title = title.textContent.trim();
    }

    // Avisos de errores que el navegador deja ver. No reemplazan la revisión que se hace al recibir los archivos.
    function findProblems(slides) {
        const problems = [];
        const seen = new Set();
        slides.querySelectorAll('[id]').forEach((node) => {
            if (seen.has(node.id)) problems.push(`El id «${node.id}» está repetido.`);
            seen.add(node.id);
        });
        slides.querySelectorAll('section section').forEach((node) => {
            problems.push(`La diapositiva «${node.id || '(sin id)'}» quedó dentro de otra: falta cerrar una etiqueta antes de ella.`);
        });
        slides.querySelectorAll('section:not([id])').forEach(() => problems.push('Hay una diapositiva sin id.'));
        slides.querySelectorAll('script').forEach((node) => {
            if (!node.textContent.includes('GGBApplet')) problems.push('Hay un <script> sin la palabra GGBApplet: la Plataforma lo eliminará.');
        });
        slides.querySelectorAll('img').forEach((image) => {
            const source = image.getAttribute('data-src') || image.getAttribute('src') || '';
            if (/^(?:[a-z]+:|\/\/|\/)/i.test(source)) problems.push(`La imagen «${source}» debe tener una ruta relativa.`);
            if (!image.getAttribute('alt')) problems.push(`La imagen «${source}» no tiene texto alt.`);
        });
        checkCourseRules(slides, problems);
        return [...new Set(problems)];
    }

    // Reglas de VeranoI que exigen las pruebas al integrar (guía, sección 3). Se revisan sobre el archivo tal como está.
    function checkCourseRules(slides, problems) {
        const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();
        const hosts = '.example, .examples, .exercise, .exercises, .challenge, .taller, section.solo-docente';
        const reserved = /^(distribucion-|tiempo-|respuestas-taller-)/;
        const known = /^(distribucion-tiempo|(tiempo|respuestas)-taller-\d+-\d+)$/;
        const timed = [...slides.querySelectorAll('[id]')].filter((node) => reserved.test(node.id));
        timed.filter((node) => !known.test(node.id)).forEach((node) => problems.push(`El id «${node.id}» usa un comienzo reservado.`));
        if (!slides.querySelector('#distribucion-tiempo')) problems.push('Falta el elemento con id «distribucion-tiempo».');
        const rewritten = timed.length > 1;
        if (rewritten && slides.querySelector('div.solution')) {
            problems.push('Quedan soluciones en el formato antiguo (<div class="solution">): una lección con talleres no puede tenerlas.');
        }
        slides.querySelectorAll('section').forEach((section) => {
            if (!section.querySelector('.taller')) return;
            const name = /^taller-(\d+-\d+)$/.exec(section.id);
            if (!name) { problems.push(`La diapositiva con un taller necesita el id «taller-NNN-k» (tiene «${section.id}»).`); return; }
            if (section.querySelectorAll(`#tiempo-taller-${name[1]}`).length !== 1) problems.push(`Al taller ${name[1]} le falta su tiempo «tiempo-taller-${name[1]}».`);
            const solutions = section.querySelectorAll('details.solution').length + (slides.querySelector(`#respuestas-taller-${name[1]}`) ? 1 : 0);
            if (solutions !== 1) problems.push(`El taller ${name[1]} debe tener una sola solución (tiene ${solutions}).`);
        });
        slides.querySelectorAll('details.solution, details.docente-plegable').forEach((block) => {
            const summary = text(block.querySelector('summary') || document.createElement('p'));
            if (block.hasAttribute('open')) problems.push('Un bloque plegable tiene el atributo «open»: debe empezar cerrado.');
            if (block.parentElement.closest('details')) problems.push('Hay un <details> dentro de otro.');
            if (block.matches('.solution')) {
                if (summary !== 'Solución') problems.push(`El botón de una solución dice solo «Solución» (dice «${summary}»).`);
                if (!block.closest(hosts)) problems.push(`La solución «${block.id || '(sin id)'}» debe ir dentro de un ejemplo, ejercicio, desafío o taller.`);
            } else if (/\d/.test(summary)) {
                problems.push(`El botón «${summary}» no puede llevar números.`);
            }
        });
        const privateSelector = 'details.solution, details.docente-plegable, section.solo-docente, #distribucion-tiempo';
        const visible = slides.cloneNode(true);
        visible.querySelectorAll(privateSelector).forEach((node) => node.remove());
        const visibleText = text(visible);
        const minutes = visibleText.match(/\b\d+\s*min(?:utos?)?\b/);
        if (minutes) problems.push(`El texto visible dice «${minutes[0]}»: los minutos van solo en los bloques de tiempo.`);
        // En el formato antiguo, las respuestas visibles no cuentan: solo se compara lo de los bloques plegables.
        slides.querySelectorAll('details.solution, details.docente-plegable, section.solo-docente').forEach((block) => {
            block.querySelectorAll('summary, li, p').forEach((line) => {
                const content = text(line);
                if (content.length > 12 && visibleText.includes(content)) {
                    problems.push(`Una línea de un bloque del profesor repite texto visible: «${content.slice(0, 60)}».`);
                }
            });
        });
    }

    // Con «?revisar» en la dirección: informa qué diapositivas no caben, con todos sus bloques y pasos abiertos.
    async function reviewSizes() {
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        for (let i = 0; i < 300; i += 1) {
            const loading = document.getElementById('loading-message');
            if (window.Reveal?.isReady?.() && loading?.style.display === 'none' && window.MathJax?.startup?.promise) break;
            await wait(100);
        }
        await window.MathJax?.startup?.promise;
        await wait(1500);
        const results = [];
        for (const slide of window.Reveal.getSlides()) {
            const at = window.Reveal.getIndices(slide);
            window.Reveal.slide(at.h, at.v || 0);
            slide.querySelectorAll('.fragment').forEach((node) => node.classList.add('visible'));
            slide.querySelectorAll('details').forEach((node) => { node.open = true; });
            await Promise.all([...slide.querySelectorAll('img')].map((image) => (image.complete ? null : new Promise((done) => {
                image.onload = done; image.onerror = done; setTimeout(done, 2000);
            }))));
            await wait(250);
            const height = Math.round(slide.offsetTop + Math.max(slide.scrollHeight, slide.offsetHeight));
            const wide = slide.scrollWidth - slide.clientWidth;
            if (height > 960 || wide > 0) results.push(`«${slide.id}»: ${height > 960 ? `alto ${height} (máximo 960)` : ''}${wide > 0 ? ` sobresale ${wide} a lo ancho` : ''}`);
            slide.querySelectorAll('details').forEach((node) => { node.open = false; });
        }
        window.Reveal.slide(0, 0);
        const total = window.Reveal.getSlides().length;
        showBox(results.length ? 'No caben:' : `Revisión de tamaño: las ${total} diapositivas caben.`, results, 'offline-sizes');
    }

    function showBox(title, lines, kind) {
        const box = element('div', { class: `offline-problems ${kind} no-print`, role: 'alert' });
        const heading = document.createElement('strong');
        heading.textContent = title;
        const list = document.createElement('ul');
        lines.forEach((text) => {
            const item = document.createElement('li');
            item.textContent = text;
            list.appendChild(item);
        });
        const close = element('button', { type: 'button' });
        close.textContent = 'Ocultar';
        close.addEventListener('click', () => box.remove());
        box.append(heading, list, close);
        document.body.appendChild(box);
    }

    function start() {
        const slides = document.querySelector('body > .slides, .slides');
        if (!slides) {
            document.body.textContent = 'No se encontró el bloque <div class="slides"> de la lección.';
            return;
        }
        document.documentElement.lang = 'es';
        const current = Boolean(slides.querySelector('#title-slide.instmat'));   // las antiguas se muestran sin revisar
        const problems = current ? findProblems(slides) : [];
        if ([...slides.querySelectorAll('script')].some((node) => node.textContent.includes('GGBApplet'))) {
            document.body.appendChild(element('script', { src: 'https://www.geogebra.org/apps/deployggb.js' }));   // necesita internet
        }

        ['reveal/dist/reset.css', 'reveal/dist/reveal.css', 'reveal/dist/theme/white.css', 'styles/style.css',
            'styles/lesson-shell.css', 'offline.css'].forEach(addStyle);

        const reveal = element('main', { class: 'reveal', id: 'reveal-container' });
        slides.id = 'lesson-slides';
        const wrapper = slides.closest('.reveal');
        document.body.insertBefore(reveal, document.body.firstChild);
        reveal.appendChild(slides);
        if (wrapper) wrapper.remove();

        const loading = element('div', { class: 'loading-message', id: 'loading-message', style: 'display: none;' });
        loading.textContent = 'Preparando contenidos matemáticos y elementos interactivos';
        const error = element('div', { class: 'error-message', id: 'error-message', style: 'display: none;' });
        error.innerHTML = '<h2>Error al cargar la presentación</h2><p></p>';
        reveal.before(element('div', { id: 'controls-container' }), loading);
        reveal.after(error, element('div', { id: 'dynamic-scripts' }));

        const config = element('script', { type: 'application/json', id: 'lesson-config' });
        config.textContent = JSON.stringify({ base: '.', careerExplicit: true, careers: {}, scripts: [] });
        document.body.appendChild(config);

        buildCover(slides);
        slides.querySelectorAll('[data-src]').forEach((node) => {
            if (!node.hasAttribute('src')) node.setAttribute('src', node.getAttribute('data-src'));
        });

        ['scripts/mathjax-config.js', 'reveal/dist/reveal.js', 'reveal/plugin/notes/notes.js',
            'reveal/plugin/search/search.js', 'reveal/plugin/zoom/zoom.js', 'scripts/shared/loading-state.js',
            'scripts/lesson-print.js', 'scripts/lesson-image-zoom.js', 'scripts/lesson-geogebra.js',
            'scripts/lesson-shell.js', 'scripts/lesson-reveal-init.js'].map(addScript)
            // En el servidor lesson-shell.js empieza con DOMContentLoaded, que aquí ya pasó: se inicia al cargar el último.
            .pop().addEventListener('load', () => window.startLessonLoadOnce());

        if (problems.length) showBox('Revise esta lección:', problems, 'offline-rules');
        if (new URLSearchParams(window.location.search).has('revisar')) reviewSizes();
    }

    // Los programas agregados aquí retrasan el evento «load», que es el que usa lesson-shell.js para empezar.
    document.addEventListener('DOMContentLoaded', start);
})();
