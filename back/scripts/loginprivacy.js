(function () {
    'use strict';
    if (window.foodnatiLoginPrivacyReady) return;
    window.foodnatiLoginPrivacyReady = true;

    // Reuse the existing policy pages from appsettings.js.
    const style = document.createElement('style');
    style.textContent = `
        html.fn-login-active body > #fnPrivacyPage.fnPrivacyOpen,
        html.fn-login-active body > #fnTermsPage.fnTermsOpen {
            visibility: visible !important;
            z-index: 2147483647 !important;
            pointer-events: auto;
        }
        #fnPrivacyPage .fnPrivacySidebar,
        #fnPrivacyPage .fnPrivacyContent,
        #fnTermsPage .fnTermsSidebar,
        #fnTermsPage .fnTermsContent {
            touch-action: pan-y;
        }
    `;
    document.head.appendChild(style);

    let active = null;
    let trigger = null;
    const policies = {
        'terms.html': ['fnTermsPage', 'fnTermsOpen', 'openMithaiTermsConditions', 'closeMithaiTermsConditions'],
        'privacy.html': ['fnPrivacyPage', 'fnPrivacyOpen', 'openMithaiPrivacyPolicy', 'closeMithaiPrivacyPolicy']
    };

    function restore() {
        if (!active) return;
        const login = document.getElementById('foodnatiLogin');
        if (login) login.inert = false;
        active = null;
        if (login?.classList.contains('is-open')) trigger?.focus({preventScroll:true});
        trigger = null;
    }

    const observer = new MutationObserver(() => {
        if (active && !document.getElementById(active[0])?.classList.contains(active[1])) restore();
    });

    document.addEventListener('click', event => {
        const link = event.target.closest?.('#foodnatiLogin .fn-login-terms a');
        if (!link) return;
        const policy = policies[link.getAttribute('href')];
        if (!policy) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (active) return;
        if (typeof window[policy[2]] !== 'function') {
            console.error('Load appsettings.js before loginprivacy.js');
            return;
        }
        document.activeElement?.blur();
        window[policy[2]]();
        const page = document.getElementById(policy[0]);
        if (!page) return;
        active = policy;
        trigger = link;
        document.getElementById('foodnatiLogin').inert = true;
        observer.disconnect();
        observer.observe(page, {attributes:true, attributeFilter:['class']});
        page.querySelector('button')?.focus({preventScroll:true});
    }, true);

    // Close policy first, without triggering the login Escape handler.
    document.addEventListener('keydown', event => {
        if (!active || event.key !== 'Escape') return;
        event.preventDefault();
        event.stopImmediatePropagation();
        window[active[3]]?.();
        restore();
    }, true);
})();
