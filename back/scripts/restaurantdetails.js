(function () {
    "use strict";

    let page, image, back, hero, spinner;
    let previousOverflow, previousFocus;
    let menuVersion = 0, menuItems = [];
    let category = "", lowToHigh = false;
    let currentRestaurantId = null;
    let requestedCategory = "", autoScrollCategory = false;
    const matchesRequested = value => window.foodnatiCategoryMatches?.(value, requestedCategory) ?? false;

    const COLOR_ONE = "#FFD600";
    const COLOR_TWO = "#FFFFFF";
    const COLOR_THREE = "#FFD600";

    const MIN_PULL = 12;
    const MAX_PULL = 65;
    const PULL_RESISTANCE = 0.40;

    let startX = 0;
    let startY = 0;

    let canPull = false;
    let hapticPlayed = false;

    let hideTimer = null;
    let frame = 0;
    let pendingDistance = 0;

    function imageURL(value) {

        if (typeof value === "string") {

            value = value.trim();

            try {
                return imageURL(JSON.parse(value));
            } catch {
                return value;
            }
        }

        if (Array.isArray(value)) {
            return imageURL(value[0]);
        }

        if (value && typeof value === "object") {

            return imageURL(
                value.current ||
                value.url ||
                value.image_url
            );
        }

        return "";
    }

    function createPage() {

        page = document.createElement("section");

        page.id = "foodnatiRestaurantDetails";
        if (/Android/i.test(navigator.userAgent)) {
            page.style.setProperty("--fnd-back-top", "31px");
        }
        page.hidden = true;

        page.setAttribute("role", "dialog");
        page.setAttribute("aria-modal", "true");

        page.innerHTML = `
            <div class="fnd-hero">

                <img class="fnd-image" alt="" hidden>

                <div class="fnd-pull-spinner"
                     aria-hidden="true">

                    <svg class="fnd-spinner-circle"
                         viewBox="0 0 40 40"
                         xmlns="http://www.w3.org/2000/svg">

                        <defs>

                            <linearGradient
                                id="fndSpinnerGradient"
                                x1="0%"
                                y1="0%"
                                x2="100%"
                                y2="100%">

                                <stop offset="0%"
                                      stop-color="${COLOR_ONE}"/>

                                <stop offset="20%"
                                      stop-color="${COLOR_ONE}"/>

                                <stop offset="55%"
                                      stop-color="${COLOR_TWO}"/>

                                <stop offset="100%"
                                      stop-color="${COLOR_THREE}"/>

                            </linearGradient>

                        </defs>

                        <path d="M20 5 A15 15 0 1 1 5 20"
                              fill="none"
                              stroke="url(#fndSpinnerGradient)"
                              stroke-width="4.5"
                              stroke-linecap="round"/>

                        <path d="M1.5 24 L5 19 L9 23"
                              fill="none"
                              stroke="${COLOR_THREE}"
                              stroke-width="3.2"
                              stroke-linecap="round"
                              stroke-linejoin="round"/>

                    </svg>

                </div>

                <button class="fnd-back"
                        type="button"
                        aria-label="Go back">

                    <i class="fa fa-arrow-left"
                       aria-hidden="true"></i>

                </button>

            </div>
            <div class="fnd-details-sheet">
                <div class="fnd-closed-banner" hidden>
                    <svg viewBox="0 0 340 40" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M0 0 H340 V17 Q340 22 335 26 L325 33 Q322 36 316 36 H24 Q18 36 15 33 L5 26 Q0 22 0 17 Z" fill="#eeeeee"/>
                    </svg>
                    <span>Currently closed</span>
                </div>
                <h2 class="fnd-restaurant-name"></h2>
                <div class="fnd-restaurant-meta">
                    <div class="fnd-google-rating">
                        <svg viewBox="0 0 48 48" aria-hidden="true">
                            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
                            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.9 46.98 24.55Z"/>
                            <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.78 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A24 24 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78Z"/>
                            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.8l-7.73-6C30.02 37.65 27.25 38.5 24 38.5c-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
                        </svg>
                        <i class="fa fa-star" aria-hidden="true"></i>
                        <span class="fnd-rating-value"></span>
                    </div>

<span class="fnd-meta-dot fnd-first-dot">|</span>

<div class="fnd-delivery-time">
    <i class="fa fa-clock" aria-hidden="true"></i>
    <span class="fnd-time-value"></span>
</div>

<span class="fnd-meta-dot fnd-address-dot">|</span>

<span class="fnd-address"></span>
                </div>
                <div class="fnd-price-offer">

    <div class="fnd-offer-icon">

        <svg viewBox="0 0 104 64"
             xmlns="http://www.w3.org/2000/svg">

            <path
                d="M52 13
                   C34 -9 3 5 3 32
                   C3 59 34 73 52 51
                   C70 73 101 59 101 32
                   C101 5 70 -9 52 13Z"
                fill="none"
                stroke="currentColor"
                stroke-width="3.5"
                stroke-linejoin="round"/>

            <g transform="translate(5 0)">

                <path
                    d="M28 46
                       C24 42 13 33 13 25
                       C13 16 24 15 28 22
                       C33 15 44 16 44 25
                       C44 33 33 42 28 46Z"
                    fill="currentColor"/>

                <circle cx="37" cy="23"
                        r="3.2" fill="#ffffff"/>

            </g>

            <g transform="translate(49 0)">

                <path
                    d="M28 46
                       C24 42 13 33 13 25
                       C13 16 24 15 28 22
                       C33 15 44 16 44 25
                       C44 33 33 42 28 46Z"
                    fill="currentColor"/>

                <circle cx="37" cy="23"
                        r="3.2" fill="#ffffff"/>

            </g>

        </svg>

    </div>

    <div class="fnd-offer-content">

        <div class="fnd-offer-title">
            20% LOWER PRICES vs OTHER APPS
        </div>

        <div class="fnd-offer-subtitle">
            Prices seen only on Foodnati
        </div>

    </div>

</div>


<div class="fnd-menu-search">

    <svg viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         stroke-width="1.8"
         stroke-linecap="round"
         aria-hidden="true">

        <circle cx="10.5" cy="10.5" r="6.5"/>
        <path d="M16 16L21 21"/>

    </svg>

    <input
        type="search"
        id="fndMenuSearch"
        placeholder="Search for dishes"
        aria-label="Search for dishes"
        autocomplete="off">

</div>
                <div class="fnd-menu-filters">
                    <button type="button" class="fnd-food-filter fnd-veg-filter" data-filter="veg" aria-label="Vegetarian" aria-pressed="false">
                        <span class="fnd-filter-track"><span class="fnd-filter-thumb"><span class="fnd-filter-circle"></span></span></span>
                    </button>
                    <button type="button" class="fnd-food-filter fnd-nonveg-filter" data-filter="nonveg" aria-label="Non-vegetarian" aria-pressed="false">
                        <span class="fnd-filter-track"><span class="fnd-filter-thumb"><span class="fnd-filter-circle"></span></span></span>
                    </button>
                    <button type="button" class="fnd-menu-chip fnd-price-sort" aria-pressed="false">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V4m-3 3 3-3 3 3M11 7h5M11 12h8M11 17h11"/></svg>
                        Low to High
                    </button>
                    <span class="fnd-category-loader" hidden></span>
                    <div class="fnd-dynamic-categories"></div>
                </div>
                <div class="fnd-menu-products"></div>
                <footer class="fnd-menu-footer" hidden>

    <h3>Disclaimer :</h3>

    <ul>
        <li>Menu prices may vary from restaurant prices.</li>

        <li>Nutritional information, where available, is indicative and may vary depending on ingredients and portion size.</li>

        <li>An average active adult requires 2,000 kcal per day; individual calorie needs may vary.</li>

        <li>Dish  Images details may be AI-generated.</li>

        <li>Food images may be AI-generated and are for illustrative purposes only. Actual dishes may vary.</li>
    </ul>

    <div class="fnd-footer-license">
        <img src="fssai.png" alt="FSSAI">
        <span class="fnd-footer-license-text"></span>
    </div>

    <div class="fnd-footer-restaurant">

        <h3 class="fnd-footer-name"></h3>

        <div class="fnd-footer-city"></div>

        <div class="fnd-footer-address">
            <i class="fa fa-map-marker-alt" aria-hidden="true"></i>
            <span></span>
        </div>

    </div>

</footer>
            </div>
        `;

        document.body.appendChild(page);
        const cardStyle = document.createElement("style");
        cardStyle.textContent = `#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-card {
    width: 150px;
    flex: 0 0 150px;
    background: transparent;
    border: none;
    box-shadow: none;
    font-family: 'Nunito Sans', Arial, sans-serif;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-image-wrap {
    position: relative;
    width: 100%;
    background: #edf2ee;
    border-radius: 14px;
    overflow: visible;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-image {
    display: block;
    width: 100%;
    height: 132px;
    object-fit: cover;
    border-radius: 14px 14px 0 0;
    opacity: 0;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-image.foodnati-image-ready {
    opacity: 1;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-image-bottom {
    width: 100%;
    height: 35px;
    min-height: 35px;
    background: #edf2ee;
    border-radius: 0 0 14px 14px;
    padding: 4px 66px 4px 9px;
    display: flex;
    align-items: center;
    border: 1px solid #e2e7e3;
    border-top: none;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-meta {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-serving,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-time {
    display: flex;
    align-items: center;
    gap: 4px;
    color: #626762;
    font-family: 'Nunito Sans', Arial, sans-serif;
    font-size: 10px;
    font-weight: 800;
    line-height: 1.15;
    white-space: nowrap;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-quantity,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-time span {
    overflow: hidden;
    text-overflow: ellipsis;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-time[hidden] {
    display: none;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-time svg {
    width: 9px;
    height: 9px;
    min-width: 9px;
    flex: 0 0 9px;
    display: block;
    color: var(--foodnati-time-color, #168447);
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-veg-icon,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-nonveg-icon {
    box-sizing: border-box;
    width: 9px;
    height: 9px;
    min-width: 9px;
    flex: 0 0 9px;
    border: 1px solid currentColor;
    border-radius: 1.5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-veg-icon {
    color: #34894b;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-nonveg-icon {
    color: #b52b2b;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-veg-icon::after,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-nonveg-icon::after {
    content: "";
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: currentColor;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn {
    position: absolute;
    right: 0;
    bottom: 0;
    z-index: 5;

    width: 62px;
    height: 36px;

    display: flex;
    align-items: center;
    justify-content: center;

    /* Change ADD button colors here */
    background: #e7fff2;
    color: #e91e63;
    -webkit-text-fill-color: #e91e63;

    border: 1px solid #171717;
    border-radius: 11px;

    box-shadow: 1.5px 2px 0 #171717;

    font-family: 'Nunito Sans', Arial, sans-serif;
    font-size: 12px;
    font-weight: 900;
    line-height: 1;
    letter-spacing: 0;

    padding: 0;
    margin: 0;
    opacity: 1;

    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
    -webkit-tap-highlight-color: transparent;

    user-select: none;
    -webkit-user-select: none;

    transition:
        transform 0.1s ease,
        box-shadow 0.1s ease;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn:not(:disabled):active {
    transform: translate(1.5px, 2px);
    box-shadow: 0 0 0 #171717;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn:disabled {
    opacity: 1;
    background: #e7fff2;
    color: #e91e63;
    -webkit-text-fill-color: #e91e63;
    border-color: #171717;
    box-shadow: 1.5px 2px 0 #171717;
    cursor: not-allowed;
    pointer-events: none;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-content {
    width: 100%;
    padding: 9px 0 0;
    background: transparent;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-price {
    font-family: 'Nunito Sans', Arial, sans-serif;
    font-size: 16px;
    font-weight: 800;
    color: #222222;
    line-height: 1.2;
    letter-spacing: 0;
    margin-bottom: 3px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-name {
    font-family: 'Nunito Sans', Arial, sans-serif;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
    color: #282828;
    margin: 0;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-product-title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-restaurant {
    width: 100%;
    font-family: 'Nunito Sans', Arial, sans-serif;
    font-size: 10px;
    font-weight: 500;
    color: #858585;
    line-height: 1.4;
    margin-top: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-card {
    width: 150px;
    flex: 0 0 150px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-image {
    position: relative;
    width: 100%;
    height: 167px;
    border-radius: 14px;
    overflow: hidden;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-bottom {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 35px;
    background: #f0f0f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px 6px 5px 9px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-meta {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-meta div {
    width: 48px;
    height: 7px;
    border-radius: 4px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-add {
    width: 62px;
    height: 28px;
    border-radius: 9px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-price {
    width: 42px;
    height: 13px;
    margin-top: 10px;
    border-radius: 4px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-name {
    width: 90%;
    height: 10px;
    margin-top: 6px;
    border-radius: 4px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-name-short {
    width: 60%;
    height: 10px;
    margin-top: 5px;
    border-radius: 4px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-restaurant {
    width: 48%;
    height: 8px;
    margin-top: 5px;
    border-radius: 4px;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-image-placeholder {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 132px;
    border-radius: 14px 14px 0 0;
    pointer-events: none;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-image,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-meta div,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-add,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-price,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-name,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-name-short,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-restaurant,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-image-placeholder {
    background: linear-gradient(
        90deg,
        #eeeeee 25%,
        #f8f8f8 50%,
        #eeeeee 75%
    );

    background-size: 200% 100%;
    animation: foodnatiProductShimmer 1.3s linear infinite;
}

@keyframes foodnatiProductShimmer {
    from {
        background-position: 200% 0;
    }

    to {
        background-position: -200% 0;
    }
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-image-placeholder.foodnati-image-failed {
    animation: none;
    background: #eeeeee;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-products-loader {
    width: 45px;
    height: 167px;
    flex: 0 0 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-products-spinner {
    width: 23px;
    height: 23px;
    box-sizing: border-box;

    /* Change spinner colors here */
    border: 3px solid #ffffff;
    border-top-color: #ffcf00;
    border-bottom-color: #ffcf00;

    border-radius: 50%;

    animation: foodnatiProductSpin 0.25s linear infinite;
}

@keyframes foodnatiProductSpin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}





#foodnatiRestaurantDetails .fnd-menu-products .foodnati-products-empty {
    width: 100%;
    flex: 0 0 100%;
    padding: 35px 12px;
    font-family: 'Nunito Sans', Arial, sans-serif;
    font-size: 12px;
    font-weight: 500;
    color: #858585;
    text-align: center;
}

@media (prefers-reduced-motion: reduce) {
    #foodnatiRestaurantDetails .fnd-menu-products .foodnati-skeleton-card *,
    #foodnatiRestaurantDetails .fnd-menu-products .foodnati-image-placeholder,
    #foodnatiRestaurantDetails .fnd-menu-products .foodnati-products-spinner {
        animation: none;
    }
}#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn {
    overflow: hidden;
    transition:
        transform 0.12s ease,
        box-shadow 0.12s ease;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn:active {
    transform: translate(1.5px, 2px);
    box-shadow: 0 0 0 #171717;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-control {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    animation: foodnatiQtyEnter 0.18s ease both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-minus,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-plus {
    width: 20px;
    height: 100%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: none;
    padding: 0;
    color: #e91e63;
    font-size: 17px;
    font-weight: 800;
    cursor: pointer;
    transition: transform 0.12s ease;
    -webkit-tap-highlight-color: transparent;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-minus:active,
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-plus:active {
    transform: scale(0.82);
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-number {
    position: relative;
    flex: 1;
    height: 20px;
    overflow: hidden;
    color: #e91e63;
    font-size: 12px;
    font-weight: 900;
    line-height: 20px;
    text-align: center;
    font-variant-numeric: tabular-nums;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-number span {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-out-up {
    animation: foodnatiQtyOutUp 0.18s ease both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-in-up {
    animation: foodnatiQtyInUp 0.18s ease both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-out-down {
    animation: foodnatiQtyOutDown 0.18s ease both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-in-down {
    animation: foodnatiQtyInDown 0.18s ease both;
}

@keyframes foodnatiQtyOutUp {
    from { transform: translateY(0); }
    to { transform: translateY(-100%); }
}

@keyframes foodnatiQtyInUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
}

@keyframes foodnatiQtyOutDown {
    from { transform: translateY(0); }
    to { transform: translateY(100%); }
}

@keyframes foodnatiQtyInDown {
    from { transform: translateY(-100%); }
    to { transform: translateY(0); }
}

@keyframes foodnatiQtyEnter {
    from {
        opacity: 0;
        transform: scale(0.88);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}

@media (prefers-reduced-motion: reduce) {
    #foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-control,
    #foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-number span {
        animation-duration: 0.01ms;
    }
}#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn {
    overflow: hidden;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-control {
    animation: none;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-minus {
    animation: foodnatiMinusEnter 0.2s 
        cubic-bezier(0.22, 1, 0.36, 1) both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-plus {
    animation: foodnatiPlusEnter 0.2s 
        cubic-bezier(0.22, 1, 0.36, 1) both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-number {
    animation: foodnatiNumberEnter 0.2s 
        cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes foodnatiMinusEnter {
    from {
        transform: translateX(40px);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes foodnatiPlusEnter {
    from {
        transform: translateX(-40px);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes foodnatiNumberEnter {
    from {
        transform: translateY(-22px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-exit 
.foodnati-qty-minus {
    animation: foodnatiMinusExit 0.2s ease both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-exit 
.foodnati-qty-plus {
    animation: foodnatiPlusExit 0.2s ease both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-exit 
.foodnati-qty-number {
    animation: foodnatiNumberExit 0.2s ease both;
}

@keyframes foodnatiMinusExit {
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(40px);
        opacity: 0;
    }
}

@keyframes foodnatiPlusExit {
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(-40px);
        opacity: 0;
    }
}

@keyframes foodnatiNumberExit {
    from {
        transform: translateY(0);
        opacity: 1;
    }
    to {
        transform: translateY(-22px);
        opacity: 0;
    }
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-text {
    display: inline-block;
    animation: foodnatiAddEnter 0.2s ease both;
}

#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-text-exit {
    animation: foodnatiAddExit 0.15s ease both;
}

@keyframes foodnatiAddEnter {
    from {
        opacity: 0;
        transform: scale(0.8);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}

@keyframes foodnatiAddExit {
    from {
        opacity: 1;
        transform: scale(1);
    }
    to {
        opacity: 0;
        transform: scale(0.8);
    }
}

@media (prefers-reduced-motion: reduce) {
    #foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn * {
        animation-duration: 0.01ms;
    }
}
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-item-card {width:100%;min-width:0;flex:none;}
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-control[hidden],#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-add[hidden]{display:none!important;}
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-qty-add{width:100%;height:100%;border:0;padding:0;background:transparent;color:inherit;-webkit-text-fill-color:inherit;font:inherit;cursor:pointer;}
#foodnatiRestaurantDetails .fnd-menu-products .foodnati-add-btn[aria-disabled="true"]{opacity:.5;cursor:not-allowed;}
`;
        cardStyle.textContent += `
#foodnatiRestaurantDetails .fnd-details-sheet > .fnd-closed-banner {
    position: relative;
    width: calc(100% + 36px) !important;
    max-width: none !important;
    height: 34px;
    margin: -20px -18px 12px !important;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    isolation: isolate;
    overflow: hidden;
    border-radius: 24px 24px 0 0;
}
#foodnatiRestaurantDetails .fnd-closed-banner[hidden] { display: none !important; }
#foodnatiRestaurantDetails .fnd-closed-banner svg { position:absolute; inset:0; width:100%; height:100%; display:block; pointer-events:none; }
#foodnatiRestaurantDetails .fnd-closed-banner span { position:relative; font-size:11px; font-weight:600; color:#666; margin-top:-3px; padding:0; }
`;
        page.appendChild(cardStyle);

        const filterButtons = page.querySelectorAll(".fnd-food-filter");
        page.dataset.foodFilter = "all";
        filterButtons.forEach(button => {
            button.addEventListener("click", () => {
                const wasActive = button.classList.contains("active");
                filterButtons.forEach(item => {
                    const active = item === button && !wasActive;
                    item.classList.toggle("active", active);
                    item.setAttribute("aria-pressed", String(active));
                });
                page.dataset.foodFilter = wasActive ? "all" : button.dataset.filter;
                publishMenu();
                try { window.foodnatiHapticBridge?.tap?.(); } catch (_) {}
            });
        });

        page.querySelector(".fnd-price-sort").addEventListener("click", event => {
            lowToHigh = !lowToHigh;
            event.currentTarget.classList.toggle("active", lowToHigh);
            event.currentTarget.setAttribute("aria-pressed", String(lowToHigh));
            tapFilter();
            publishMenu();
        });
        page.querySelector("#fndMenuSearch").addEventListener("input", publishMenu);

        hero = page.querySelector(".fnd-hero");
        image = page.querySelector(".fnd-image");
        back = page.querySelector(".fnd-back");
        spinner = page.querySelector(".fnd-pull-spinner");

        back.addEventListener("click", close);

        image.addEventListener("error", () => {
            image.hidden = true;
        });

        page.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                if (!page.querySelector("#fndItemsPopup").hidden) closeItemsMenu();
                else close();
            }

            if (event.key === "Tab") {
                const controls = [...page.querySelectorAll("button:not([disabled]), input:not([disabled])")].filter(el => el.getClientRects().length);
                const first = controls[0], last = controls[controls.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault(); last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault(); first?.focus();
                }
            }

        });

        page.addEventListener("scroll", maybeLoadNext, {passive:true});
        document.addEventListener("foodnati:cartchange",()=>page.querySelectorAll(".foodnati-item-card").forEach(card=>card.refreshQuantity?.()));
        setupItemsMenu();
        bindSwipeBack();
        bindPull();
    }


    let itemsTimer, itemsJump=0;
    function setupItemsMenu(){
        const style=document.createElement('style');
        style.textContent=`
#fndItemsBtn,#fndItemsPopup,#fndItemsShade{position:fixed;box-sizing:border-box}
#fndItemsBtn{right:18px;bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:20;width:72px;height:72px;border:0;border-radius:50%;background:#05080f;color:white;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;box-shadow:0 7px 22px #0003;cursor:pointer;-webkit-tap-highlight-color:transparent}
#fndItemsBtn span{font:700 11px/1 Arial,sans-serif}
#fndItemsBtn svg{width:28px;height:30px;overflow:visible}
#fndItemsBtn .book-inner-page{transform-origin:6px 10px;transform-box:view-box;transform:skewY(9deg)}
#fndItemsBtn.scrolling .book-inner-page{animation:fndBookPageRotate .85s ease-in-out infinite}
@keyframes fndBookPageRotate{0%,100%{transform:skewY(9deg) scaleX(1)}35%{transform:skewY(-3deg) scaleX(1.06)}65%{transform:skewY(-12deg) scaleX(.94)}}
#fndItemsShade{inset:0;background:#0005;z-index:18}
#fndItemsPopup{right:18px;bottom:calc(204px + env(safe-area-inset-bottom,0px));z-index:19;width:250px;max-width:calc(100vw - 36px);max-height:45dvh;overflow:auto;scrollbar-width:none;-ms-overflow-style:none;overscroll-behavior:contain;background:white;color:#222;border-radius:14px;padding:10px 16px;box-shadow:0 6px 25px #0003}
#fndItemsPopup::-webkit-scrollbar{display:none;width:0;height:0}
#fndItemsPopup button{display:block;width:100%;border:0;background:transparent;text-align:left;padding:12px 0;font:600 14px/1.4 Arial,sans-serif;color:#222;cursor:pointer}
#fndItemsPopup button:disabled{opacity:.5}
#fndItemsPopup button span{color:#777;font-weight:400;margin-left:5px}
#fndItemsBtn[hidden],#fndItemsPopup[hidden],#fndItemsShade[hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){#fndItemsBtn.scrolling .book-inner-page{animation:none}}
`;
        page.append(style);
        const wrap=document.createElement('div');
        wrap.innerHTML=`<div id="fndItemsShade" hidden></div><div id="fndItemsPopup" hidden></div><button id="fndItemsBtn" type="button" aria-expanded="false" aria-controls="fndItemsPopup" hidden><svg viewBox="0 0 34 38" fill="none" stroke="white" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10 L20 3 Q25 1 25 6 V13"/><path class="book-inner-page" fill="#05080f" d="M6 10 H24 Q28 10 28 15 V29 Q28 33 24 33 H11 Q6 33 6 28 Z"/><path fill="#05080f" d="M6 10 L24 13 Q28 14 28 19 V32 Q28 36 24 35 L12 33 Q6 32 6 27 Z"/></svg><span>ITEMS</span></button>`;
        page.append(wrap);
        const btn=page.querySelector('#fndItemsBtn'),popup=page.querySelector('#fndItemsPopup');
        btn.onclick=()=>{if(!popup.hidden){closeItemsMenu();return;}popup.hidden=false;page.querySelector('#fndItemsShade').hidden=false;btn.setAttribute('aria-expanded','true');btn.classList.remove('scrolling');};
        page.querySelector('#fndItemsShade').onclick=closeItemsMenu;
        page.addEventListener('scroll',()=>{if(btn.hidden||!popup.hidden)return;btn.classList.add('scrolling');clearTimeout(itemsTimer);itemsTimer=setTimeout(()=>btn.classList.remove('scrolling'),850);},{passive:true});
    }
    function closeItemsMenu(){
        const btn=page.querySelector('#fndItemsBtn');
        page.querySelector('#fndItemsPopup').hidden=true;page.querySelector('#fndItemsShade').hidden=true;btn.setAttribute('aria-expanded','false');
    }
    function updateItemsMenu(groups){
        itemsJump++;closeItemsMenu();
        const btn=page.querySelector('#fndItemsBtn'),popup=page.querySelector('#fndItemsPopup');
        btn.hidden=!groups.size;btn.disabled=false;popup.replaceChildren();
        for(const [key,group] of groups){
            const option=element('button','fnd-items-option',group.name);option.type='button';option.append(element('span','','('+group.items.length+')'));
            option.onclick=()=>jumpToItemsCategory(key);popup.append(option);
        }
    }
    async function jumpToItemsCategory(key){
        closeItemsMenu();const token=++itemsJump,version=renderVersion,btn=page.querySelector('#fndItemsBtn');
        btn.disabled=true;btn.classList.add('scrolling');
        try{
            while(!sections.has(key)&&cursor<pending.length){
                if(token!==itemsJump||version!==renderVersion||page.hidden)return;
                if(batchBusy){await new Promise(resolve=>setTimeout(resolve,60));continue;}
                const before=cursor;await loadNextProducts();if(cursor===before)break;
            }
            if(token!==itemsJump||version!==renderVersion||page.hidden)return;
            const target=sections.get(key)?.parentElement;
            if(target)page.scrollTo({top:page.scrollTop+target.getBoundingClientRect().top-page.getBoundingClientRect().top-12,behavior:'smooth'});
        }finally{if(token===itemsJump){btn.disabled=false;btn.classList.remove('scrolling');}}
    }

    function tapFilter() {
        try { window.foodnatiHapticBridge?.tap?.(); } catch (_) {}
    }

    function normalize(value) {
        return String(value ?? "").trim().toLowerCase();
    }

    function baseName(name) { return String(name || '').trim().replace(/(?:\s*[-–—]\s*|\s+|\s*\()(?:(?:mini|regular|large|half|full|quarter|small|medium|family)|(?:\d+(?:\.\d+)?\s*(?:kg|gms?|grams|pcs)))[)]?$/i, '').trim(); }
    function groupProducts(items) {
        const groups = new Map();
        for (const p of items) {
            const key = JSON.stringify([p.restaurant_id, baseName(p.product_name).toLowerCase(), normalize(p.category), normalize(p.veg_or_nonveg)]);
            if (!groups.has(key)) groups.set(key, []);
            if (!groups.get(key).some(v => String(v.id) === String(p.id))) groups.get(key).push(p);
        }
        return [...groups.values()].map(v => {
            if (v.length === 1) return v[0];
            v.sort((a,b) => (Number(a.foodnati_price)>0?Number(a.foodnati_price):Infinity)-(Number(b.foodnati_price)>0?Number(b.foodnati_price):Infinity));
            return {...v[0], product_name:baseName(v[0].product_name), variants:v};
        });
    }
    function publishMenu() {
        const query = normalize(page.querySelector("#fndMenuSearch").value);
        const food = page.dataset.foodFilter;
        const items = menuItems.filter(item => {
            const type = normalize(item.veg_or_nonveg).replace(/[\s_-]/g, "");
            return (food === "all" || (food === "veg" ? ["yes", "veg", "vegetarian"].includes(type) : ["no", "nonveg", "nonvegetarian"].includes(type))) &&
                (!category || normalize(item.category) === category) &&
                (!query || normalize(item.product_name).includes(query));
        });
        const grouped = groupProducts(items);
        if (lowToHigh) grouped.sort((a, b) => Number(a.foodnati_price) - Number(b.foodnati_price));
        renderMenu(grouped);
        window.foodnatiFilteredMenu = items;
        document.dispatchEvent(new CustomEvent("foodnati:menufilterchange", {
            detail: { restaurantId: currentRestaurantId, items, food, category, lowToHigh, query }
        }));
    }

    async function loadMenuFilters(restaurant) {
        const version = ++menuVersion;
        currentRestaurant = restaurant;
        menuLoading = true; menuFailed = false; detailCache = new Map();
        currentRestaurantId = restaurant.restaurant_id;
        menuItems = [];
        category = "";
        lowToHigh = false;
        page.dataset.foodFilter = "all";
        page.querySelector("#fndMenuSearch").value = "";
        page.querySelectorAll(".fnd-food-filter, .fnd-price-sort").forEach(button => {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
        });
        const container = page.querySelector(".fnd-dynamic-categories");
        const loader = page.querySelector(".fnd-category-loader");
        container.replaceChildren();
        page.querySelector(".fnd-menu-filters").scrollLeft = 0;
        loader.hidden = false;
        publishMenu();
        try {
            const db = window.supabaseClient || window.mithaiSupabase;
            if (!db) throw new Error("Database unavailable");
            let assigned = restaurant.products;
            if (assigned == null) {
                const { data, error } = await db.from("patnersfoodnati").select("products").eq("restaurant_id", restaurant.restaurant_id).single();
                if (error) throw error;
                assigned = data?.products;
            }
            if (typeof assigned === "string") assigned = JSON.parse(assigned);
            if (!Array.isArray(assigned)) assigned = [];
            const ids = [...new Set(assigned.map(item => Number(item?.product_id)).filter(id => Number.isSafeInteger(id) && id > 0))];
            const catalog = new Map();
            for (let i = 0; i < ids.length; i += 100) {
                const { data, error } = await db.from("foodnati").select("id,product_name,category,veg_or_nonveg").in("id", ids.slice(i, i + 100));
                if (version !== menuVersion) return;
                if (error) throw error;
                for (const item of data || []) catalog.set(Number(item.id), item);
            }
            if (version !== menuVersion) return;
            menuItems = assigned.filter(item => catalog.has(Number(item?.product_id))).map(item => ({ ...item, ...catalog.get(Number(item.product_id)), restaurant_id: restaurant.restaurant_id }));
            const categories = new Map();
            for (const item of menuItems) {
                const key = normalize(item.category);
                if (key && !categories.has(key)) categories.set(key, String(item.category).trim());
            }
            for (const [key, name] of categories) {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "fnd-menu-chip";
                button.textContent = name;
                button.setAttribute("aria-pressed", "false");
                button.addEventListener("click", () => {
                    category = category === key ? "" : key;
                    for (const chip of container.children) {
                        const active = chip === button && category === key;
                        chip.classList.toggle("active", active);
                        chip.setAttribute("aria-pressed", String(active));
                    }
                    tapFilter();
                    publishMenu();
                });
                container.appendChild(button);
            }
            menuLoading = false;
            autoScrollCategory = Boolean(requestedCategory && menuItems.some(item => matchesRequested(item.category)));
            if (autoScrollCategory) menuItems.sort((a,b) => Number(matchesRequested(b.category)) - Number(matchesRequested(a.category)));
            publishMenu();
        } catch (_) {
            if (version !== menuVersion) return;
            menuLoading = false; menuFailed = true;
            renderMenu([]);
            const retry = document.createElement("button");
            retry.type = "button";
            retry.className = "fnd-menu-chip";
            retry.textContent = "Retry";
            retry.addEventListener("click", () => loadMenuFilters(restaurant));
            container.replaceChildren(retry);
        } finally {
            if (version === menuVersion) loader.hidden = true;
        }
    }

    const PAGE_SIZE = 6;
    let renderVersion = 0, menuLoading = false, menuFailed = false;
    let pending = [], cursor = 0, batchBusy = false, sections = new Map();
    let currentRestaurant, detailCache = new Map();

    const menuRoot = () => page.querySelector('.fnd-menu-products');
    function element(tag, cls, text) {
        const el = document.createElement(tag);
        el.className = cls;
        if (text != null) el.textContent = text;
        return el;
    }
    function skeleton() {
        const card = element('div','fnd-product-shimmer');
        for (const cls of ['image','price','name']) card.append(element('div','fnd-shimmer-'+cls));
        return card;
    }
    function showInitialShimmer() {
        const grid = element('div','fnd-product-grid');
        for(let i=0;i<PAGE_SIZE;i++) grid.append(skeleton());
        menuRoot().replaceChildren(element('div','fnd-shimmer-heading'),grid);
    }
    function menuMessage(text, retry) {
        const box = element('div','fnd-menu-empty',text);
        if(retry) {
            const btn = element('button','fnd-menu-chip','Retry');
            btn.type='button'; btn.addEventListener('click',retry); box.append(btn);
        }
        menuRoot().replaceChildren(box);
    }
    const FOODNATI_FSSAI = "20126102001096"; // Enter verified Foodnati FSSAI license number here.
    function showMenuFooter() {
        const footer = page.querySelector('.fnd-menu-footer');
        const r = currentRestaurant || {};
        const license = [r.fssai_number, r.fssai_license_number, r.fssai_license, r.fssai].map(v => String(v ?? '').trim()).find(v => /^\d{14}$/.test(v));
        const fallback = /^\d{14}$/.test(FOODNATI_FSSAI) ? FOODNATI_FSSAI : '';
        footer.querySelector('.fnd-footer-license-text').textContent =
    license
        ? 'Lic. No : ' + license
        : fallback
            ? 'Lic. No : ' + fallback
            : 'License information unavailable';
        footer.querySelector('.fnd-footer-name').textContent = r.restaurant_name || '';
        const city = footer.querySelector('.fnd-footer-city');
        city.textContent = r.city_name || r.restaurant_city || (typeof r.city === 'string' ? r.city : '') || (Number(r.city_id) === 1 ? 'Tanuku' : '');
        city.hidden = !city.textContent;
        const address = footer.querySelector('.fnd-footer-address');
        address.querySelector('span').textContent = r.restaurant_address || '';
        address.hidden = !r.restaurant_address;
        footer.hidden = false;
    }
    function renderMenu(items) {
        page.querySelector('.fnd-menu-footer').hidden = true;
        renderVersion++; batchBusy=false; cursor=0; sections=new Map();
        pending=[]; updateItemsMenu(new Map());
        if(menuLoading) { showInitialShimmer(); return; }
        if(menuFailed) { menuMessage('Unable to load menu',()=>loadMenuFilters(currentRestaurant)); return; }
        const groups = new Map();
        for(const item of items) {
            const name=String(item.category || 'Other').trim() || 'Other';
            const key=normalize(name);
            if(!groups.has(key)) groups.set(key,{name,items:[]});
            groups.get(key).items.push(item);
        }
        pending=[];
        for(const [key,group] of groups) for(const item of group.items) pending.push({key,group,item});
        updateItemsMenu(groups);
        if(!pending.length) { menuMessage('No dishes found'); return; }
        showInitialShimmer();
        loadNextProducts();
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

    function setControlAvailability(shell, available) {
        shell.setAttribute("aria-disabled", String(!available));
        shell.querySelectorAll("button").forEach(button => button.disabled = !available);
    }

    function makeProduct(item) {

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

        const available = (item.variants||[item]).some(v=>Number(v.foodnati_price)>0 && normalize(v.stock_status)==="on") && normalize(currentRestaurant?.store_status)==="open";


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
        if (imageURL(item.image1)) image.src = imageURL(item.image1);
        else placeholder.classList.add("foodnati-image-failed");

        if (image.complete && image.naturalWidth > 0) {

            placeholder.remove();

            image.classList.add("foodnati-image-ready");
        }

        card.querySelector(
            ".foodnati-item-quantity"
        ).textContent = item.quantity || "";


        card.querySelector(
            ".foodnati-item-price"
        ).textContent =
            Number(item.foodnati_price) > 0 ? "₹" + Number(Number(item.foodnati_price).toFixed(2)) : "Price unavailable";

        card.querySelector(
            ".foodnati-product-title"
        ).textContent = item.product_name || "";



        const shell = card.querySelector(".foodnati-add-btn");
        const add = shell.querySelector(".foodnati-qty-add");
        const controls = shell.querySelector(".foodnati-qty-control");
        const number = shell.querySelector(".foodnati-qty-number");
        const pid = Number(item.id), rid = Number(item.restaurant_id);
        const variants = (item.variants || []).map(v=>({...v,restaurant_name:currentRestaurant?.restaurant_name,restaurant_image:currentRestaurant?.restaurant_image,store_status:currentRestaurant?.store_status}));
        const variantQty = v => Number(window.foodnatiCart?.getQuantity?.(v.id,rid)) || 0;
        const getQty = () => variants.length ? variants.reduce((n,v)=>n+variantQty(v),0) : variantQty(item);
        const openVariants = removing => window.openFoodnatiCustomVariants?.({...item,image1:imageURL(item.image1),restaurant_name:currentRestaurant?.restaurant_name,variants:variants.filter(v=>removing?variantQty(v)>0:normalize(v.stock_status)==='on'&&Number(v.foodnati_price)>0)},removing);
        if(variants.length){shell.classList.add('fn-custom-button');const label=document.createElement('span');label.className='fn-custom-label';label.textContent='customise';shell.append(label);card.querySelector('.foodnati-item-quantity').textContent='';const onwards=document.createElement('small');onwards.className='fn-onwards';onwards.textContent=' onwards';card.querySelector('.foodnati-item-price').append(onwards);}
        let timer;
        let renderedQuantity = null;
        function render(old, next, animate) {
            if (renderedQuantity === next) return;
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
            if(variants.length){const active=variants.filter(v=>variantQty(v)>0);if(delta>0||active.length>1){openVariants(delta<0);return;}if(!active.length)return;busy=true;try{const v=active[0];await window.foodnatiCart.setQuantity(v.id,rid,variantQty(v)-1,v);}finally{busy=false;render(renderedQuantity??0,getQty(),true);}return;}
            const old = getQty();
            const next = Math.max(0, Math.min(99, old + delta));
            if (old === next) return;
            busy = true;
            try {
                window.foodnatiHapticBridge?.tap?.();
                const ok = await window.foodnatiCart.setQuantity(pid,rid,next,{
                    ...item,
                    restaurant_name: currentRestaurant?.restaurant_name,
                    restaurant_image: currentRestaurant?.restaurant_image,
                    store_status: currentRestaurant?.store_status
                });
                if (ok) render(old,getQty(),true);
            } finally {
                busy = false;
                render(renderedQuantity ?? 0, getQty(), false);
            }
        }
        setControlAvailability(shell, available);
        render(0, getQty(), false);
        card.refreshQuantity = () => {
            if (!busy) render(renderedQuantity ?? 0, getQty(), false);
        };
        add.addEventListener("click", () => change(1));
        controls.querySelector(".foodnati-qty-minus").addEventListener("click", () => change(-1));
        controls.querySelector(".foodnati-qty-plus").addEventListener("click", () => change(1));
        card.addEventListener('click', event => {
            if (event.target.closest('.foodnati-add-btn')) return;
            if(variants.length && available){openVariants(false);return;}
            window.openFoodnatiSharedProduct?.({...item, image1: imageURL(item.image1), restaurant_name: currentRestaurant?.restaurant_name, restaurant_image: currentRestaurant?.restaurant_image, store_status: currentRestaurant?.store_status}, () => shell.getAttribute('aria-disabled') !== 'true');
        });

        return card;
    }

    async function loadNextProducts(){
        if(batchBusy || cursor>=pending.length || page.hidden || menuLoading)return;
        const version=renderVersion, start=cursor, batch=pending.slice(start,start+PAGE_SIZE);
        batchBusy=true;
        const root=menuRoot();
        const loader=element('div','fnd-menu-next-loader');loader.append(element('span','fnd-menu-next-spinner'));
        if(start)root.append(loader);
        try{
            const ids=[...new Set(batch.flatMap(x=>(x.item.variants||[x.item]).map(v=>Number(v.id))))].filter(id=>!detailCache.has(id));
            if(ids.length){const db=window.supabaseClient||window.mithaiSupabase;const {data,error}=await db.from('foodnati').select('id,image1,quantity').in('id',ids);if(version!==renderVersion)return;if(error)throw error;for(const row of data||[])detailCache.set(Number(row.id),row);}
            if(version!==renderVersion || page.hidden)return;
            if(!start)root.replaceChildren();
            for(const {key,group,item} of batch){
                if(!sections.has(key)){
                    const section=element('section','fnd-menu-category');
                    const heading=element('h3','fnd-category-heading',group.name);heading.append(element('span','fnd-category-count','('+group.items.length+')'));
                    const grid=element('div','fnd-product-grid');section.append(heading,grid);root.append(section);sections.set(key,grid);
                }
                sections.get(key).append(makeProduct({...item,...detailCache.get(Number(item.id)),variants:item.variants?.map(v=>({...v,...detailCache.get(Number(v.id))}))}));
            }
            cursor+=batch.length;
            if (!start && autoScrollCategory) {
                autoScrollCategory = false;
                const target = root.querySelector('.fnd-menu-category');
                requestAnimationFrame(() => {
                    if (version !== renderVersion || page.hidden || !target?.isConnected) return;
                    page.scrollTo({top: page.scrollTop + target.getBoundingClientRect().top - page.getBoundingClientRect().top - 12, behavior: 'smooth'});
                });
            }
            if(cursor<pending.length && page.scrollHeight<=page.clientHeight+10) requestAnimationFrame(maybeLoadNext);
        }catch(_){if(version!==renderVersion)return;if(!start)root.replaceChildren();const retry=element('button','fnd-menu-chip','Retry');retry.type='button';retry.onclick=()=>{retry.remove();loadNextProducts();};root.append(retry);}
        finally{loader.remove();if(version===renderVersion){batchBusy=false;if(!page.hidden && !menuLoading && !menuFailed && cursor>=pending.length)showMenuFooter();}}
    }
    function maybeLoadNext(){if(!page.hidden && page.scrollHeight-page.scrollTop-page.clientHeight<180)loadNextProducts();}

    function pullHaptic() {

        if (hapticPlayed) return;

        hapticPlayed = true;

        try {

            if (
                window.foodnatiHapticBridge &&
                typeof window.foodnatiHapticBridge.tap === "function"
            ) {

                window.foodnatiHapticBridge.tap();

                return;
            }

            const android =
                window.FoodnatiAndroid ||
                window.MithaiAndroid ||
                window.AndroidBridge ||
                window.Android;

            if (android) {

                if (typeof android.haptic === "function") {

                    android.haptic("light");

                    return;
                }

                if (typeof android.vibrate === "function") {

                    android.vibrate(20);

                    return;
                }
            }

            const ios = window.webkit?.messageHandlers;

            if (ios?.haptic) {

                ios.haptic.postMessage("light");

            }

        } catch (_) {}

    }

    function movePull(distance) {

        pendingDistance = Math.min(
            distance * PULL_RESISTANCE,
            MAX_PULL
        );

        if (frame) return;

        frame = requestAnimationFrame(() => {

            frame = 0;

            const stretch =
                1 + pendingDistance /
                Math.max(hero.clientHeight, 1);

            image.style.transformOrigin = "center top";

            image.style.transform =
                `scale3d(${stretch}, ${stretch}, 1)`;

            hero.style.setProperty(
                "--fnd-pull-distance",
                pendingDistance + "px"
            );

            spinner.style.setProperty(
                "--fnd-spinner-offset",
                pendingDistance + "px"
            );

        });

    }

    function showSpinner() {

        clearTimeout(hideTimer);

        hero.classList.remove("fnd-pull-settling");

        hero.classList.add("fnd-pulling");

        spinner.classList.add("fnd-pull-visible");

    }

    function hideSpinner() {

        clearTimeout(hideTimer);

        cancelAnimationFrame(frame);

        frame = 0;

        pendingDistance = 0;

        hero.classList.remove(
            "fnd-pulling",
            "fnd-pull-settling"
        );

        spinner.classList.remove("fnd-pull-visible");

        hero.style.setProperty(
            "--fnd-pull-distance",
            "0px"
        );

        spinner.style.setProperty(
            "--fnd-spinner-offset",
            "0px"
        );

        image.style.transform = "scale3d(1,1,1)";

    }

    function settlePull() {

        cancelAnimationFrame(frame);

        frame = 0;

        hero.classList.remove("fnd-pulling");

        hero.classList.add("fnd-pull-settling");

        hero.style.setProperty(
            "--fnd-pull-distance",
            "0px"
        );

        spinner.style.setProperty(
            "--fnd-spinner-offset",
            "0px"
        );

        image.style.transform = "scale3d(1,1,1)";

        clearTimeout(hideTimer);

        hideTimer = setTimeout(() => {

            hideSpinner();

        }, 220);

    }

    function bindSwipeBack() {
        let gesture = null;
        page.addEventListener('touchstart', event => {
            gesture = null;
            if (page.hidden || event.touches.length !== 1 ||
                !page.querySelector('#fndItemsPopup').hidden ||
                event.target.closest('button,input,textarea,select,a,.fnd-menu-filters,#fndItemsPopup')) return;
            const t = event.touches[0];
            if (t.clientX > page.getBoundingClientRect().left + 30) return;
            gesture = { x:t.clientX, y:t.clientY, id:t.identifier, horizontal:false };
        }, {passive:true});
        page.addEventListener('touchmove', event => {
            if (!gesture) return;
            if (page.hidden || event.touches.length !== 1) { gesture=null; return; }
            const t=event.touches[0];
            const dx=t.clientX-gesture.x, dy=t.clientY-gesture.y;
            if (dx < -10 || Math.abs(dy)>Math.max(12,dx*.65)) { gesture=null; return; }
            if (dx>12) gesture.horizontal=true;
            if (gesture.horizontal && event.cancelable) event.preventDefault();
        }, {passive:false});
        page.addEventListener('touchend', event => {
            const g=gesture; gesture=null;
            if (!g || !g.horizontal || page.hidden) return;
            const t=Array.from(event.changedTouches).find(t=>t.identifier===g.id);
            if (!t) return;
            const dx=t.clientX-g.x, dy=t.clientY-g.y;
            if (dx>=85 && Math.abs(dy)<dx*.55) {
                tapFilter();
                close();
            }
        }, {passive:true});
        page.addEventListener('touchcancel',()=>{gesture=null;},{passive:true});
    }

    function bindPull() {

        page.addEventListener("touchstart", event => {

            hapticPlayed = false;

            if (
                page.hidden ||
                page.scrollTop > 0 ||
                event.touches.length !== 1 ||
                event.target.closest(
                    "button, input, textarea, select"
                )
            ) {

                canPull = false;

                return;
            }

            clearTimeout(hideTimer);

            hero.classList.remove(
                "fnd-pull-settling"
            );

            startX = event.touches[0].clientX;
            startY = event.touches[0].clientY;

            canPull = true;

        }, { passive: true });

        page.addEventListener("touchmove", event => {

            if (!canPull) return;

            if (
                event.touches.length !== 1 ||
                page.hidden
            ) {

                canPull = false;

                settlePull();

                return;
            }

            const moveX =
                event.touches[0].clientX - startX;

            const moveY =
                event.touches[0].clientY - startY;

            if (
                Math.abs(moveX) > 6 &&
                Math.abs(moveX) > Math.abs(moveY)
            ) {

                canPull = false;

                settlePull();

                return;
            }

            if (
                moveY <= 0 ||
                page.scrollTop > 0
            ) {

                hideSpinner();

                return;
            }

            if (moveY >= MIN_PULL) {

                if (event.cancelable) {
                    event.preventDefault();
                }

                showSpinner();

                movePull(moveY - MIN_PULL);

                pullHaptic();

            } else {

                hideSpinner();

            }

        }, { passive: false });

        page.addEventListener("touchend", () => {

            if (!canPull) return;

            canPull = false;

            settlePull();

        }, { passive: true });

        page.addEventListener("touchcancel", () => {

            canPull = false;

            settlePull();

        }, { passive: true });

    }

    function fitDetails() {
        if (!page || page.hidden) return;
        for (const [selector, max, min] of [[".fnd-restaurant-name",22,12],[".fnd-restaurant-meta",13,9]]) {
            const el = page.querySelector(selector);
            if (el.hidden) continue;
            if (selector === ".fnd-restaurant-meta") el.querySelector(".fnd-address").style.maxWidth = "";
            el.style.fontSize = max + "px";
            let size = max;
            while (el.scrollWidth > el.clientWidth && size > min) {
                size -= 0.5;
                el.style.fontSize = size + "px";
            }
            if (selector === ".fnd-restaurant-meta") {
                const address = el.querySelector(".fnd-address");
                address.style.maxWidth = "";
                if (!address.hidden && el.scrollWidth > el.clientWidth) {
                    const remaining = address.getBoundingClientRect().width - (el.scrollWidth - el.clientWidth);
                    address.style.maxWidth = Math.max(0, remaining) + "px";
                }
            }
        }
    }
    window.addEventListener("resize", fitDetails);

    function close() {

        if (!page || page.hidden) return;

        canPull = false;

        hideSpinner();

        closeItemsMenu(); itemsJump++; clearTimeout(itemsTimer);
        page.hidden = true;
        menuVersion++; renderVersion++;

        document.body.style.overflow =
            previousOverflow;

        previousFocus?.focus({
            preventScroll: true
        });

    }

    window.preloadFoodnatiRestaurantImage =
        function (restaurant) {

            const url = imageURL(
                restaurant?.restaurant_image
            );

            if (!url) return Promise.resolve();

            if (!page) createPage();

            return new Promise(resolve => {

                let timeout;

                const done = () => {

                    clearTimeout(timeout);

                    image.removeEventListener(
                        "load", done
                    );

                    image.removeEventListener(
                        "error", done
                    );

                    resolve();

                };

                image.addEventListener(
                    "load", done
                );

                image.addEventListener(
                    "error", done
                );

                timeout = setTimeout(done, 8000);

                if (
                    image.getAttribute("src") !== url
                ) {

                    image.src = url;

                }

                if (image.complete) {
                    done();
                }

            });

        };

    window.openFoodnatiRestaurantDetails =
        function (restaurant, selected = "") {

            if (!restaurant) return;
            requestedCategory = selected === "all" ? "" : selected;
            autoScrollCategory = false;

            if (!page) createPage();

            if (page.hidden) {

                previousOverflow =
                    document.body.style.overflow;

                previousFocus =
                    document.activeElement;

            }

            const closedBanner = page.querySelector(".fnd-closed-banner");
            closedBanner.hidden = normalize(restaurant.store_status) === "open";
            page.querySelector(".fnd-restaurant-name").textContent = restaurant.restaurant_name || "";
            const rating = Number(restaurant.restaurant_rating);
            const validRating = Number.isFinite(rating) && rating > 0 && rating <= 5;
            const time = String(restaurant.delivery_time ?? "").trim();
            page.querySelector(".fnd-rating-value").textContent = validRating ? rating.toFixed(1) : "";
            page.querySelector(".fnd-google-rating").hidden = !validRating;
            page.querySelector(".fnd-time-value").textContent = time ? (/min/i.test(time) ? time : time + " mins") : "";
            page.querySelector(".fnd-delivery-time").hidden = !time;
            page.querySelector(".fnd-meta-dot").hidden = !validRating || !time;
            const address = String(restaurant.restaurant_address ?? "").trim();
            page.querySelector(".fnd-address").textContent = address;
            page.querySelector(".fnd-address").hidden = !address;
            page.querySelector(".fnd-address-dot").hidden = !address || (!validRating && !time);
            page.querySelector(".fnd-restaurant-meta").hidden = !validRating && !time && !address;

            page.setAttribute(
                "aria-label",
                restaurant.restaurant_name ||
                "Restaurant details"
            );

            const url = imageURL(
                restaurant.restaurant_image
            );

            image.alt =
                restaurant.restaurant_name ||
                "Restaurant";

            image.hidden = !url;

            if (url) {

                if (
                    image.getAttribute("src") !== url
                ) {

                    image.src = url;

                }

                if (
                    image.complete &&
                    !image.naturalWidth
                ) {

                    image.hidden = true;

                }

            } else {

                image.removeAttribute("src");

            }

            canPull = false;

            hideSpinner();

            document.body.style.overflow = "hidden";

            page.hidden = false;
            const sheetStyle = getComputedStyle(closedBanner.parentElement);
            const left = parseFloat(sheetStyle.paddingLeft) || 0;
            const right = parseFloat(sheetStyle.paddingRight) || 0;
            const top = parseFloat(sheetStyle.paddingTop) || 0;
            closedBanner.style.setProperty("width", `calc(100% + ${left + right}px)`, "important");
            closedBanner.style.setProperty("max-width", "none", "important");
            closedBanner.style.setProperty("margin", `${-top}px ${-right}px 12px ${-left}px`, "important");
            closedBanner.style.setProperty("height", "36px", "important");

            page.scrollTop = 0;
            loadMenuFilters(restaurant);
            fitDetails();
            if (document.fonts?.ready) document.fonts.ready.then(fitDetails);

            back.focus({
                preventScroll: true
            });

        };

    window.closeFoodnatiRestaurantDetails = close;

})();
