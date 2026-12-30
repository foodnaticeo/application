(function () {
    "use strict";

    const RESTAURANT_ID = 21;

    // Add your product IDs here
    const PRODUCT_IDS = [
      724,751,726,750,728,771,749
    ];

    async function initSpecials() {

        const root = document.getElementById("foodnatiSpecials");
        const client = window.supabaseClient || window.mithaiSupabase;

        if (!root || !client || root.dataset.initialized) return;

        root.dataset.initialized = "true";

        const style = document.createElement("style");

        style.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,900&family=Montserrat:wght@500;600;700;800;900&display=swap');

        #foodnatiSpecials {
            width: 100%;
            padding: 16px 0 22px;
            overflow: hidden;
            container-type: inline-size;
            background: linear-gradient(
                180deg,
                #ffffff 0%,
                #ffe0ed 35%,
                #fff1f7 65%,
                #ffffff 100%
            );
            font-family: Arial, sans-serif;
        }

        #foodnatiSpecials * {
            box-sizing: border-box;
        }

        #foodnatiSpecials[hidden] {
            display: none !important;
        }

        #foodnatiSpecials .fnDailyTreat-heading {
            width: 100%;
            padding: 0 14px;
            margin-bottom: 5px;
        }

        #foodnatiSpecials .fnDailyTreat-heading svg {
            display: block;
            width: 100%;
            height: auto;
            overflow: visible;
        }

        #foodnatiSpecials .fnDailyTreat-track {
            display: flex;
            align-items: flex-start;
            gap: 3cqw;

            width: 100%;
            padding: 0 19% 14px;

            overflow-x: auto;
            overflow-y: hidden;

            scroll-snap-type: x mandatory;
            scrollbar-width: none;

            -webkit-over-scrolling: touch;
            overscroll-behavior-x: contain;
        }

        #foodnatiSpecials .fnDailyTreat-track::-webkit-scrollbar {
            display: none;
        }

        #foodnatiSpecials .fnDailyTreat-card {
            flex: 0 0 100%;
            min-width: 0;
            text-align: center;
            scroll-snap-align: center;
            scroll-snap-stop: always;
        }

        #foodnatiSpecials .fnDailyTreat-stage {
            position: relative;
            width: 100%;
            height: auto;
            aspect-ratio: 1.15;
            isolation: isolate;
        }

        /* Change pink platform colors here */

        #foodnatiSpecials .fnDailyTreat-platform {
            position: absolute;
            left: 0;
            bottom: 5%;
            width: 100%;
            height: 55%;

            background: #8c1247;
            border-radius: 50%;

            box-shadow: 0 6px 9px #8c124725;
        }

        #foodnatiSpecials .fnDailyTreat-platform::before {
            content: "";
            position: absolute;
            inset: 0 0 11%;

            border-radius: 50%;
            border: 1px solid #a91655;

            background:
                radial-gradient(
                    circle,
                    #ffffff45 0.6px,
                    transparent 1px
                ),
                linear-gradient(
                    145deg,
                    #ff66a5,
                    #e91e63
                );

            background-size: 3px 3px, 100% 100%;
        }

        #foodnatiSpecials .fnDailyTreat-platform::after {
            content: "";
            position: absolute;
            inset: 0 0 4%;
            border-radius: 50%;
            border-bottom: 2px solid #ff8abd;
        }

        #foodnatiSpecials .fnDailyTreat-product-image {
            position: absolute;
            bottom: 19%;
            left: 50%;
            transform: translateX(-50%);

            width: 88%;
            height: 85%;

            object-fit: contain;
            object-position: center bottom;

            z-index: 2;
            pointer-events: none;
            user-select: none;
            -webkit-user-drag: none;
        }

        #foodnatiSpecials .fnDailyTreat-special-label {
            position: absolute;
            bottom: 19%;
            left: 50%;
            transform: translateX(-50%) rotate(-4deg);

            z-index: 3;

            font-family: 'Barlow Condensed', Arial;
            font-size: clamp(11px, 4cqw, 24px);
            font-weight: 900;
            font-style: italic;
            line-height: .9;

            color: #ffffff;
            -webkit-text-stroke: 3px #111111;
            paint-order: stroke fill;

            text-shadow: 2px 3px 0 #111111;
        }

        #foodnatiSpecials .fnDailyTreat-rank {
            position: absolute;
            bottom: 4%;
            left: 50%;
            transform: translateX(-50%);

            width: 25%;
            height: 17%;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 50px 50px 0 0;
            background: #8c1247;
            border-top: 2px solid #ffb3d3;

            z-index: 4;

            font-family: 'Barlow Condensed', Arial;
            font-size: clamp(17px, 6cqw, 38px);
            font-weight: 900;
            font-style: italic;
            color: #ffffff;
        }

        #foodnatiSpecials .fnDailyTreat-meta {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;

            margin-top: 8px;

            font-size: clamp(10px, 3cqw, 15px);
            font-weight: 600;
            color: #666666;
        }

        #foodnatiSpecials .fnDailyTreat-food-type {
            width: 11px;
            height: 11px;
            border: 1.3px solid currentColor;
            border-radius: 2px;
            display: grid;
            place-items: center;
            flex-shrink: 0;
        }

        #foodnatiSpecials .fnDailyTreat-food-type::after {
            content: "";
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: currentColor;
        }

        #foodnatiSpecials .fnDailyTreat-food-type.veg {
            color: #16843e;
        }

        #foodnatiSpecials .fnDailyTreat-food-type.nonveg {
            color: #d92d35;
        }

        #foodnatiSpecials .fnDailyTreat-price {
            margin-top: 7px;
            font-size: clamp(14px, 4.2cqw, 21px);
            font-weight: 800;
            color: #282828;
        }

        #foodnatiSpecials .fnDailyTreat-name {
            margin-top: 5px;

            font-family: Montserrat, Arial, sans-serif;
            font-size: clamp(11px, 3.6cqw, 18px);
            font-weight: 700;
            line-height: 1.4;
            color: #282828;

            min-height: 2.8em;

            display: flex;
            align-items: center;
            justify-content: center;

            overflow-wrap: anywhere;
        }

        #foodnatiSpecials .fnDailyTreat-restaurant {
            font-size: clamp(9px, 2.8cqw, 13px);
            font-weight: 600;
            color: #c2185b;
        }

        #foodnatiSpecials .fnDailyTreat-add {
            width: 52%;
            height: 32px;
            margin: 13px auto 6px;

            display: flex;
            align-items: center;
            justify-content: center;

            background: #ffffff;
            border: 1.5px solid #8c1247;
            border-radius: 9px;

            box-shadow: 0 5px 0 #8c1247;

            color: #8c1247;
            font-size: 13px;
            font-weight: 800;

            overflow: hidden;
            -webkit-tap-highlight-color: transparent;
        }

        #foodnatiSpecials .fnDailyTreat-add button {
            height: 100%;
            padding: 0;

            border: none;
            outline: none;
            background: transparent;

            color: inherit;
            font: 800 13px Arial, sans-serif;

            cursor: pointer;
        }

        #foodnatiSpecials .fnDailyTreat-add-single {
            width: 100%;
        }

        #foodnatiSpecials .fnDailyTreat-qty-button {
            flex: 1;
            font-size: 18px !important;
        }

        #foodnatiSpecials .fnDailyTreat-qty-value {
            flex: 1;
            text-align: center;
            font-variant-numeric: tabular-nums;
        }

        #foodnatiSpecials .fnDailyTreat-add.is-disabled {
            opacity: .5;
            pointer-events: none;
        }

        #foodnatiSpecials .fnDailyTreat-pagination {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            margin-top: 6px;
        }

        #foodnatiSpecials .fnDailyTreat-page-dot {
            width: 5px;
            height: 5px;
            border-radius: 10px;
            background: #efd0df;
            transition: width .2s, background .2s;
        }

        #foodnatiSpecials .fnDailyTreat-page-dot.active {
            width: 16px;
            background: #d81b60;
        }

        #foodnatiSpecials .fnDailyTreat-shimmer {
            flex: 0 0 100%;
            aspect-ratio: .85;
            border-radius: 20px;

            background: linear-gradient(
                90deg,
                #f4dce7,
                #fff5fa,
                #f4dce7
            );

            background-size: 200% 100%;
            animation: fnsShimmer 1.2s infinite;
        }

        @keyframes fnsShimmer {
            to {
                background-position: -200% 0;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #foodnatiSpecials .fnDailyTreat-shimmer {
                animation: none;
            }
        }
        `;

        style.textContent += `
        #foodnatiSpecials .fnDailyTreat-heading {padding:0 4px;margin:0;}
        #foodnatiSpecials .fnDailyTreat-heading svg {display:block;width:100% !important;max-width:100%;height:auto !important;aspect-ratio:360 / 88;overflow:hidden;}
        #foodnatiSpecials .fnDailyTreat-track {gap:3%;padding:0 23% 10px;}
        #foodnatiSpecials .fnDailyTreat-stage {aspect-ratio:1.25;overflow:visible;}
        #foodnatiSpecials .fnDailyTreat-platform {z-index:0;}
        #foodnatiSpecials img.fnDailyTreat-product-image {position:absolute !important;z-index:5 !important;bottom:25% !important;left:50% !important;transform:translateX(-50%) !important;width:86% !important;height:74% !important;max-width:none !important;object-fit:contain;object-position:center bottom;opacity:1 !important;filter:none !important;mix-blend-mode:normal !important;}
        #foodnatiSpecials .fnDailyTreat-special-label {z-index:6;bottom:20%;}
        #foodnatiSpecials .fnDailyTreat-rank {z-index:7;}
        #foodnatiSpecials .fnDailyTreat-name {min-height:0;height:auto;display:block;margin:3px 0 2px;line-height:1.25;font-size:clamp(11px,3.2cqw,16px);}
        #foodnatiSpecials .fnDailyTreat-restaurant {margin:0;line-height:1.25;}
        #foodnatiSpecials .fnDailyTreat-add {width:60px !important;min-width:60px !important;max-width:60px !important;height:28px !important;margin:9px auto 5px !important;background:#fff0f6;border:1px solid #171717;box-shadow:1.5px 2px 0 #171717;color:#e91e63;}
        #foodnatiSpecials .fnDailyTreat-add button {position:static !important;min-width:0 !important;margin:0 !important;box-shadow:none !important;color:inherit !important;background:transparent !important;}
        #foodnatiSpecials .fnDailyTreat-qty-button {width:18px !important;flex:0 0 18px;}
        `;

        style.textContent += `
        #foodnatiSpecials .fnDailyTreat-shimmer {aspect-ratio:auto;background:none;animation:none;display:flex;flex-direction:column;align-items:center;gap:8px;padding-bottom:12px;}
        #foodnatiSpecials .fnDailyTreat-shimmer > * {display:block;background:linear-gradient(90deg,#f4dce7,#fff5fa,#f4dce7);background-size:200% 100%;animation:fnsShimmer 1.2s infinite;border-radius:8px;}
        #foodnatiSpecials .fnDailyTreat-shimmer div {width:100%;aspect-ratio:1.25;border-radius:45%;}
        #foodnatiSpecials .fnDailyTreat-shimmer i {width:30%;height:16px;}
        #foodnatiSpecials .fnDailyTreat-shimmer b {width:85%;height:13px;}
        #foodnatiSpecials .fnDailyTreat-shimmer em {width:60px;height:28px;}
        @media(prefers-reduced-motion:reduce){#foodnatiSpecials .fnDailyTreat-shimmer > * {animation:none;}}
        `;
        style.textContent += `
        #foodnatiSpecials .fnDailyTreat-add [hidden] {display:none !important;}
        #foodnatiSpecials .fnDailyTreat-controls {display:flex;align-items:center;width:100%;height:100%;}
        #foodnatiSpecials .fnDailyTreat-qty-value {position:relative;height:18px;line-height:18px;overflow:hidden;min-width:0;}
        #foodnatiSpecials .fnDailyTreat-qty-value span {position:absolute;inset:0;text-align:center;}
        `;

        style.textContent += `
        #foodnatiSpecials .fnDailyTreat-heading {width:100%;padding:0 8px !important;margin:0 !important;}
        #foodnatiSpecials .fnDailyTreat-heading svg {display:block;width:100% !important;height:auto !important;max-width:none !important;overflow:visible;}
        `;
        document.head.appendChild(style);

        root.innerHTML = `
            <div class="fnDailyTreat-heading">

                <svg viewBox="0 0 360 88" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Treats of the day">
                    <g class="fnDailyTreat-arc-letters" font-family="Barlow Condensed, Arial, sans-serif" font-size="30" font-weight="900" text-anchor="middle" stroke="#790d3b" stroke-width="2.5" stroke-linejoin="round" paint-order="stroke fill"></g>
                </svg>

            </div>

            <div class="fnDailyTreat-track">
                ${Array.from({length:3}, () => `<div class="fnDailyTreat-shimmer"><div></div><i></i><b></b><em></em></div>`).join("")}
            </div>

            <div class="fnDailyTreat-pagination"></div>
        `;

        const headingSVG = root.querySelector(".fnDailyTreat-heading svg");
        const letters = headingSVG.querySelector(".fnDailyTreat-arc-letters");
        function fitHeading() {
            const label = "TREATS OF THE DAY";
            letters.replaceChildren();
            const ns = "http://www.w3.org/2000/svg";
            const glyphs = Array.from(label, (char, i) => {
                const el = document.createElementNS(ns, "text");
                el.textContent = char === " " ? "\u00a0" : char;
                el.setAttribute("fill", i < 10 ? "#ffffff" : "#ff69ac");
                letters.appendChild(el);
                return el;
            });
            const widths = glyphs.map(el => Math.max(5, el.getComputedTextLength()) + 1.4);
            const total = widths.reduce((a,b) => a+b,0);
            let cursor = 0;
            glyphs.forEach((el,i) => {
                const x = 18 + 324 * (cursor + widths[i]/2)/total;
                const u = (x-180)/162;
                const y = 48 + 25*u*u;
                const angle = Math.atan(50*u/162)*180/Math.PI;
                el.setAttribute("transform", `translate(${x} ${y}) rotate(${angle})`);
                cursor += widths[i];
            });
            const b = letters.getBBox();
            if (b.width > 0 && b.height > 0) {
                const pad = 5;
                headingSVG.setAttribute("viewBox", `${b.x-pad} ${b.y-pad} ${b.width+2*pad} ${b.height+2*pad}`);
            }
        }
        fitHeading();
        document.fonts?.ready.then(fitHeading);

        const track = root.querySelector(".fnDailyTreat-track");
        const pagination = root.querySelector(".fnDailyTreat-pagination");

        function parseJSON(value) {

            if (typeof value !== "string") return value;

            try {
                return JSON.parse(value);
            } catch {
                return value;
            }
        }

        function getImage(value) {

            value = parseJSON(value);

            if (typeof value === "string") return value;

            if (Array.isArray(value)) {
                return getImage(value[0]);
            }

            return value?.current ||
                   value?.url ||
                   value?.image_url ||
                   "";
        }

        function isAvailable(value) {

            return ![
                "false",
                "off",
                "closed",
                "0",
                "out of stock",
                "out_of_stock"
            ].includes(String(value).toLowerCase().trim());
        }

        function escapeHTML(value) {

            const el = document.createElement("div");

            el.textContent = String(value ?? "");

            return el.innerHTML.replace(/"/g, "&quot;");
        }

        try {

            const { data: restaurant, error: restaurantError } =
                await client
                    .from("patnersfoodnati")
                    .select("*")
                    .eq("restaurant_id", RESTAURANT_ID)
                    .single();

            if (restaurantError || !restaurant) {
                throw restaurantError || new Error();
            }

            const assigned = parseJSON(restaurant.products);

            if (!Array.isArray(assigned)) {
                root.hidden = true;
                return;
            }

            const assignedMap = new Map(
                assigned.map(item => [
                    String(item.product_id),
                    item
                ])
            );

            const selected = PRODUCT_IDS
                .slice(0, 8)
                .map(id => assignedMap.get(String(id)))
                .filter(Boolean);

            if (!selected.length) {
                root.hidden = true;
                return;
            }

            const { data: products, error: productError } =
                await client
                    .from("foodnati")
                    .select("*")
                    .in(
                        "id",
                        selected.map(item => item.product_id)
                    );

            if (productError) throw productError;

            const productMap = new Map(
                (products || []).map(product => [
                    String(product.id),
                    product
                ])
            );

            track.innerHTML = "";
            pagination.innerHTML = "";

            selected.forEach(assignment => {

                const product = productMap.get(
                    String(assignment.product_id)
                );

                if (!product) return;

                const price = Number(assignment.foodnati_price);

                if (!Number.isFinite(price) || price < 0) return;

                const image = getImage(product.image1);

                const nonveg = /^(no|non[\s_-]*veg(?:etarian)?)$/i.test(String(product.veg_or_nonveg).trim());

                const index = track.children.length;

                const card = document.createElement("div");

                card.className = "fnDailyTreat-card";

                card.innerHTML = `

                    <div class="fnDailyTreat-stage">

                        <div class="fnDailyTreat-platform"></div>

                        <img
                            class="fnDailyTreat-product-image"
                            src="${escapeHTML(image)}"
                            alt="${escapeHTML(product.product_name)}"
                            loading="${index < 3 ? "eager" : "lazy"}"
                            decoding="async">

                        <div class="fnDailyTreat-special-label">
                            CHEF'S<br>SPECIAL
                        </div>

                        <div class="fnDailyTreat-rank">
                            #${index + 1}
                        </div>

                    </div>

                    <div class="fnDailyTreat-meta">

                        <span class="fnDailyTreat-food-type ${nonveg ? "nonveg" : "veg"}"></span>

                        <span>
                            ${escapeHTML(product.quantity || (nonveg ? "Non-Veg" : "Veg"))}
                        </span>

                    </div>

                    <div class="fnDailyTreat-price">
                        ₹${price.toLocaleString("en-IN")}
                    </div>

                    <div class="fnDailyTreat-name">
                        ${escapeHTML(product.product_name)}
                    </div>

                    <div class="fnDailyTreat-restaurant">
                        ${escapeHTML(restaurant.restaurant_name)}
                    </div>

                    <div class="fnDailyTreat-add"></div>
                `;

                track.appendChild(card);

                const dot = document.createElement("span");

                dot.className = "fnDailyTreat-page-dot";

                pagination.appendChild(dot);

                const addBox = card.querySelector(".fnDailyTreat-add");

                const cartItem = {
                    id: product.id,
                    image1: image,
                    foodnati_price: price,
                    product_id: product.id,
                    restaurant_id: RESTAURANT_ID,
                    restaurant_name: restaurant.restaurant_name,
                    restaurant_image: getImage(
                        restaurant.restaurant_image
                    ),
                    product_name: product.product_name,
                    product_image: image,
                    price: price,
                    veg_or_nonveg: product.veg_or_nonveg,
                    stock_status: assignment.stock_status,
                    store_status: restaurant.store_status
                };

                let busy = false;
                const views = new Map();
                function getQuantity() {
                    return Number(window.foodnatiCart?.getQuantity(product.id, RESTAURANT_ID) || 0);
                }
                function registerView(box) {
                    box.innerHTML = `<button type="button" class="fnDailyTreat-add-single" data-action="plus">ADD</button><div class="fnDailyTreat-controls" hidden><button type="button" class="fnDailyTreat-qty-button" data-action="minus">−</button><span class="fnDailyTreat-qty-value"></span><button type="button" class="fnDailyTreat-qty-button" data-action="plus">+</button></div>`;
                    views.set(box, {quantity:-1, animations:[]});
                }
                function renderQuantity(animate = false) {
                    const quantity = getQuantity();
                    for (const [box,state] of views) {
                        const old = state.quantity;
                        if (old === quantity) continue;
                        state.quantity = quantity;
                        state.animations.forEach(a => a.cancel());
                        state.animations = [];
                        box.querySelector('.fnDailyTreat-add-single').hidden = quantity > 0;
                        box.querySelector('.fnDailyTreat-controls').hidden = quantity === 0;
                        const number = box.querySelector('.fnDailyTreat-qty-value');
                        number.replaceChildren();
                        if (!quantity) continue;
                        const incoming = document.createElement('span');
                        incoming.textContent = quantity;
                        number.append(incoming);
                        if (animate === true && old > 0 && incoming.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                            const outgoing = document.createElement('span');
                            outgoing.textContent = old;
                            outgoing.setAttribute('aria-hidden','true');
                            number.prepend(outgoing);
                            const direction = quantity > old ? 1 : -1;
                            const options = {duration:180,easing:'ease-out',fill:'both'};
                            const out = outgoing.animate([{transform:'translateY(0)'},{transform:`translateY(${-direction*100}%)`}],options);
                            const inc = incoming.animate([{transform:`translateY(${direction*100}%)`},{transform:'translateY(0)'}],options);
                            state.animations = [out,inc];
                            out.onfinish = () => outgoing.remove();
                        }
                    }
                }
                registerView(addBox);
                card.fnTreatOpenPopup = () => window.openFoodnatiSharedProduct?.({...cartItem, quantity: product.quantity}, () => !addBox.classList.contains('is-disabled'));
                card.addEventListener('click', event => {
                    if (!event.target.closest('.fnDailyTreat-add')) card.fnTreatOpenPopup();
                });
                card.fnTreatRegisterClone = clone => {
                    registerView(clone.querySelector('.fnDailyTreat-add'));
                    renderQuantity();
                };

                if (
                    String(restaurant.store_status).trim().toLowerCase() !== "open" ||
                    !isAvailable(assignment.stock_status)
                ) {
                    addBox.classList.add("is-disabled");
                    
                }

                addBox.addEventListener("click", async event => {

                    const button = event.target.closest(
                        "button[data-action]"
                    );

                    if (
                        !button ||
                        addBox.classList.contains("is-disabled") ||
                        busy ||
                        !window.foodnatiCart
                    ) return;

                    const quantity = getQuantity();

                    const next =
                        button.dataset.action === "plus"
                        ? quantity + 1
                        : Math.max(0, quantity - 1);

                    busy = true;

                    try {

                        window.foodnatiHapticBridge?.tap?.();

                        const ok = await window.foodnatiCart.setQuantity(
                            product.id,
                            RESTAURANT_ID,
                            next,
                            cartItem
                        );
                        if (ok && button.dataset.action === "plus" && quantity === 0 && getQuantity() === 1) {
                            renderQuantity(true);
                            await new Promise(resolve => setTimeout(resolve, 200));
                            if (!card.isConnected || root.hidden || typeof window.openFoodnatiRestaurantDetails !== "function") return;
                            const loader = document.getElementById("foodnatiTapLoader");
                            if (loader && loader.hidden) {
                                loader.hidden = false;
                                try {
                                    await new Promise(resolve => setTimeout(resolve, 1400));
                                    if (card.isConnected && !root.hidden) window.openFoodnatiRestaurantDetails(restaurant);
                                } finally {
                                    loader.hidden = true;
                                }
                            } else if (!loader) {
                                window.openFoodnatiRestaurantDetails(restaurant);
                            }
                        }

                    } finally {

                        busy = false;
                        renderQuantity(true);
                    }
                });

                document.addEventListener(
                    "foodnati:cartchange",
                    () => { if (!busy) renderQuantity(true); }
                );

                document.addEventListener(
                    "foodnati:cartready",
                    () => { if (!busy) renderQuantity(); }
                );

                renderQuantity();
            });

            const cards = Array.from(track.children);

            if (!cards.length) {
                root.hidden = true;
                return;
            }

            const count = cards.length;
            // Repeat the cards on both sides; proxy clone buttons to originals.
            function copyCard(card, index) {
                const clone = card.cloneNode(true);
                card.fnTreatRegisterClone(clone);
                clone.addEventListener("click", event => {
                    const button = event.target.closest("button[data-action]");
                    if (button) {
                        const box = card.querySelector(".fnDailyTreat-add");
                        const target = button.dataset.action === "minus" ? box.querySelector("[data-action=minus]") : box.querySelector(".fnDailyTreat-add-single").hidden ? box.querySelector(".fnDailyTreat-controls [data-action=plus]") : box.querySelector(".fnDailyTreat-add-single");
                        target?.click();
                    } else if (!event.target.closest(".fnDailyTreat-add")) card.fnTreatOpenPopup();
                });
                clone.dataset.loopIndex = index;
                return clone;
            }
            if (count > 1) {
                track.prepend(...cards.map(copyCard));
                track.append(...cards.map(copyCard));
            }
            const all = Array.from(track.children);
            const base = count > 1 ? count : 0;
            function center(index) {
                const card = all[index];
                const r = card.getBoundingClientRect();
                const t = track.getBoundingClientRect();
                track.scrollLeft += r.left + r.width/2 - t.left - t.width/2;
            }
            function nearest() {
                const t = track.getBoundingClientRect();
                let best = 0, distance = Infinity;
                all.forEach((card,i) => {
                    const r = card.getBoundingClientRect();
                    const d = Math.abs(r.left+r.width/2-t.left-t.width/2);
                    if(d<distance){best=i;distance=d;}
                });
                return best;
            }
            function update() {
                const index = nearest()%count;
                pagination.querySelectorAll(".fnDailyTreat-page-dot").forEach((dot,i)=>dot.classList.toggle("active",i===index));
            }
            let timer;
            function settle() {
                const i = nearest();
                if(count>1 && (i<base || i>=base+count)) {
                    track.style.scrollSnapType="none";
                    center(base+i%count);
                    requestAnimationFrame(()=>{track.style.scrollSnapType="";});
                }
                update();
            }
            track.addEventListener("scroll",()=>{
                update();
                clearTimeout(timer);
                timer=setTimeout(settle,160);
            },{passive:true});
            requestAnimationFrame(()=>{center(base);update();});

        } catch {

            root.hidden = true;
        }
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initSpecials,
            { once: true }
        );

    } else {

        initSpecials();
    }

})();