(() => {
    function ensureImageZoomModal() {
        let modal = document.getElementById('image-zoom-modal');
        if (modal) {
            return modal;
        }

        modal = document.createElement('div');
        modal.id = 'image-zoom-modal';
        modal.className = 'image-zoom-modal no-print';
        modal.setAttribute('aria-hidden', 'true');

        modal.innerHTML = `
            <div class="image-zoom-backdrop" data-close-image-zoom="true"></div>
            <div class="image-zoom-dialog" role="dialog" aria-modal="true" aria-label="Imagen ampliada">
                <button type="button" class="image-zoom-close" aria-label="Cerrar imagen ampliada" title="Cerrar">
                    <i class="fas fa-times"></i>
                </button>
                <img class="image-zoom-content" alt="Imagen ampliada">
            </div>
        `;

        document.body.appendChild(modal);

        const closeButton = modal.querySelector('.image-zoom-close');
        closeButton?.addEventListener('click', closeImageZoomModal);
        modal.addEventListener('click', (event) => {
            const target = event.target;
            if (target instanceof HTMLElement && target.dataset.closeImageZoom === 'true') {
                closeImageZoomModal();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeImageZoomModal();
            }
        });

        return modal;
    }

    function getZoomableImageSource(img) {
        return img.currentSrc || img.getAttribute('src') || img.getAttribute('data-src') || '';
    }

    function applyImageZoomSize(modalImage) {
        if (!(modalImage instanceof HTMLImageElement)) {
            return;
        }

        const naturalWidth = modalImage.naturalWidth;
        const naturalHeight = modalImage.naturalHeight;
        if (!naturalWidth || !naturalHeight) {
            return;
        }

        // Mantener tamaño original si cabe; reducir proporcionalmente cuando excede viewport.
        const maxWidth = Math.max(window.innerWidth * 0.92 - 32, 240);
        const maxHeight = Math.max(window.innerHeight * 0.92 - 32, 180);
        const scale = Math.min(1, maxWidth / naturalWidth, maxHeight / naturalHeight);

        modalImage.style.width = `${Math.round(naturalWidth * scale)}px`;
        modalImage.style.height = `${Math.round(naturalHeight * scale)}px`;
    }

    function openImageZoomModal(img) {
        const src = getZoomableImageSource(img);
        if (!src) {
            return;
        }

        const modal = ensureImageZoomModal();
        const modalImage = modal.querySelector('.image-zoom-content');
        if (!(modalImage instanceof HTMLImageElement)) {
            return;
        }

        modalImage.src = src;
        modalImage.alt = img.alt || 'Imagen ampliada';

        const onLoaded = () => applyImageZoomSize(modalImage);
        if (modalImage.complete && modalImage.naturalWidth > 0) {
            onLoaded();
        } else {
            modalImage.addEventListener('load', onLoaded, { once: true });
        }

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('image-zoom-open');
    }

    function closeImageZoomModal() {
        const modal = document.getElementById('image-zoom-modal');
        if (!modal) {
            return;
        }

        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('image-zoom-open');

        const modalImage = modal.querySelector('.image-zoom-content');
        if (modalImage instanceof HTMLImageElement) {
            modalImage.removeAttribute('style');
        }
    }

    function isImageZoomEligible(img) {
        if (!(img instanceof HTMLImageElement)) {
            return false;
        }

        if (img.closest('#image-zoom-modal')) {
            return false;
        }

        // Excluir imágenes internas de applets GeoGebra (controles/iconos del propio applet).
        if (img.closest('.ggb-wrapper') || img.closest('[id^="ggb-element-"]') || img.closest('.geogebra-applet')) {
            return false;
        }

        if (img.classList.contains('ggb-print-img')) {
            return false;
        }

        if (img.closest('#title-slide .main-logo')) {
            return false;
        }

        return Boolean(getZoomableImageSource(img));
    }

    function createImageZoomControls() {
        if (window.lessonIsPrintMode) {
            return;
        }

        ensureImageZoomModal();

        const images = document.querySelectorAll('.reveal .slides img');
        images.forEach((img) => {
            if (!isImageZoomEligible(img)) {
                return;
            }

            if (img.closest('.image-zoom-wrapper')) {
                return;
            }

            const wrapper = document.createElement('span');
            wrapper.className = 'image-zoom-wrapper';

            const parent = img.parentNode;
            if (!parent) {
                return;
            }

            parent.insertBefore(wrapper, img);
            wrapper.appendChild(img);

            const inlineWidth = (img.style.width || '').trim();
            if (inlineWidth.endsWith('%')) {
                // Mantiene el tamaño relativo original y evita que el wrapper achique la imagen.
                wrapper.style.width = inlineWidth;
                img.style.width = '100%';

                // Si la imagen traía desplazamientos laterales inline, se mueven al wrapper para que la imagen
                // quede en el mismo lugar.
                const inlineMarginLeft = (img.style.marginLeft || '').trim();
                const inlineMarginRight = (img.style.marginRight || '').trim();

                if (inlineMarginLeft) {
                    wrapper.style.marginLeft = inlineMarginLeft;
                    img.style.marginLeft = '0';
                }

                if (inlineMarginRight) {
                    wrapper.style.marginRight = inlineMarginRight;
                    img.style.marginRight = '0';
                }
            }

            // Se amplía con un clic sobre la imagen (el cursor de lupa lo indica); sin botón encima, que tapaba parte
            // de la imagen. Con teclado: Tab hasta la imagen y Enter o Espacio.
            img.classList.add('zoomable-image');
            img.tabIndex = 0;
            img.setAttribute('role', 'button');
            img.setAttribute('aria-label', `Ampliar imagen${img.alt ? `: ${img.alt}` : ''}`);
            img.addEventListener('click', (event) => {
                // Con el mouse la imagen no se queda con el foco: Enter no la volvería a abrir durante la clase.
                if (event.detail > 0) {
                    img.blur();
                }
                openImageZoomModal(img);
            });
            img.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    openImageZoomModal(img);
                }
            });
        });

        if (!window.__imageZoomResizeBound) {
            window.addEventListener('resize', () => {
                const modal = document.getElementById('image-zoom-modal');
                if (!modal || !modal.classList.contains('is-open')) {
                    return;
                }

                const modalImage = modal.querySelector('.image-zoom-content');
                applyImageZoomSize(modalImage);
            });
            window.__imageZoomResizeBound = true;
        }
    }

    window.lessonImageZoom = { createControls: createImageZoomControls };
})();
