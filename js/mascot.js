/* 看板娘区块：设定图灯箱 */
document.addEventListener('DOMContentLoaded', function () {
    var box = document.getElementById('mascotLightbox');
    var openBtn = document.getElementById('mascotSheetBtn');
    if (!box || !openBtn) return;

    var closeBtn = box.querySelector('.mascot-lightbox-close');
    var lastFocus = null;

    // 首次打开时才加载设定图，避免拖慢首页
    function loadSheet() {
        box.querySelectorAll('[data-mascot-srcset]').forEach(function (el) {
            el.srcset = el.getAttribute('data-mascot-srcset');
            el.removeAttribute('data-mascot-srcset');
        });
        box.querySelectorAll('[data-mascot-src]').forEach(function (el) {
            el.src = el.getAttribute('data-mascot-src');
            el.removeAttribute('data-mascot-src');
        });
    }

    function open(e) {
        if (e) e.preventDefault();
        loadSheet();
        lastFocus = document.activeElement;
        box.classList.add('is-open');
        box.setAttribute('aria-hidden', 'false');
        document.body.classList.add('mascot-lock');
        if (closeBtn) closeBtn.focus();
    }

    function close() {
        box.classList.remove('is-open');
        box.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('mascot-lock');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    box.addEventListener('click', function (e) {
        if (e.target === box) close();
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && box.classList.contains('is-open')) close();
    });
});
