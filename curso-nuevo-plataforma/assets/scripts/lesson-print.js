(() => {
    window.__printGeoState = null;
    window.__printWatermarkState = null;

    function normalizeGeoGebraFragmentsForPrintMode() {
        if (!window.lessonIsPrintMode) return;

        const wrappers = document.querySelectorAll('.ggb-wrapper');
        wrappers.forEach((wrapper) => {
            const fragment = wrapper.closest('.fragment');
            if (!fragment) return;

            fragment.classList.remove('fragment', 'visible', 'current-fragment');
            fragment.style.opacity = '1';
            fragment.style.visibility = 'visible';
            fragment.style.transform = 'none';
        });
    }

    function normalizeAllFragmentsForPrintMode() {
        if (!window.lessonIsPrintMode) return;

        const fragments = document.querySelectorAll('.fragment');
        fragments.forEach((fragment) => {
            fragment.classList.add('visible');
            fragment.classList.remove('current-fragment');
            fragment.style.opacity = '1';
            fragment.style.visibility = 'visible';
            fragment.style.transform = 'none';
        });
    }

    function prepareStaticGeoGebraForPrintMode() {
        if (!window.lessonIsPrintMode) return;

        const wrappers = document.querySelectorAll('.ggb-wrapper');
        wrappers.forEach((wrapper) => {
            const appletNodes = wrapper.querySelectorAll('[id^="ggb-element-"], iframe, canvas');
            appletNodes.forEach((node) => {
                node.style.display = 'none';
                node.style.visibility = 'hidden';
                node.style.width = '0';
                node.style.height = '0';
            });

            const images = wrapper.querySelectorAll('.ggb-print-img');
            images.forEach((img, index) => {
                if (index > 0) {
                    img.remove();
                    return;
                }

                img.style.display = 'block';
                img.style.visibility = 'visible';
                img.style.opacity = '1';
                img.style.position = 'relative';
                // Solo aplicar width por defecto si no tiene uno definido inline
                if (!img.style.width) {
                    img.style.width = '72%';
                }
                img.style.height = 'auto';
                img.style.maxWidth = '100%';
                img.style.margin = '0 auto';
                img.style.zIndex = '100';
            });
        });
    }

    // Qué soluciones abrió el docente viaja a la pestaña de impresión en el fragmento de la dirección (después de #),
    // que el navegador no envía al servidor. Solo sirve para abrir bloques de solución que ya están en la página.
    const SELECTION = /^#abiertas=([A-Za-z0-9_,-]*)$/;

    // En la vista de impresión esa lista se conserva en la dirección (al recargar se mantiene la selección); la carga de
    // la lección borra cualquier otro fragmento.
    function isSelectionAddress() {
        return new URLSearchParams(window.location.search).has('print-pdf') && SELECTION.test(window.location.hash);
    }

    function openSelectedSolutions() {
        if (!window.lessonIsPrintMode) return;

        const match = SELECTION.exec(window.location.hash);
        if (!match) return;

        match[1].split(',').filter(Boolean).forEach((id) => {
            const element = document.getElementById(id);
            if (element && element.matches('details.solution')) {
                element.open = true;
            }
        });
    }

    function printViewUrl() {
        const url = new URL(window.location.href);
        url.searchParams.set('print-pdf', '');
        const open = Array.from(document.querySelectorAll('details.solution[open][id]'), (element) => element.id);
        url.hash = open.length > 0 ? `abiertas=${open.join(',')}` : '';
        return url.href;
    }

    // Botón de la presentación, junto al de pantalla completa: abre la vista de impresión en otra pestaña con las mismas
    // soluciones abiertas que hay en pantalla en ese momento. En esa pestaña se pueden seguir abriendo o cerrando.
    function createPrintViewButton() {
        if (window.lessonIsPrintMode || document.getElementById('print-view-button')) {
            return;
        }

        const button = document.createElement('button');
        button.type = 'button';
        button.id = 'print-view-button';
        button.className = 'no-print';
        button.innerHTML = '<i class="fas fa-print" aria-hidden="true"></i>';
        button.title = 'Imprimir presentación';
        button.setAttribute('aria-label', 'Imprimir presentación');
        // Respaldo por si style.css está en caché.
        button.style.position = 'fixed';
        button.style.zIndex = '99999';
        button.addEventListener('click', (event) => {
            // Con el mouse el botón no se queda con el foco: Enter no abriría otra pestaña durante la clase.
            if (event.detail > 0) {
                button.blur();
            }
            window.open(printViewUrl(), '_blank', 'noopener');
        });

        (document.getElementById('controls-container') || document.body).appendChild(button);
    }

    function createPrintButton() {
        // Verificar que el botón no exista ya (prevenir duplicados)
        if (document.getElementById('print-button')) {
            return;
        }

        const printBtn = document.createElement('button');
        printBtn.id = 'print-button';
        printBtn.className = 'no-print';
        printBtn.innerHTML = '<i class="fas fa-print"></i> Imprimir';
        printBtn.title = 'Imprimir presentación';

        printBtn.addEventListener('click', async () => {
            // Asegurar que Reveal.js esté listo antes de imprimir
            if (!window.Reveal || !window.Reveal.isReady()) {
                console.warn('Reveal.js no está listo para imprimir');
                return;
            }

            // Configurar Reveal para impresión
            window.Reveal.configure({
                pdfMaxPagesPerSlide: Number.POSITIVE_INFINITY,
                pdfSeparateFragments: false
            });

            // Asegurar que los fallback de GeoGebra estén cargados antes de abrir el diálogo de impresión.
            await ensurePrintImagesReady();

            // Preparar elementos de impresión (GeoGebra + marca de agua por página)
            preparePrintArtifacts();

            // Forzar reflow y esperar un frame para sincronizar con el navegador
            await new Promise(resolve => {
                requestAnimationFrame(() => {
                    document.body.offsetHeight; // Forzar reflow
                    requestAnimationFrame(resolve);
                });
            });

            const lessonTitle = document.querySelector('#title-slide h1.title')?.textContent.trim();
            if (lessonTitle) {
                document.title = lessonTitle;
            }

            // Ejecutar impresión
            window.print();
        });

        // Agregar al contenedor de controles
        const controlsContainer = document.getElementById('controls-container');
        if (controlsContainer) {
            controlsContainer.appendChild(printBtn);
        } else {
            document.body.insertBefore(printBtn, document.body.firstChild);
        }
    }

    async function ensurePrintImagesReady() {
        const images = Array.from(document.querySelectorAll('.ggb-wrapper .ggb-print-img'));

        if (images.length === 0) return;

        await Promise.all(images.map((img) => new Promise((resolve) => {
            // Cargar data-src si existiera en contenidos heredados.
            if (!img.getAttribute('src') && img.dataset?.src) {
                img.setAttribute('src', img.dataset.src);
            }

            img.loading = 'eager';
            img.decoding = 'sync';

            if (img.complete && img.naturalWidth > 0) {
                resolve();
                return;
            }

            const done = () => {
                img.removeEventListener('load', done);
                img.removeEventListener('error', done);
                resolve();
            };

            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });

            // No bloquear impresión indefinidamente si una imagen falla.
            setTimeout(done, 1500);
        })));
    }

    function prepareGeoGebraForPrint() {
        if (window.__printGeoState) return;

        const state = [];

        const wrappers = document.querySelectorAll('.ggb-wrapper');
        wrappers.forEach((wrapper) => {
            state.push({ el: wrapper, style: wrapper.getAttribute('style') });
            wrapper.style.display = 'flex';
            wrapper.style.visibility = 'visible';
            wrapper.style.opacity = '1';
            wrapper.style.position = 'relative';
        });

        const applets = document.querySelectorAll('.ggb-wrapper [id^="ggb-element-"], .ggb-wrapper iframe, .ggb-wrapper canvas');
        applets.forEach((node) => {
            state.push({ el: node, style: node.getAttribute('style') });
            node.style.display = 'none';
            node.style.visibility = 'hidden';
            node.style.width = '0';
            node.style.height = '0';
        });

        const images = document.querySelectorAll('.ggb-wrapper .ggb-print-img');
        images.forEach((img) => {
            state.push({ el: img, style: img.getAttribute('style') });
            img.style.display = 'block';
            img.style.visibility = 'visible';
            img.style.opacity = '1';
            img.style.position = 'relative';
            // Mantener width inline cuando exista; usar un fallback más conservador para evitar recortes en PDF.
            if (!img.style.width) {
                img.style.width = '72%';
            }
            img.style.height = 'auto';
            img.style.maxWidth = '100%';
            img.style.margin = '0 auto';
            img.style.zIndex = '100';
        });

        const fragments = document.querySelectorAll('.fragment');
        fragments.forEach((fragment) => {
            if (!fragment.querySelector('.ggb-wrapper')) return;
            state.push({ el: fragment, style: fragment.getAttribute('style') });
            fragment.style.display = 'flex';
            fragment.style.visibility = 'visible';
            fragment.style.opacity = '1';
        });

        window.__printGeoState = state;
    }

    function restoreGeoGebraAfterPrint() {
        const state = window.__printGeoState || [];
        state.forEach(({ el, style }) => {
            if (!el) return;
            if (style === null || style === undefined) {
                el.removeAttribute('style');
            } else {
                el.setAttribute('style', style);
            }
        });
        window.__printGeoState = null;
    }

    function prepareWatermarkForPrint() {
        if (window.__printWatermarkState) return;

        const state = [];
        const pdfPages = document.querySelectorAll('.reveal .slides .pdf-page');
        const targets = pdfPages.length > 0
            ? pdfPages
            : document.querySelectorAll('.reveal .slides section:not(.stack)');

        targets.forEach((target) => {
            if (!target) return;

            const hasWatermark = Array.from(target.children).some(
                (child) => child.classList && child.classList.contains('print-watermark-logo')
            );
            if (hasWatermark) return;

            const previousInlinePosition = target.style.position;
            const shouldForceRelative = window.getComputedStyle(target).position === 'static';

            if (shouldForceRelative) {
                target.style.position = 'relative';
            }

            const mark = document.createElement('img');
            mark.className = 'print-watermark-logo';
            mark.src = window.OFFLINE_ASSETS + 'images/logoINSTMAT-Isologo-color.png';
            mark.alt = '';
            mark.setAttribute('aria-hidden', 'true');
            mark.loading = 'eager';

            target.appendChild(mark);
            state.push({ target, mark, shouldForceRelative, previousInlinePosition });
        });

        window.__printWatermarkState = state;
    }

    function restoreWatermarkAfterPrint() {
        const state = window.__printWatermarkState || [];

        state.forEach(({ target, mark, shouldForceRelative, previousInlinePosition }) => {
            if (mark && mark.parentNode) {
                mark.parentNode.removeChild(mark);
            }

            if (target && shouldForceRelative) {
                if (previousInlinePosition) {
                    target.style.position = previousInlinePosition;
                } else {
                    target.style.removeProperty('position');
                }
            }
        });

        window.__printWatermarkState = null;
    }

    function preparePrintArtifacts() {
        prepareGeoGebraForPrint();
        prepareWatermarkForPrint();
    }

    function restorePrintArtifacts() {
        restoreGeoGebraAfterPrint();
        restoreWatermarkAfterPrint();

        if (window.Reveal) {
            window.Reveal.configure({
                pdfMaxPagesPerSlide: Number.POSITIVE_INFINITY,
                pdfSeparateFragments: true
            });
        }
    }

    window.addEventListener('beforeprint', preparePrintArtifacts);
    window.addEventListener('afterprint', restorePrintArtifacts);

    window.lessonPrint = {
        prepareForRender() {
            // Antes de que reveal.js arme las páginas: así cada una se mide con sus soluciones ya abiertas.
            openSelectedSolutions();
            normalizeAllFragmentsForPrintMode();
            normalizeGeoGebraFragmentsForPrintMode();
            prepareStaticGeoGebraForPrintMode();
        },
        createPrintButton,
        createPrintViewButton,
        isSelectionAddress,
    };
})();
