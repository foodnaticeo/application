(function () {
    "use strict";

    const middle = document.getElementById("foodnatiHeaderMiddle");

    if (!middle || document.getElementById("foodnatiPullSpinnerMount")) return;

    /* Change spinner colors here */
    const COLOR_ONE = "#FFD600";
    const COLOR_TWO = "#FFFFFF";
    const COLOR_THREE = "#FFD600";

    const SPINNER_SIZE = 26;
    const SPINNER_SPEED = "0.25s";
    const SPINNER_TOP = 13;
    const MIN_PULL = 12;
    const MAX_PULL = 65;
    const PULL_RESISTANCE = 0.40;

    const SOUND_VOLUME = 0.12;

    const style = document.createElement("style");

    style.id = "foodnatiPullSpinnerStyle";

    style.textContent = `
        #foodnatiHeaderMiddle {
            position: relative;
            width: 100%;
            height: 0;
            z-index: 99999;
            overflow: visible;
        }

        #foodnatiPullSpinnerMount {
            --foodnatiPullOffset: 0px;
            position: absolute;
            top: ${SPINNER_TOP}px;
            left: 50%;
            width: ${SPINNER_SIZE}px;
            height: ${SPINNER_SIZE}px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: transparent;
            border: none;
            box-shadow: none;
            opacity: 0;
            visibility: hidden;
            transform: translate(
                -50%,
                calc(-50% + var(--foodnatiPullOffset))
            ) scale(.75);
            pointer-events: none;
            transition: opacity .15s ease, visibility .15s;
        }

        #foodnatiPullSpinnerMount.foodnatiPullVisible {
            opacity: 1;
            visibility: visible;
            transform: translate(
                -50%,
                calc(-50% + var(--foodnatiPullOffset))
            ) scale(1);
        }

        #foodnatiPullSpinnerMount.foodnatiPullSettling {
            transition:
                transform .22s cubic-bezier(.22,1,.36,1),
                opacity .18s ease,
                visibility .18s;
        }

        #foodnatiPullSpinnerCircle {
            width: 100%;
            height: 100%;
            display: block;
            overflow: visible;
            transform-origin: center;
            animation: foodnatiPullFastSpin ${SPINNER_SPEED} linear infinite;
            animation-play-state: paused;
        }

        #foodnatiPullSpinnerMount.foodnatiPullVisible
        #foodnatiPullSpinnerCircle {
            animation-play-state: running;
        }

        @keyframes foodnatiPullFastSpin {
            from {
                transform: rotate(0deg);
            }

            to {
                transform: rotate(360deg);
            }
        }

        html, body {
            overscroll-behavior-y: none;
        }

        @media (prefers-reduced-motion: reduce) {
            #foodnatiPullSpinnerCircle {
                animation: none;
            }
        }
    `;

    document.head.appendChild(style);

    const spinner = document.createElement("div");

    spinner.id = "foodnatiPullSpinnerMount";

    spinner.setAttribute("aria-hidden", "true");

    spinner.innerHTML = `
        <svg id="foodnatiPullSpinnerCircle"
             viewBox="0 0 40 40"
             xmlns="http://www.w3.org/2000/svg">

            <defs>

                <linearGradient
                    id="foodnatiPullSpinnerGradient"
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
                  stroke="url(#foodnatiPullSpinnerGradient)"
                  stroke-width="4.5"
                  stroke-linecap="round"/>

            <path d="M1.5 24 L5 19 L9 23"
                  fill="none"
                  stroke="${COLOR_THREE}"
                  stroke-width="3.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"/>

        </svg>
    `;

    middle.appendChild(spinner);

    let startX = 0;
    let startY = 0;

    let canPull = false;
    let hapticPlayed = false;

    let hideTimer = null;
    let frame = 0;
    let pendingDistance = 0;

    let pullAudioContext = null;

    function preparePullSound() {

        try {

            const AudioContext =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContext) return;

            if (
                !pullAudioContext ||
                pullAudioContext.state === "closed"
            ) {

                pullAudioContext = new AudioContext();

            }

            if (pullAudioContext.state !== "running") {

                pullAudioContext.resume().catch(() => {});

            }

        } catch (_) {}

    }

    function pullSound() {

        try {

            preparePullSound();

            const ctx = pullAudioContext;

            if (!ctx || ctx.state !== "running") return;

            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();

            const now = ctx.currentTime;

            oscillator.type = "sine";

            oscillator.frequency.setValueAtTime(
                950,
                now
            );

            oscillator.frequency.exponentialRampToValueAtTime(
                450,
                now + 0.065
            );

            gain.gain.setValueAtTime(
                0.001,
                now
            );

            gain.gain.linearRampToValueAtTime(
                SOUND_VOLUME,
                now + 0.004
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                now + 0.075
            );

            oscillator.connect(gain);

            gain.connect(ctx.destination);

            oscillator.onended = function () {

                oscillator.disconnect();
                gain.disconnect();

            };

            oscillator.start(now);

            oscillator.stop(now + 0.08);

        } catch (_) {}

    }

    function isHomePage() {

        const body = document.body;

        const blocked = [
            "foodnatiSearchOpen",
            "foodnatiProfileOpen",
            "foodnatiCartOpen",
            "foodnatiCheckoutOpen",
            "foodnatiOrdersOpen",
            "foodnatiRestaurantOpen",
            "foodnatiLocationOpen",
            "foodnatiProductPopupOpen",
            "fnCustomOpen"
        ];

        if (
            blocked.some(name =>
                body.classList.contains(name)
            )
        ) return false;

        if (document.querySelector("#fnCustomSheet.is-open, #foodnatiProductPopup.is-open")) return false;

        if (body.style.overflow === "hidden") {
            return false;
        }

        return true;
    }

    function pullHaptic() {

        if (hapticPlayed) return;

        hapticPlayed = true;

        pullSound();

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

                return;
            }

        } catch (_) {}

    }

    function moveSpinner(distance) {

        pendingDistance = Math.min(
            distance * PULL_RESISTANCE,
            MAX_PULL
        );

        if (frame) return;

        frame = requestAnimationFrame(function () {

            frame = 0;

            spinner.style.setProperty(
                "--foodnatiPullOffset",
                pendingDistance + "px"
            );

        });
    }

    function showSpinner() {

        clearTimeout(hideTimer);

        spinner.classList.remove(
            "foodnatiPullSettling"
        );

        spinner.classList.add(
            "foodnatiPullVisible"
        );
    }

    function hideSpinner() {

        clearTimeout(hideTimer);

        cancelAnimationFrame(frame);

        frame = 0;

        spinner.classList.remove(
            "foodnatiPullVisible"
        );

        spinner.style.setProperty(
            "--foodnatiPullOffset",
            "0px"
        );
    }

    new MutationObserver(function () {
        if (!isHomePage()) {
            canPull = false;
            hideSpinner();
        }
    }).observe(document.body, { attributes: true, attributeFilter: ["class", "style"] });

    document.addEventListener("touchstart", function (e) {

        hapticPlayed = false;

        if (
            e.touches.length !== 1 ||
            !isHomePage() ||
            e.target.closest("input, textarea, select")
        ) {

            canPull = false;

            hideSpinner();

            return;
        }

        clearTimeout(hideTimer);

        spinner.classList.remove(
            "foodnatiPullSettling"
        );

        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;

        canPull = window.scrollY <= 0;

        if (canPull) {

            preparePullSound();

        }

    }, { passive: true });

    document.addEventListener("touchmove", function (e) {

        if (!canPull) return;

        if (
            e.touches.length !== 1 ||
            !isHomePage()
        ) {

            canPull = false;

            hideSpinner();

            return;
        }

        const moveX =
            e.touches[0].clientX - startX;

        const moveY =
            e.touches[0].clientY - startY;

        if (
            Math.abs(moveX) > 6 &&
            Math.abs(moveX) > Math.abs(moveY)
        ) {

            canPull = false;

            hideSpinner();

            return;
        }

        if (moveY <= 0 || window.scrollY > 0) {

            hideSpinner();

            return;
        }

        if (moveY >= MIN_PULL) {

            if (e.cancelable) {
                e.preventDefault();
            }

            showSpinner();

            moveSpinner(moveY - MIN_PULL);

            pullHaptic();

        } else {

            hideSpinner();

        }

    }, { passive: false });

    document.addEventListener("touchend", function () {

        if (!isHomePage()) {
            canPull = false;
            hideSpinner();
            return;
        }
        preparePullSound();

        if (!canPull) return;

        canPull = false;

        cancelAnimationFrame(frame);

        frame = 0;

        spinner.classList.add(
            "foodnatiPullSettling"
        );

        spinner.style.setProperty(
            "--foodnatiPullOffset",
            "0px"
        );

        clearTimeout(hideTimer);

        hideTimer = setTimeout(function () {

            hideSpinner();

        }, 220);

    }, { passive: true });

    document.addEventListener("touchcancel", function () {

        canPull = false;

        hideSpinner();

    }, { passive: true });

})();
