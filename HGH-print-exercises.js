// HGH-print-exercises.js – نظام طباعة معياري لصفحات التمارين
function HGH_setupExercisePrint(config) {
    // ── إعدادات أساسية مع إمكانية تخصيص المعرفات ──
    const modalOverlay = document.getElementById(config.modalOverlayId || 'pdfModalOverlay');
    const openBtn      = document.getElementById(config.openBtnId || 'openPdfModalBtn');
    const closeBtn     = document.getElementById(config.closeBtnId || 'pdfModalClose');
    const cancelBtn    = document.getElementById(config.cancelBtnId || 'pdfModalCancel');
    const generateBtn  = document.getElementById(config.generateBtnId || 'pdfModalGenerate');
    const optionsContainer = document.getElementById('pdfModalOptionsContainer');
    if (!modalOverlay || !openBtn || !generateBtn || !optionsContainer) {
        console.warn('HGH_setupExercisePrint: missing required elements.');
        return;
    }

    const types = config.types || [];
    if (types.length === 0) {
        console.warn('HGH_setupExercisePrint: no types defined, printing will be standard.');
    }

    // ── بناء خيارات المودال ديناميكياً ──
    optionsContainer.innerHTML = '';
    types.forEach(t => {
        const label = document.createElement('label');
        label.className = 'HGH-History-pdf-option';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.className = 'HGH-History-pdf-checkbox';
        input.id = 'chkType' + t.id;
        input.checked = true;
        const spanLabel = document.createElement('span');
        spanLabel.className = 'HGH-History-pdf-option-label';
        spanLabel.textContent = t.label;
        const spanHint = document.createElement('span');
        spanHint.className = 'HGH-History-pdf-option-hint';
        spanHint.textContent = t.hint || '';
        label.appendChild(input);
        label.appendChild(spanLabel);
        label.appendChild(spanHint);
        optionsContainer.appendChild(label);
    });

    // ── تحديث رسالة المودال حسب حالة userRegister ──
    const subtitleEl = document.getElementById('pdfModalSubtitle');
    if (subtitleEl) {
        if (window.userRegister === false) {
            subtitleEl.textContent = 'حدد المحتوى الذي تريد تضمينه في الملف (لن تتم طباعة الإجابات)';
        } else {
            subtitleEl.textContent = 'حدد المحتوى الذي تريد تضمينه في الملف';
        }
    }

    // ── حقن CSS ديناميكي لإخفاء الحاويات حسب checkboxes ──
    types.forEach(t => {
        const styleId = 'print-hide-type-' + t.id;
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = `@media print { body.no-type-${t.id} #${t.containerId} { display: none !important; } }`;
            document.head.appendChild(style);
        }
    });

    // ── فتح / إغلاق المودال ──
    function openModal()  { modalOverlay.classList.add('active'); }
    function closeModal() { modalOverlay.classList.remove('active'); }
    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });

    // ── زر التوليد ──
    generateBtn.addEventListener('click', () => {
        // 1. إظهار جميع الإجابات للطباعة (فقط إذا كان userRegister صحيحاً)
        if (window.userRegister !== false) {
            document.querySelectorAll('.HGH-History-exercise-answer-wrapper').forEach(w => w.classList.add('revealed'));
        }

        // 2. إخفاء أزرار الإظهار مؤقتاً
        document.querySelectorAll('.HGH-History-exercise-show-btn').forEach(b => b.classList.add('HGH-History-hide-btn'));

        // 3. تطبيق إخفاء الحاويات غير المحددة
        types.forEach(t => {
            const chk = document.getElementById('chkType' + t.id);
            if (chk && !chk.checked) {
                document.body.classList.add('no-type-' + t.id);
            }
        });

        closeModal();

        setTimeout(() => window.print(), 150);

        // 4. تنظيف بعد الطباعة
        function cleanup() {
            types.forEach(t => {
                document.body.classList.remove('no-type-' + t.id);
                const chk = document.getElementById('chkType' + t.id);
                if (chk) chk.checked = true;
            });
            document.querySelectorAll('.HGH-History-exercise-answer-wrapper').forEach(w => w.classList.remove('revealed'));
            document.querySelectorAll('.HGH-History-exercise-show-btn').forEach(b => b.classList.remove('HGH-History-hide-btn'));
        }

        window.addEventListener('afterprint', function after() {
            cleanup();
            window.removeEventListener('afterprint', after);
        });
        // احتياط لو لم ينطلق afterprint
        setTimeout(cleanup, 5000);
    });
}