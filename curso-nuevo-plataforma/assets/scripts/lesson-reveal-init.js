// Lesson-specific reveal.js initialization
// This is based on reveal-init.js but adapted for the lesson macro system

// Global flag to prevent double initialization
window.revealInitialized = false;

// Function to initialize Reveal.js with the standard configuration
function initializeRevealForLesson() {
	if (!window.Reveal) {
		console.error('Reveal.js no está disponible');
		return;
	}
	// Check if Reveal.js is already initialized to prevent double initialization
	if (window.revealInitialized || (window.Reveal && window.Reveal.isReady && window.Reveal.isReady())) {
		return;
	}
	
	// Mark as initializing
	window.revealInitialized = true;
	
	// Full list of configuration options available at:
	// https://revealjs.com/config/
	Reveal.initialize({

		// The "normal" size of the presentation, aspect ratio will
		// be preserved when the presentation is scaled to fit different
		// resolutions. Can be specified using percentage units.
		width: 1280,
		height: 960,

		// Factor of the display size that should remain empty around
		// the content
		margin: 0.1,

		// Bounds for smallest/largest possible scale to apply to content
		minScale: 0.25,
		maxScale: 1.5,

		// Display controls in the bottom right corner
		controls: true,

		// Help the user learn the controls by providing hints, for example by
		// bouncing the down arrow when they first encounter a vertical slide
		controlsTutorial: true,

		// Determines where controls appear, "edges" or "bottom-right"
		controlsLayout: 'bottom-right',

		// Visibility rule for backwards navigation arrows; "faded", "hidden"
		// or "visible"
		controlsBackArrows: 'faded',

		// Display a presentation progress bar
		progress: true,

		// Display the page number of the current slide
		slideNumber: 'c/t',

		// 'all', 'print', or 'speaker'
		showSlideNumber: 'all',

		// Add the current slide number to the URL hash so that reloading the
		// page/copying the URL will return you to the same slide
		hash: false,

		// Start with 1 for the hash rather than 0
		hashOneBasedIndex: false,

		// Flags if we should monitor the hash and change slides accordingly
		respondToHashChanges: false,

		// Push each slide change to the browser history
		history: false,

		// Enable keyboard shortcuts for navigation
		keyboard: true,

		// Enable the slide overview mode
		overview: true,

		// Disables the default reveal.js slide layout (scaling and centering)
		// so that you can use custom CSS layout
		disableLayout: false,

		// Vertical centering of slides
		center: false,

		// Enables touch navigation on devices with touch input
		touch: true,

		// Loop the presentation
		loop: false,

		// Change the presentation direction to be RTL
		rtl: false,

		// see https://revealjs.com/vertical-slides/#navigation-mode
		navigationMode: 'default',

		// Mantener vista clásica de slides y desactivar auto-scroll en móvil.
		view: 'default',
		scrollActivationWidth: 0,

		// Randomizes the order of slides each time the presentation loads
		shuffle: false,

		// Turns fragments on and off globally
		fragments: true,

		// Flags whether to include the current fragment in the URL,
		// so that reloading brings you to the same fragment position
		fragmentInURL: false,

		// Flags if the presentation is running in an embedded mode,
		// i.e. contained within a limited portion of the screen
		embedded: false,

		// Flags if we should show a help overlay when the questionmark
		// key is pressed
		help: true,

		// Flags if it should be possible to pause the presentation (blackout)
		pause: true,

		// Flags if speaker notes should be visible to all viewers
		showNotes: false,

		// Global override for autoplaying embedded media (null/true/false)
		autoPlayMedia: null,

		// Global override for preloading lazy-loaded iframes (null/true/false)
		preloadIframes: null,

		// Number of milliseconds between automatically proceeding to the
		// next slide, disabled when set to 0, this value can be overwritten
		// by using a data-autoslide attribute on your slides
		autoSlide: 0,

		// Stop auto-sliding after user input
		autoSlideStoppable: true,

		// Use this method for navigation when auto-sliding
		autoSlideMethod: null,

		// Specify the average time in seconds that you think you will spend
		// presenting each slide. This is used to show a pacing timer in the
		// speaker view
		defaultTiming: null,

		// Enable slide navigation via mouse wheel
		mouseWheel: false,

		// The display mode that will be used to show slides
		display: 'block',

		// Hide cursor if inactive
		hideInactiveCursor: true,

		// Time before the cursor is hidden (in ms)
		hideCursorTime: 5000,

		// Opens links in an iframe preview overlay
		previewLinks: false,

		// Transition style (none/fade/slide/convex/concave/zoom)
		transition: 'fade',

		// Transition speed (default/fast/slow)
		transitionSpeed: 'default',

		// Transition style for full page slide backgrounds
		// (none/fade/slide/convex/concave/zoom)
		backgroundTransition: 'fade',

		// Number of slides away from the current that are visible
		viewDistance: 2, // Reduced from 3 for better performance

		// Number of slides away from the current that are visible on mobile
		// devices. It is advisable to set this to a lower number than
		// viewDistance in order to save resources.
		mobileViewDistance: 1, // Reduced from 2 for mobile optimization

		// Do not export fragments into pdf
		pdfSeparateFragments: false,

		// Optimize iframe preloading for better performance
		preloadIframes: false,

		// reveal.js plugins
		plugins: [
			//RevealMath,
			RevealNotes,
			RevealZoom
		]
	}).then(() => {
		// Emit custom event when Reveal.js is completely ready
		const readyEvent = new CustomEvent('reveal-ready');
		document.dispatchEvent(readyEvent);
		
		// Re-render MathJax after Reveal is ready
		if (window.MathJax) {
			try {
				if (window.MathJax.typesetPromise) {
					window.MathJax.typesetPromise();
				} else if (window.MathJax.startup && window.MathJax.startup.promise) {
					window.MathJax.startup.promise.then(() => {
						if (window.MathJax.typesetPromise) {
							window.MathJax.typesetPromise();
						}
					});
				}
			} catch (error) {
				console.warn('No se pudo actualizar MathJax:', error);
			}
		}
	}).catch((error) => {
		console.error('No se pudo inicializar Reveal:', error);
		// Reset the flag if initialization fails
		window.revealInitialized = false;
	});
}

// Enhanced initialization handlers with better timing
let initializationTimer;

// Wait for lesson content to be ready before initializing
document.addEventListener('lessonContentReady', function() {
	// Clear any existing timer to prevent double initialization
	clearTimeout(initializationTimer);
	// Small delay to ensure DOM is fully updated
	initializationTimer = setTimeout(initializeRevealForLesson, 100);
});

// Fallback: if lesson content is already ready, initialize immediately
document.addEventListener('DOMContentLoaded', function() {
	if (window.lessonContentReady) {
		clearTimeout(initializationTimer);
		initializationTimer = setTimeout(initializeRevealForLesson, 100);
	}
});

(() => {
    async function waitForRevealReady(timeoutMs = 8000) {
        if (!window.Reveal) {
            return false;
        }

        if (window.Reveal?.isReady?.()) {
            return true;
        }

        return new Promise((resolve) => {
            let resolved = false;

            const finish = (value) => {
                if (resolved) {
                    return;
                }
                resolved = true;
                clearInterval(intervalId);
                clearTimeout(timeoutId);
                resolve(value);
            };

            const onRevealReady = () => finish(true);
            document.addEventListener('reveal-ready', onRevealReady, { once: true });

            const intervalId = setInterval(() => {
                if (window.Reveal?.isReady?.()) {
                    finish(true);
                }
            }, 100);

            const timeoutId = setTimeout(() => finish(false), timeoutMs);
        });
    }

    function getPresentSlidesCount() {
        return document.querySelectorAll('.slides section.present').length;
    }

    function forceFirstSlidePresentFallback() {
        const sections = document.querySelectorAll('.slides section');
        if (!sections || sections.length === 0) {
            return false;
        }

        sections.forEach((section, index) => {
            section.classList.remove('past', 'present', 'future', 'stack');
            if (index === 0) {
                section.classList.add('present');
                section.style.display = 'block';
            } else {
                section.classList.add('future');
            }
        });

        return getPresentSlidesCount() > 0;
    }

    async function ensureRevealHasPresentSlide() {
        if (!window.Reveal || typeof window.Reveal.isReady !== 'function' || !window.Reveal.isReady()) {
            return false;
        }

        if (getPresentSlidesCount() > 0) {
            return true;
        }

        try {
            // Recuperación defensiva para hashes personalizados que dejan Reveal sin slide activa.
            if (typeof window.Reveal.slide === 'function') {
                window.Reveal.slide(0, 0, 0);
            }

            await new Promise((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(resolve));
            });

            if (getPresentSlidesCount() > 0) {
                return true;
            }

            if (typeof window.Reveal.setState === 'function') {
                window.Reveal.setState({ indexh: 0, indexv: 0, indexf: 0, paused: false, overview: false });
                await new Promise((resolve) => setTimeout(resolve, 120));
            }

            if (getPresentSlidesCount() > 0) {
                return true;
            }

            if (typeof window.Reveal.slide === 'function') {
                window.Reveal.slide(0, 0, 0);
                await new Promise((resolve) => setTimeout(resolve, 120));
            }

            if (getPresentSlidesCount() > 0) {
                return true;
            }

            return forceFirstSlidePresentFallback();
        } catch (error) {
            console.warn('No se pudo recuperar la diapositiva con Reveal:', error);
            return forceFirstSlidePresentFallback();
        }
    }

    async function stabilizeRevealInitialLayout() {
        if (!window.Reveal || typeof window.Reveal.layout !== 'function') {
            return;
        }

        const runLayoutPass = () => {
            try {
                window.Reveal.layout();
            } catch (error) {
                console.warn('No se pudo ajustar el diseño de Reveal:', error);
            }
        };

        // Re-layout inmediato y en ticks cortos para corregir escalado inicial inestable.
        runLayoutPass();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        runLayoutPass();
        await new Promise((resolve) => setTimeout(resolve, 120));
        runLayoutPass();

        // Si el navegador soporta Font Loading API, esperar fuentes para recalcular escala final.
        try {
            if (document.fonts && document.fonts.ready) {
                await Promise.race([
                    document.fonts.ready,
                    new Promise((resolve) => setTimeout(resolve, 1200)),
                ]);
                runLayoutPass();
            }
        } catch (error) {
            console.warn('No se pudo esperar la carga de fuentes:', error);
        }
    }

    async function finalizeRevealStableState() {
        if (!window.Reveal) {
            return;
        }

        const ensurePresentNow = async () => {
            if (getPresentSlidesCount() > 0) {
                return true;
            }

            const recovered = await ensureRevealHasPresentSlide();
            if (recovered && getPresentSlidesCount() > 0) {
                return true;
            }

            if (typeof window.Reveal.slide === 'function') {
                window.Reveal.slide(0, 0, 0);
                await new Promise((resolve) => setTimeout(resolve, 120));
            }

            if (getPresentSlidesCount() > 0) {
                return true;
            }

            return forceFirstSlidePresentFallback();
        };

        if (await ensurePresentNow()) {
            return;
        }

        // Segundo intento corto para estados que se corrigen tarde por hashchange interno.
        await new Promise((resolve) => setTimeout(resolve, 180));
        await ensurePresentNow();
    }

    async function forceStartAtTitleSlide() {
        if (!window.Reveal || typeof window.Reveal.isReady !== 'function' || !window.Reveal.isReady()) {
            return;
        }

        if (typeof window.Reveal.slide !== 'function') {
            return;
        }

        try {
            window.Reveal.slide(0, 0, 0);
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

            if (typeof window.Reveal.layout === 'function') {
                window.Reveal.layout();
            }

            // Mantener la URL sin hash para no conservar estado entre lecciones (salvo la lista de soluciones de la
            // vista de impresión).
            if (window.lessonPrint?.isSelectionAddress?.()) {
                return;
            }
            try {
                window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
            } catch (error) {
                console.warn('No se pudo limpiar el hash con history:', error);
                window.location.hash = '';
            }
        } catch (error) {
            console.warn('No se pudo volver a la portada con Reveal:', error);
        }
    }
    window.lessonReveal = {
        async prepare() {
            // Sincronizar Reveal.js con el nuevo contenido solo cuando esté realmente listo.
            // Evitamos forzar slide(0): en ciertos hashes personalizados puede provocar errores internos intermitentes.
            let revealReady = await waitForRevealReady(12000);

            // Reintento defensivo: en móviles lentos puede ocurrir que el primer init no termine a tiempo.
            if (!revealReady && typeof initializeRevealForLesson === 'function') {
                try {
                    initializeRevealForLesson();
                } catch (error) {
                    console.warn('No se pudo reintentar la inicialización de Reveal:', error);
                }
                revealReady = await waitForRevealReady(5000);
            }

            if (!revealReady) {
                throw new Error('Reveal.js no terminó de inicializarse a tiempo. Intenta recargar la lección.');
            }

            if (window.Reveal) {
                const hasPresentSlide = await ensureRevealHasPresentSlide();
                if (!hasPresentSlide) {
                    // Evitar error fatal: mostrar al menos la primera slide en estado estable.
                    forceFirstSlidePresentFallback();
                }

                try {
                    if (typeof window.Reveal.sync === 'function') {
                        window.Reveal.sync();
                    }
                } catch (error) {
                    console.warn('No se pudo sincronizar Reveal:', error);
                }

                try {
                    if (typeof window.Reveal.layout === 'function') {
                        window.Reveal.layout();
                    }
                } catch (error) {
                    console.warn('No se pudo ajustar el diseño inicial de Reveal:', error);
                }

                await stabilizeRevealInitialLayout();
                await finalizeRevealStableState();
                await forceStartAtTitleSlide();
            }
        },
    };
})();
