(async function () {
    "use strict";

    const root = document.getElementById("foodnatiProducts");
    const categoryRoot = document.getElementById("foodnatiCategoryScroll");

    if (!root) return;

    const db = window.supabaseClient || window.mithaiSupabase;

    if (!db) {
        console.error("Supabase client missing");
        return;
    }

    const PAGE_SIZE = 5;

    // Add new delivery locations and city IDs here in future
    const VILLAGE_CITY_IDS = {
        tanuku: 1
    };

    const CATEGORY_MAP = {
        all: [],
        soups: ["soup"],
        starters: ["starter"],
        biryani: ["biryani", "biriyani"],
        mandis: ["mandi"],
        friedrice: ["friedrice"],
        pizza: ["pizza"],
        burger: ["burger"],
        sweets: ["sweet"],
        cakes: ["cake"],
        snacks: ["snack"]
    };

    let selectedCategory = "all";
    window.foodnatiSelectedCategory = selectedCategory;
    window.foodnatiCategoryMatches = (value, key) => (CATEGORY_MAP[key] || []).some(word => normalize(value).includes(word));

    let allProducts = [];
    let filteredProducts = [];

    let offset = 0;
    let loading = false;
    let initialized = false;

    let requestVersion = 0;
    let locationVersion = 0;

    const detailsCache = new Map();
    const refreshCart = () => root.querySelectorAll('.foodnati-item-card').forEach(card => card.refreshQuantity?.());
    document.addEventListener('foodnati:cartchange', refreshCart);
    document.addEventListener('foodnati:cartready', refreshCart);
    const quantityStyle = document.createElement("style");
    quantityStyle.textContent = `
        #foodnatiProducts .foodnati-qty-control[hidden],
        #foodnatiProducts .foodnati-qty-add[hidden] { display:none; }
        #foodnatiProducts .foodnati-qty-add {
            width:100%;height:100%;border:0;padding:0;background:transparent;
            color:inherit;-webkit-text-fill-color:inherit;font:inherit;cursor:pointer;
            -webkit-tap-highlight-color:transparent;
        }
        #foodnatiProducts .foodnati-add-btn[aria-disabled="true"] { cursor:not-allowed;pointer-events:none; }
    `;
    quantityStyle.textContent += `
        #foodnatiProducts [data-store-closed="true"] .foodnati-item-image.foodnati-image-ready {
            opacity: .55;
            filter: saturate(.65);
        }
        #foodnatiProducts [data-store-closed="true"] .foodnati-item-price,
        #foodnatiProducts [data-store-closed="true"] .foodnati-item-name,
        #foodnatiProducts [data-store-closed="true"] .foodnati-image-bottom {
            opacity: .65;
        }
    `;
    quantityStyle.textContent += `
        #foodnatiProducts [data-store-closed="true"] .foodnati-add-btn {
            opacity: .55 !important;
            filter: none !important;
            pointer-events: none !important;
            cursor: not-allowed;
        }
    `;
    document.head.appendChild(quantityStyle);

    const popup = document.createElement("div");
    popup.id = "foodnatiProductPopup";
    popup.innerHTML = `<div class="foodnati-popup-backdrop"></div><section class="foodnati-popup-sheet" role="dialog" aria-modal="true" aria-labelledby="foodnatiPopupTitle"><button type="button" class="foodnati-popup-close" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button><div class="foodnati-popup-image-wrap"><img class="foodnati-popup-image"></div><div class="foodnati-popup-content"><div class="foodnati-popup-meta"></div><div class="foodnati-popup-net" hidden><span>Net Quantity</span><strong></strong></div><h2 id="foodnatiPopupTitle" class="foodnati-popup-name"></h2><div class="foodnati-popup-restaurant"></div><div class="foodnati-popup-bottom"><div class="foodnati-popup-price"></div><div class="foodnati-add-btn"><button type="button" class="foodnati-qty-add">ADD</button><div class="foodnati-qty-control" hidden><button type="button" class="foodnati-qty-minus" aria-label="Decrease quantity">−</button><div class="foodnati-qty-number" aria-live="polite"></div><button type="button" class="foodnati-qty-plus" aria-label="Increase quantity">+</button></div></div></div></div></section>`;
    document.body.appendChild(popup);
    let activeCard = null;
    const popupShell = popup.querySelector('.foodnati-add-btn');
    let popupQty = -1, popupTimer;
    function syncPopup(animate = true) {
        if (!activeCard) return;
        const shell = activeCard.querySelector('.foodnati-add-btn');
        setControlAvailability(popupShell, shell.getAttribute('aria-disabled') !== 'true');
        const next = activeCard.getQuantity();
        if (next === popupQty) return;
        const old = popupQty; popupQty = next;
        clearTimeout(popupTimer);
        popupShell.querySelector('.foodnati-qty-add').hidden = next > 0;
        popupShell.querySelector('.foodnati-qty-control').hidden = next === 0;
        const number = popupShell.querySelector('.foodnati-qty-number');
        number.replaceChildren();
        if (!next) return;
        const incoming = document.createElement('span'); incoming.textContent = next;
        if (animate && old > 0) {
            const outgoing = document.createElement('span'); outgoing.textContent = old;
            outgoing.setAttribute('aria-hidden','true');
            const direction = next > old ? 'up' : 'down';
            outgoing.className = 'foodnati-qty-out-' + direction;
            incoming.className = 'foodnati-qty-in-' + direction;
            number.append(outgoing, incoming);
            popupTimer = setTimeout(() => { outgoing.remove(); incoming.className = ''; },180);
        } else number.append(incoming);
    }
    function closePopup() {
        popup.classList.remove('is-open');
        document.body.classList.remove('foodnatiProductPopupOpen');
        activeCard = null;
    }
    function openPopup(card, item, isVeg, isNonVeg) {
        activeCard = card; popupQty = -1;
        const image = popup.querySelector('.foodnati-popup-image');
        image.alt = item.product_name || '';
        const wrap = image.parentElement;
        image.onload = null; image.onerror = null;
        wrap.classList.remove('is-loading');
        image.classList.remove('is-ready');
        if (item.image1) {
            wrap.classList.add('is-loading');
            image.onload = () => { wrap.classList.remove('is-loading'); image.classList.add('is-ready'); };
            image.onerror = () => { wrap.classList.remove('is-loading'); };
            image.src = item.image1;
            if (image.complete && image.naturalWidth) image.onload();
        } else image.removeAttribute('src');
        popup.querySelector('.foodnati-popup-name').textContent = item.product_name || '';
        popup.querySelector('.foodnati-popup-restaurant').textContent = item.restaurant_name || '';
        popup.querySelector('.foodnati-popup-price').textContent = card.querySelector('.foodnati-item-price').textContent;
        const meta = popup.querySelector('.foodnati-popup-meta'); meta.replaceChildren();
        if (isVeg || isNonVeg) { const icon = document.createElement('span'); icon.className = isVeg ? 'foodnati-popup-veg' : 'foodnati-popup-nonveg'; meta.append(icon, document.createTextNode(isVeg ? 'Veg' : 'Non-Veg')); }
        const quantity = popup.querySelector('.foodnati-popup-net');
        quantity.hidden = item.quantity == null || !String(item.quantity).trim();
        quantity.querySelector('strong').textContent = item.quantity ?? '';
        syncPopup(false);
        document.body.classList.add('foodnatiProductPopupOpen');
        popup.classList.add('is-open');
        popup.querySelector('.foodnati-popup-close').focus({preventScroll:true});
    }
    popup.querySelector('.foodnati-popup-close').addEventListener('click',closePopup);
    popup.querySelector('.foodnati-popup-backdrop').addEventListener('click',closePopup);
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && activeCard) closePopup(); });
    popupShell.addEventListener('click', e => {
        const button = e.target.closest('button');
        if (!button || !activeCard || button.disabled) return;
        activeCard.changeQuantity(button.classList.contains('foodnati-qty-minus') ? -1 : 1);
    });
    document.addEventListener('foodnati:cartchange', () => syncPopup());
    document.addEventListener('foodnati:cartready', () => syncPopup(false));

    const spinner = document.createElement("div");

    spinner.className = "foodnati-products-loader";

    spinner.innerHTML = `
        <div class="foodnati-products-spinner"></div>
    `;

    function normalize(value) {

        return String(value || "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
    }

    function groupVariants(items) {
        const groups = new Map();
        for (const item of items) {
            const name = String(item.product_name || '').trim();
            const base = name.replace(/(?:\s*[-–—]\s*|\s+|\s*\(\s*)(mini|regular|large|half|full|quarter|small|medium|family|jumbo)\s*\)?$/i, '').trim() || name;
            const key = JSON.stringify([item.restaurant_id, base.toLowerCase(), String(item.category || '').toLowerCase(), String(item.veg_or_nonveg || '').toLowerCase()]);
            if (!groups.has(key)) groups.set(key, {base, items: []});
            const g = groups.get(key);
            if (!g.items.some(v => String(v.id) === String(item.id))) g.items.push(item);
        }
        return [...groups.values()].map(g => {
            if (g.items.length === 1) return g.items[0];
            const variants = g.items.slice().sort((a,b) => (Number(a.foodnati_price)>0?Number(a.foodnati_price):Infinity)-(Number(b.foodnati_price)>0?Number(b.foodnati_price):Infinity));
            return {...variants[0], product_name:g.base, variants};
        });
    }

    const variantStyle = document.createElement('style');
    variantStyle.textContent = `
      #foodnatiProducts .fn-custom-add {display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1.1;background:#effff6;border-radius:inherit;color:#168447;-webkit-text-fill-color:#168447;}
      #foodnatiProducts .fn-custom-add small {font-size:9px;font-weight:500;line-height:1.1;}
      #fnVariantOverlay{position:fixed;inset:0;z-index:2147483000;background:#0007;display:flex;align-items:flex-end;justify-content:center;font-family:inherit;}
      #fnVariantOverlay[hidden]{display:none;}
      .fnv-sheet{background:#fff;color:#222;width:min(100%,540px);max-height:85dvh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px calc(20px + env(safe-area-inset-bottom));box-sizing:border-box;}
      .fnv-head,.fnv-row{display:flex;align-items:center;gap:12px;justify-content:space-between;}
      .fnv-head img{width:68px;height:68px;object-fit:cover;border-radius:10px;}.fnv-head h3{font-size:17px;margin:0;}.fnv-head small{color:#777;}.fnv-info{flex:1;min-width:0;}.fnv-close{border:0;background:#f1f3f4;border-radius:50%;width:32px;height:32px;font-size:22px;}.fnv-row{padding:16px 0;border-bottom:1px solid #eee;}.fnv-row strong,.fnv-row span{display:block;font-size:14px;}.fnv-controls{display:flex;align-items:center;gap:10px;border:1px solid #b6dfc6;border-radius:8px;padding:5px;background:#f3fff7;color:#168447;}.fnv-controls button{border:0;background:transparent;color:#168447;font-size:15px;font-weight:700;padding:6px;cursor:pointer;}.fnv-error{color:#b42318;font-size:12px;}
    `;
    document.head.appendChild(variantStyle);
    const variantOverlay = document.createElement('div');
    variantOverlay.id='fnVariantOverlay'; variantOverlay.hidden=true;
    document.body.appendChild(variantOverlay);
    let variantVersion=0, variantBusy=false, variantRefresh=null;
    function closeVariants(){variantVersion++;variantOverlay.hidden=true;variantRefresh=null;}
    variantOverlay.addEventListener('click',e=>{if(e.target===variantOverlay)closeVariants();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!variantOverlay.hidden)closeVariants();});
    document.addEventListener('foodnati:cartchange',()=>variantRefresh?.());
    document.addEventListener('foodnati:cartready',()=>variantRefresh?.());
    async function openVariants(item){
        if(normalize(item.store_status)!=='open')return;
        closePopup(); const version=++variantVersion;
        variantOverlay.innerHTML='<section class="fnv-sheet" role="dialog" aria-modal="true" aria-label="Choose size"><div class="fnv-head"><img alt=""><div class="fnv-info"><h3></h3><small></small></div><button class="fnv-close" aria-label="Close">×</button></div><h4>Choose your size</h4><div class="fnv-list">Loading…</div><div class="fnv-error" role="status"></div></section>';
        variantOverlay.hidden=false;
        variantOverlay.querySelector('.fnv-close').onclick=closeVariants;
        const img=variantOverlay.querySelector('img'); if(item.image1)img.src=item.image1;else img.hidden=true;
        variantOverlay.querySelector('h3').textContent=item.product_name;
        variantOverlay.querySelector('.fnv-head small').textContent=item.restaurant_name;
        const list=variantOverlay.querySelector('.fnv-list');
        const errorBox=variantOverlay.querySelector('.fnv-error');
        try{
            const ids=item.variants.map(v=>v.id).filter(id=>!detailsCache.has(Number(id)));
            for(let i=0;i<ids.length;i+=100){const {data,error}=await db.from('foodnati').select('id,image1,quantity').in('id',ids.slice(i,i+100));if(error)throw error;if(version!==variantVersion)return;for(const v of data||[])detailsCache.set(Number(v.id),v);}
            if(version!==variantVersion)return;
            const variants=item.variants.map(v=>({...v,...detailsCache.get(Number(v.id))}));
            function render(){
                if(version!==variantVersion)return;
                list.replaceChildren();
                for(const v of variants){
                    const row=document.createElement('div');row.className='fnv-row';
                    const info=document.createElement('div');info.className='fnv-info';
                    const title=document.createElement('strong');
                    const suffix=String(v.product_name||'').match(/(?:\s|[-–—(])(mini|regular|large|half|full|quarter|small|medium|family|jumbo)\s*\)?$/i);
                    title.textContent=suffix?suffix[1].replace(/^./,c=>c.toUpperCase()):(v.quantity||v.product_name);
                    const price=document.createElement('span');price.textContent=Number(v.foodnati_price)>0?'₹'+Number(v.foodnati_price):'Price unavailable';info.append(title,price);
                    const controls=document.createElement('div');controls.className='fnv-controls';
                    const qty=Number(window.foodnatiCart?.getQuantity(v.id,v.restaurant_id)||0);
                    function button(label,delta){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=variantBusy||!(Number(v.foodnati_price)>0);b.onclick=async()=>{if(variantBusy||version!==variantVersion)return;if(!window.foodnatiCart){errorBox.textContent='Cart unavailable';return;}variantBusy=true;errorBox.textContent='';render();try{const old=Number(window.foodnatiCart.getQuantity(v.id,v.restaurant_id)||0);window.foodnatiHapticBridge?.tap?.();await window.foodnatiCart.setQuantity(v.id,v.restaurant_id,Math.max(0,Math.min(99,old+delta)),v);}catch(e){if(version===variantVersion)errorBox.textContent=e.message||'Unable to update cart';}finally{variantBusy=false;variantRefresh?.();refreshCart();}};return b;}
                    if(qty){const n=document.createElement('span');n.textContent=qty;controls.append(button('−',-1),n,button('+',1));}else controls.append(button('ADD',1));
                    row.append(info,controls);list.append(row);
                }
            }
            variantRefresh=render;render();
        }catch(e){if(version===variantVersion)list.textContent=e.message||'Unable to load options';}
    }

    function activeCityId() {
        const village = String(document.body.dataset.village || "").trim().toLowerCase();
        return VILLAGE_CITY_IDS[village] || null;
    }


    function showShimmer() {

        root.replaceChildren();

        for (let i = 0; i < PAGE_SIZE; i++) {

            const skeleton = document.createElement("div");

            skeleton.className = "foodnati-skeleton-card";

            skeleton.innerHTML = `
                <div class="foodnati-skeleton-image">

                    <div class="foodnati-skeleton-bottom">

                        <div class="foodnati-skeleton-meta">
                            <div></div>
                            <div></div>
                        </div>

                        <div class="foodnati-skeleton-add"></div>

                    </div>

                </div>

                <div class="foodnati-skeleton-price"></div>
                <div class="foodnati-skeleton-name"></div>
                <div class="foodnati-skeleton-name-short"></div>
                <div class="foodnati-skeleton-restaurant"></div>
            `;

            root.appendChild(skeleton);
        }
    }

    function hideShimmer() {

        root.querySelectorAll(".foodnati-skeleton-card")
            .forEach(element => element.remove());
    }

    function showSpinner() {

        if (!spinner.isConnected) {
            root.appendChild(spinner);
        }
    }

    function hideSpinner() {

        spinner.remove();
    }

    function showEmpty() {

        root.replaceChildren();

        const empty = document.createElement("div");

        empty.className = "foodnati-products-empty";

        empty.textContent = "No products available";

        root.appendChild(empty);
    }

    function getDeliveryTime(value) {

        const numbers = String(value ?? "").match(/\d+/g);

        if (!numbers || !numbers.length) return null;

        const minutes = Math.max(...numbers.map(Number));

        if (!Number.isFinite(minutes) || minutes <= 0) {
            return null;
        }

        let color;

        if (minutes <= 20) {
            color = "#168447";
        } else if (minutes <= 30) {
            color = "#d99a16";
        } else if (minutes <= 45) {
            color = "#e57826";
        } else {
            color = "#d23c3c";
        }

        const progress = Math.min(minutes / 60, 1);

        const angle = progress * Math.PI * 2;

        const x = 12 + 8 * Math.sin(angle);
        const y = 12 - 8 * Math.cos(angle);

        const fill = progress >= 1
            ? `<circle cx="12" cy="12" r="8" fill="currentColor"/>`
            : `<path d="M12 12 L12 4
                A8 8 0 ${progress > 0.5 ? 1 : 0} 1
                ${x} ${y} Z"
                fill="currentColor"/>`;

        return {
            color,

            label: numbers.length > 1
                ? numbers[0] + "-" + numbers[1] + " mins"
                : minutes + " mins",

            svg: `
                <svg viewBox="0 0 24 24">

                    <circle cx="12"
                            cy="12"
                            r="10"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.8"/>

                    ${fill}

                </svg>
            `
        };
    }

    function updateSelectedCategory() {

        if (!categoryRoot) return;

        categoryRoot.querySelectorAll(".foodnati-category")
            .forEach(category => {

                const label = normalize(
                    category.querySelector("span")?.textContent
                );

                const active = label === selectedCategory;

                category.classList.toggle(
                    "foodnati-category-active",
                    active
                );

                category.setAttribute(
                    "aria-pressed",
                    String(active)
                );
            });
    }

    function bindCategories() {

        if (!categoryRoot) return;

        categoryRoot.addEventListener("click", function (event) {

            const category = event.target.closest(
                ".foodnati-category"
            );

            if (!category || !categoryRoot.contains(category)) {
                return;
            }

            const label = normalize(
                category.querySelector("span")?.textContent
            );

            if (!CATEGORY_MAP[label]) return;

            if (selectedCategory === label) {
                if (label !== "all") selectCategory("all");
                return;
            }

            window.foodnatiHapticBridge?.tap();

            selectCategory(label);
        });

        updateSelectedCategory();
    }

    async function selectCategory(category) {

        if (!CATEGORY_MAP[category]) return;

        selectedCategory = category;
        window.foodnatiSelectedCategory = category;
        window.dispatchEvent(new CustomEvent("foodnati:categorychange", {detail: {category}}));

        updateSelectedCategory();

        if (!initialized) return;

        const version = ++requestVersion;

        loading = false;

        offset = 0;

        hideSpinner();

        root.scrollLeft = 0;

        const keywords = CATEGORY_MAP[category];

        filteredProducts = category === "all" ? [...allProducts] : allProducts.filter(item => {

            const productCategory = normalize(item.category);

            return keywords.some(keyword =>
                productCategory.includes(keyword)
            );
        });

        if (!filteredProducts.length) filteredProducts = [...allProducts];
        filteredProducts = groupVariants(filteredProducts);
        if (category === "all") {
            for (let i = filteredProducts.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [filteredProducts[i], filteredProducts[j]] = [filteredProducts[j], filteredProducts[i]];
            }
        }
        filteredProducts.sort((a, b) => Number(normalize(b.store_status) === "open") - Number(normalize(a.store_status) === "open"));

        showShimmer();

        if (!filteredProducts.length) {

            showEmpty();

            return;
        }

        await loadNextBatch(true, version);
    }

    async function initialize() {

        closePopup();
        closeVariants();
        const version = ++locationVersion;

        requestVersion++;

        initialized = false;
        loading = false;
        offset = 0;

        allProducts = [];
        filteredProducts = [];

        detailsCache.clear();

        hideSpinner();

        root.scrollLeft = 0;

        const cityId = activeCityId();

        if (cityId === null) {

            root.replaceChildren();

            return;
        }

        showShimmer();

        try {

            const { data: city, error: cityError } = await db
                .from("citiemap")
                .select("id,village_name")
                .eq("id", cityId)
                .single();
            if (version !== locationVersion) return;
            if (cityError) throw cityError;

            const {
                data: restaurants,
                error: restaurantError
            } = await db
                .from("patnersfoodnati")
                .select(`
                    restaurant_id,
                    city_id,
                    restaurant_name,
                    restaurant_image,
                    delivery_time,
                    store_status,
                    products
                `)
                .eq("city_id", city.id);

            if (version !== locationVersion) return;

            if (restaurantError) throw restaurantError;

            const assigned = [];

            for (const restaurant of restaurants || []) {

                let products = restaurant.products || [];

                if (typeof products === "string") {

                    try {
                        products = JSON.parse(products);
                    } catch {
                        products = [];
                    }
                }

                if (!Array.isArray(products)) continue;

                for (const item of products) {

                    if (!item || !item.product_id) continue;



                    assigned.push({
                        ...item,
                        restaurant_id: restaurant.restaurant_id,
                        restaurant_name: restaurant.restaurant_name,
                        restaurant_image: restaurant.restaurant_image,
                        delivery_time: restaurant.delivery_time,
                        store_status: restaurant.store_status
                    });
                }
            }

            const ids = [...new Set(
                assigned
                    .map(item => Number(item.product_id))
                    .filter(id =>
                        Number.isFinite(id) && id > 0
                    )
            )];

            const catalog = new Map();

            for (let i = 0; i < ids.length; i += 100) {

                const { data, error } = await db
                    .from("foodnati")
                    .select(`
                        id,
                        product_name,
                        category,
                        veg_or_nonveg
                    `)
                    .in("id", ids.slice(i, i + 100));

                if (version !== locationVersion) return;

                if (error) throw error;

                for (const product of data || []) {

                    catalog.set(
                        Number(product.id),
                        product
                    );
                }
            }

            if (version !== locationVersion) return;

            allProducts = assigned
                .filter(item =>
                    catalog.has(Number(item.product_id))
                )
                .map(item => ({
                    ...item,
                    ...catalog.get(Number(item.product_id))
                }));

            console.info("Foodnati catalog", {restaurants: restaurants?.length || 0, assigned: assigned.length, matched: allProducts.length, categories: [...new Set(allProducts.map(p => p.category))]});
            initialized = true;

            await selectCategory(selectedCategory);

        } catch (error) {

            if (version !== locationVersion) return;

            hideShimmer();
            hideSpinner();

            console.error("Foodnati products error:", error);

            root.textContent = "Unable to load products";
        }
    }

    async function loadNextBatch(
        firstLoad = false,
        version = requestVersion
    ) {

        if (
            version !== requestVersion ||
            loading ||
            offset >= filteredProducts.length
        ) {
            return;
        }

        loading = true;

        let batchSuccess = false;

        const currentProducts = filteredProducts;

        if (!firstLoad) {

            showSpinner();
        }

        try {

            const fragment = document.createDocumentFragment();

            let nextOffset = offset;

            while (
                fragment.childElementCount < PAGE_SIZE &&
                nextOffset < currentProducts.length
            ) {

                if (version !== requestVersion) return;

                const remaining =
                    PAGE_SIZE - fragment.childElementCount;

                const batch = currentProducts.slice(
                    nextOffset,
                    nextOffset + remaining
                );

                const ids = [...new Set(
                    batch.map(item => Number(item.id))
                )];

                const missingIds = ids.filter(
                    id => !detailsCache.has(id)
                );

                if (missingIds.length) {

                    const { data, error } = await db
                        .from("foodnati")
                        .select("id,image1,quantity")
                        .in("id", missingIds);

                    if (version !== requestVersion) return;

                    if (error) throw error;

                    for (const item of data || []) {

                        detailsCache.set(
                            Number(item.id),
                            item
                        );
                    }
                }

                if (version !== requestVersion) return;

                for (const item of batch) {

                    const details = detailsCache.get(
                        Number(item.id)
                    );

                    

                    fragment.appendChild(
                        createProductCard({
                            ...item,
                            ...(details || {})
                        })
                    );
                }

                nextOffset += batch.length;
            }

            if (version !== requestVersion) return;

            if (firstLoad) {

                hideShimmer();

                if (!fragment.childElementCount) {

                    showEmpty();

                } else {

                    root.appendChild(fragment);
                }

            } else {

                root.insertBefore(fragment, spinner);
            }

            offset = nextOffset;

            batchSuccess = true;

        } catch (error) {

            if (version !== requestVersion) return;

            console.error("Batch loading error:", error);

            if (firstLoad) {

                hideShimmer();

                root.textContent = "Unable to load products";
            }

        } finally {

            if (version === requestVersion) {

                hideSpinner();

                loading = false;

                if (
                    batchSuccess &&
                    offset > 0 &&
                    offset < filteredProducts.length &&
                    root.scrollWidth <= root.clientWidth
                ) {

                    requestAnimationFrame(function () {

                        if (version === requestVersion) {

                            loadNextBatch(false, version);
                        }
                    });
                }
            }
        }
    }

    function setControlAvailability(shell, available) {
        shell.setAttribute("aria-disabled", String(!available));
        const card = shell.closest(".foodnati-item-card");
        if (card) card.dataset.storeClosed = String(!available);
        shell.querySelectorAll("button").forEach(button => button.disabled = !available);
    }

    function createProductCard(item) {

        const veg = String(item.veg_or_nonveg || "")
            .trim()
            .toLowerCase();

        const isVeg = [
            "yes",
            "veg",
            "vegetarian"
        ].includes(veg);

        const isNonVeg = [
            "no",
            "nonveg",
            "non-veg",
            "non vegetarian"
        ].includes(veg);

        const available = normalize(item.store_status) === "open";

        const delivery = getDeliveryTime(item.delivery_time);

        const card = document.createElement("article");

        card.className = "foodnati-item-card";

        card.dataset.pid = item.id;
        card.dataset.rid = item.restaurant_id;

        card.innerHTML = `
            <div class="foodnati-image-wrap">

                <div class="foodnati-image-placeholder"></div>

                <img class="foodnati-item-image"
                     loading="lazy"
                     decoding="async">

                <div class="foodnati-image-bottom">

                    <div class="foodnati-item-meta">

                        <div class="foodnati-item-serving">

                            ${isVeg || isNonVeg ? `
                                <span class="${isVeg
                                    ? "foodnati-veg-icon"
                                    : "foodnati-nonveg-icon"}">
                                </span>
                            ` : ""}

                            <span class="foodnati-item-quantity"></span>

                        </div>

                        <div class="foodnati-item-time"
                             ${delivery ? "" : "hidden"}>

                            ${delivery ? delivery.svg : ""}

                            <span></span>

                        </div>

                    </div>

                </div>

                <div class="foodnati-add-btn" style="padding:0">
                    <button type="button" class="foodnati-qty-add" aria-label="Add item">ADD</button>
                    <div class="foodnati-qty-control" hidden>
                        <button type="button" class="foodnati-qty-minus" aria-label="Decrease quantity">−</button>
                        <div class="foodnati-qty-number" aria-live="polite"></div>
                        <button type="button" class="foodnati-qty-plus" aria-label="Increase quantity">+</button>
                    </div>
                </div>

            </div>

            <div class="foodnati-item-content">

                <div class="foodnati-item-price"></div>

                <h3 class="foodnati-item-name">
                    <span class="foodnati-product-title"></span>
                </h3>

                <div class="foodnati-item-restaurant"></div>

            </div>
        `;

        const image = card.querySelector(
            ".foodnati-item-image"
        );

        const placeholder = card.querySelector(
            ".foodnati-image-placeholder"
        );

        image.addEventListener("load", function () {

            placeholder.remove();

            image.classList.add("foodnati-image-ready");

        }, { once: true });

        image.addEventListener("error", function () {

            placeholder.classList.add("foodnati-image-failed");

        }, { once: true });

        image.alt = item.product_name || "";
        if (item.image1) image.src = item.image1;
        else placeholder.classList.add("foodnati-image-failed");

        if (image.complete && image.naturalWidth > 0) {

            placeholder.remove();

            image.classList.add("foodnati-image-ready");
        }

        card.querySelector(
            ".foodnati-item-quantity"
        ).textContent = item.quantity || "";

        if (delivery) {

            const time = card.querySelector(
                ".foodnati-item-time"
            );

            time.style.setProperty(
                "--foodnati-time-color",
                delivery.color
            );

            time.querySelector("span").textContent =
                delivery.label;
        }

        card.querySelector(
            ".foodnati-item-price"
        ).textContent =
            Number(item.foodnati_price) > 0 ? "₹" + Number(Number(item.foodnati_price).toFixed(2)) : "Price unavailable";

        card.querySelector(
            ".foodnati-product-title"
        ).textContent = item.product_name || "";

        card.querySelector(
            ".foodnati-item-restaurant"
        ).textContent = item.restaurant_name || "";

        const shell = card.querySelector(".foodnati-add-btn");
        const add = shell.querySelector(".foodnati-qty-add");
        const controls = shell.querySelector(".foodnati-qty-control");
        const number = shell.querySelector(".foodnati-qty-number");
        if (item.variants?.length > 1) {
            add.classList.add('fn-custom-add');
            add.innerHTML='<span>ADD</span><small>customise</small>';
            add.setAttribute('aria-label','Customise '+item.product_name);
            card.querySelector('.foodnati-item-quantity').textContent='';
            const price=card.querySelector('.foodnati-item-price');
            if(Number(item.foodnati_price)>0)price.textContent='₹'+Number(item.foodnati_price)+' onwards';
            setControlAvailability(shell,available && item.variants.some(v=>Number(v.foodnati_price)>0));
            card.refreshQuantity=()=>{const n=item.variants.reduce((sum,v)=>sum+Number(window.foodnatiCart?.getQuantity(v.id,v.restaurant_id)||0),0);add.querySelector('span').textContent=n?String(n)+' added':'ADD';};
            card.refreshQuantity();
            add.addEventListener('click',()=>openVariants(item));
            card.addEventListener('click',e=>{if(!e.target.closest('.foodnati-add-btn'))openVariants(item);});
            return card;
        }
        const getQty = () => window.foodnatiCart?.getQuantity(item.id, item.restaurant_id) || 0;
        let timer;
        let renderedQuantity = -1;
        function render(old, next, animate) {
            if (renderedQuantity === next) return;
            old = renderedQuantity;
            renderedQuantity = next;
            clearTimeout(timer);
            add.hidden = next > 0;
            controls.hidden = next === 0;
            number.replaceChildren();
            if (!next) return;
            const incoming = document.createElement("span");
            incoming.textContent = next;
            if (animate && old > 0) {
                const outgoing = document.createElement("span");
                outgoing.textContent = old;
                outgoing.setAttribute("aria-hidden", "true");
                const direction = next > old ? "up" : "down";
                outgoing.className = "foodnati-qty-out-" + direction;
                incoming.className = "foodnati-qty-in-" + direction;
                number.append(outgoing, incoming);
                timer = setTimeout(() => {
                    outgoing.remove();
                    incoming.className = "";
                }, 180);
            } else number.appendChild(incoming);
        }
        let busy = false;
        async function change(delta) {
            if (busy || shell.getAttribute("aria-disabled") === "true" || !window.foodnatiCart) return;
            const old = getQty();
            const next = Math.max(0, Math.min(99, old + delta));
            if (old === next) return;
            busy = true;
            try {
                window.foodnatiHapticBridge?.tap?.();
                const ok = await window.foodnatiCart.setQuantity(item.id, item.restaurant_id, next, item);
                if (ok) {
                    render(old, getQty(), true);
                    if (delta > 0 && old === 0 && getQty() === 1) {
                        const version = locationVersion;
                        const { data: restaurant, error } = await db
                            .from("patnersfoodnati")
                            .select("*")
                            .eq("restaurant_id", item.restaurant_id)
                            .single();
                        await new Promise(resolve => setTimeout(resolve, 200));
                        if (!error && restaurant && version === locationVersion &&
                            card.isConnected && typeof window.openFoodnatiRestaurantDetails === "function") {
                            closePopup();
                            const loader = document.getElementById("foodnatiTapLoader");
                            if (loader && loader.hidden) {
                                loader.hidden = false;
                                try {
                                    await new Promise(resolve => setTimeout(resolve, 1400));
                                    if (version === locationVersion && card.isConnected) {
                                        window.openFoodnatiRestaurantDetails(restaurant);
                                    }
                                } finally {
                                    loader.hidden = true;
                                }
                            } else if (!loader) {
                                window.openFoodnatiRestaurantDetails(restaurant);
                            }
                        }
                    }
                }
            } finally { busy = false; render(old, getQty(), true); syncPopup(); }
        }
        setControlAvailability(shell, available);
        render(0, getQty(), false);
        card.refreshQuantity = () => { if (!busy) render(0, getQty(), true); };
        card.getQuantity = getQty;
        card.changeQuantity = change;
        card.addEventListener('click', event => {
            if (event.target.closest('.foodnati-add-btn')) return;
            openPopup(card, item, isVeg, isNonVeg);
        });
        add.addEventListener("click", () => change(1));
        controls.querySelector(".foodnati-qty-minus").addEventListener("click", () => change(-1));
        controls.querySelector(".foodnati-qty-plus").addEventListener("click", () => change(1));

        return card;
    }

    root.addEventListener("scroll", function () {

        if (
            !initialized ||
            loading ||
            offset >= filteredProducts.length
        ) {
            return;
        }

        const remaining =
            root.scrollWidth -
            root.clientWidth -
            root.scrollLeft;

        if (remaining <= 40) {

            loadNextBatch(false, requestVersion);
        }

    }, { passive: true });

    let previousCityId = activeCityId();
    new MutationObserver(() => {
        const next = activeCityId();
        if (next !== previousCityId) {
            previousCityId = next;
            initialize();
        }
    }).observe(document.body, {attributes: true, attributeFilter: ["data-village"]});

    window.addEventListener("foodnati:locationchange", function () {
        const nextCityId = activeCityId();
        if (nextCityId === previousCityId) {
            root.querySelectorAll(".foodnati-add-btn").forEach(button => {
                const card = button.closest(".foodnati-item-card");
                const item = allProducts.find(p => String(p.id) === card.dataset.pid && String(p.restaurant_id) === card.dataset.rid);
                setControlAvailability(button, !!item && normalize(item.store_status) === "open");
            });
            syncPopup(false);
            return;
        }
        previousCityId = nextCityId;
        initialize();
    });

    bindCategories();

    await initialize();

})();
