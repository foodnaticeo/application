(async function () {
    "use strict";

    // Reuse the existing products.js bottom sheet, without creating another popup.
    if (!window.openFoodnatiSharedProduct) {
        let active = null, shown = -1, timer, busy = false;
        const popup = () => document.getElementById('foodnatiProductPopup');
        function sync(animate = true) {
            const p = popup();
            if (!active || !p?.classList.contains('is-open')) return;
            const box = p.querySelector('.foodnati-add-btn');
            const available = active.available();
            box.setAttribute('aria-disabled', String(!available));
            box.querySelectorAll('button').forEach(b => b.disabled = !available);
            const next = Number(window.foodnatiCart?.getQuantity(active.item.id, active.item.restaurant_id) || 0);
            if (shown === next) return;
            const old = shown; shown = next; clearTimeout(timer);
            box.querySelector('.foodnati-qty-add').hidden = next > 0;
            box.querySelector('.foodnati-qty-control').hidden = next === 0;
            const number = box.querySelector('.foodnati-qty-number');
            number.replaceChildren();
            if (!next) return;
            const incoming = document.createElement('span'); incoming.textContent = next;
            if (animate && old > 0) {
                const outgoing = document.createElement('span'); outgoing.textContent = old;
                const dir = next > old ? 'up' : 'down';
                outgoing.className = 'foodnati-qty-out-' + dir;
                incoming.className = 'foodnati-qty-in-' + dir;
                number.append(outgoing, incoming);
                timer = setTimeout(() => { outgoing.remove(); incoming.className = ''; }, 180);
            } else number.append(incoming);
        }
        function close() {
            if (!active) return;
            active = null; clearTimeout(timer);
            const p = popup();
            if (p) { p.style.removeProperty('z-index'); p.querySelector('.foodnati-popup-backdrop').click(); }
        }
        window.openFoodnatiSharedProduct = (item, available) => {
            const p = popup(); if (!p) return;
            close(); p.querySelector('.foodnati-popup-backdrop').click();
            active = {item, available}; shown = -1;
            const image = p.querySelector('.foodnati-popup-image'), wrap = image.parentElement;
            image.onload = image.onerror = null;
            image.classList.remove('is-ready'); wrap.classList.remove('is-loading');
            image.alt = item.product_name || '';
            if (item.image1) {
                wrap.classList.add('is-loading');
                image.onload = () => { wrap.classList.remove('is-loading'); image.classList.add('is-ready'); };
                image.onerror = () => wrap.classList.remove('is-loading');
                image.src = item.image1;
                if (image.complete && image.naturalWidth) image.onload();
            } else image.removeAttribute('src');
            p.querySelector('.foodnati-popup-name').textContent = item.product_name || '';
            p.querySelector('.foodnati-popup-restaurant').textContent = item.restaurant_name || '';
            p.querySelector('.foodnati-popup-price').textContent = Number(item.foodnati_price) > 0 ? '₹' + Number(Number(item.foodnati_price).toFixed(2)) : 'Price unavailable';
            const meta = p.querySelector('.foodnati-popup-meta'); meta.replaceChildren();
            const type = String(item.veg_or_nonveg || '').toLowerCase().replace(/[\s_-]/g,'');
            const veg = ['yes','veg','vegetarian'].includes(type), nonveg = ['no','nonveg','nonvegetarian'].includes(type);
            if (veg || nonveg) { const icon = document.createElement('span'); icon.className = veg ? 'foodnati-popup-veg' : 'foodnati-popup-nonveg'; meta.append(icon, document.createTextNode(veg ? 'Veg' : 'Non-Veg')); }
            const net = p.querySelector('.foodnati-popup-net'); net.hidden = !String(item.quantity ?? '').trim(); net.querySelector('strong').textContent = item.quantity ?? '';
            p.style.zIndex = '2147483646';
            p.classList.add('is-open'); document.body.classList.add('foodnatiProductPopupOpen'); sync(false);
        };
        document.addEventListener('click', async e => {
            const p = popup(); if (!active || !p?.contains(e.target)) return;
            if (e.target.closest('.foodnati-popup-close,.foodnati-popup-backdrop')) { active = null; clearTimeout(timer); p.style.removeProperty('z-index'); return; }
            const button = e.target.closest('.foodnati-add-btn button'); if (!button) return;
            e.stopImmediatePropagation();
            if (busy || !active.available() || !window.foodnatiCart) return;
            const item = active.item, old = Number(window.foodnatiCart.getQuantity(item.id,item.restaurant_id)||0);
            const next = Math.max(0,Math.min(99,old + (button.classList.contains('foodnati-qty-minus') ? -1 : 1)));
            if (next === old) return;
            busy = true;
            try { window.foodnatiHapticBridge?.tap?.(); await window.foodnatiCart.setQuantity(item.id,item.restaurant_id,next,item); }
            finally { busy = false; sync(); }
        }, true);
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && active) close(); }, true);
        document.addEventListener('foodnati:cartchange', () => sync());
        document.addEventListener('foodnati:cartready', () => sync(false));
        // Main products.js may close the shared sheet on location/category changes.
        new MutationObserver(() => { const p = popup(); if (active && p && !p.classList.contains('is-open')) { active = null; p.style.removeProperty('z-index'); } }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
    }

    const root = document.getElementById("foodnatiRestaurants");

    const db = window.supabaseClient ||
               window.mithaiSupabase;

    if (!root || !db) return;

    // Add future delivery cities here
    const CITY_IDS = {
        tanuku: 1
    };

    // Enable only if restaurant_rating contains Google ratings
    const GOOGLE_RATINGS_VERIFIED = true;

    const closedProductStyle = document.createElement("style");
    closedProductStyle.textContent = `
        #foodnatiRestaurants [data-store-closed="true"] .foodnati-item-image.foodnati-image-ready {
            opacity: .55;
            filter: saturate(.65);
        }
        #foodnatiRestaurants [data-store-closed="true"] .foodnati-item-price,
        #foodnatiRestaurants [data-store-closed="true"] .foodnati-item-name,
        #foodnatiRestaurants [data-store-closed="true"] .foodnati-image-bottom {
            opacity: .65;
        }
    `;
    document.head.appendChild(closedProductStyle);
    const listEndStyle = document.createElement("style");
    listEndStyle.textContent = `
        #foodnatiRestaurants:has(> .foodnati-list-end){padding-bottom:0!important;margin-bottom:0!important;}
        #foodnatiRestaurants .foodnati-restaurant-card:has(+ .foodnati-list-end){margin-bottom:0!important;}
        #foodnatiRestaurants .foodnati-list-end{box-sizing:border-box;width:var(--fn-end-width,100%);max-width:none!important;flex-shrink:0;padding:0 0 170px!important;margin:var(--fn-end-top,0px) 0 0 var(--fn-end-left,0px)!important;background:linear-gradient(180deg,#f0f8f1 0%,#f6f6f6 65%);display:flex;flex-direction:column;align-items:center;text-align:center;gap:0;}
        #foodnatiRestaurants .foodnati-list-end img{display:block;width:76px;height:76px;object-fit:contain;margin:0;}
        #foodnatiRestaurants .foodnati-list-end-title{font-family:'Barlow Condensed','Arial Narrow',Arial,sans-serif;font-size:clamp(27px,8vw,44px);font-weight:900;font-style:italic;line-height:1.18;color:#bfc5c0;}
        #foodnatiRestaurants .foodnati-list-end-brand{font-family:'Barlow Condensed',Arial,sans-serif;font-size:27px;font-weight:900;font-style:italic;color:#bfc5c0;margin:0;}
    `;
    document.head.appendChild(listEndStyle);



    const tapLoader = document.createElement("div");
    tapLoader.id = "foodnatiTapLoader";
    tapLoader.hidden = true;
    tapLoader.setAttribute("role", "status");
    tapLoader.innerHTML = `
        <div class="fnl-content">
            <div class="fnl-stage"><div class="fnl-bounce">
                <svg class="fnl-decoration" viewBox="0 0 140 140" aria-hidden="true">
                    <g stroke="#ff7900" stroke-width="1.4" stroke-linecap="round"><path d="M27 35L34 40 M108 40L115 35 M12 69H22 M118 69H128 M27 103L34 97 M108 97L115 103"/></g>
                    <g stroke="#00d52b" stroke-width="2" stroke-linecap="round"><path d="M34 54L43 57 M97 57L106 53 M35 85L43 81 M98 81L106 85"/></g>
                    <g fill="#ffc400"><path d="M24 40L26 44L30 45L27 48L28 52L24 50L20 52L21 48L18 45L22 44Z M116 44L118 48L123 49L119 52L120 56L116 54L112 56L113 52L109 49L114 48Z M15 95L16 98L19 98L17 100L18 103L15 102L12 103L13 100L11 98L14 98Z"/></g>
                </svg>
               <img class="fnl-one"
     data-local-image="images/fruit1.webp"
     alt="">

<img class="fnl-two"
     data-local-image="images/fruit2.webp"
     alt="">
            </div></div>
            <div class="fnl-shadow"></div>
            <div class="fnl-text">Delicious food in minutes</div>
        </div>`;
    const tapLoaderStyle = document.createElement("style");
    tapLoaderStyle.textContent = `
        #foodnatiTapLoader {position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:'Nunito Sans',Arial,sans-serif;}
        #foodnatiTapLoader[hidden] {display:none;}
        #foodnatiTapLoader .fnl-content {display:flex;flex-direction:column;align-items:center;width:100%;}
        #foodnatiTapLoader .fnl-stage {position:relative;width:200px;height:155px;}
        #foodnatiTapLoader .fnl-bounce {position:absolute;width:90px;height:90px;left:55px;bottom:12px;isolation:isolate;animation:fnlBounce .7s infinite;will-change:transform;}
        #foodnatiTapLoader img {position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;}
        #foodnatiTapLoader .fnl-one {animation:fnlOne 1.4s steps(1,end) infinite;}
        #foodnatiTapLoader .fnl-two {animation:fnlTwo 1.4s steps(1,end) infinite;}
        #foodnatiTapLoader .fnl-decoration {position:absolute;left:-25px;top:-25px;width:140px;height:140px;z-index:1;pointer-events:none;animation:fnlDecor .7s infinite;}
        #foodnatiTapLoader .fnl-shadow {width:29px;height:5px;border-radius:50%;background:#e8d2bf;animation:fnlShadow .7s infinite;}
        #foodnatiTapLoader .fnl-text {margin-top:17px;font-size:18px;font-weight:600;color:#969baa;text-align:center;}
        @keyframes fnlBounce {0%,100%{transform:translate3d(0,0,0);animation-timing-function:cubic-bezier(.2,.65,.35,1)}50%{transform:translate3d(0,-65px,0);animation-timing-function:cubic-bezier(.55,0,.8,.45)}}
        @keyframes fnlOne {0%{opacity:1}50%,100%{opacity:0}}
        @keyframes fnlTwo {0%{opacity:0}50%,100%{opacity:1}}
        @keyframes fnlDecor {0%,12%{opacity:0;transform:scale(.65)}35%{opacity:1;transform:scale(.95)}55%{opacity:1;transform:scale(1)}78%{opacity:.3;transform:scale(1.04)}100%{opacity:0;transform:scale(1.04)}}
        @keyframes fnlShadow {0%,100%{transform:scaleX(1.15);opacity:.95}50%{transform:scaleX(.7);opacity:.55}}
        @media(prefers-reduced-motion:reduce){#foodnatiTapLoader *{animation:none}#foodnatiTapLoader .fnl-two,#foodnatiTapLoader .fnl-decoration{display:none}}
    `;
    document.head.appendChild(tapLoaderStyle);
    document.body.appendChild(tapLoader);
    function showRestaurantTapLoader(restaurant) {
        if (!tapLoader.hidden) return;
        tapLoader.hidden = false;
        const requestedCategory = selectedCategory() === "all" ? "" : selectedCategory();
        const minimum = new Promise(resolve => setTimeout(resolve, 1400));
        const preload = Promise.resolve().then(() =>
            window.preloadFoodnatiRestaurantImage?.(restaurant)
        ).catch(() => {});
        let timeout;
        const limit = new Promise(resolve => { timeout = setTimeout(resolve, 8000); });
        Promise.all([minimum, Promise.race([preload, limit])]).then(() => {
            clearTimeout(timeout);
            try {
                window.openFoodnatiRestaurantDetails?.(restaurant, requestedCategory);
            } finally {
                tapLoader.hidden = true;
            }
        });
    }

    const PAGE_SIZE = 5;
    const refreshCart = () => root.querySelectorAll('.foodnati-add-btn').forEach(button => button.refreshQuantity?.());
    document.addEventListener('foodnati:cartchange', refreshCart);
    document.addEventListener('foodnati:cartready', refreshCart);

    let requestVersion = 0;
    let previousCity = null;
    let previousCategory = null;
    const selectedCategory = () => window.foodnatiSelectedCategory || "all";
    const matches = (value,key) => window.foodnatiCategoryMatches?.(value,key) ?? String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(key);
    const distanceCards = new Map();
    function refreshDistances() {
        for (const [label, restaurant] of distanceCards) {
            label.textContent = restaurantDistance(restaurant);
            label.hidden = !label.textContent;
        }
    }

    const googleLogo = `
        <svg class="foodnati-google-logo"
             viewBox="0 0 48 48">

            <path fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.2 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>

            <path fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.76 7.18l7.73 6C44.42 38.03 46.98 31.89 46.98 24.55z"/>

            <path fill="#FBBC05"
                d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56z"/>

            <path fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6C30.03 37.65 27.25 38.5 24 38.5c-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>

        </svg>
    `;

    const starIcon = `
        <svg class="foodnati-rating-star"
             viewBox="0 0 24 24">

            <path d="M12 2
                     L15.1 8.3
                     L22 9.3
                     L17 14.2
                     L18.2 21.1
                     L12 17.8
                     L5.8 21.1
                     L7 14.2
                     L2 9.3
                     L8.9 8.3 Z"/>

        </svg>
    `;

    function clockIcon(value) {
        const numbers = String(value || "").match(/\d+/g);
        const minutes = numbers ? Number(numbers[numbers.length - 1]) : 0;
        const angle = (minutes % 60) * 6;
        return `<svg width="19" height="19" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="17" fill="#ffffff" stroke="#e53935" stroke-width="2.5"/>
            ${Array.from({length:12}, (_, i) => `<path d="M20 6 V9" transform="rotate(${i * 30} 20 20)" stroke="#777777" stroke-width="1.2" stroke-linecap="round"/>`).join("")}
            <path d="M20 20 L24 13" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M20 20 V9" transform="rotate(${angle} 20 20)" stroke="#e53935" stroke-width="2" stroke-linecap="round"/>
            <circle cx="20" cy="20" r="1.8" fill="#e53935"/>
        </svg>`;
    }

    function activeCityId() {

        const village = String(
            document.body.dataset.village || ""
        ).trim().toLowerCase();

        return CITY_IDS[village] || null;
    }

    function haptic() {

        try {
            window.foodnatiHapticBridge?.tap();
        } catch {}
    }

    function getProducts(value) {

        if (typeof value === "string") {

            try {
                value = JSON.parse(value);
            } catch {
                return [];
            }
        }

        return Array.isArray(value) ? value : [];
    }

    function restaurantDistance(restaurant) {
        if (typeof window.foodnatiDeliveryAllowed === "function" && !window.foodnatiDeliveryAllowed()) return "";
        const valid = (a,b) => a != null && b != null && String(a).trim() !== "" && String(b).trim() !== "" && Number.isFinite(Number(a)) && Number.isFinite(Number(b)) && Math.abs(Number(a)) <= 90 && Math.abs(Number(b)) <= 180;
        let a = window.FoodnatiLocation?.getLatitude?.() ?? window.APP_LOCATION?.latitude;
        let b = window.FoodnatiLocation?.getLongitude?.() ?? window.APP_LOCATION?.longitude;
        if (!valid(a,b)) {
            try { a = localStorage.getItem("mithaiUserLat"); b = localStorage.getItem("mithaiUserLon"); } catch { return ""; }
        }
        const c = restaurant.restaurant_latitude, d = restaurant.restaurant_longitude;
        if (!valid(a,b) || !valid(c,d)) return "";
        const rad = n => Number(n) * Math.PI / 180;
        const h = Math.sin((rad(c)-rad(a))/2)**2 + Math.cos(rad(a))*Math.cos(rad(c))*Math.sin((rad(d)-rad(b))/2)**2;
        return (6371 * 2 * Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))))).toFixed(1) + " km";
    }

    async function prioritizeBiryani(assigned) {
        const ids = [...new Set(assigned.map(p => Number(p.product_id)))];
        const preferred = new Set();
        for (let i=0; i<ids.length; i+=100) {
            const {data,error} = await db.from("foodnati").select("id,category,product_name").in("id",ids.slice(i,i+100));
            if (error) throw error;
            for (const p of data || []) {
                if (/bir[yi]y?ani|biriyani/i.test(String(p.category || "") + " " + String(p.product_name || ""))) preferred.add(Number(p.id));
            }
        }
        return [...assigned.filter(p=>preferred.has(Number(p.product_id))), ...assigned.filter(p=>!preferred.has(Number(p.product_id)))];
    }

    function deliveryTime(value) {

        const text = String(value || "").trim();

        if (!text) return "";

        return /min/i.test(text)
            ? text
            : text + " mins";
    }

    function createSkeletonProduct() {

        const skeleton = document.createElement("div");

        skeleton.className = "fn-skeleton-product";

        skeleton.innerHTML = `
            <div class="fn-skeleton-image fn-shimmer">

                <div class="fn-skeleton-bottom">

                    <div class="fn-skeleton-serving fn-shimmer"></div>

                    <div class="fn-skeleton-add fn-shimmer"></div>

                </div>

            </div>

            <div class="fn-skeleton-price fn-shimmer"></div>

            <div class="fn-skeleton-title fn-shimmer"></div>

            <div class="fn-skeleton-short fn-shimmer"></div>
        `;

        return skeleton;
    }

    function showProductShimmer(row, count = PAGE_SIZE) {

        row.replaceChildren();

        for (let i = 0; i < count; i++) {

            row.appendChild(
                createSkeletonProduct()
            );
        }
    }

    function hideProductShimmer(row) {

        row.querySelectorAll(".fn-skeleton-product")
            .forEach(element => element.remove());
    }

    function showRestaurantShimmer() {

        root.replaceChildren();

        for (let i = 0; i < 2; i++) {

            const card = document.createElement("section");

            card.className = "foodnati-restaurant-card";

            card.innerHTML = `
                <div class="foodnati-restaurant-header">

                    <div class="foodnati-restaurant-info">

                        <div class="fn-skeleton-name fn-shimmer"></div>
                        <div class="fn-shimmer" style="width:105px;height:11px;margin-top:4px;border-radius:4px"></div>

                        <div class="fn-skeleton-rating fn-shimmer"></div>

                    </div>

                    <div class="fn-skeleton-time fn-shimmer"></div>

                </div>

                <div class="foodnati-restaurant-divider"></div>

                <div class="foodnati-restaurant-products"></div>
            `;

            const row = card.querySelector(
                ".foodnati-restaurant-products"
            );

            showProductShimmer(row);

            root.appendChild(card);
        }
    }

    function createSpinner() {

        const spinner = document.createElement("div");

        spinner.className = "fn-next-loader";

        spinner.innerHTML = `
            <div class="fn-next-spinner"></div>
        `;

        return spinner;
    }

    function showMessage(container, message) {

        container.replaceChildren();

        const element = document.createElement("div");

        element.className = "foodnati-restaurant-message";

        element.textContent = message;

        container.appendChild(element);
    }

    function bindQuantity(button, restaurant, item) {

        const variants = (item.variants || []).map(v => ({...v, restaurant_id:restaurant.restaurant_id, restaurant_name:restaurant.restaurant_name, restaurant_image:restaurant.restaurant_image, store_status:restaurant.store_status}));
        const qty = v => Number(window.foodnatiCart?.getQuantity(v.id,restaurant.restaurant_id)) || 0;
        const getQty = () => variants.length ? variants.reduce((n,v)=>n+qty(v),0) : qty(item);
        const openVariants = removing => window.openFoodnatiCustomVariants?.({...item,restaurant_name:restaurant.restaurant_name,variants:variants.filter(v=>removing?qty(v)>0:String(v.stock_status).trim().toLowerCase()==='on'&&Number(v.foodnati_price)>0)},removing);
        let quantity = getQty();
        let busy = false;

        let timer = null;
        let transitioning = false;

        function render(animate = false) {

            clearTimeout(timer);

            if (quantity === 0) {

                button.innerHTML = `
                    <span class="foodnati-add-text">ADD</span>${variants.length ? '<small class="fn-list-custom">customise</small>' : ''}
                `;

                return;
            }

            button.innerHTML = `
                <span class="foodnati-qty-control
                    ${animate ? "foodnati-qty-enter" : ""}">

                    <span class="foodnati-qty-minus">−</span>

                    <span class="foodnati-qty-number">
                        <span>${quantity}</span>
                    </span>

                    <span class="foodnati-qty-plus">+</span>

                </span>
            `;
        }

        async function changeQuantity(next) {
            if (busy || transitioning || button.disabled || next < 0 || next > 99 || !window.foodnatiCart) return;
            const old = getQty();
            busy = true;
            try {
                const ok = await window.foodnatiCart.setQuantity(item.id, restaurant.restaurant_id, next, {
                    ...item,
                    restaurant_name: restaurant.restaurant_name,
                    restaurant_image: restaurant.restaurant_image,
                    store_status: restaurant.store_status
                });
                if (!ok) return;
                quantity = getQty();
                if (old === 0 && quantity === 1) {
                    setTimeout(() => {
                        if (button.isConnected && getQty() > old) {
                            showRestaurantTapLoader(restaurant);
                        }
                    }, 200);
                }
            } finally { busy = false; }
            clearTimeout(timer);

            if (old === 0) {

                transitioning = true;

                button.querySelector(".foodnati-add-text")
                    ?.classList.add(
                        "foodnati-add-text-exit"
                    );

                timer = setTimeout(() => {

                    render(true);

                    transitioning = false;

                }, 120);

                return;
            }

            if (next === 0) {

                transitioning = true;

                const control = button.querySelector(
                    ".foodnati-qty-control"
                );

                control?.classList.remove(
                    "foodnati-qty-enter"
                );

                control?.classList.add(
                    "foodnati-qty-exit"
                );

                timer = setTimeout(() => {

                    render();

                    transitioning = false;

                }, 200);

                return;
            }

            const number = button.querySelector(
                ".foodnati-qty-number"
            );

            if (!number) {

                render();

                return;
            }

            const direction =
                next > old ? "up" : "down";

            number.innerHTML = `
                <span class="foodnati-qty-out-${direction}">
                    ${old}
                </span>

                <span class="foodnati-qty-in-${direction}">
                    ${next}
                </span>
            `;

            timer = setTimeout(() => {

                number.innerHTML =
                    `<span>${quantity}</span>`;

            }, 180);
        }

        button.addEventListener("click", function (event) {

            if (
                button.disabled ||
                transitioning
            ) return;

            if (variants.length) {
                if (busy) return;
                const minus = event.target.closest('.foodnati-qty-minus');
                const active = variants.filter(v=>qty(v)>0);
                if (!minus || active.length>1) { openVariants(Boolean(minus)); return; }
                if (!active.length || !window.foodnatiCart) return;
                busy=true; const v=active[0];
                Promise.resolve(window.foodnatiCart.setQuantity(v.id,restaurant.restaurant_id,qty(v)-1,v)).finally(()=>{busy=false;button.refreshQuantity();});
                return;
            }
            if (quantity === 0) {

                haptic();

                changeQuantity(1);

                return;
            }

            if (
                event.target.closest(
                    ".foodnati-qty-plus"
                )
            ) {

                haptic();

                changeQuantity(quantity + 1);

            } else if (
                event.target.closest(
                    ".foodnati-qty-minus"
                )
            ) {

                haptic();

                changeQuantity(quantity - 1);
            }
        });

        button.refreshQuantity = () => {
            if (busy) return;
            const next = getQty();
            if (next === quantity) return;
            quantity = next;
            transitioning = false;
            render();
        };
        render();
    }

    function createProductCard(restaurant, item) {

        const card = document.createElement("article");

        card.className = "foodnati-item-card";

        card.dataset.pid = item.id;
        card.dataset.rid = restaurant.restaurant_id;

        const veg = String(
            item.veg_or_nonveg || ""
        ).trim().toLowerCase();

        const isVeg = [
            "yes",
            "veg",
            "vegetarian"
        ].includes(veg);

        const isNonVeg = [
            "no",
            "nonveg",
            "non-veg",
            "non vegetarian",
            "non-vegetarian"
        ].includes(veg);

        card.innerHTML = `
            <div class="foodnati-image-wrap">

                <div class="fn-image-shimmer fn-shimmer"></div>

                <img class="foodnati-item-image"
                     loading="lazy"
                     decoding="async">

                <div class="foodnati-image-bottom">

                    ${isVeg || isNonVeg ? `
                        <span class="${isVeg
                            ? "foodnati-veg-icon"
                            : "foodnati-nonveg-icon"}">
                        </span>
                    ` : ""}

                    <span class="foodnati-serving"></span>

                </div>

                <button type="button"
                        class="foodnati-add-btn">
                    ADD
                </button>

            </div>

            <div class="foodnati-item-price"></div>

            <div class="foodnati-item-name"></div>
        `;

        const image = card.querySelector(
            ".foodnati-item-image"
        );

        const shimmer = card.querySelector(
            ".fn-image-shimmer"
        );

        function imageReady() {

            shimmer.remove();

            image.classList.add(
                "foodnati-image-ready"
            );
        }

        function imageFailed() {

            shimmer.classList.add(
                "fn-image-failed"
            );
        }

        image.addEventListener(
            "load",
            imageReady,
            { once: true }
        );

        image.addEventListener(
            "error",
            imageFailed,
            { once: true }
        );

        image.alt = item.product_name || "";

        if (item.image1) {

            image.src = item.image1;

        } else {

            imageFailed();
        }

        if (
            image.complete &&
            image.naturalWidth > 0
        ) {

            imageReady();
        }

        card.querySelector(
            ".foodnati-serving"
        ).textContent = item.quantity || "";

        const price = Number(item.foodnati_price);

        card.querySelector(
            ".foodnati-item-price"
        ).textContent = price > 0
            ? "₹" + Number(price.toFixed(2))
            : "Price unavailable";

        card.querySelector(
            ".foodnati-item-name"
        ).textContent = item.product_name || "";

        const button = card.querySelector(
            ".foodnati-add-btn"
        );

        button.disabled = !(
            price > 0 &&
            String(restaurant.store_status || "")
                .trim().toLowerCase() === "open" &&
            String(item.stock_status || "")
                .trim().toLowerCase() === "on"
        );

        button.dataset.available = String(price > 0 && String(item.stock_status || "").trim().toLowerCase() === "on");
        if (String(restaurant.store_status || "").trim().toLowerCase() !== "open") button.style.opacity = "0.55";
        if (item.variants?.length) {
            button.classList.add('fn-list-variant');
            button.dataset.available=String(item.variants.some(v=>Number(v.foodnati_price)>0&&String(v.stock_status).trim().toLowerCase()==='on'));
            button.disabled=button.dataset.available!=='true'||String(restaurant.store_status).trim().toLowerCase()!=='open';
            card.querySelector('.foodnati-serving').textContent='';
            const suffix=document.createElement('small');suffix.className='fn-list-onwards';suffix.textContent=' onwards';card.querySelector('.foodnati-item-price').append(suffix);
        }
        bindQuantity(button, restaurant, item);
        card.addEventListener('click', event => {
            if (event.target.closest('.foodnati-add-btn')) return;
            if(item.variants?.length && !button.disabled){button.querySelector('.foodnati-qty-plus')?.click(); if(!button.querySelector('.foodnati-qty-plus'))button.click();return;}
            window.openFoodnatiSharedProduct?.({...item, restaurant_id: restaurant.restaurant_id, restaurant_name: restaurant.restaurant_name, restaurant_image: restaurant.restaurant_image, store_status: restaurant.store_status}, () => !button.disabled);
        });

        return card;
    }

    function updateStoreCard(card, restaurant) {
        const closed = String(restaurant.store_status || "").trim().toLowerCase() !== "open";
        card.classList.remove("foodnati-store-closed");
        card.dataset.storeClosed = String(closed);
        let strip = card.querySelector(".foodnati-closed-strip");
        if (closed && !strip) {
            strip = document.createElement("div");
            strip.className = "foodnati-closed-strip";
            strip.style.cssText = "position:relative;width:100%;height:34px;display:flex;align-items:center;justify-content:center;isolation:isolate;overflow:hidden";
            strip.innerHTML = `<svg viewBox="0 0 340 40" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none"><path fill="#eeeeee" d="M0 0 H340 V17 Q340 22 335 26 L325 33 Q322 36 316 36 H24 Q18 36 15 33 L5 26 Q0 22 0 17 Z"/></svg><span style="position:relative;font-size:11px;font-weight:600;color:#666;margin-top:-3px">Currently closed</span>`;
            card.prepend(strip);
        } else if (!closed && strip) strip.remove();
        for (const button of card.querySelectorAll(".foodnati-add-btn")) {
            button.disabled = closed || button.dataset.available !== "true";
            button.style.opacity = closed ? "0.55" : "";
        }
    }

    function createRestaurantCard(restaurant, version, matchingProducts) {

        const card = document.createElement("section");

        card.className = "foodnati-restaurant-card";

        card.dataset.rid = restaurant.restaurant_id;

        card.innerHTML = `
            <div class="foodnati-restaurant-header">

                <div class="foodnati-restaurant-info">

                    <h3 class="foodnati-restaurant-name"></h3>
                    <div class="foodnati-restaurant-cuisines" style="font-size:11px;font-weight:500;color:#777;margin-top:3px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></div>

                    <div class="foodnati-restaurant-rating">

                        ${GOOGLE_RATINGS_VERIFIED
                            ? googleLogo
                            : ""}

                        ${starIcon}

                        <span class="foodnati-rating-value"></span>

                    </div>

                </div>

                <div class="foodnati-restaurant-time">

                    ${clockIcon(restaurant.delivery_time)}

                    <span></span>

                </div>

            </div>

            <div class="foodnati-restaurant-divider"></div>

            <div class="foodnati-restaurant-products"></div>
        `;

        updateStoreCard(card, restaurant);
        const header = card.querySelector(".foodnati-restaurant-header");
        header.style.cursor = "pointer";
        header.tabIndex = 0;
        header.setAttribute("role", "button");
        header.addEventListener("click", () => showRestaurantTapLoader(restaurant));
        header.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                showRestaurantTapLoader(restaurant);
            }
        });

        card.querySelector(
            ".foodnati-restaurant-name"
        ).textContent = restaurant.restaurant_name || "";

        const distanceLabel = document.createElement("span");
        distanceLabel.className = "foodnati-restaurant-distance";
        distanceLabel.style.cssText = "font-size:11px;font-weight:500;color:#777;margin-left:7px;white-space:nowrap";
        card.querySelector(".foodnati-restaurant-name").appendChild(distanceLabel);
        distanceCards.set(distanceLabel, restaurant);
        distanceLabel.textContent = restaurantDistance(restaurant);
        distanceLabel.hidden = !distanceLabel.textContent;

        const cuisines = card.querySelector(".foodnati-restaurant-cuisines");
        cuisines.textContent = String(restaurant.cuisines || "").trim();
        if (!cuisines.textContent) cuisines.remove();

        const rating = Number(
            restaurant.restaurant_rating
        );

        const ratingElement = card.querySelector(
            ".foodnati-restaurant-rating"
        );

        if (rating > 0 && rating <= 5) {

            card.querySelector(
                ".foodnati-rating-value"
            ).textContent = rating.toFixed(1);

        } else {

            ratingElement.remove();
        }

        const time = deliveryTime(
            restaurant.delivery_time
        );

        const timeElement = card.querySelector(
            ".foodnati-restaurant-time"
        );

        if (time) {

            timeElement.querySelector(
                "span"
            ).textContent = time;

        } else {

            timeElement.remove();
        }

        const row = card.querySelector(
            ".foodnati-restaurant-products"
        );

        let assigned = getProducts(
            restaurant.products
        ).filter(
            item => Number(item?.product_id) > 0
        );

        if (matchingProducts?.length) assigned = matchingProducts;
        let offset = 0;
        let loading = false;
        let firstLoad = true;
        let prioritized = Boolean(matchingProducts?.length);

        const spinner = createSpinner();

        if (assigned.length) {

            showProductShimmer(
                row,
                Math.min(PAGE_SIZE, assigned.length)
            );

        } else {

            showMessage(
                row,
                "No products available"
            );
        }

        async function loadNextBatch() {

            if (
                loading ||
                offset >= assigned.length ||
                version !== requestVersion
            ) return;

            loading = true;

            let success = false;

            if (!firstLoad) {

                row.appendChild(spinner);
            }

            try {

                const fragment =
                    document.createDocumentFragment();

                if (!prioritized || !assigned.every(x=>x.id)) {
                    const ids=[...new Set(assigned.map(v=>Number(v.product_id)))];
                    const catalog=new Map();
                    for(let i=0;i<ids.length;i+=100){
                        const {data,error}=await db.from('foodnati').select('id,product_name,category,veg_or_nonveg').in('id',ids.slice(i,i+100));
                        if(error)throw error;if(version!==requestVersion)return;
                        for(const v of data||[])catalog.set(Number(v.id),v);
                    }
                    const base=n=>String(n||'').trim().replace(/(?:\s*[-–—]\s*|\s+|\s*\()(?:(?:mini|regular|large|half|full|quarter|small|medium|family)|(?:\d+(?:\.\d+)?\s*(?:kg|gms?|grams|pcs)))[)]?$/i,'').trim();
                    const groups=new Map();
                    for(const v of assigned){const meta=catalog.get(Number(v.product_id));if(!meta)continue;const item={...v,...meta};const key=JSON.stringify([base(item.product_name).toLowerCase(),item.category,item.veg_or_nonveg]);if(!groups.has(key))groups.set(key,[]);if(!groups.get(key).some(x=>x.id===item.id))groups.get(key).push(item);}
                    assigned=[...groups.values()].map(v=>{if(v.length===1)return v[0];v.sort((a,b)=>((Number(a.foodnati_price)>0&&String(a.stock_status).toLowerCase()==='on')?Number(a.foodnati_price):Infinity)-((Number(b.foodnati_price)>0&&String(b.stock_status).toLowerCase()==='on')?Number(b.foodnati_price):Infinity));return {...v[0],product_name:base(v[0].product_name),variants:v};});
                    if(!prioritized)assigned.sort((a,b)=>Number(/bir[yi]y?ani|biriyani/i.test(b.category+' '+b.product_name))-Number(/bir[yi]y?ani|biriyani/i.test(a.category+' '+a.product_name)));
                    prioritized=true;
                }
                const batch=assigned.slice(offset,offset+PAGE_SIZE);
                const ids=[...new Set(batch.flatMap(v=>(v.variants||[v]).map(x=>x.id)))];
                if(ids.length){const {data,error}=await db.from('foodnati').select('id,image1,quantity').in('id',ids);if(error)throw error;if(version!==requestVersion)return;const details=new Map((data||[]).map(v=>[v.id,v]));for(const v of batch)fragment.appendChild(createProductCard(restaurant,{...v,...details.get(v.id),variants:v.variants?.map(x=>({...x,...details.get(x.id)}))}));}
                const nextOffset=offset+batch.length;

                if (
                    version !== requestVersion
                ) return;

                if (firstLoad) {

                    hideProductShimmer(row);

                    if (fragment.childElementCount) {

                        row.appendChild(fragment);

                    } else {

                        showMessage(
                            row,
                            "No products available"
                        );
                    }

                } else {

                    row.insertBefore(
                        fragment,
                        spinner
                    );
                }

                offset = nextOffset;

                firstLoad = false;

                success = true;

            } catch {

                if (
                    version !== requestVersion
                ) return;

                if (firstLoad) {

                    showMessage(
                        row,
                        "Unable to load products"
                    );

                    const retry = document.createElement(
                        "button"
                    );

                    retry.type = "button";
                    retry.textContent = "Retry";

                    retry.addEventListener(
                        "click",
                        () => {

                            showProductShimmer(
                                row,
                                Math.min(
                                    PAGE_SIZE,
                                    assigned.length
                                )
                            );

                            loadNextBatch();
                        }
                    );

                    row.appendChild(retry);
                }

            } finally {

                spinner.remove();

                loading = false;

                if (
                    success &&
                    version === requestVersion &&
                    offset < assigned.length &&
                    row.scrollWidth <= row.clientWidth
                ) {

                    requestAnimationFrame(
                        loadNextBatch
                    );
                }
            }
        }

        row.addEventListener("scroll", function () {

            if (
                loading ||
                firstLoad
            ) return;

            const remaining =
                row.scrollWidth -
                row.clientWidth -
                row.scrollLeft;

            if (remaining <= 40) {

                loadNextBatch();
            }

        }, { passive: true });

        if (assigned.length) {

            if ("IntersectionObserver" in window) {

                const observer = new IntersectionObserver(
                    entries => {

                        if (
                            version !== requestVersion
                        ) {

                            observer.disconnect();

                            return;
                        }

                        if (
                            entries.some(
                                entry => entry.isIntersecting
                            )
                        ) {

                            observer.disconnect();

                            loadNextBatch();
                        }

                    },
                    {
                        rootMargin: "200px"
                    }
                );

                observer.observe(card);

            } else {

                requestAnimationFrame(
                    loadNextBatch
                );
            }
        }

        return card;
    }

    async function initialize() {

        const cityId = activeCityId();

        if (!cityId) {

            previousCity = null;
            distanceCards.clear();

            requestVersion++;

            root.replaceChildren();

            return;
        }

        const category = selectedCategory();
        if (cityId === previousCity && category === previousCategory) return;
        previousCategory = category;

        previousCity = cityId;

        const version = ++requestVersion;

        distanceCards.clear();
        showRestaurantShimmer();

        try {

            const {
                data: city,
                error: cityError
            } = await db
                .from("citiemap")
                .select("id,village_name")
                .eq("id", cityId)
                .single();

            if (
                version !== requestVersion
            ) return;

            if (cityError) throw cityError;

            const {
                data: restaurants,
                error
            } = await db
                .from("patnersfoodnati")
                .select(`
                    restaurant_id,
                    restaurant_name,
                    restaurant_image,
                    restaurant_address,
                    restaurant_rating,
                    cuisines,
                    restaurant_latitude,
                    restaurant_longitude,
                    delivery_time,
                    store_status,
                    city_id,
                    products
                `)
                .eq("city_id", city.id)
                .order("restaurant_id", {
                    ascending: true
                });

            if (
                version !== requestVersion
            ) return;

            if (error) throw error;

            if (!restaurants?.length) {

                showMessage(
                    root,
                    "No restaurants available"
                );

                return;
            }

            const matching = new Map();
            if (category !== "all") {
            const ids = [...new Set(restaurants.flatMap(r => getProducts(r.products).map(p => Number(p?.product_id))).filter(id => Number.isSafeInteger(id) && id > 0))];
            const catalog = new Map();
            for (let i = 0; i < ids.length; i += 100) {
                const {data,error} = await db.from("foodnati").select("id,category").in("id",ids.slice(i,i+100));
                if (version !== requestVersion) return;
                if (error) throw error;
                for (const item of data || []) catalog.set(Number(item.id),item.category);
            }
            for (const restaurant of restaurants) {
                const items = getProducts(restaurant.products).filter(p => matches(catalog.get(Number(p?.product_id)),category));
                if (items.length) matching.set(restaurant.restaurant_id,items);
            }
            }
            const visible = matching.size ? restaurants.filter(r => matching.has(r.restaurant_id)) : restaurants;
            const fragment = document.createDocumentFragment();

            for (const restaurant of [...visible].sort((a,b) => Number(String(a.store_status || "").trim().toLowerCase() !== "open") - Number(String(b.store_status || "").trim().toLowerCase() !== "open") || Number(a.restaurant_id) - Number(b.restaurant_id))) {

                fragment.appendChild(
                    createRestaurantCard(
                        restaurant,
                        version, matching.get(restaurant.restaurant_id)
                    )
                );
            }

            const footer = document.createElement("div");
            footer.className = "foodnati-list-end";
            footer.innerHTML = `
                <img src="images/byee.webp" alt="" decoding="async" loading="lazy">
                <div class="foodnati-list-end-title">DELICIOUS FOOD<br>IN MINUTES</div>
                <div class="foodnati-list-end-brand">Foodnati</div>
            `;
            fragment.appendChild(footer);
            root.replaceChildren(fragment);
            function fitListEnd() {
                if (!footer.isConnected) return;
                footer.style.setProperty('--fn-end-left', '0px');
                footer.style.setProperty('--fn-end-top', '0px');
                footer.style.setProperty('--fn-end-width', document.documentElement.clientWidth + 'px');
                const rect = footer.getBoundingClientRect();
                const last = footer.previousElementSibling;
                footer.style.setProperty('--fn-end-left', -rect.left + 'px');
                if (last) footer.style.setProperty('--fn-end-top', (last.getBoundingClientRect().bottom - rect.top + 50) + 'px');
            }
            fitListEnd();
            const endObserver = new ResizeObserver(() => {
                if (!footer.isConnected) { endObserver.disconnect(); return; }
                fitListEnd();
            });
            endObserver.observe(root);
            endObserver.observe(document.documentElement);

        } catch {

            if (
                version !== requestVersion
            ) return;

            previousCity = null;

            showMessage(
                root,
                "Unable to load restaurants"
            );
        }
    }

    new MutationObserver(initialize)
        .observe(document.body, {
            attributes: true,
            attributeFilter: ["data-village"]
        });

    window.addEventListener(
        "foodnati:locationchange",
        initialize
    );

    window.addEventListener("foodnati:locationchange", refreshDistances);
    window.addEventListener("focus", refreshDistances);
    window.addEventListener("storage", refreshDistances);
    window.addEventListener("foodnati:categorychange", initialize);
    await initialize();

    let checkingStatus = false;
    async function refreshStoreStatus() {
        if (checkingStatus || !previousCity || document.hidden) return;
        const version = requestVersion;
        checkingStatus = true;
        try {
            const {data,error} = await db.from("patnersfoodnati").select("restaurant_id,store_status").eq("city_id",previousCity);
            if (error || version !== requestVersion) return;
            const statuses = new Map((data || []).map(r => [String(r.restaurant_id),r.store_status]));
            for (const [label, restaurant] of distanceCards) {
                if (!statuses.has(String(restaurant.restaurant_id))) continue;
                const next = statuses.get(String(restaurant.restaurant_id));
                if (restaurant.store_status === next) continue;
                restaurant.store_status = next;
                const card = label.closest(".foodnati-restaurant-card");
                if (card && root.contains(card)) updateStoreCard(card, restaurant);
            }
            const cards = [...root.children].filter(card => card.dataset.rid && card.dataset.storeClosed !== undefined);
            const ordered = [...cards].sort((a,b) => Number(a.dataset.storeClosed === "true") - Number(b.dataset.storeClosed === "true") || Number(a.dataset.rid) - Number(b.dataset.rid));
            for (let i = 0; i < ordered.length; i++) {
                if (root.children[i] !== ordered[i]) root.insertBefore(ordered[i], root.children[i] || null);
            }
        } catch {} finally { checkingStatus = false; }
    }
    setInterval(refreshStoreStatus, 5000);
    window.addEventListener("focus", refreshStoreStatus);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshStoreStatus(); });

})();
