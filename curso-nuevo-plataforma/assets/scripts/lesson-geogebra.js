(() => {
    // Con scaleContainerClass, GeoGebra mide su contenedor ya reducido por Reveal (que escala la diapositiva completa) y
    // vuelve a reducir el applet: queda al cuadrado de la escala (por ejemplo, al 60 % de su espacio en el visor del
    // curso). Aquí la escala se calcula una vez, al insertar el applet, con las medidas sin transformar del contenedor, y
    // se desactiva el escalado propio; Reveal hace el resto.
    function adaptGeoGebraScaling() {
        const Original = window.GGBApplet;
        if (typeof Original !== 'function' || Original.lessonAdapted) {
            return;
        }
        const Adapted = function (...args) {
            const applet = new Original(...args);
            const parameters = args.find((arg) => arg !== null && typeof arg === 'object' && arg.is3D === undefined);
            const containerClass = parameters?.scaleContainerClass;
            if (!containerClass || typeof applet.inject !== 'function') {
                return applet;
            }
            const inject = applet.inject;
            applet.inject = function (...injectArgs) {
                const hostId = injectArgs.find((arg) => typeof arg === 'string' && document.getElementById(arg));
                const host = hostId ? document.getElementById(hostId) : null;
                const container = host?.closest(`.${CSS.escape(containerClass)}`);
                const width = Number(parameters.width);
                const height = Number(parameters.height);
                if (container && container.offsetWidth > 0 && container.offsetHeight > 0 && width > 0 && height > 0) {
                    let scale = Math.min(container.offsetWidth / width, container.offsetHeight / height);
                    if (!parameters.allowUpscale) {
                        scale = Math.min(scale, 1);
                    }
                    parameters.scale = scale;
                    parameters.disableAutoScale = true;
                    delete parameters.scaleContainerClass;
                }
                return inject.apply(this, injectArgs);
            };
            return applet;
        };
        Adapted.lessonAdapted = true;
        window.GGBApplet = Adapted;
    }

    async function injectGeoGebraScripts(scripts) {
        if (window.lessonIsPrintMode) {
            return;
        }

        adaptGeoGebraScaling();
        const dynamicScriptsContainer = document.getElementById('dynamic-scripts');

        scripts.forEach(scriptContent => {
            if (scriptContent.includes('new GGBApplet') || scriptContent.includes('GGBApplet')) {
                let fixedScriptContent = scriptContent;

                // The original load event may already have fired when the script is injected.
                fixedScriptContent = fixedScriptContent.replace(
                    /window\.addEventListener\s*\(\s*["']load["']\s*,\s*function\s*\(\s*\)\s*\{([^}]+)\}\s*\)\s*;?/g,
                    function (match, injectionCode) {
                        return `
                            setTimeout(function() {
                                ${injectionCode}
                            }, 1000);
                        `;
                    }
                );

                const newScript = document.createElement('script');
                newScript.textContent = fixedScriptContent;

                dynamicScriptsContainer.appendChild(newScript);
            }
        });
    }

    function saveGeoGebraHostSize(host, rect) {
        const style = window.getComputedStyle(host);
        const width = parseFloat(style.width);
        const height = parseFloat(style.height);
        if (rect.width > 0 && Number.isFinite(width) && width > 0) {
            host.dataset.ggbRestoreWidth = `${width}px`;
            host.dataset.ggbRestoreVisualWidth = `${rect.width}`;
        }
        if (rect.height > 0 && Number.isFinite(height) && height > 0) {
            host.dataset.ggbRestoreHeight = `${height}px`;
        }
    }

    function snapshotGeoGebraLayoutBeforeFullscreen() {
        const hosts = document.querySelectorAll('.ggb-wrapper [id^="ggb-element-"]');

        hosts.forEach((host) => {
            const rect = host.getBoundingClientRect();
            saveGeoGebraHostSize(host, rect);
        });
    }

    function restoreGeoGebraLayoutAfterFullscreenExit() {
        const wrappers = document.querySelectorAll('.ggb-wrapper');

        wrappers.forEach((wrapper) => {
            // Restablecer layout base del wrapper por si el applet alteró estilos inline.
            wrapper.style.width = '100%';
            wrapper.style.display = 'flex';
            wrapper.style.justifyContent = 'center';
            wrapper.style.alignItems = 'center';
            wrapper.style.flexDirection = 'row';

            const appletHosts = wrapper.querySelectorAll('[id^="ggb-element-"]');
            appletHosts.forEach((host) => {
                const restoreWidth = host.dataset.ggbRestoreWidth;
                const restoreHeight = host.dataset.ggbRestoreHeight;

                if (restoreWidth) {
                    host.style.width = restoreWidth;
                }
                if (restoreHeight) {
                    host.style.height = restoreHeight;
                }

                host.style.display = 'block';
                host.style.flex = '0 0 auto';
                host.style.marginLeft = 'auto';
                host.style.marginRight = 'auto';
                host.style.maxWidth = '100%';
            });
        });

        const triggerLayout = () => {
            window.dispatchEvent(new Event('resize'));
            if (window.Reveal?.layout) {
                window.Reveal.layout();
            }
        };

        // Repetimos el relayout porque el WebView de GeoGebra ajusta tamaño de forma asíncrona.
        triggerLayout();
        setTimeout(triggerLayout, 120);
        setTimeout(triggerLayout, 320);
    }

    function setupGeoGebraAutoRepairObservers() {
        if (window.__ggbAutoRepairBound) {
            return;
        }

        const hosts = document.querySelectorAll('.ggb-wrapper [id^="ggb-element-"]');
        if (hosts.length === 0) {
            return;
        }

        const observers = [];

        const updateBaseline = (host, wrapper) => {
            if (isFullscreenActive()) {
                return;
            }

            const hostRect = host.getBoundingClientRect();
            const wrapperRect = wrapper.getBoundingClientRect();
            if (hostRect.width <= 0 || wrapperRect.width <= 0) {
                return;
            }

            saveGeoGebraHostSize(host, hostRect);
            host.dataset.ggbRestoreWrapperWidth = `${wrapperRect.width}`;
        };

        const tryRepair = (host, wrapper) => {
            if (isFullscreenActive()) {
                return;
            }

            const baselineWidth = parseFloat(host.dataset.ggbRestoreWidth || '0');
            const baselineVisualWidth = parseFloat(host.dataset.ggbRestoreVisualWidth || '0');
            const baselineWrapperWidth = parseFloat(host.dataset.ggbRestoreWrapperWidth || '0');
            if (!baselineWidth || !baselineVisualWidth || !baselineWrapperWidth) {
                updateBaseline(host, wrapper);
                return;
            }

            const hostRect = host.getBoundingClientRect();
            const wrapperRect = wrapper.getBoundingClientRect();
            if (hostRect.width <= 0 || wrapperRect.width <= 0) {
                return;
            }

            const viewportNarrow = wrapperRect.width < baselineWrapperWidth * 0.8;
            if (viewportNarrow) {
                updateBaseline(host, wrapper);
                return;
            }

            const hasUnexpectedShrink = hostRect.width < baselineVisualWidth * 0.75;
            if (!hasUnexpectedShrink) {
                updateBaseline(host, wrapper);
                return;
            }

            // Si el tamaño vuelve a encogerse justo después de una reparación, es el escalado propio de GeoGebra
            // (scaleContainerClass) respondiendo al evento resize que dispara esta misma función: se acepta su
            // tamaño. Sin esto, cada reparación provoca otra mutación y la página queda bloqueada en un bucle.
            const now = performance.now();
            const lastRepair = parseFloat(host.dataset.ggbRepairAt || '0');
            if (lastRepair && now - lastRepair < 1000) {
                updateBaseline(host, wrapper);
                return;
            }
            host.dataset.ggbRepairAt = `${now}`;

            host.style.width = `${baselineWidth}px`;
            const baselineHeight = host.dataset.ggbRestoreHeight;
            if (baselineHeight) {
                host.style.height = baselineHeight;
            }

            host.style.display = 'block';
            host.style.flex = '0 0 auto';
            host.style.marginLeft = 'auto';
            host.style.marginRight = 'auto';
            host.style.maxWidth = '100%';

            wrapper.style.display = 'flex';
            wrapper.style.justifyContent = 'center';
            wrapper.style.alignItems = 'center';

            window.dispatchEvent(new Event('resize'));
            if (window.Reveal?.layout) {
                window.Reveal.layout();
            }

            setTimeout(() => updateBaseline(host, wrapper), 350);
        };

        hosts.forEach((host) => {
            const wrapper = host.closest('.ggb-wrapper');
            if (!wrapper) {
                return;
            }

            updateBaseline(host, wrapper);

            if (window.ResizeObserver) {
                const resizeObserver = new ResizeObserver(() => {
                    tryRepair(host, wrapper);
                });
                resizeObserver.observe(host);
                resizeObserver.observe(wrapper);
                observers.push(resizeObserver);
            }

            const mutationObserver = new MutationObserver(() => {
                tryRepair(host, wrapper);
            });
            mutationObserver.observe(host, {
                attributes: true,
                attributeFilter: ['style', 'class']
            });
            observers.push(mutationObserver);
        });

        window.addEventListener('resize', () => {
            hosts.forEach((host) => {
                const wrapper = host.closest('.ggb-wrapper');
                if (wrapper) {
                    updateBaseline(host, wrapper);
                }
            });
        });

        window.__ggbAutoRepairBound = true;
        window.__ggbAutoRepairObservers = observers;
    }

    function isFullscreenActive() {
        return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    }

    function getFullscreenElement() {
        return document.fullscreenElement || document.webkitFullscreenElement || null;
    }

    function isGeoGebraFullscreenElement(element) {
        if (!(element instanceof Element)) {
            return false;
        }

        if (element.matches('.ggb-wrapper, [id^="ggb-element-"], .geogebra-applet')) {
            return true;
        }

        if (element.matches('iframe, canvas') && Boolean(element.closest('.ggb-wrapper'))) {
            return true;
        }

        return Boolean(element.closest('.ggb-wrapper'));
    }

    function getFullscreenOwner() {
        const fullscreenElement = getFullscreenElement();
        if (!fullscreenElement) {
            return null;
        }

        if (fullscreenElement === document.documentElement) {
            return 'reveal';
        }

        if (isGeoGebraFullscreenElement(fullscreenElement)) {
            return 'geogebra';
        }

        return 'other';
    }

    function updateFullscreenButtonState(button) {
        if (!button) return;

        const active = isFullscreenActive();
        button.classList.toggle('is-active', active);
        button.innerHTML = active
            ? '<i class="fas fa-compress"></i>'
            : '<i class="fas fa-expand"></i>';

        if (button.disabled) {
            button.setAttribute('aria-label', 'Pantalla completa de Reveal deshabilitada durante fullscreen de GeoGebra');
            button.title = 'Desactiva primero la pantalla completa interna de GeoGebra';
            return;
        }

        button.setAttribute('aria-label', active ? 'Salir de pantalla completa' : 'Activar pantalla completa');
        button.title = active ? 'Salir de pantalla completa' : 'Activar pantalla completa';
    }

    async function toggleFullscreen() {
        const rootElement = document.documentElement;

        if (isFullscreenActive()) {
            if (document.exitFullscreen) {
                await document.exitFullscreen();
                return;
            }

            if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
                return;
            }

            return;
        }

        if (rootElement.requestFullscreen) {
            await rootElement.requestFullscreen();
            return;
        }

        if (rootElement.webkitRequestFullscreen) {
            rootElement.webkitRequestFullscreen();
        }
    }

    function createFullscreenButton() {
        if (window.lessonIsPrintMode) {
            return;
        }

        if (document.getElementById('fullscreen-button')) {
            return;
        }

        const button = document.createElement('button');
        button.id = 'fullscreen-button';
        button.className = 'no-print';
        // Fallback inline styles in case style.css is cached in production.
        button.style.position = 'fixed';
        button.style.top = '20px';
        button.style.left = '20px';
        button.style.zIndex = '99999';
        updateFullscreenButtonState(button);

        button.addEventListener('click', async () => {
            if (button.disabled) {
                return;
            }

            try {
                await toggleFullscreen();
            } catch (error) {
                console.error('No se pudo cambiar el modo pantalla completa:', error);
            } finally {
                updateFullscreenButtonState(button);
            }
        });

        snapshotGeoGebraLayoutBeforeFullscreen();
        window.addEventListener('resize', () => {
            if (!isFullscreenActive()) {
                snapshotGeoGebraLayoutBeforeFullscreen();
            }
        });

        let wasFullscreenActive = isFullscreenActive();
        let previousFullscreenOwner = getFullscreenOwner();
        const handleFullscreenChange = () => {
            const isActiveNow = isFullscreenActive();
            const ownerNow = getFullscreenOwner();

            const geogebraFullscreenActive = ownerNow === 'geogebra';
            button.disabled = geogebraFullscreenActive;
            button.style.opacity = geogebraFullscreenActive ? '0.55' : '';
            button.style.cursor = geogebraFullscreenActive ? 'not-allowed' : '';
            updateFullscreenButtonState(button);

            if (wasFullscreenActive && !isActiveNow && previousFullscreenOwner === 'geogebra') {
                restoreGeoGebraLayoutAfterFullscreenExit();
                setTimeout(snapshotGeoGebraLayoutBeforeFullscreen, 380);
            }

            wasFullscreenActive = isActiveNow;
            previousFullscreenOwner = ownerNow;
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

        const controlsContainer = document.getElementById('controls-container');
        if (controlsContainer) {
            controlsContainer.appendChild(button);
        } else {
            document.body.insertBefore(button, document.body.firstChild);
        }
    }

    window.lessonGeoGebra = {
        injectScripts: injectGeoGebraScripts,
        startControls() {
            createFullscreenButton();
            setupGeoGebraAutoRepairObservers();
        },
    };
})();
