// HGH-print.js – Lightbox, PDF modal, and print handling

(function() {
    // ---------- LIGHTBOX ----------
    const overlay = document.createElement('div');
    overlay.className = 'HGH-History-lightbox-overlay';
    const container = document.createElement('div');
    container.className = 'HGH-History-lightbox-container';
    const lightboxImg = document.createElement('img');
    const closeBtn = document.createElement('button');
    closeBtn.className = 'HGH-History-lightbox-close';
    closeBtn.innerHTML = '&times;';
    container.appendChild(lightboxImg);
    overlay.appendChild(closeBtn);
    overlay.appendChild(container);
    document.body.appendChild(overlay);

    window.HGH_openLightbox = function(src) {
        lightboxImg.src = src;
        lightboxImg.classList.remove('zoomed');
        overlay.classList.add('active');
    };

    function closeLightbox() {
        overlay.classList.remove('active');
        lightboxImg.src = '';
    }
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeLightbox();
    });
    closeBtn.addEventListener('click', closeLightbox);
    lightboxImg.addEventListener('click', function(e) {
        e.stopPropagation();
        lightboxImg.classList.toggle('zoomed');
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeLightbox();
    });

    // Handle broken images in gallery (fallback placeholder)
    document.addEventListener('DOMContentLoaded', function() {
        document.querySelectorAll('.HGH-History-gallery img').forEach(img => {
            if (img.complete && img.naturalWidth === 0) {
                img.parentElement.innerHTML = '<div class="HGH-History-placeholder">Image will be displayed later</div>';
            } else {
                img.addEventListener('error', function() {
                    img.parentElement.innerHTML = '<div class="HGH-History-placeholder">Image will be displayed later</div>';
                });
            }
        });
    });

    // ---------- PDF MODAL & PRINT ----------
    const modalHTML = `
        <div class="HGH-History-pdf-modal-overlay no-print" id="pdfModalOverlay">
            <div class="HGH-History-pdf-modal" role="dialog" aria-labelledby="pdfModalTitle" aria-modal="true">
                <button class="HGH-History-pdf-modal-close" id="pdfModalClose">&times;</button>
                <div class="HGH-History-pdf-modal-title" id="pdfModalTitle">📄 PDF Download Options</div>
                <div class="HGH-History-pdf-modal-subtitle">Choose what to include in the print/PDF</div>
                <div class="HGH-History-pdf-options">
                    <label class="HGH-History-pdf-option">
                        <input type="checkbox" class="HGH-History-pdf-checkbox" id="chkDefinitions" checked>
                        <span>➕ Definitions</span>
                    </label>
                    <label class="HGH-History-pdf-option">
                        <input type="checkbox" class="HGH-History-pdf-checkbox" id="chkImages" checked>
                        <span>🖼️ Images</span>
                    </label>
                    <label class="HGH-History-pdf-option">
                        <input type="checkbox" class="HGH-History-pdf-checkbox" id="chkExercises">
                        <span>📝 Exercises</span>
                    </label>
                </div>
                <div class="HGH-History-pdf-loading-spinner" id="pdfLoadingSpinner"></div>
                <div class="HGH-History-pdf-modal-actions">
                    <button class="HGH-History-pdf-modal-btn" id="pdfModalCancel">Cancel</button>
                    <button class="HGH-History-pdf-modal-btn primary-btn" id="pdfModalGenerate">⬇️ Generate & Download</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Modal controls
    const openBtn = document.getElementById('openPdfModalBtn');
    const modal = document.getElementById('pdfModalOverlay');
    const closeBtnModal = document.getElementById('pdfModalClose');
    const cancelBtn = document.getElementById('pdfModalCancel');
    const generateBtn = document.getElementById('pdfModalGenerate');
    const spinner = document.getElementById('pdfLoadingSpinner');
    const chkDefinitions = document.getElementById('chkDefinitions');
    const chkImages = document.getElementById('chkImages');
    const chkExercises = document.getElementById('chkExercises');

    if (openBtn) openBtn.addEventListener('click', () => modal.classList.add('active'));

    function closeModal() { modal.classList.remove('active'); }

    closeBtnModal.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    generateBtn.addEventListener('click', function() {
        spinner.style.display = 'block';
        setTimeout(() => {
            const defSection = document.getElementById('definitions-section');
            const gallery = document.getElementById('gallery-section');
            const exercises = document.getElementById('exercises-section');

            if (defSection) defSection.style.display = chkDefinitions.checked ? '' : 'none';
            if (gallery) gallery.style.display = chkImages.checked ? '' : 'none';
            if (exercises) exercises.style.display = chkExercises.checked ? '' : 'none';

            window.print();

            // Restore after print dialog
            setTimeout(() => {
                if (defSection) defSection.style.display = '';
                if (gallery) gallery.style.display = '';
                if (exercises) exercises.style.display = '';
                spinner.style.display = 'none';
                closeModal();
            }, 100);
        }, 500);
    });
})();