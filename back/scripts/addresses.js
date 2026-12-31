(function () {
    "use strict";

    if (document.getElementById("foodnatiSavedAddressPage")) return;

    const ios = window.webkit?.messageHandlers?.foodnatiSavedAddresses;

    const android =
        window.FoodnatiAndroid ||
        window.MithaiAndroid ||
        window.AndroidBridge ||
        window.Android;

    const isAndroidLayout = String(window.foodnatiPlatform || "").toLowerCase() === "android" || /Android/i.test(navigator.userAgent) || !!android;

    const style = document.createElement("style");

    style.textContent = `
        #foodnatiSavedAddressPage,
        #foodnatiSavedAddressPage * {
            box-sizing: border-box;
        }

        #foodnatiSavedAddressPage {
            position: fixed;
            inset: 0;
            z-index: 2147483005;
            background: #ffffff;
            color: #222222;
            font-family: Arial, sans-serif;
            display: flex;
            flex-direction: column;
            transform: translateX(100%);
            visibility: hidden;
            transition: transform .3s cubic-bezier(.22,1,.36,1),
                        visibility .3s;
        }

        #foodnatiSavedAddressPage.is-open {
            transform: translateX(0);
            visibility: visible;
        }

        .fsa-safe {
            height: ${isAndroidLayout ? "27px" : "calc(56px + env(safe-area-inset-top, 0px))"};
            flex-shrink: 0;
        }

        .fsa-header {
            height: 58px;
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 0 18px;
            border-bottom: 1px solid #eeeeee;
            flex-shrink: 0;
        }

        ${isAndroidLayout ? "#foodnatiSavedAddressPage .fsa-back, #foodnatiSavedAddressPage .fsa-title { transform: translateY(4px); }" : ""}

        .fsa-back {
            width: 26px;
            height: 36px;
            border: none;
            background: transparent;
            color: #222222;
            font-size: 21px;
            padding: 0;
        }

        .fsa-title {
            font-size: 17px;
            font-weight: 600;
        }

        .fsa-content {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding: 16px;
            scrollbar-width: none;
        }

        .fsa-content::-webkit-scrollbar {
            display: none;
        }

        .fsa-swipe {
            position: relative;
            overflow: hidden;
            border-radius: 10px;
            margin-bottom: 13px;
            background: #e53935;
        }

        .fsa-delete {
            position: absolute;
            right: 0;
            top: 0;
            bottom: 0;
            width: 80px;
            border: none;
            background: #e53935;
            color: #ffffff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 7px;
            font-size: 11px;
        }

        .fsa-delete i {
            font-size: 19px;
        }

        .fsa-card {
            position: relative;
            z-index: 1;
            display: flex;
            align-items: flex-start;
            gap: 13px;
            padding: 17px 14px;
            background: #ffffff;
            border: 1px solid #e5e5e5;
            border-radius: 10px;
            transition: transform .22s ease;
            touch-action: pan-y;
            cursor: pointer;
            user-select: none;
        }

        .fsa-swipe.is-swiped .fsa-card {
            transform: translateX(-80px);
        }

        .fsa-icon {
            width: 38px;
            height: 38px;
            display: grid;
            place-items: center;
            border-radius: 9px;
            flex-shrink: 0;
            font-size: 17px;
        }

        .fsa-icon.home {
            background: #e9f7ed;
            color: #169447;
        }

        .fsa-icon.office {
            background: #eaf2ff;
            color: #2878e5;
        }

        .fsa-icon.other {
            background: #fff3df;
            color: #e99a19;
        }

        .fsa-details {
            flex: 1;
            min-width: 0;
        }

        .fsa-name {
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 7px;
        }

        .fsa-address {
            font-size: 12px;
            line-height: 1.65;
            color: #666666;
            overflow-wrap: anywhere;
        }

        .fsa-receiver {
            display: flex;
            align-items: center;
            gap: 7px;
            margin-top: 9px;
            font-size: 12px;
            color: #555555;
            line-height: 1.6;
        }

        .fsa-receiver[hidden] {
            display: none;
        }

        .fsa-receiver i {
            color: #2878e5;
            font-size: 11px;
        }

        .fsa-arrow {
            align-self: center;
            font-size: 12px;
            color: #999999;
        }

        .fsa-bottom {
            flex-shrink: 0;
            padding: 12px 16px;
            padding-bottom: calc(
                16px + env(safe-area-inset-bottom, 0px)
            );
            background: #ffffff;
            border-top: 1px solid #eeeeee;
        }

        .fsa-add {
            width: 100%;
            height: 50px;
            border: none;
            border-radius: 9px;
            background: #222222;
            color: #ffffff;
            font-size: 14px;
            font-weight: 600;
        }

        .fsa-loader {
            width: 24px;
            height: 24px;
            border: 2px solid #e5e5e5;
            border-top-color: #222222;
            border-radius: 50%;
            margin: 25px auto;
            animation: fsaSpin .65s linear infinite;
        }

        .fsa-error {
            text-align: center;
            color: #777777;
            font-size: 13px;
            padding: 20px 0;
        }

        @keyframes fsaSpin {
            to { transform: rotate(360deg); }
        }

        #foodnatiSavedAddressPage button {
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
        }

        @media (prefers-reduced-motion: reduce) {
            #foodnatiSavedAddressPage,
            .fsa-card {
                transition: none;
            }
        }
    `;

    document.head.appendChild(style);

    const page = document.createElement("div");

    page.id = "foodnatiSavedAddressPage";

    page.innerHTML = `
        <div class="fsa-safe"></div>

        <div class="fsa-header">

            <button type="button"
                    class="fsa-back"
                    aria-label="Go back">

                <i class="fa-solid fa-arrow-left"></i>

            </button>

            <div class="fsa-title">
                Saved Addresses
            </div>

        </div>

        <div class="fsa-content">

            <div id="foodnatiSavedAddressList"></div>

        </div>

        <div class="fsa-bottom">

            <button type="button"
                    class="fsa-add">

                Add Address

            </button>

        </div>
    `;

    document.body.appendChild(page);

    const list = page.querySelector(
        "#foodnatiSavedAddressList"
    );

    let previousOverflow = "";
    let openedSwipe = null;
    let loadTimer = null;
    let busy = false;

    function closeSwipe() {

        if (!openedSwipe) return;

        openedSwipe.classList.remove("is-swiped");

        openedSwipe = null;

    }

    function showError() {

        clearTimeout(loadTimer);

        busy = false;

        list.replaceChildren();

        const error = document.createElement("div");

        error.className = "fsa-error";

        error.textContent =
            "Unable to load saved addresses.";

        list.appendChild(error);

    }

    function applyAddress(address, index) {

        if (busy) return;

        closeSwipe();

        busy = true;

        clearTimeout(loadTimer);

        loadTimer = setTimeout(showError, 5000);

        try {

            if (
                typeof ios?.postMessage === "function" &&
                address.id
            ) {

                ios.postMessage({
                    action: "apply",
                    id: String(address.id)
                });

                return;

            }

            if (
                typeof android?.applyWebsiteSavedAddress
                    === "function"
            ) {

                android.applyWebsiteSavedAddress(
                    index,
                    JSON.stringify(address)
                );

                return;

            }

        } catch (_) {}

        showError();

    }

    function deleteAddress(address, index) {

        if (busy) return;

        closeSwipe();

        busy = true;

        clearTimeout(loadTimer);

        loadTimer = setTimeout(showError, 5000);

        try {

            if (
                typeof ios?.postMessage === "function" &&
                address.id
            ) {

                ios.postMessage({
                    action: "delete",
                    id: String(address.id)
                });

                return;

            }

            if (
                typeof android?.deleteWebsiteSavedAddress
                    === "function"
            ) {

                android.deleteWebsiteSavedAddress(
                    index,
                    JSON.stringify(address)
                );

                return;

            }

        } catch (_) {}

        showError();

    }

    function attachSwipe(wrapper, card, address, index) {

        let startX = 0;
        let startY = 0;
        let dragging = false;
        let moved = false;
        let offset = 0;
        let initialOffset = 0;
        let suppressClickUntil = 0;

        card.addEventListener("touchstart", function (e) {

            if (busy || e.touches.length !== 1) return;

            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;

            dragging = true;
            moved = false;

            initialOffset =
                wrapper.classList.contains("is-swiped")
                    ? -80
                    : 0;

            offset = initialOffset;

            if (openedSwipe && openedSwipe !== wrapper) {

                closeSwipe();

            }

        }, { passive: true });

        card.addEventListener("touchmove", function (e) {

            if (!dragging || e.touches.length !== 1) return;

            const dx = e.touches[0].clientX - startX;
            const dy = e.touches[0].clientY - startY;

            if (!moved) {

                if (
                    Math.abs(dy) > 8 &&
                    Math.abs(dy) > Math.abs(dx)
                ) {

                    dragging = false;

                    return;

                }

                if (Math.abs(dx) < 8) return;

                moved = true;

            }

            if (e.cancelable) e.preventDefault();

            offset = Math.max(
                -80,
                Math.min(0, initialOffset + dx)
            );

            card.style.transition = "none";

            card.style.transform =
                `translateX(${offset}px)`;

        }, { passive: false });

        card.addEventListener("touchend", function () {

            if (!dragging) return;

            dragging = false;

            if (!moved) return;

            suppressClickUntil = Date.now() + 350;

            card.style.transition = "";
            card.style.transform = "";

            if (offset < -35) {

                closeSwipe();

                wrapper.classList.add("is-swiped");

                openedSwipe = wrapper;

            } else {

                wrapper.classList.remove("is-swiped");

                if (openedSwipe === wrapper) {

                    openedSwipe = null;

                }

            }

        }, { passive: true });

        card.addEventListener("touchcancel", function () {

            dragging = false;
            moved = false;

            card.style.transition = "";
            card.style.transform = "";

        }, { passive: true });

        card.addEventListener("click", function () {

            if (Date.now() < suppressClickUntil) return;

            if (wrapper.classList.contains("is-swiped")) {

                closeSwipe();

                return;

            }

            applyAddress(address, index);

        });

        card.addEventListener("keydown", function (e) {

            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();

                applyAddress(address, index);

            }

        });

        wrapper.querySelector(".fsa-delete")
            .addEventListener("click", function (e) {

                e.stopPropagation();

                deleteAddress(address, index);

            });

    }

    function renderAddresses(items) {

        clearTimeout(loadTimer);

        busy = false;

        closeSwipe();

        if (!page.classList.contains("is-open")) return;

        if (typeof items === "string") {

            try {

                items = JSON.parse(items);

            } catch (_) {

                showError();

                return;

            }

        }

        if (!Array.isArray(items)) {

            showError();

            return;

        }

        list.replaceChildren();

        items.forEach(function (address, index) {

            if (!address || typeof address !== "object") return;

            const type = String(
                address.recipientType ||
                address.type ||
                "Saved Address"
            );

            const iconType =
                type.toLowerCase() === "home"
                    ? "home"
                    : type.toLowerCase() === "office"
                        ? "office"
                        : "other";

            const icon =
                iconType === "home"
                    ? "fa-house"
                    : iconType === "office"
                        ? "fa-briefcase"
                        : "fa-location-dot";

            const fullAddress =
                address.fullAddress ||
                [
                    address.doorNumber,
                    address.buildingName,
                    address.roomNumber
                        ? "Room " + address.roomNumber
                        : "",
                    address.street,
                    address.city,
                    address.mapAddress || address.address
                ].filter(Boolean).join(", ");

            const wrapper = document.createElement("div");

            wrapper.className = "fsa-swipe";

            wrapper.innerHTML = `
                <button type="button"
                        class="fsa-delete"
                        aria-label="Delete address">

                    <i class="fa-solid fa-trash-can"></i>

                    Delete

                </button>

                <div class="fsa-card"
                     role="button"
                     tabindex="0">

                    <div class="fsa-icon ${iconType}">

                        <i class="fa-solid ${icon}"></i>

                    </div>

                    <div class="fsa-details">

                        <div class="fsa-name"></div>

                        <div class="fsa-address"></div>

                        <div class="fsa-receiver">

                            <i class="fa-solid fa-user"></i>

                            <span></span>

                        </div>

                    </div>

                    <div class="fsa-arrow">

                        <i class="fa-solid fa-chevron-right"></i>

                    </div>

                </div>
            `;

            const card = wrapper.querySelector(".fsa-card");

            card.querySelector(".fsa-name").textContent =
                type;

            card.querySelector(".fsa-address").textContent =
                fullAddress;

            const receiver =
                card.querySelector(".fsa-receiver");

            const receiverText = [
                address.recipientName,
                address.mobile
            ].filter(Boolean).join(" · ");

            receiver.querySelector("span").textContent =
                receiverText;

            receiver.hidden = !receiverText;

            attachSwipe(wrapper, card, address, index);

            list.appendChild(wrapper);

        });

    }

    window.foodnatiReceiveSavedAddresses =
        renderAddresses;

    function loadSavedAddresses(showLoader = true) {

        clearTimeout(loadTimer);

        if (showLoader) {

            list.innerHTML =
                '<div class="fsa-loader"></div>';

        }

        loadTimer = setTimeout(showError, 5000);

        try {

            if (typeof ios?.postMessage === "function") {

                ios.postMessage("get");

                return;

            }

            if (
                typeof android?.getWebsiteSavedAddresses
                    === "function" &&
                typeof android?.applyWebsiteSavedAddress
                    === "function" &&
                typeof android?.deleteWebsiteSavedAddress
                    === "function"
            ) {

                android.getWebsiteSavedAddresses();

                return;

            }

        } catch (_) {}

        showError();

    }

    function openAddAddress() {

        if (busy) return;

        closeSwipe();

        try {

            if (
                typeof android?.addNewAddress === "function"
            ) {

                android.addNewAddress();

                return;

            }

            window.changeLocation?.();

        } catch (_) {}

    }

    function openSavedAddresses() {

        if (page.classList.contains("is-open")) return;

        if (
            android &&
            (
                typeof android.getWebsiteSavedAddresses !== "function" ||
                typeof android.applyWebsiteSavedAddress !== "function" ||
                typeof android.deleteWebsiteSavedAddress !== "function"
            )
        ) {

            window.changeLocation?.();

            return;

        }

        previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        busy = false;

        page.classList.add("is-open");

        loadSavedAddresses();

    }

    function closeSavedAddresses() {

        if (!page.classList.contains("is-open")) return;

        clearTimeout(loadTimer);

        closeSwipe();

        busy = false;

        page.classList.remove("is-open");

        document.body.style.overflow = previousOverflow;

        list.replaceChildren();

    }

    window.foodnatiSavedAddressApplied = function () {

        if (!page.classList.contains("is-open")) return;

        clearTimeout(loadTimer);

        busy = false;

        closeSavedAddresses();

        if (typeof window.closeMithaiProfile === "function") {

            window.closeMithaiProfile();

        } else {

            window.closeFoodnatiProfile?.();

        }

    };

    function refreshIfOpen() {

        if (
            page.classList.contains("is-open") &&
            !busy
        ) {

            loadSavedAddresses(false);

        }

    }

    page.querySelector(".fsa-back")
        .addEventListener("click", closeSavedAddresses);

    page.querySelector(".fsa-add")
        .addEventListener("click", openAddAddress);

    document.addEventListener(
        "foodnati:profile:addresses",
        openSavedAddresses
    );

    window.addEventListener(
        "foodnati:locationchange",
        refreshIfOpen
    );

    window.addEventListener(
        "focus",
        refreshIfOpen
    );

    document.addEventListener(
        "visibilitychange",
        function () {

            if (!document.hidden) {

                refreshIfOpen();

            }

        }
    );

    window.openFoodnatiSavedAddresses =
        openSavedAddresses;

    window.closeFoodnatiSavedAddresses =
        closeSavedAddresses;

})();
