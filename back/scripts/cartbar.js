(function () {
    "use strict";

    function initCartBar() {

        if (document.getElementById("foodnatiCartBar")) return;

        const STORAGE_KEY = "foodnati_cart_v1";

        if (!document.querySelector('link[href*="font-awesome"]')) {
            const fa = document.createElement("link");
            fa.rel = "stylesheet";
            fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css";
            document.head.appendChild(fa);
        }

        const style = document.createElement("style");

        style.textContent = `
            #foodnatiCartBar {
                position: fixed;
                left: 50%;
                bottom: calc(20px + env(safe-area-inset-bottom, 0px));
                transform: translateX(-50%);
                width: 260px;
                max-width: calc(100% - 32px);
                height: 57px;
                box-sizing: border-box;
                z-index: 2147482500;

                display: flex;
                align-items: center;
                gap: 9px;
                padding: 6px 8px;

                background: #3bb47b;
                border: 1.5px solid #80d8ad;
                border-radius: 100px;
                box-shadow: 2px 3px 0 #282828;

                font-family: 'Nunito Sans', Arial, sans-serif;
                text-align: left;
                cursor: pointer;
                appearance: none;
                -webkit-appearance: none;
                -webkit-tap-highlight-color: transparent;
                transition: transform 0.15s ease, bottom .32s cubic-bezier(.22,.61,.36,1);
            }

            #foodnatiCartBar[hidden],
            #foodnatiCartSwitch[hidden] {
                display: none !important;
            }

            #foodnatiCartBar:active {
                transform: translateX(-50%) scale(0.97);
            }

            #foodnatiCartBar .fcb-image-wrap {
                position: relative;
                width: 42px;
                height: 42px;
                flex: 0 0 42px;
                border-radius: 50%;
                overflow: hidden;
                background: #d9f1e4;
            }

            #foodnatiCartBar .fcb-image {
                position: relative;
                width: 100%;
                height: 100%;
                border-radius: 50%;
                object-fit: cover;
                display: block;
                opacity: 0;
                transition: opacity .2s ease;
                margin: 0;
                padding: 0;
            }

            #foodnatiCartBar .fcb-image.ready {
                opacity: 1;
            }

            #foodnatiCartBar .fcb-image-wrap.loading {
                background: linear-gradient(
                    90deg,
                    #a5d8b9 25%,
                    #e1f7e9 50%,
                    #a5d8b9 75%
                );
                background-size: 200% 100%;
                animation: fcbShimmer 1.1s linear infinite;
            }

            @keyframes fcbShimmer {
                from { background-position: 200% 0; }
                to { background-position: 0% 0; }
            }

            #foodnatiCartBar .fcb-content {
                flex: 1;
                min-width: 0;
                display: flex;
                flex-direction: column;
                justify-content: center;
                gap: 2px;
                overflow: hidden;
            }

            #foodnatiCartBar .fcb-title {
                color: #ffffff;
                font-size: 17px;
                font-weight: 800;
                line-height: 1.2;
                white-space: nowrap;
                margin: 0;
                padding: 0;
            }

            #foodnatiCartBar .fcb-subtitle {
                display: block;
                width: 100%;
                min-width: 0;
                color: #ffffff;
                font-size: 11px;
                font-weight: 600;
                line-height: 1.4;
                white-space: nowrap !important;
                word-break: normal !important;
                overflow-wrap: normal !important;
                overflow: hidden;
                text-overflow: ellipsis;
                margin: 0;
                padding: 0;
            }

            #foodnatiCartBar .fcb-arrow {
                position: relative;
                width: 37px;
                height: 37px;
                min-width: 37px;
                flex: 0 0 37px;
                border-radius: 50%;
                background: #0ba45b;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 0 !important;
                margin: 0 !important;
                box-sizing: border-box;
            }

            #foodnatiCartBar .fcb-arrow i {
                position: absolute !important;
                top: 50% !important;
                left: 50% !important;
                transform: translate(-50%, -50%) !important;
                display: block !important;
                width: auto !important;
                height: auto !important;
                color: #ffffff;
                font-size: 16px;
                line-height: 1 !important;
                margin: 0 !important;
                padding: 0 !important;
                text-align: center;
            }

            #foodnatiCartBar .fcb-arrow i::before {
                display: block;
                line-height: 1;
                margin: 0;
                padding: 0;
            }


            #foodnatiFreeOffer {
                position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom, 0px));
                transform:translateX(-50%);width:320px;max-width:calc(100% - 28px);
                min-height:44px;box-sizing:border-box;z-index:2147482499;
                display:flex;align-items:center;gap:9px;padding:8px 12px;
                background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.08));
                backdrop-filter:blur(2px) saturate(115%);
                -webkit-backdrop-filter:blur(2px) saturate(115%);
                border:1.5px solid rgba(255,255,255,.65);
                border-radius:30px;box-shadow:0 6px 18px rgba(0,0,0,.12),inset 0 1px 2px rgba(255,255,255,.6),inset 0 -1px 2px rgba(255,255,255,.25);
                font-family:'Nunito Sans',Arial,sans-serif;color:#111111;
                transition:opacity .28s ease,transform .32s cubic-bezier(.22,.61,.36,1),visibility 0s;overflow:hidden;
                opacity:1;visibility:visible;
            }
            #foodnatiFreeOffer[hidden]{display:none!important}
            #foodnatiFreeOffer.fcb-slide-hidden{opacity:0;transform:translate(-50%,calc(100% + 24px + env(safe-area-inset-bottom,0px)));visibility:hidden;pointer-events:none;transition:opacity .28s ease,transform .32s cubic-bezier(.22,.61,.36,1),visibility 0s .32s}
            #foodnatiCartBar.fcb-offer-visible{bottom:calc(74px + env(safe-area-inset-bottom, 0px))}
            #foodnatiFreeOffer .fcb-offer-icon{width:30px;height:30px;flex:0 0 30px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#159d61;font-size:15px}
            #foodnatiFreeOffer .fcb-offer-icon:has(.fa-check){background:#2469e8;color:#ffffff}
            #foodnatiFreeOffer .fcb-offer-content{flex:1;min-width:0}
            #foodnatiFreeOffer .fcb-offer-text{font-size:12px;font-weight:800;line-height:1.3;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;width:100%;min-width:0}
            #foodnatiFreeOffer .fa-gift{animation:fcbGiftBounce 2.8s ease-in-out infinite;transform-origin:50% 85%}
            @keyframes fcbGiftBounce{0%,72%,100%{transform:translateY(0) rotate(0)}78%{transform:translateY(-3px) rotate(-8deg)}84%{transform:translateY(0) rotate(6deg)}90%{transform:translateY(-1px) rotate(0)}}
            #foodnatiFreeOffer .fcb-track{height:4px;border-radius:8px;background:#b8ddc7;margin-top:5px;overflow:hidden}
            #foodnatiFreeOffer .fcb-track[hidden]{display:none}
            #foodnatiFreeOffer .fcb-fill{height:100%;width:0;background:#19ad69;border-radius:8px;transition:width .3s ease}
            #foodnatiCartBar .fcb-ribbon{position:absolute;left:50%;top:50%;width:6px;height:13px;border-radius:2px;pointer-events:none;z-index:10;animation:fcbRibbon .8s ease-out both}
            @keyframes fcbRibbon{from{transform:translate(0,0) rotate(0);opacity:1}to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
            @media(prefers-reduced-motion:reduce){#foodnatiFreeOffer,#foodnatiFreeOffer *,#foodnatiCartBar .fcb-ribbon{animation:none!important;transition:none!important}}

            #foodnatiCartSwitch {
                position: fixed;
                inset: 0;
                z-index: 2147483647;
                background: rgba(0,0,0,.48);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                box-sizing: border-box;
                font-family: 'Nunito Sans', Arial, sans-serif;
                overscroll-behavior: contain;
            }

            #foodnatiCartSwitch .fcb-dialog {
                width: 280px;
                max-width: 100%;
                box-sizing: border-box;
                background: #ffffff;
                border-radius: 17px;
                padding: 23px 17px 17px;
                animation: fcbDialogIn .18s ease;
            }

            #foodnatiCartSwitch .fcb-message {
                color: #282828;
                font-size: 14px;
                font-weight: 800;
                text-align: center;
                line-height: 1.5;
                margin: 0 0 20px;
            }

            #foodnatiCartSwitch .fcb-actions {
                display: flex;
                gap: 10px;
                width: 100%;
            }

            #foodnatiCartSwitch button {
                flex: 1;
                height: 40px;
                border-radius: 9px;
                font-family: inherit;
                font-size: 14px;
                font-weight: 800;
                cursor: pointer;
                outline: none;
                appearance: none;
                -webkit-appearance: none;
                -webkit-tap-highlight-color: transparent;
            }

            #foodnatiCartSwitch .fcb-no {
                background: #ffffff;
                color: #282828;
                border: 1px solid #dddddd;
            }

            #foodnatiCartSwitch .fcb-yes {
                background: #0ba45b;
                color: #ffffff;
                border: 1px solid #0ba45b;
            }

            @keyframes fcbDialogIn {
                from {
                    opacity: 0;
                    transform: scale(.94);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }

            @media (prefers-reduced-motion: reduce) {
                #foodnatiCartBar,
                #foodnatiCartBar .fcb-image,
                #foodnatiCartSwitch .fcb-dialog {
                    animation: none;
                    transition: none;
                }
            }
        `;

        document.head.appendChild(style);

        const bar = document.createElement("button");

        bar.id = "foodnatiCartBar";
        bar.type = "button";
        bar.hidden = true;

        bar.innerHTML = `
            <div class="fcb-image-wrap">
                <img class="fcb-image" alt="">
            </div>

            <div class="fcb-content">
                <div class="fcb-title">View cart</div>
                <div class="fcb-subtitle"></div>
            </div>

            <div class="fcb-arrow">
                <i class="fa-solid fa-chevron-right"
                   aria-hidden="true"></i>
            </div>
        `;

        document.body.appendChild(bar);

        const popup = document.createElement("div");

        popup.id = "foodnatiCartSwitch";
        popup.hidden = true;

        popup.innerHTML = `
            <div class="fcb-dialog"
                 role="alertdialog"
                 aria-modal="true"
                 aria-labelledby="fcbSwitchMessage">

                <div class="fcb-message" id="fcbSwitchMessage">
                    Switch to a different restaurant?
                </div>

                <div class="fcb-actions">

                    <button type="button" class="fcb-no">
                        No
                    </button>

                    <button type="button" class="fcb-yes">
                        Yes
                    </button>

                </div>

            </div>
        `;

        document.body.appendChild(popup);

        const image = bar.querySelector(".fcb-image");
        const imageWrap = bar.querySelector(".fcb-image-wrap");
        const subtitle = bar.querySelector(".fcb-subtitle");
        const content = bar.querySelector(".fcb-content");

        const noButton = popup.querySelector(".fcb-no");
        const yesButton = popup.querySelector(".fcb-yes");

        let fitFrame = 0;
        let currentItems = 0;
        let currentImage = "";
        let imageTimer = null;
        let imageVersion = 0;
        let pendingSwitch = null;
        let previousFocus = null;
        let previousOverflow = "";

        let cart = {
            restaurant: null,
            items: []
        };


        const offer = document.createElement("div");
        offer.id = "foodnatiFreeOffer";
        offer.hidden = true;
        offer.classList.add("fcb-slide-hidden");
        offer.innerHTML = `<span class="fcb-offer-icon"><i class="fa-solid fa-gift"></i></span><div class="fcb-offer-content"><div class="fcb-offer-text" aria-live="polite"></div><div class="fcb-track"><div class="fcb-fill"></div></div></div>`;
        document.body.appendChild(offer);
        const offerText = offer.querySelector(".fcb-offer-text");
        const offerIcon = offer.querySelector("i");
        const track = offer.querySelector(".fcb-track");
        const fill = offer.querySelector(".fcb-fill");
        const FREE_DELIVERY_MINIMUM = 200;
        let unlocked = false, scrolling = false, scrollTimer, celebrationTimer;
        let offerAvailable = false;
        function syncOfferVisibility() {
            const visible = !bar.hidden && !scrolling && offerAvailable;
            if (offer.hidden) {
                if (!visible) return;
                offer.hidden = false;
                void offer.offsetWidth;
            }
            offer.classList.toggle("fcb-slide-hidden", !visible);
            bar.classList.toggle("fcb-offer-visible", visible);
            offer.setAttribute("aria-hidden", String(!visible));
            if (visible) scheduleOfferFit();
        }
        let offerFitFrame = 0;
        function fitOfferText() {
            if (offer.hidden || !offerText.clientWidth) return;
            let size = 12;
            offerText.style.fontSize = size + "px";
            while (offerText.scrollWidth > offerText.clientWidth && size > 8) {
                size -= .25;
                offerText.style.fontSize = size + "px";
            }
        }
        function scheduleOfferFit() {
            cancelAnimationFrame(offerFitFrame);
            offerFitFrame = requestAnimationFrame(fitOfferText);
        }
        window.addEventListener("resize", scheduleOfferFit);
        document.fonts?.ready?.then(scheduleOfferFit);
        function updateOffer() {
            offerAvailable = cart.items.length > 0 && cart.items.every(item => item.price != null && Number.isFinite(Number(item.price)) && Number(item.price) >= 0);
            const total = cart.items.reduce((sum,item) => sum + Math.round(Number(item.price || 0)*100)*item.quantity,0)/100;
            const remaining = Math.max(0, Math.round((FREE_DELIVERY_MINIMUM-total)*100)/100);
            const next = offerAvailable && remaining === 0;
            fill.style.width = Math.min(100, total/FREE_DELIVERY_MINIMUM*100)+"%";
            syncOfferVisibility();
            if (next !== unlocked || !next) {
                clearTimeout(celebrationTimer);
                bar.querySelectorAll(".fcb-ribbon").forEach(el=>el.remove());
                track.hidden = next;
                offerIcon.className = next ? "fa-solid fa-check" : "fa-solid fa-gift";
                if (next && !bar.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                    offerText.textContent = "Unlocked FREE Delivery!";
                    const colors = ["#ffbd29","#f26a99","#21b86b","#6d8cff"];
                    for(let i=0;i<24;i++) {
                        const ribbon = document.createElement("span");
                        ribbon.className="fcb-ribbon";
                        ribbon.style.background=colors[i%4];
                        ribbon.style.setProperty("--x", (Math.cos(i*2.4)*(55+i*6))+"px");
                        ribbon.style.setProperty("--y", (Math.sin(i*2.4)*95)+"px");
                        ribbon.style.setProperty("--r", (i*53)+"deg");
                        bar.appendChild(ribbon);
                    }
                    celebrationTimer=setTimeout(()=>{
                        bar.querySelectorAll(".fcb-ribbon").forEach(el=>el.remove());
                        if(unlocked) offerText.textContent="Unlocked FREE Delivery!";
                    },800);
                } else {
                    offerText.textContent = next ? "Unlocked FREE Delivery!" : `₹${remaining.toLocaleString("en-IN")} away from FREE delivery`;
                }
            }
            unlocked = next;
            scheduleOfferFit();
        }
        document.addEventListener("scroll", event => {
            if (event.target instanceof Element && event.target.scrollHeight <= event.target.clientHeight + 1) return;
            scrolling = true;
            syncOfferVisibility();
            clearTimeout(scrollTimer);
            scrollTimer=setTimeout(()=>{scrolling=false;syncOfferVisibility();},450);
        }, {capture:true,passive:true});

        function haptic() {
            try {
                window.foodnatiHapticBridge?.tap?.();
            } catch {}
        }

        function validId(value) {

            const id = Number(value);

            return Number.isSafeInteger(id) && id > 0
                ? id
                : null;
        }

        function imageURL(value) {

            if (!value) return "";

            if (Array.isArray(value)) {
                return imageURL(value[0]);
            }

            if (typeof value === "object") {
                return imageURL(
                    value.current ||
                    value.url ||
                    value.image_url ||
                    ""
                );
            }

            const text = String(value).trim();

            if (
                text.startsWith("[") ||
                text.startsWith("{") ||
                text.startsWith('"')
            ) {
                try {
                    return imageURL(JSON.parse(text));
                } catch {
                    return "";
                }
            }

            return text;
        }

        function shortRestaurantName(name) {

            return String(name || "")
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .join(" ");
        }

        function fitSubtitle() {

            if (bar.hidden) return;

            let size = 11;

            subtitle.style.fontSize = size + "px";

            while (
                subtitle.scrollWidth > subtitle.clientWidth &&
                size > 8
            ) {
                size -= .25;
                subtitle.style.fontSize = size + "px";
            }
        }

        function scheduleFit() {

            cancelAnimationFrame(fitFrame);

            fitFrame = requestAnimationFrame(
                fitSubtitle
            );
        }

        function setRestaurantImage(value) {

            const url = imageURL(value);

            if (url === currentImage) return;

            currentImage = url;

            const version = ++imageVersion;

            clearTimeout(imageTimer);

            image.classList.remove("ready");
            imageWrap.classList.remove("loading");
            image.removeAttribute("src");

            if (!url) return;

            imageWrap.classList.add("loading");

            const loader = new Image();

            function finish(success) {

                if (version !== imageVersion) return;

                clearTimeout(imageTimer);

                imageWrap.classList.remove("loading");

                if (success) {
                    image.src = url;
                    image.classList.add("ready");
                }
            }

            loader.onload = () => finish(true);
            loader.onerror = () => finish(false);

            imageTimer = setTimeout(
                () => finish(false),
                10000
            );

            loader.src = url;
        }

        function updateCartBar(data = {}) {

            const items = Number(data.items);

            currentItems = Number.isFinite(items)
                ? Math.max(0, Math.floor(items))
                : 0;

            const fullName = String(
                data.restaurantName || ""
            ).trim();

            const shortName = shortRestaurantName(
                fullName
            );

            const itemText = currentItems +
                (currentItems === 1 ? " item" : " items");

            subtitle.textContent = shortName
                ? itemText + " · " + shortName
                : itemText;

            setRestaurantImage(data.restaurantImage);

            bar.hidden = currentItems === 0;
            updateOffer();

            bar.setAttribute(
                "aria-label",
                `View cart, ${itemText}, ${fullName}`
            );

            scheduleFit();
        }

        function saveCart() {

            try {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(cart)
                );
            } catch {}
        }

        function restoreCart() {

            try {

                const saved = JSON.parse(
                    localStorage.getItem(STORAGE_KEY) || "null"
                );

                if (
                    !saved ||
                    !saved.restaurant ||
                    !Array.isArray(saved.items)
                ) return;

                const restaurantId = validId(
                    saved.restaurant.id
                );

                if (!restaurantId) return;

                const items = new Map();

                saved.items.forEach(item => {

                    const id = validId(item.product_id);
                    const quantity = Number(item.quantity);

                    if (
                        !id ||
                        !Number.isSafeInteger(quantity) ||
                        quantity <= 0 ||
                        Number(item.restaurant_id) !== restaurantId
                    ) return;

                    items.set(id, {
                        ...item,
                        product_id: id,
                        restaurant_id: restaurantId,
                        quantity
                    });
                });

                if (!items.size) return;

                cart = {
                    restaurant: {
                        id: restaurantId,
                        name: String(saved.restaurant.name || ""),
                        image: imageURL(saved.restaurant.image)
                    },
                    items: Array.from(items.values())
                };

            } catch {}
        }

        function getTotalItems() {

            return cart.items.reduce(
                (total, item) => total + item.quantity,
                0
            );
        }

        function getCart() {

            return JSON.parse(JSON.stringify(cart));
        }

        function refreshBar() {

            updateCartBar({
                items: getTotalItems(),
                restaurantName: cart.restaurant?.name || "",
                restaurantImage: cart.restaurant?.image || ""
            });
        }

        function publishCart() {

            saveCart();
            refreshBar();

            document.dispatchEvent(
                new CustomEvent("foodnati:cartchange", {
                    detail: getCart()
                })
            );
        }

        function getQuantity(productId, restaurantId) {

            const pid = validId(productId);
            const rid = validId(restaurantId);

            if (
                !pid ||
                !rid ||
                cart.restaurant?.id !== rid
            ) return 0;

            const item = cart.items.find(
                item => item.product_id === pid
            );

            return item?.quantity || 0;
        }

        function normalizeProduct(product) {

            const productId = validId(
                product.product_id ?? product.id
            );

            const restaurantId = validId(
                product.restaurant_id
            );

            if (!productId || !restaurantId) return null;

            const price = Number(
                product.foodnati_price ?? product.price
            );

            return {
                product_id: productId,
                restaurant_id: restaurantId,

                restaurant_name: String(
                    product.restaurant_name || ""
                ),

                restaurant_image: imageURL(
                    product.restaurant_image
                ),

                product_name: String(
                    product.product_name || product.name || ""
                ),

                product_image: imageURL(
                    product.image1 || product.product_image
                ),

                price: Number.isFinite(price) && price >= 0
                    ? price
                    : null,

                veg_or_nonveg: product.veg_or_nonveg || ""
            };
        }

        function applyQuantity(product, quantity) {

            if (quantity > 0 && !cart.restaurant) {

                cart.restaurant = {
                    id: product.restaurant_id,
                    name: product.restaurant_name,
                    image: product.restaurant_image
                };
            }

            if (
                cart.restaurant?.id !== product.restaurant_id
            ) return false;

            if (product.restaurant_name) {
                cart.restaurant.name = product.restaurant_name;
            }

            if (product.restaurant_image) {
                cart.restaurant.image = product.restaurant_image;
            }

            const index = cart.items.findIndex(
                item => item.product_id === product.product_id
            );

            if (quantity === 0) {

                if (index !== -1) {
                    cart.items.splice(index, 1);
                }

            } else if (index !== -1) {

                cart.items[index].quantity = quantity;

            } else {

                cart.items.push({
                    ...product,
                    quantity
                });
            }

            if (!cart.items.length) {
                cart.restaurant = null;
            }

            publishCart();

            return true;
        }

        function openSwitchPopup(product, quantity) {

            if (pendingSwitch) {
                return Promise.resolve(false);
            }

            previousFocus = document.activeElement;
            previousOverflow = document.body.style.overflow;

            document.body.style.overflow = "hidden";

            popup.hidden = false;

            noButton.focus();

            return new Promise(resolve => {

                pendingSwitch = {
                    product,
                    quantity,
                    resolve
                };
            });
        }

        function closeSwitchPopup() {

            popup.hidden = true;

            document.body.style.overflow =
                previousOverflow;

            if (previousFocus?.isConnected) {
                previousFocus.focus({
                    preventScroll: true
                });
            }

            previousFocus = null;
        }

        function finishSwitch(accepted) {

            if (!pendingSwitch) return;

            const request = pendingSwitch;

            pendingSwitch = null;

            closeSwitchPopup();

            haptic();

            if (!accepted) {

                request.resolve(false);

                return;
            }

            cart = {
                restaurant: null,
                items: []
            };

            const success = applyQuantity(
                request.product,
                request.quantity
            );

            request.resolve(success);
        }

        noButton.addEventListener("click", () => {
            finishSwitch(false);
        });

        yesButton.addEventListener("click", () => {
            finishSwitch(true);
        });

        popup.addEventListener("click", event => {

            if (event.target === popup) {
                finishSwitch(false);
            }
        });

        popup.addEventListener("keydown", event => {

            if (event.key === "Escape") {

                event.preventDefault();
                event.stopPropagation();

                finishSwitch(false);
            }

            if (event.key === "Tab") {

                event.preventDefault();

                if (document.activeElement === noButton) {
                    yesButton.focus();
                } else {
                    noButton.focus();
                }
            }
        });

        async function setQuantity(
            productId,
            restaurantId,
            quantity,
            productData = {}
        ) {

            if (pendingSwitch) return false;

            const qty = Number(quantity);

            if (
                !Number.isSafeInteger(qty) ||
                qty < 0
            ) return false;

            const product = normalizeProduct({
                ...productData,
                product_id: productId,
                restaurant_id: restaurantId
            });

            if (!product) return false;

            if (qty === 0) {

                if (
                    cart.restaurant?.id !== product.restaurant_id
                ) return false;

                return applyQuantity(product, 0);
            }

            const existingQuantity = getQuantity(
                product.product_id,
                product.restaurant_id
            );

            if (qty > existingQuantity) {

                const storeStatus = String(
                    productData.store_status || ""
                ).trim().toLowerCase();

                const stockStatus = String(
                    productData.stock_status || ""
                ).trim().toLowerCase();

                if (storeStatus && storeStatus !== "open") {
                    return false;
                }

                if (stockStatus && stockStatus !== "on") {
                    return false;
                }
            }

            if (
                cart.restaurant &&
                cart.restaurant.id !== product.restaurant_id
            ) {

                return openSwitchPopup(
                    product,
                    qty
                );
            }

            return applyQuantity(product, qty);
        }

        async function addItem(product) {

            const normalized = normalizeProduct(product);

            if (!normalized) return false;

            const oldQuantity = getQuantity(
                normalized.product_id,
                normalized.restaurant_id
            );

            return setQuantity(
                normalized.product_id,
                normalized.restaurant_id,
                oldQuantity + 1,
                product
            );
        }

        async function removeItem(productId, restaurantId) {

            const oldQuantity = getQuantity(
                productId,
                restaurantId
            );

            if (!oldQuantity) return false;

            return setQuantity(
                productId,
                restaurantId,
                oldQuantity - 1
            );
        }

        function clearCart() {

            if (pendingSwitch) {
                finishSwitch(false);
            }

            cart = {
                restaurant: null,
                items: []
            };

            publishCart();
        }

        bar.addEventListener("click", function () {

            haptic();

            document.dispatchEvent(
                new CustomEvent("foodnati:opencart", {
                    detail: getCart()
                })
            );
        });

        window.addEventListener(
            "resize",
            scheduleFit
        );

        if (typeof ResizeObserver !== "undefined") {

            const observer = new ResizeObserver(
                scheduleFit
            );

            observer.observe(content);
        }

        if (document.fonts?.ready) {
            document.fonts.ready.then(scheduleFit);
        }

        window.foodnatiCart = {

            addItem,
            removeItem,
            setQuantity,
            getQuantity,
            getTotalItems,
            getCart,
            clearCart,

            getRestaurant() {

                return cart.restaurant
                    ? { ...cart.restaurant }
                    : null;
            },

            getItems() {

                return getCart().items;
            }
        };

        window.foodnatiCartBar = {

            update: updateCartBar,

            hide() {
                bar.hidden = true;
                syncOfferVisibility();
            },

            show() {
                refreshBar();
            }
        };

        restoreCart();

        refreshBar();

        document.dispatchEvent(
            new CustomEvent("foodnati:cartready", {
                detail: getCart()
            })
        );
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initCartBar,
            { once: true }
        );

    } else {

        initCartBar();
    }

})();