(function () {
    "use strict";

    function initBenefitsSheet() {

        // Prevent duplicate sheet
        if (document.querySelector(".fnBottomSheet")) return;

        // Load Poppins font
        const font = document.createElement("link");
        font.rel = "stylesheet";
        font.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap";
        document.head.appendChild(font);

        // Inject CSS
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

                animation: fnSheetSlideUp 0.35s ease-out;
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

                container-type: inline-size;
            }

            /* VERTICAL DIVIDER */
            .fnBenefit:not(:last-child)::after {
                content: "";
                position: absolute;
                right: 0;
                top: 50%;

                transform: translateY(-50%);

                width: 1px;
                height: 40px;

                background: rgba(255, 255, 255, 0.20);
            }

            /* YELLOW RUPEE ICON */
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

            /* SINGLE LINE TEXT */
            .fnBenefit p {
                margin: 0;
                padding: 0 3px;

                width: 100%;
                box-sizing: border-box;

                color: #FFFFFF;

                font-size: min(12px, 2.6vw);
                font-size: min(12px, 10cqw);

                font-weight: 500;
                line-height: 1.3;

                white-space: nowrap;
                word-break: normal;
                overflow-wrap: normal;

                text-overflow: clip;
                overflow: visible;

                letter-spacing: -0.3px;
                text-align: center;
            }

            @keyframes fnSheetSlideUp {
                from {
                    transform: translateY(100%);
                }

                to {
                    transform: translateY(0);
                }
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

        // Create bottom sheet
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

        // Automatically fit text without wrapping
        function adjustTextSize() {
            sheet.querySelectorAll(".fnBenefit p").forEach(text => {

                text.style.fontSize = "12px";

                let size = 12;

                while (
                    text.scrollWidth > text.clientWidth &&
                    size > 1
                ) {
                    size -= 0.25;
                    text.style.fontSize = size + "px";
                }
            });
        }

        adjustTextSize();

        window.addEventListener("resize", adjustTextSize);

        if (document.fonts) {
            document.fonts.ready.then(adjustTextSize);
        }

        if (typeof ResizeObserver !== "undefined") {
            const observer = new ResizeObserver(adjustTextSize);
            observer.observe(sheet);
        }
    }

    // Automatically initialize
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
