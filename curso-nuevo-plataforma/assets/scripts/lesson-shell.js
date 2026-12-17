// lesson-shell.js - Progressive presentation enhancements for server-rendered lessons

// Global variables for lesson content
window.lessonBase = '';
window.lessonTitulo = '';
window.lessonCarrera = '';
window.lessonContentReady = false;
window.lessonLoadStarted = false;
const lessonConfig = JSON.parse(document.getElementById('lesson-config').textContent);

// Parse URL parameters
function parseParams() {
    // Evitar arrastrar hash entre lecciones: cada carga inicia limpia.
    // La excepción es la lista de soluciones abiertas de la vista de impresión (lesson-print.js).
    if (window.location.hash && !window.lessonPrint?.isSelectionAddress?.()) {
        try {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        } catch (_) {
            window.location.hash = '';
        }
    }

    const urlParams = new URLSearchParams(window.location.search);
    window.lessonBase = lessonConfig.base;
    window.lessonTitulo = urlParams.get('titulo') || '';
    window.lessonCarrera = urlParams.get('carrera') || '';

    const isPrintMode = urlParams.has('print-pdf');
    window.lessonIsPrintMode = isPrintMode;
    // NO crear botón aquí - se creará después de que el contenido esté listo
    return isPrintMode;
}

function assignMathBlockNumbers() {
    const numberedBlockClasses = [
        'example',
        'definition',
        'theorem',
        'proposition',
        'lemma',
        'remark',
        'exercise',
        'taller',
        'challenge',
    ];

    const counters = Object.create(null);
    const totals = Object.create(null);
    numberedBlockClasses.forEach((className) => {
        counters[className] = 0;
        totals[className] = 0;
    });

    const selector = numberedBlockClasses
        .map((className) => `.reveal .slides .${className}`)
        .join(', ');

    const blocks = document.querySelectorAll(selector);

    blocks.forEach((block) => {
        const className = numberedBlockClasses.find((name) => block.classList.contains(name));
        if (!className) return;
        totals[className] += 1;
    });

    blocks.forEach((block) => {
        const className = numberedBlockClasses.find((name) => block.classList.contains(name));
        if (!className) return;

        if (totals[className] <= 1) {
            block.removeAttribute('data-block-number');
            return;
        }

        counters[className] += 1;
        block.setAttribute('data-block-number', String(counters[className]));
    });
}

// Función optimizada para detectar cuando todo está listo
async function waitForContentReady() {
    return new Promise((resolve) => {
        const readyStates = {
            reveal: false,
            mathJax: false,
            geoGebra: false
        };

        let resolved = false;

        // Función optimizada para verificar si todo está listo
        const checkAllReady = () => {
            if (resolved) return; // Evitar múltiples resoluciones

            if (readyStates.reveal && readyStates.mathJax && readyStates.geoGebra) {
                resolved = true;
                // Resolver inmediatamente sin delays innecesarios
                requestAnimationFrame(() => resolve());
            }
        };

        // 1. Detectar Reveal.js (más eficiente)
        const checkReveal = () => {
            if (resolved) return;

            if (window.Reveal?.isReady?.()) {
                readyStates.reveal = true;
                checkAllReady();
                return;
            }

            // Listener único más eficiente
            const handleRevealReady = () => {
                readyStates.reveal = true;
                checkAllReady();
            };

            document.addEventListener('reveal-ready', handleRevealReady, { once: true });

            // Fallback más eficiente con menos polling
            const pollReveal = () => {
                if (resolved) return;
                if (window.Reveal?.isReady?.()) {
                    readyStates.reveal = true;
                    checkAllReady();
                } else {
                    setTimeout(pollReveal, 200); // Menos frecuente
                }
            };
            setTimeout(pollReveal, 500); // Empezar después

            // Timeout de seguridad: permitir más margen en móviles lentos.
            setTimeout(() => {
                if (!resolved && !readyStates.reveal) {
                    readyStates.reveal = true;
                    checkAllReady();
                }
            }, 5000);
        };

        // 2. Detectar MathJax (simplificado)
        const checkMathJax = () => {
            if (resolved) return;

            if (!window.MathJax?.startup) {
                readyStates.mathJax = true;
                checkAllReady();
                return;
            }

            // Usar Promise existente más eficientemente
            Promise.resolve(window.MathJax.startup.promise)
                .then(() => {
                    if (resolved) return;

                    // Verificación simplificada de elementos matemáticos
                    const mathElements = document.querySelectorAll('mjx-container, .MathJax, [class*="math"]');

                    if (mathElements.length === 0) {
                        readyStates.mathJax = true;
                        checkAllReady();
                    } else {
                        // Procesar con timeout para evitar bloqueo
                        Promise.race([
                            window.MathJax.typesetPromise?.() || Promise.resolve(),
                            new Promise(resolve => setTimeout(resolve, 1000)) // Max 1s para MathJax
                        ]).finally(() => {
                            if (!resolved) {
                                readyStates.mathJax = true;
                                checkAllReady();
                            }
                        });
                    }
                })
                .catch(() => {
                    if (!resolved) {
                        readyStates.mathJax = true;
                        checkAllReady();
                    }
                });
        };

        // 3. Detectar GeoGebra (más eficiente)
        const checkGeoGebra = () => {
            if (resolved) return;

            const applets = document.querySelectorAll('[id^="ggb"], .geogebra-applet');

            if (applets.length === 0) {
                readyStates.geoGebra = true;
                checkAllReady();
                return;
            }

            let loadedCount = 0;
            const totalApplets = applets.length;
            let checkInterval;

            const markGeoGebraReady = () => {
                if (!resolved) {
                    readyStates.geoGebra = true;
                    clearInterval(checkInterval);
                    checkAllReady();
                }
            };

            // Verificación más eficiente con menos polling
            checkInterval = setInterval(() => {
                if (resolved) {
                    clearInterval(checkInterval);
                    return;
                }

                // Verificar applets globalmente
                if (window.ggbApplet || loadedCount >= totalApplets) {
                    markGeoGebraReady();
                    return;
                }

                // Contar applets que parecen cargados
                let currentLoaded = 0;
                applets.forEach(applet => {
                    const id = applet.id;
                    if (window[id]?.getXML || applet.querySelector('canvas, svg')) {
                        currentLoaded++;
                    }
                });

                loadedCount = currentLoaded;
                if (loadedCount >= totalApplets) {
                    markGeoGebraReady();
                }
            }, 300); // Menos frecuente

            // Timeout de seguridad para applets lentos en móviles.
            setTimeout(markGeoGebraReady, 5000);
        };

        // Iniciar verificaciones de forma más eficiente
        if (window.lessonContentReady) {
            // Ejecutar verificaciones con microtask para no bloquear
            Promise.resolve().then(() => {
                checkReveal();
                checkMathJax();
                checkGeoGebra();
            });
        } else {
            // Listener único optimizado
            document.addEventListener('lessonContentReady', () => {
                if (!resolved) {
                    // Pequeño delay para DOM updates
                    setTimeout(() => {
                        checkReveal();
                        checkMathJax();
                        checkGeoGebra();
                    }, 50); // Reducido de 100ms
                }
            }, { once: true });
        }

        // Timeout global: evita continuar demasiado pronto cuando el dispositivo va lento.
        setTimeout(() => {
            if (!resolved) {
                resolved = true;
                resolve();
            }
        }, 7000);
    });
}

// Load lesson content from HTML file
async function loadLessonContent() {
    try {
        if (!window.lessonPrint || !window.lessonImageZoom || !window.lessonGeoGebra || !window.lessonReveal) {
            throw new Error('No se pudieron cargar los módulos de la lección');
        }
        document.body.classList.add('lesson-enhanced');
        window.lessonLoadingState.showLoading();
        assignMathBlockNumbers();
        window.lessonPrint.prepareForRender();
        await window.lessonGeoGebra.injectScripts(lessonConfig.scripts);

        // Mark content as ready and trigger Reveal.js initialization
        window.lessonContentReady = true;

        // Dispatch event to let initialization systems know content is ready
        const contentReadyEvent = new CustomEvent('lessonContentReady');
        document.dispatchEvent(contentReadyEvent);

        // Show reveal container but keep loading until everything is fully ready
        if (window.lessonLoadingState && typeof window.lessonLoadingState.showReveal === 'function') {
            window.lessonLoadingState.showReveal();
        } else {
            document.getElementById('reveal-container').style.display = 'block';
        }

        applyStoredCareer();

        // Wait for all components to be ready before hiding loading
        await waitForContentReady();

        // Esperar a que el navegador renderice los cambios del DOM
        await new Promise(resolve => {
            requestAnimationFrame(() => {
                requestAnimationFrame(resolve);
            });
        });

        await window.lessonReveal.prepare();

        // Everything is ready - hide loading and show presentation
        if (window.lessonLoadingState && typeof window.lessonLoadingState.hideLoading === 'function') {
            window.lessonLoadingState.hideLoading();
        } else {
            document.getElementById('loading-message').style.display = 'none';
        }

        // Crear botón de pantalla completa para usuarios sin teclado
        window.lessonGeoGebra.startControls();

        // Agregar ampliación por modal para imágenes del contenido
        window.lessonImageZoom.createControls();

        // Crear botón de impresión DESPUÉS de que todo esté listo
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('print-pdf')) {
            window.lessonPrint.createPrintButton();
        } else {
            window.lessonPrint.createPrintViewButton();
        }

    } catch (error) {
        console.error('Error al iniciar la presentación:', error);
        document.body.classList.remove('lesson-enhanced');
        document.documentElement.classList.remove('reveal-full-page');
        document.getElementById('loading-message').style.display = 'none';
        document.getElementById('reveal-container').style.display = 'block';
        const errorElement = document.getElementById('error-message');
        errorElement.querySelector('p').textContent = 'Se muestra una versión sin presentación interactiva.';
        errorElement.style.display = 'block';
    }
}

function applyStoredCareer() {
    if (lessonConfig.careerExplicit) return;
    try {
        const id = sessionStorage.getItem('selected_carrera_id') || localStorage.getItem('selected_carrera_id');
        const element = document.querySelector('#title-slide p.lesson-style');
        if (id && element && Object.hasOwn(lessonConfig.careers, id)) {
            element.textContent = lessonConfig.careers[id];
        }
    } catch (error) {
        console.warn('No se pudo recuperar la carrera seleccionada:', error);
    }
}

function startLessonLoadOnce() {
    if (window.lessonLoadStarted) {
        return;
    }

    window.lessonLoadStarted = true;
    parseParams();
    loadLessonContent();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    startLessonLoadOnce();
});

// Also try to initialize when window loads (backup)
window.addEventListener('load', function () {
    if (document.getElementById('loading-message').style.display !== 'none') {
        startLessonLoadOnce();
    }
});

// Bloques plegables del docente (soluciones y details.docente-plegable): tras abrirlos o cerrarlos con el mouse, el botón no conserva el
// foco. Si lo conservara, Enter los volvería a abrir con la clase proyectada. Con teclado (Tab y Enter) siguen funcionando.
document.addEventListener('click', function (event) {
    const summary = event.target.closest ? event.target.closest('details.docente-plegable > summary, details.solution > summary') : null;
    if (summary && event.detail > 0) {
        summary.blur();
    }
});
