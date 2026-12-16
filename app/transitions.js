// ============================================================================
// TRANSITIONS.JS — Page navigation helper
// Cross-document View Transitions (transitions.css) handle supported browsers.
// Elsewhere, fade the page out briefly before navigating.
// ============================================================================

(function () {
    const supportsVT = 'onpagereveal' in window;
    if (supportsVT) document.documentElement.classList.add('fsh-vt');

    function isInternal(href) {
        return !!href && !/^(https?:|mailto:|tel:|#|javascript:)/.test(href);
    }

    function go(url) {
        if (supportsVT || !isInternal(url) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
            window.location.href = url;
            return;
        }
        document.documentElement.classList.add('fsh-leaving');
        setTimeout(() => { window.location.href = url; }, 140);
    }

    document.addEventListener('click', e => {
        const anchor = e.target.closest('a[href]');
        if (!anchor || supportsVT) return;
        const href = anchor.getAttribute('href');
        if (!isInternal(href) || anchor.target === '_blank') return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        go(href);
    });

    // Back/forward cache restore: never leave the page faded out
    window.addEventListener('pageshow', () => document.documentElement.classList.remove('fsh-leaving'));

    window.fshNavigate = go;
})();
