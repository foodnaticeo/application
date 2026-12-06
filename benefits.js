(function () {
    "use strict";

    function initBenefitsSheet() {

        if (document.querySelector(".fnBottomSheet")) return;

        const style = document.createElement("style");

        style.textContent = `
            .fnBottomSheet {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                width: 100%;
                min-height: 85px;

                background: #075E32;
                border-radius: 30px 30px 0 0;

                display: grid;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                align-items: start;

                padding: 12px 8px 24px;
                padding-bottom: calc(
                    24px + env(safe-area-inset-bottom, 0px)
                );

                box-sizing: border-box;
                z-index: 9999;
                overflow: hidden;

                font-family: 'Poppins', sans-serif;

                transform: translate3d(0, 105%, 0);
                transition: transform 0.35s cubic-bezier(.22,.61,.36,1);
                will-change: transform;

                pointer-events: none;
            }

            .fnBottomSheet.fnBenefitsVisible {
                transform: translate3d(0, 0, 0);
            }

            .fnBenefit {
                position: relative;
                min-width: 0;
                width: 100%;

                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;

                text-align: center;
                gap: 4px;
            }

            .fnBenefit:not(:last-child)::after {
                content: "";
                position: absolute;
                right: 0;
                top: 50%;

                transform: translateY(-50%);

                width: 1px;
                height: 40px;

                background: rgba(255,255,255,.20);
            }

            .fnRupeeIcon {
                width: 29px;
                height: 29px;

                background: #FFDF28;
                color: #111;

                border-radius: 50%;

                display: flex;
                align-items: center;
                justify-content: center;

                font-family: Arial, sans-serif;
                font-size: 17px;
                font-weight: 700;
                line-height: 1;

                flex-shrink: 0;
            }

            .fnBenefit p {
                margin: 0;
                padding: 0 3px;

                width: 100%;
                box-sizing: border-box;

                color: #FFFFFF;
                font-size: 12px;
                font-weight: 500;
                line-height: 1.3;

                white-space: nowrap !important;
                word-break: normal !important;
                overflow-wrap: normal !important;

                text-overflow: clip !important;
                overflow: visible;

                letter-spacing: -0.3px;
                text-align: center;
            }

            @media (max-width: 350px) {
                .fnBottomSheet {
                    padding-left: 3px;
                    padding-right: 3px;
                }

                .fnRupeeIcon {
                    width: 27px;
                    height: 27px;
                    font-size: 16px;
                }
            }
        `;

        document.head.appendChild(style);

        const sheet = document.createElement("div");

        sheet.className = "fnBottomSheet";

        sheet.innerHTML = `
            <div class="fnBenefit">
                <div class="fnRupeeIcon">₹0</div>
                <p>Packaging Fee</p>
            </div>

            <div class="fnBenefit">
                <div class="fnRupeeIcon">₹0</div>
                <p>Platform Fee</p>
            </div>

            <div class="fnBenefit">
                <div class="fnRupeeIcon">₹</div>
                <p>Offline Price Match</p>
            </div>
        `;

        document.body.appendChild(sheet);

        /* AUTO ADJUST TEXT SIZE */

        function adjustTextSize() {

            sheet.querySelectorAll(".fnBenefit p").forEach(text => {

                let size = 12;

                text.style.fontSize = size + "px";

                while (
                    text.scrollWidth > text.clientWidth &&
                    size > 1
                ) {
                    size -= 0.25;
                    text.style.fontSize = size + "px";
                }

            });
        }

        /* CHECK ELEMENT VISIBILITY */

        function isVisible(element) {

            if (!element || !element.isConnected) {
                return false;
            }

            let node = element;

            while (node && node.nodeType === 1) {

                const css = getComputedStyle(node);

                if (
                    node.hidden ||
                    css.display === "none" ||
                    css.visibility === "hidden" ||
                    Number(css.opacity) === 0
                ) {
                    return false;
                }

                node = node.parentElement;
            }

            const rect = element.getBoundingClientRect();

            return (
                rect.width > 0 &&
                rect.height > 0 &&
                rect.bottom > 0 &&
                rect.top < window.innerHeight
            );
        }

        /* CART BAR CHECK */

        function isCartVisible() {

            const carts = document.querySelectorAll(`
                #foodnatiFloatingCart,
                .pinkCartBar
            `);

            return Array.from(carts).some(cart => {

                if (
                    cart.classList.contains("fn-dismissed") ||
                    cart.classList.contains("is-hidden")
                ) {
                    return false;
                }

                return isVisible(cart);

            });
        }

        /* HOME PAGE CHECK */

        function isHomePage() {

            const body = document.body;

            if (
                !body.classList.contains("mithai-location-confirmed") ||
                body.classList.contains("mithai-outside-area") ||
                body.classList.contains("foodnati-restaurant-detail-open")
            ) {
                return false;
            }

            const home = document.querySelector("#mithaiHomeTab");

            if (!isVisible(home)) {
                return false;
            }

            const otherPages = document.querySelectorAll(`
                #mithaiExploreTab,
                #mithaiRatingsTab,
                #mr-detail-screen,
                #fnClearCartDialog,
                iframe
            `);

            for (const page of otherPages) {

                if (isVisible(page)) {

                    const rect = page.getBoundingClientRect();

                    if (
                        rect.width >= window.innerWidth * 0.85 &&
                        rect.height >= window.innerHeight * 0.55
                    ) {
                        return false;
                    }

                    if (page.matches("#fnClearCartDialog")) {
                        return false;
                    }
                }
            }

            return true;
        }

        /* SCROLL CHECK */

        function isPageScrolled() {

            const scrollTop = Math.max(
                window.scrollY || 0,
                document.documentElement.scrollTop || 0,
                document.body.scrollTop || 0
            );

            return scrollTop > 15;
        }

        /* FULL SCREEN OVERLAY CHECK */

        function hasOpenOverlay() {

            const elements = document.body.children;

            for (const element of elements) {

                if (
                    element === sheet ||
                    element.tagName === "SCRIPT" ||
                    element.tagName === "STYLE" ||
                    element.tagName === "LINK"
                ) {
                    continue;
                }

                const css = getComputedStyle(element);

                if (css.position !== "fixed") {
                    continue;
                }

                if (!isVisible(element)) {
                    continue;
                }

                const rect = element.getBoundingClientRect();

                if (
                    rect.width >= window.innerWidth * 0.90 &&
                    rect.height >= window.innerHeight * 0.75
                ) {
                    return true;
                }
            }

            return false;
        }

        /* SHOW / HIDE SHEET */

        let lastVisible = false;

        function updateBenefitsSheet() {

            const shouldShow =
                isHomePage() &&
                !isCartVisible() &&
                !isPageScrolled() &&
                !hasOpenOverlay();

            if (shouldShow === lastVisible) {
                return;
            }

            lastVisible = shouldShow;

            sheet.classList.toggle(
                "fnBenefitsVisible",
                shouldShow
            );

            if (shouldShow) {
                adjustTextSize();
            }
        }

        /* SMOOTH UPDATE */

        let updatePending = false;

        function requestUpdate() {

            if (updatePending) return;

            updatePending = true;

            requestAnimationFrame(() => {

                updatePending = false;

                updateBenefitsSheet();

            });
        }

        /* WATCH EXISTING APP CHANGES */

        const observer = new MutationObserver(records => {

            const externalChange = records.some(record => {

                return !sheet.contains(record.target);

            });

            if (externalChange) {
                requestUpdate();
            }
        });

        observer.observe(document.body, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: [
                "class",
                "style",
                "hidden",
                "aria-hidden",
                "data-village"
            ]
        });

        /* SCROLL LISTENER */

        window.addEventListener(
            "scroll",
            requestUpdate,
            { passive: true }
        );

        document.addEventListener(
            "scroll",
            requestUpdate,
            { passive: true, capture: true }
        );

        /* SCREEN SIZE CHANGE */

        window.addEventListener("resize", () => {

            adjustTextSize();
            requestUpdate();

        });

        window.addEventListener("popstate", requestUpdate);
        window.addEventListener("hashchange", requestUpdate);
        window.addEventListener("pageshow", requestUpdate);

        document.addEventListener(
            "visibilitychange",
            requestUpdate
        );

        if (document.fonts) {
            document.fonts.ready.then(adjustTextSize);
        }

        if (typeof ResizeObserver !== "undefined") {

            const resizeObserver = new ResizeObserver(() => {
                adjustTextSize();
                requestUpdate();
            });

            resizeObserver.observe(sheet);
        }

        /* INITIAL LOAD */

        adjustTextSize();

        requestAnimationFrame(() => {
            requestAnimationFrame(requestUpdate);
        });

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initBenefitsSheet,
            { once: true }
        );

    } else {

        initBenefitsSheet();

    }

})();
