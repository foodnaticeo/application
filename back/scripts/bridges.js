(function () {
    "use strict";

    const androidBridge =
        window.FoodnatiAndroid ||
        window.MithaiAndroid ||
        window.AndroidBridge ||
        window.Android ||
        null;

    const iosHandlers =
        window.webkit?.messageHandlers || null;

    const isAndroid = !!androidBridge;

    const isIOS = !!(
        iosHandlers &&
        (
            iosHandlers.changeMithaiLocation ||
            iosHandlers.haptic
        )
    );

    const isNativeApp = isAndroid || isIOS;

    function loadImage(img) {

        const path = img.getAttribute("data-local-image");

        if (!path) return;

        if (img.dataset.bridgeLoaded === "true") return;

        img.dataset.bridgeLoaded = "true";

        const cleanPath = path.replace(/^\/+/, "");

        if (isNativeApp) {

            img.addEventListener("error", function () {

                img.src = cleanPath;

            }, { once: true });

            img.src = "mithai-local://" + cleanPath;

        } else {

            img.src = cleanPath;

        }
    }

    function loadImages(root = document) {

        if (
            root instanceof HTMLImageElement &&
            root.hasAttribute("data-local-image")
        ) {
            loadImage(root);
        }

        if (root.querySelectorAll) {

            root.querySelectorAll(
                "img[data-local-image]"
            ).forEach(loadImage);

        }
    }

    function haptic(style = "light") {

        const allowedStyles = [
            "light",
            "medium",
            "heavy"
        ];

        style = allowedStyles.includes(style)
            ? style
            : "light";

        try {

            if (isAndroid) {

                if (
                    typeof androidBridge.haptic === "function"
                ) {

                    androidBridge.haptic(style);

                    return true;
                }

                if (
                    typeof androidBridge.vibrate === "function"
                ) {

                    const duration =
                        style === "heavy" ? 65 :
                        style === "medium" ? 40 : 20;

                    androidBridge.vibrate(duration);

                    return true;
                }
            }

            if (
                isIOS &&
                iosHandlers.haptic
            ) {

                iosHandlers.haptic.postMessage(style);

                return true;
            }

        } catch (error) {

            console.warn(
                "Foodnati haptic unavailable",
                error
            );

        }

        return false;
    }

    const hapticBridge = {

        tap: function () {
            return haptic("light");
        },

        light: function () {
            return haptic("light");
        },

        medium: function () {
            return haptic("medium");
        },

        heavy: function () {
            return haptic("heavy");
        },

        select: function () {
            return haptic("light");
        },

        success: function () {
            return haptic("medium");
        }

    };

    window.foodnatiHapticBridge = hapticBridge;

    function initialize() {

        loadImages();

        const observer = new MutationObserver(
            function (mutations) {

                mutations.forEach(function (mutation) {

                    mutation.addedNodes.forEach(
                        function (node) {

                            if (node.nodeType === 1) {
                                loadImages(node);
                            }

                        }
                    );

                });

            }
        );

        observer.observe(document.body, {

            childList: true,

            subtree: true

        });
    }
let deviceToken = "";

function receiveDeviceToken(value) {

    const token = String(
        typeof value === "object" && value !== null
            ? value.fcm_token || value.token || ""
            : value || ""
    ).trim();

    if (!token || token === "null" || token === "undefined") {
        return;
    }

    deviceToken = token;

    window.FOODNATI_FCM_TOKEN = token;
    window.FOODNATI_DEVICE_TOKEN = token;
window.foodnatiFCMToken = token;
window.foodnatiDeviceToken = token;
    try {
        localStorage.setItem("foodnati_fcm_token", token);
    } catch (_) {}

    window.dispatchEvent(
        new CustomEvent("foodnati:token-ready", {
            detail: {
                token: token,
                fcm_token: token,
                platform: isAndroid ? "android" : "ios"
            }
        })
    );
}

window.foodnatiReceiveFCMToken = receiveDeviceToken;
window.onFoodnatiFCMToken = receiveDeviceToken;
window.onFoodnatiDeviceToken = receiveDeviceToken;

window.foodnatiGetFCMToken = function () {
    return window.foodnatiFCMToken ||
           window.foodnatiDeviceToken ||
           deviceToken ||
           null;
};

function requestDeviceToken() {

    try {

        if (isAndroid) {

            if (typeof androidBridge.requestFCMToken === "function") {
                androidBridge.requestFCMToken();
            } else if (
                typeof androidBridge.getFCMToken === "function"
            ) {
                const token = androidBridge.getFCMToken();

                if (token) receiveDeviceToken(token);
            }

        } else if (isIOS) {

            const handler =
                iosHandlers.requestFCMToken ||
                iosHandlers.getFCMToken;

            handler?.postMessage("get");

        }

    } catch (_) {}
}

window.foodnatiRequestFCMToken = requestDeviceToken;

window.addEventListener("pageshow", requestDeviceToken);

document.addEventListener("visibilitychange", function () {
    if (!document.hidden) requestDeviceToken();
});

requestDeviceToken();

setTimeout(requestDeviceToken, 1000);
setTimeout(requestDeviceToken, 3000);
setTimeout(requestDeviceToken, 5000);
    window.FoodnatiBridge = {

        isAndroid,

        isIOS,

        isNativeApp,

        platform: isAndroid
            ? "android"
            : isIOS
                ? "ios"
                : "web",

        loadImages,

        haptic,

        haptics: hapticBridge

    };

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );

    } else {

        initialize();

    }

})();
