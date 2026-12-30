(function () {
  'use strict';
  const normalize = value => typeof value === 'string' ? value.trim() :
    (value && typeof value.token === 'string' ? value.token.trim() : '');

  function displayToken(token) {
    const div = document.getElementById('foodnatiFCMToken');
    if (div && token) div.textContent = 'FCM Token: ' + token;
  }

  function receive(value) {
    const token = normalize(value);
    if (!token) return;
    window.foodnatiFCMToken = token;
    window.foodnatiDeviceToken = token;
    displayToken(token);
    console.info('[Foodnati FCM] Device token received (length: ' + token.length + ')');
    window.dispatchEvent(new Event('foodnati:token-ready'));
  }

  // Original working website callbacks, now inside slider.js.
  window.foodnatiReceiveFCMToken = receive;
  window.onFoodnatiFCMToken = receive;
  window.onFoodnatiDeviceToken = receive;
  window.foodnatiGetFCMToken = () =>
    normalize(window.foodnatiFCMToken) || normalize(window.foodnatiDeviceToken) || null;

  window.addEventListener('foodnatiFCMToken', event => receive(event.detail));
  window.addEventListener('foodnati:fcm-token', event => receive(event.detail));

  // Native token may arrive before the HTML div is parsed.
  document.addEventListener('DOMContentLoaded', () => displayToken(window.foodnatiGetFCMToken()));
  window.addEventListener('load', () => displayToken(window.foodnatiGetFCMToken()));
  receive(window.foodnatiFCMToken || window.foodnatiDeviceToken);

  window.foodnatiFCMDebug = () => ({
    tokenReceived: !!window.foodnatiGetFCMToken(),
    tokenLength: window.foodnatiGetFCMToken()?.length || 0,
    nativeBridgeAvailable: !!(window.FoodnatiAndroid || window.Android),
    displayFound: !!document.getElementById('foodnatiFCMToken'),
    note: 'If tokenReceived is false, the native Android/iOS app must send the token into this page.'
  });
  console.info('[Foodnati FCM] Receiver ready');
})();


function initFoodnatiCheckout(){
if(document.getElementById("foodnatiCheckoutScreen")) return;
const style=document.createElement("style");style.textContent="body:has(#foodnatiCheckoutScreen.is-open){overflow:hidden!important}\nbody:has(#foodnatiCheckoutScreen.is-open) :is(.deliveryCartRow,.deliveryFloatBar,.pinkCartBar,.mithai-bottom-nav){display:none!important}\n#foodnatiCheckoutScreen{display:none;position:fixed;inset:0;z-index:2147483647;isolation:isolate;font-family:Arial,sans-serif;color:#17243B;box-sizing:border-box;\n*,*::before,*::after{box-sizing:border-box;}\n&.is-open{display:block;}\n/* CHECKOUT SCREEN */\n\n& {\n    position: fixed;\n    inset: 0;\n    width: 100%;\n    height: 100vh;\n    height: 100dvh;\n    background: #f5f5f5;\n    overflow: hidden;\n    overscroll-behavior: none;\n}\n\n/* FIXED TOP NAV */\n\n.foodnati-checkout-fixed-nav {\n    position: fixed;\n    top: 0;\n    left: 0;\n    right: 0;\n    width: 100%;\n    height: 90px;\n    background: #ffffff;\n    z-index: 9999;\n\n    transform: translate3d(0, 0, 0);\n    backface-visibility: hidden;\n    -webkit-backface-visibility: hidden;\n\n    touch-action: none;\n    overscroll-behavior: none;\n}\n\n/* TOP SAFE SPACE */\n\n.foodnati-checkout-safe {\n    height: 38px;\n}\n\n/* TOP HEADER */\n\n.foodnati-checkout-header {\n    display: flex;\n    align-items: center;\n    gap: 9px;\n    width: 100%;\n    height: 52px;\n    padding: 10px 12px 6px;\n    background: #ffffff;\n}\n\n/* BACK BUTTON */\n\n.foodnati-checkout-back {\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    flex-shrink: 0;\n\n    width: 28px;\n    height: 34px;\n    padding: 0;\n\n    border: none;\n    outline: none;\n    background: transparent;\n    box-shadow: none;\n\n    color: #17243B;\n    font-size: 19px;\n\n    cursor: pointer;\n    -webkit-tap-highlight-color: transparent;\n}\n\n/* LOCATION */\n\n.foodnati-checkout-location {\n    flex: 1;\n    min-width: 0;\n    cursor: pointer;\n    -webkit-tap-highlight-color: transparent;\n}\n\n.foodnati-checkout-city-row {\n    display: flex;\n    align-items: center;\n    gap: 5px;\n}\n\n#foodnatiCheckoutCity {\n    font-size: 16px;\n    font-weight: 700;\n    line-height: 19px;\n    color: #17243B;\n}\n\n.foodnati-checkout-location-arrow {\n    font-size: 10px;\n    color: #17243B;\n    margin-top: 1px;\n    flex-shrink: 0;\n}\n\n#foodnatiCheckoutAddress {\n    margin-top: 1px;\n    font-size: 12px;\n    font-weight: 400;\n    line-height: 16px;\n    color: #777777;\n\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n/* SCROLLABLE CONTENT */\n\n.foodnati-checkout-content {\n    position: absolute;\n    top: 90px;\n    left: 0;\n    right: 0;\n    bottom: 0;\n\n    background: #f5f5f5;\n\n    overflow-x: hidden;\n    overflow-y: auto;\n\n    overscroll-behavior: none;\n    -webkit-overflow-scrolling: touch;\n    touch-action: pan-y;\n\n    scrollbar-width: none;\n}\n\n.foodnati-checkout-content::-webkit-scrollbar {\n    display: none;\n}\n\n/* PINK GRADIENT BANNER */\n\n.foodnati-checkout-banner {\n    display: flex;\n    align-items: center;\n    justify-content: center;\n\n    width: 100%;\n    min-height: 36px;\n    padding: 10px 8px;\n    margin: 0;\n\n    background: linear-gradient(\n        180deg,\n        #ff2181 0%,\n        #e90060 100%\n    );\n\n    border: none;\n    border-radius: 0 0 24px 24px;\n    box-shadow: none;\n\n    color: #ffffff;\n    font-family: Arial, sans-serif;\n    font-size: clamp(10px, 3.2vw, 15px);\n    font-weight: 600;\n    line-height: 1.3;\n\n    text-align: center;\n    white-space: nowrap;\n}\n\n/* ROUNDED WHITE BOX */\n\n.foodnati-checkout-box {\n    width: calc(100% - 24px);\n    min-height: 280px;\n\n    margin: 8px 12px 14px;\n    padding: 14px;\n\n    background: #ffffff;\n    border: 1px solid #e8e8e8;\n    border-radius: 18px;\n\n    box-shadow: none;\n}\n\n/* RESTAURANT ROW */\n\n.foodnati-restaurant-row {\n    display: flex;\n    align-items: center;\n    gap: 10px;\n    width: 100%;\n}\n\n/* CIRCULAR RESTAURANT IMAGE */\n\n.foodnati-restaurant-image {\n    display: block;\n    width: 46px;\n    height: 46px;\n\n    flex-shrink: 0;\n    border-radius: 50%;\n    object-fit: cover;\n\n    background: #f5f5f5;\n}\n\n/* RESTAURANT DETAILS */\n\n.foodnati-restaurant-details {\n    flex: 1;\n    min-width: 0;\n}\n\n#checkoutRestaurantName {\n    font-size: 14px;\n    font-weight: 700;\n    line-height: 19px;\n    color: #17243B;\n\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n/* ADDRESS AND ITEMS */\n\n.foodnati-restaurant-subrow {\n    display: flex;\n    align-items: center;\n    gap: 5px;\n\n    margin-top: 3px;\n\n    font-size: 11px;\n    font-weight: 400;\n    line-height: 15px;\n    color: #888888;\n\n    white-space: nowrap;\n}\n\n#checkoutRestaurantAddress {\n    min-width: 0;\n    overflow: hidden;\n    text-overflow: ellipsis;\n}\n\n/* SMALL SEPARATOR DOT */\n\n.foodnati-restaurant-dot {\n    width: 3px;\n    height: 3px;\n    background: #888888;\n    border-radius: 50%;\n    flex-shrink: 0;\n}\n\n#checkoutRestaurantItems {\n    flex-shrink: 0;\n    font-size: 11px;\n    font-weight: 400;\n    color: #888888;\n}\n\n/* RESTAURANT DIVIDER */\n\n.foodnati-restaurant-divider {\n    height: 1px;\n    width: calc(100% - 10px);\n\n    margin: 14px 5px 12px;\n\n    background: #e8e8e8;\n    border: none;\n    border-radius: 1px;\n}\n\n/* CHECKOUT ITEMS */\n\n.foodnati-checkout-items {\n    display: flex;\n    flex-direction: column;\n    gap: 18px;\n\n    width: 100%;\n    padding: 4px 0;\n}\n\n/* ITEM ROW */\n\n.foodnati-checkout-item {\n    display: flex;\n    align-items: center;\n    gap: 7px;\n    width: 100%;\n}\n\n/* VEG / NON VEG ROUNDED BOX */\n\n.foodnati-food-dot {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    align-self: flex-start;\n\n    width: 13px;\n    height: 13px;\n    margin-top: 3px;\n\n    flex-shrink: 0;\n    border: 1.3px solid currentColor;\n    border-radius: 3px;\n}\n\n/* CENTER DOT */\n\n.foodnati-food-dot::after {\n    content: \"\";\n    width: 6px;\n    height: 6px;\n\n    border-radius: 50%;\n    background: currentColor;\n}\n\n.foodnati-food-dot.veg {\n    color: #159447;\n}\n\n.foodnati-food-dot.nonveg {\n    color: #e52b35;\n}\n\n/* ITEM DETAILS */\n\n.foodnati-checkout-item-details {\n    flex: 1;\n    min-width: 0;\n}\n\n/* ITEM NAME */\n\n.foodnati-checkout-item-name {\n    font-family: Arial, sans-serif;\n    font-size: 13px;\n    font-weight: 520;\n    line-height: 18px;\n    color: #17243B;\n\n    overflow-wrap: anywhere;\n}\n\n/* ITEM UNIT */\n\n.foodnati-checkout-item-unit {\n    margin-top: 3px;\n\n    font-size: 11px;\n    font-weight: 400;\n    line-height: 14px;\n    color: #888888;\n}\n\n/* FULLY ROUNDED QUANTITY CONTROL */\n\n.foodnati-checkout-qty {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n\n    width: 82px;\n    min-width: 82px;\n    height: 32px;\n\n    background: #ffffff;\n    border: 1.2px solid #ff007f;\n    border-radius: 50px;\n\n    flex-shrink: 0;\n    overflow: hidden;\n}\n\n/* PLUS AND MINUS BUTTONS */\n\n.foodnati-checkout-qty button {\n    display: flex;\n    align-items: center;\n    justify-content: center;\n\n    width: 27px;\n    height: 100%;\n    flex-shrink: 0;\n\n    padding: 0;\n\n    border: none;\n    outline: none;\n    border-radius: 50%;\n\n    background: transparent;\n    box-shadow: none;\n\n    color: #ff007f;\n    font-size: 18px;\n    font-weight: 600;\n    line-height: 1;\n\n    cursor: pointer;\n    touch-action: manipulation;\n    -webkit-tap-highlight-color: transparent;\n}\n\n/* CENTER QUANTITY NUMBER */\n\n.foodnati-qty-window {\n    position: relative;\n    flex: 1;\n    min-width: 0;\n    height: 18px;\n    overflow: hidden;\n}\n.foodnati-qty-count {\n    position: absolute;\n    inset: 0;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    font-size: 13px;\n    font-weight: 600;\n    line-height: 18px;\n    color: #ff007f;\n    font-variant-numeric: tabular-nums;\n    white-space: nowrap;\n    pointer-events: none;\n}\n\n/* RIGHT SIDE PRICE */\n\n.foodnati-checkout-item-price {\n    min-width: 48px;\n    flex-shrink: 0;\n\n    font-family: Arial, sans-serif;\n    font-size: 13px;\n    font-weight: 600;\n    color: #17243B;\n\n    text-align: right;\n    white-space: nowrap;\n}\n\n/* SMALL DEVICES */\n\n@media (max-width: 360px) {\n\n    .foodnati-checkout-item {\n        gap: 5px;\n    }\n\n    .foodnati-checkout-qty {\n        width: 72px;\n        min-width: 72px;\n        height: 30px;\n    }\n\n    .foodnati-checkout-qty button {\n        width: 23px;\n        font-size: 17px;\n    }\n\n    .foodnati-checkout-item-price {\n        min-width: 43px;\n        font-size: 12px;\n    }\n}\n.foodnati-add-more-items {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    align-self: flex-start;\n\n    width: fit-content;\n    height: auto !important;\n    min-height: 32px;\n\n    padding: 10px 14px !important;\n    margin: 18px 0 18px 0 !important;\n\n    background: #ffffff;\n    border: 1px solid #d5d5d5;\n    border-radius: 50px;\n\n    color: #444444;\n    font-family: Arial, sans-serif;\n    font-size: 11px;\n    font-weight: 520;\n    line-height: 14px;\n\n    outline: none;\n    box-shadow: none;\n    cursor: pointer;\n\n    -webkit-tap-highlight-color: transparent;\n}.foodnati-checkout-box {\n    height: auto;\n    min-height: unset;\n    padding-bottom: 14px;\n}\n\n.foodnati-add-more-items {\n    margin-top: 6px;\n    margin-bottom: 0;\n}.foodnati-checkout-bill-box {\n    width: 100%;\n    min-height: 100px;\n    padding: 12px;\n\n    margin-top: 12px;\n    margin-bottom: 0;\n\n    background: #f3f3f3;\n    border: none;\n    border-radius: 12px;\n\n    box-shadow: none;\n    box-sizing: border-box;\n}.foodnati-add-more-items {\n    margin-bottom: 9px !important;\n}\n\n.foodnati-checkout-bill-box {\n    margin-top: 9px !important;\n}\n.foodnati-checkout-bill-box {\n    display: flex;\n    flex-direction: column;\n    gap: 10px;\n\n    width: 100%;\n    height: auto;\n    min-height: 0 !important;\n\n    padding: 5px 7px !important;\n\n    margin-top: 4px !important;\n    margin-bottom: 0 !important;\n\n    background: #f3f3f3;\n    border: none;\n    border-radius: 12px;\n    box-shadow: none;\n}\n.foodnati-bill-row,\n.foodnati-bill-row span:last-child {\n    font-weight: 530 !important;\n}\n.foodnati-bill-row {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n\n    width: 100%;\n\n    font-family: Arial, sans-serif;\n    font-size: 12px;\n    font-weight: 400;\n    line-height: 16px;\n    color: #444444;\n}\n\n.foodnati-bill-row span:last-child {\n    font-weight: 500;\n    font-variant-numeric: tabular-nums;\n}\n\n.foodnati-bill-discount {\n    color: #16853d;\n}\n\n.foodnati-delivery-values {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n}\n.foodnati-delivery-values s {\n    color: #888888;\n    text-decoration: line-through;\n}\n.foodnati-bill-row .foodnati-delivery-free {\n    font-family: 'Outfit', Arial, sans-serif;\n    font-size: 12px;\n    font-weight: 700 !important;\n    color: #16853d;\n}\n\n& .foodnati-bill-strip {\n  position: relative;\n  isolation: isolate;\n  overflow: hidden;\n  padding: 9px 14px;\n  background: linear-gradient(90deg, #ffe7f5 0%, #fff5fb 78%, #ffffff 100%);\n  color: #E82B65;\n  font-family: 'Poppins', Arial, sans-serif;\n  font-size: 11px;\n  font-weight: 500;\n  line-height: 1.5;\n  touch-action: pan-y;\n}\n& .foodnati-shine-text::after {\n  content: \"\";\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  left: -50%;\n  width: 35%;\n  background: linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.2) 25%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0.2) 75%, transparent 100%);\n  transform: skewX(-20deg);\n  animation: foodnatiBillShine 2.8s ease-in-out infinite;\n  pointer-events: none;\n  z-index: 1;\n}\n@keyframes foodnatiBillShine {\n  0% { left: -50%; }\n  55%, 100% { left: 120%; }\n}\n@media (prefers-reduced-motion: reduce) {\n  & .foodnati-shine-text::after { animation: none; display: none; }\n}& .foodnati-bill-strip {\n    width: calc(100% + 28px);\n    margin-left: -14px !important;\n    margin-right: -14px !important;\n\n    padding: 9px 14px;\n\n    background: linear-gradient(\n        90deg,\n        #ffe7f5 0%,\n        #ffe7f5 15%,\n        #f9eaf2 35%,\n        #f3f3f3 75%,\n        #f3f3f3 100%\n    );\n\n    border: none;\n    border-radius: 0;\n    box-shadow: none;\n}\n\n\n& .foodnati-shine-text {\n    position: relative;\n    display: inline-block;\n    max-width: 100%;\n    overflow: hidden;\n    vertical-align: middle;\n}.foodnati-total-payable {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n\n    width: 100%;\n    padding: 12px 0 5px;\n    margin-top: 2px;\n\n    border-top: 1px dashed #bdbdbd;\n\n    font-family: Arial, sans-serif;\n    font-size: 15px;\n    font-weight: 600;\n    color: #17243B;\n}\n\n#foodnatiBillFinalTotal {\n    font-size: 15px;\n    font-weight: 600;\n    font-variant-numeric: tabular-nums;\n}\n\n.foodnati-cutlery-box {\n    display: flex;\n    flex-direction: column;\n    gap: 20px;\n    width: calc(100% - 24px);\n    margin: 8px 12px 14px;\n    padding: 20px 14px;\n    background: #ffffff;\n    border: 1px solid #e8e8e8;\n    border-radius: 18px;\n}\n.foodnati-option-row {\n    position: relative;\n    display: flex;\n    align-items: center;\n    gap: 9px;\n    font: 400 12px Arial, sans-serif;\n    color: #333333;\n    cursor: pointer;\n    -webkit-tap-highlight-color: transparent;\n}\n.foodnati-option-row input {\n    position: absolute;\n    width: 19px;\n    height: 19px;\n    opacity: 0;\n}\n.foodnati-option-check {\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    width: 19px;\n    height: 19px;\n    flex-shrink: 0;\n    background: #ffffff;\n    border: 2px solid #333333;\n    border-radius: 3px;\n    transition: background .15s, border-color .15s;\n}\n.foodnati-option-row input:checked + .foodnati-option-check {\n    background: #ff287b;\n    border-color: #ff287b;\n}\n.foodnati-option-row input:checked + .foodnati-option-check::after {\n    content: \"\";\n    width: 9px;\n    height: 5px;\n    border-left: 2.5px solid #ffffff;\n    border-bottom: 2.5px solid #ffffff;\n    transform: translateY(-1px) rotate(-45deg);\n}\n.foodnati-option-row input:focus-visible + .foodnati-option-check {\n    outline: 2px solid #ff287b;\n    outline-offset: 3px;\n}\n\n.foodnati-cooking-panel {\n    margin-top: -9px;\n    padding: 12px;\n    background: #f7f7f7;\n    border: 1px solid #e3e3e3;\n    border-radius: 10px;\n}\n.foodnati-cooking-panel[hidden] { display: none; }\n.foodnati-cooking-input-row { display: flex; align-items: flex-start; gap: 8px; }\n#foodnatiCookingText {\n    flex: 1; min-width: 0; height: 48px; resize: none;\n    background: transparent; border: 0; outline: none;\n    font: 400 12px/1.5 Arial, sans-serif; color: #333;\n}\n#foodnatiCookingText::placeholder { color: #999; }\n#foodnatiCookingSave {\n    border: 0; background: transparent; padding: 2px 0;\n    font: 600 12px Arial, sans-serif; color: #ff287b; cursor: pointer;\n}\n#foodnatiCookingSave:disabled { color: #bcbcbc; cursor: default; }\n.foodnati-cooking-note { margin-top: 7px; font: 400 10px/1.5 Arial, sans-serif; color: #999; }\n\n#foodnatiCookingSave { min-width: 32px; min-height: 18px; display: inline-flex; align-items: center; justify-content: center; }\n.foodnati-cooking-spinner { width: 12px; height: 12px; border: 1.5px solid #ffd0e2; border-top-color: #ff287b; border-radius: 50%; animation: foodnatiCookingSpin .65s linear infinite; }\n@keyframes foodnatiCookingSpin { to { transform: rotate(360deg); } }\n@media (prefers-reduced-motion: reduce) { .foodnati-cooking-spinner { animation: none; } }\n\n/* DELIVERY REQUEST */\n.foodnati-delivery-box { gap: 16px; overflow: hidden; }\n.foodnati-contact-row { display:flex; align-items:center; gap:8px; font:400 12px Arial,sans-serif; color:#333; }\n.foodnati-contact-row[hidden], .foodnati-contact-divider[hidden], .foodnati-delivery-options[hidden] { display:none; }\n.foodnati-contact-text { flex:1; min-width:0; overflow-wrap:anywhere; }\n.foodnati-contact-divider { border-top:1px dashed #dedede; }\n.foodnati-delivery-options { display:flex; gap:10px; overflow-x:auto; scrollbar-width:none; margin-right:-14px; padding-right:14px; }\n.foodnati-delivery-options::-webkit-scrollbar { display:none; }\n.foodnati-delivery-chip { display:inline-flex; align-items:center; gap:7px; flex-shrink:0; padding:10px 11px; border:1px solid #d5d5d5; border-radius:9px; background:#fff; color:#666; font:400 12px Arial,sans-serif; white-space:nowrap; cursor:pointer; }\n.foodnati-delivery-chip[aria-pressed=\"true\"] { border-color:#ff287b; background:#fff0f6; color:#ff287b; }\n\n\n/* FIXED PAYMENT FOOTER */\n.foodnati-pay-bottom { position:fixed; bottom:0; left:0; right:0; z-index:99999; background:#fff; padding:12px 14px calc(24px + env(safe-area-inset-bottom, 0px)); border-top:1px solid #eee; }\n.foodnati-checkout-content { bottom:calc(95px + env(safe-area-inset-bottom, 0px)); }\n.foodnati-pay-slider { position:relative; display:flex; align-items:center; justify-content:center; height:58px; background:#ffe1ef; border-radius:40px; overflow:hidden; touch-action:none; user-select:none; }\n.foodnati-pay-fill { position:absolute; inset:0 auto 0 0; width:58px; background:#ff007f; border-radius:40px; }\n.foodnati-pay-text { position:relative; font-size:14px; font-weight:600; color:#ff007f; pointer-events:none; }\n.foodnati-pay-knob { position:absolute; top:4px; left:4px; width:50px; height:50px; border:0; border-radius:50%; background:white; color:#ff007f; font-size:21px; cursor:grab; touch-action:none; -webkit-tap-highlight-color:transparent; display:grid; place-items:center; }\n\n\n.foodnati-pay-slider[hidden], .foodnati-pay-action[hidden] { display:none; }\n.foodnati-pay-action { width:100%; height:58px; border:0; border-radius:40px; background:#ff007f; color:white; font:600 14px Arial,sans-serif; display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; }\n\n}\n\n#foodnatiCheckoutScreen .checkout-veg-icon,#foodnatiCheckoutScreen .checkout-nonveg-icon{display:inline-block;width:13px;height:13px;border:1.3px solid currentColor;border-radius:3px;position:relative;margin-right:4px;vertical-align:-2px} #foodnatiCheckoutScreen .checkout-veg-icon{color:#159447} #foodnatiCheckoutScreen .checkout-nonveg-icon{color:#e52b35} #foodnatiCheckoutScreen :is(.checkout-veg-icon,.checkout-nonveg-icon)::after{content:\"\";position:absolute;inset:3px;background:currentColor;border-radius:50%} #foodnatiCheckoutScreen .fc-roll-window{position:relative;flex:1;height:18px;overflow:hidden;color:#ff007f;font:600 13px/18px Arial;text-align:center} #foodnatiCheckoutScreen .fc-roll-window span{position:absolute;inset:0} #foodnatiCheckoutScreen .fc-out-up,#foodnatiCheckoutScreen .fc-out-down{opacity:0} #foodnatiCheckoutScreen .fc-in-up{animation:fcNewUp .2s ease} #foodnatiCheckoutScreen .fc-in-down{animation:fcNewDown .2s ease} @keyframes fcNewUp{from{transform:translateY(100%)}} @keyframes fcNewDown{from{transform:translateY(-100%)}} #foodnatiCheckoutScreen [hidden]{display:none!important}\n\n/* Checkout text shine: explicit selectors for WebView compatibility. */\n#foodnatiCheckoutScreen .foodnati-shine-text {position:relative;display:inline-block;overflow:hidden;isolation:isolate;}\n#foodnatiCheckoutScreen .foodnati-shine-text::after {content:\"\";position:absolute;inset:0 auto 0 -65%;width:45%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.98),transparent);transform:skewX(-20deg);pointer-events:none;z-index:2;animation:fnCheckoutTextShine 2.8s ease-in-out infinite;}\n@keyframes fnCheckoutTextShine {0%{left:-65%}65%,100%{left:125%}}\n@media(prefers-reduced-motion:reduce){#foodnatiCheckoutScreen .foodnati-shine-text::after{animation:none;display:none}}\n\n/* Keep the checkout header anchored; only its inner list scrolls for typing. */\n#foodnatiCheckoutScreen.is-open { top:var(--fn-viewport-top, 0px); bottom:auto; height:var(--fn-viewport-height, 100dvh); }\n#foodnatiCheckoutScreen .foodnati-checkout-fixed-nav,\n#foodnatiCheckoutScreen .foodnati-pay-bottom { position:absolute; }\n#foodnatiCheckoutScreen #foodnatiCookingText { font-size:16px; scroll-margin:12px; }\n#foodnatiCheckoutScreen.fn-keyboard-open .foodnati-pay-bottom { visibility:hidden; pointer-events:none; }\n#foodnatiCheckoutScreen.fn-keyboard-open .foodnati-checkout-content { bottom:0 !important; }\n\n/* Prevent hidden checkout from retaining keyboard viewport geometry. */\n#foodnatiCheckoutScreen:not(.is-open) { display:none !important; }\n\n/* Cover the underlying page during iOS keyboard viewport movement. */\nhtml.fn-checkout-active, html.fn-checkout-active body {\n    background: #f5f5f5 !important;\n    overscroll-behavior: none;\n    overflow: hidden !important;\n}\nhtml.fn-checkout-active body::after {\n    content: \"\";\n    position: fixed;\n    inset: -100vh 0;\n    background: #f5f5f5;\n    z-index: 2147483646;\n    pointer-events: none;\n}\n#foodnatiCheckoutScreen.is-open {\n    background: #f5f5f5 !important;\n    overflow: hidden !important;\n    height: var(--fn-viewport-height, 100vh);\n    top: var(--fn-viewport-top, 0px);\n}\n\n/* Lock document layout while checkout is active; keep scroll inside checkout. */\nhtml.fn-checkout-active, html.fn-checkout-active body { height:100% !important; min-height:0 !important; padding:0 !important; margin:0 !important; overflow:hidden !important; }\nhtml.fn-checkout-active body { position:relative; }\nhtml.fn-checkout-active #foodnatiCheckoutScreen.is-open { position:absolute !important; left:0; right:0; bottom:auto; top:var(--fn-viewport-top,0px); height:var(--fn-viewport-height,100vh); }\nhtml.fn-checkout-active #foodnatiCheckoutScreen .foodnati-checkout-content { overflow-y:auto; overscroll-behavior:contain; }\n\n/* Fixed fee banner outside scrollable content. */\n#foodnatiCheckoutScreen .foodnati-checkout-fixed-nav { height:130px; }\n#foodnatiCheckoutScreen .foodnati-checkout-fixed-nav .foodnati-checkout-banner { height:40px; min-height:40px; margin:0; touch-action:none; }\n#foodnatiCheckoutScreen .foodnati-checkout-content { top:130px; }\n\n/* Checkout quantity: preserve original font and center digits. */\n#foodnatiCheckoutScreen .fc-roll-window {\n  display:block; min-width:0;\n  font:600 13px/18px Arial,sans-serif !important;\n  -webkit-text-size-adjust:none; text-size-adjust:none;\n}\n#foodnatiCheckoutScreen .fc-roll-window > span {\n  position:absolute; inset:0;\n  display:flex !important; align-items:center; justify-content:center;\n  font:600 13px/18px Arial,sans-serif !important;\n  margin:0 !important; padding:0 !important;\n  -webkit-text-size-adjust:none; text-size-adjust:none;\n}\n#foodnatiCheckoutScreen .foodnati-checkout-content{top:126px;}";document.head.appendChild(style);
document.body.insertAdjacentHTML("beforeend","<div id=\"foodnatiCheckoutScreen\">\n\n    <!-- FIXED TOP NAV -->\n\n    <div class=\"foodnati-checkout-fixed-nav\">\n\n        <div class=\"foodnati-checkout-safe\"></div>\n\n        <div class=\"foodnati-checkout-header\">\n\n            <button type=\"button\"\n                    class=\"foodnati-checkout-back\"\n                    aria-label=\"Go back\"\n                    onclick=\"event.stopPropagation(); window.closeFoodnatiCheckout?.()\">\n\n                <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5M12 19L5 12L12 5\"/></svg>\n\n            </button>\n\n            <div class=\"foodnati-checkout-location\" onclick=\"window.changeLocation?.()\">\n\n                <div class=\"foodnati-checkout-city-row\">\n\n                    <span id=\"foodnatiCheckoutCity\"></span>\n\n                    <i class=\"fa-solid fa-chevron-down\n                              foodnati-checkout-location-arrow\"\n                       aria-hidden=\"true\"></i>\n\n                </div>\n\n                <div id=\"foodnatiCheckoutAddress\"></div>\n\n            </div>\n\n        </div>\n\n        <div class=\"foodnati-checkout-banner\">\n            No confusing fees. No hidden charges.\n        </div>\n\n    </div>\n\n    <!-- SCROLLABLE CONTENT -->\n    <div class=\"foodnati-checkout-content\">\n\n        <!-- ROUNDED WHITE BOX -->\n\n        <div class=\"foodnati-checkout-box\">\n\n            <!-- RESTAURANT DETAILS -->\n\n            <div class=\"foodnati-restaurant-row\">\n\n                <img hidden\n                     class=\"foodnati-restaurant-image\"\n                     alt=\"Restaurant\">\n\n                <div class=\"foodnati-restaurant-details\">\n\n                    <div id=\"checkoutRestaurantName\">\n                        \n                    </div>\n\n                    <div class=\"foodnati-restaurant-subrow\">\n\n                        <span id=\"checkoutRestaurantAddress\"></span>\n\n                        <span class=\"foodnati-restaurant-dot\"></span>\n\n                        <span id=\"checkoutRestaurantItems\">\n                            \n                        </span>\n\n                    </div>\n\n                </div>\n\n            </div>\n\n            <!-- DIVIDER LINE -->\n\n            <div class=\"foodnati-restaurant-divider\"></div>\n\n            <!-- CHECKOUT ITEMS -->\n\n            <div class=\"foodnati-checkout-items\" id=\"checkoutItemsList\"></div><button type=\"button\"\n        class=\"foodnati-add-more-items\"\n        onclick=\"event.stopPropagation(); window.closeFoodnatiCheckout?.()\">\n    Add more items\n</button>\n<div class=\"foodnati-checkout-bill-box\" id=\"foodnatiBillCard\">\n\n   <div class=\"foodnati-checkout-bill-box\">\n\n    <div class=\"foodnati-bill-row\">\n        <span>Cart Total</span>\n        <span id=\"foodnatiBillItemTotal\">\u2014</span>\n    </div>\n\n    <div class=\"foodnati-bill-row\">\n        <span>GST</span>\n        <span id=\"foodnatiBillTax\">\u2014</span>\n    </div>\n\n    <div class=\"foodnati-bill-row foodnati-bill-discount foodnati-bill-discount-row\">\n        <span>Discount</span>\n        <span id=\"foodnatiBillDiscount\">\u2014</span>\n    </div>\n\n    <div class=\"foodnati-bill-row\">\n        <span>Delivery Fee</span>\n        <span class=\"foodnati-delivery-values\"><s id=\"foodnatiDeliveryOldFee\"></s><span id=\"foodnatiDeliveryFee\"></span></span>\n    </div>\n\n    <div class=\"foodnati-bill-strip\">\n        <span class=\"foodnati-shine-text\">THAT'S IT. No unnecessary fees. Ever!</span>\n    </div>\n<div class=\"foodnati-total-payable\">\n    <span>Total Payable</span>\n    <span id=\"foodnatiBillFinalTotal\">\u2014</span>\n</div>\n</div>\n\n</div>\n        </div>\n\n        <div class=\"foodnati-cutlery-box\">\n            <label class=\"foodnati-option-row\">\n                <input type=\"checkbox\" id=\"foodnatiCutlery\">\n                <span class=\"foodnati-option-check\" aria-hidden=\"true\"></span>\n                <span>Need cutlery</span>\n            </label>\n            <label class=\"foodnati-option-row\">\n                <input type=\"checkbox\" id=\"foodnatiCooking\">\n                <span class=\"foodnati-option-check\" aria-hidden=\"true\"></span>\n                <span>Cooking request</span>\n            </label>\n            <div class=\"foodnati-cooking-panel\" id=\"foodnatiCookingPanel\" hidden>\n                <div class=\"foodnati-cooking-input-row\">\n                    <textarea id=\"foodnatiCookingText\" aria-label=\"Cooking request\" placeholder=\"Add your request...\"></textarea>\n                    <button type=\"button\" id=\"foodnatiCookingSave\" disabled>Save</button>\n                </div>\n                <p class=\"foodnati-cooking-note\">We\u2019ll try our best! Just note: no refunds or cancellations.</p>\n            </div>\n        </div>\n\n        <div class=\"foodnati-cutlery-box foodnati-delivery-box\">\n            <div class=\"foodnati-contact-row\" id=\"foodnatiContactRow\" hidden>\n                <i class=\"fa-solid fa-phone-volume\" aria-hidden=\"true\"></i>\n                <span class=\"foodnati-contact-text\"><span id=\"foodnatiContactName\"></span> <strong id=\"foodnatiContactPhone\"></strong></span>\n\n            </div>\n            <div class=\"foodnati-contact-divider\" id=\"foodnatiContactDivider\" hidden></div>\n            <label class=\"foodnati-option-row\">\n                <input type=\"checkbox\" id=\"foodnatiDeliveryRequest\">\n                <span class=\"foodnati-option-check\" aria-hidden=\"true\"></span>\n                <span>Delivery request</span>\n            </label>\n            <div class=\"foodnati-delivery-options\" id=\"foodnatiDeliveryOptions\" hidden>\n                <button type=\"button\" class=\"foodnati-delivery-chip\" aria-pressed=\"false\"><i class=\"fa-solid fa-phone-slash\"></i> Avoid calls</button>\n                <button type=\"button\" class=\"foodnati-delivery-chip\" aria-pressed=\"false\"><i class=\"fa-solid fa-user\"></i> Leave with security</button>\n                <button type=\"button\" class=\"foodnati-delivery-chip\" aria-pressed=\"false\"><i class=\"fa-solid fa-bell-slash\"></i> Don't ring the bell</button>\n                <button type=\"button\" class=\"foodnati-delivery-chip\" aria-pressed=\"false\"><i class=\"fa-solid fa-door-open\"></i> Leave at door</button>\n            </div>\n        </div>\n\n    </div>\n\n    <div class=\"foodnati-pay-bottom\">\n        <button type=\"button\" class=\"foodnati-pay-action\" id=\"foodnatiPayAction\">Login to Continue</button>\n        <div class=\"foodnati-pay-slider\" id=\"foodnatiPaySlider\" hidden>\n            <div class=\"foodnati-pay-fill\" id=\"foodnatiPayProgress\"></div>\n            <span class=\"foodnati-pay-text\" id=\"foodnatiPayText\" aria-live=\"polite\">Slide to Order</span>\n            <button type=\"button\" class=\"foodnati-pay-knob\" id=\"foodnatiPayHandle\" aria-label=\"Slide to Order\"><i class=\"fa-solid fa-angles-right\" aria-hidden=\"true\"></i></button>\n        </div>\n    </div>\n\n</div>\n\n");
(() => {
  "use strict";

  const STORAGE_KEY = "foodnati_cart_quantities_v1";

  const screen = document.getElementById(
    "foodnatiCheckoutScreen"
  );

  const list = document.getElementById(
    "checkoutItemsList"
  );

  const checkoutButton = document.getElementById(
    "foodnatiCheckoutBtn"
  );

  if (!screen || !list) return;
  const checkoutFixStyle = document.createElement('style');
  checkoutFixStyle.textContent = `
#foodnatiCheckoutScreen .foodnati-checkout-banner{white-space:nowrap!important;flex-wrap:nowrap!important;font-size:clamp(8px,3.2vw,15px);overflow:hidden;min-width:0}
#foodnatiCheckoutScreen .foodnati-checkout-content{overscroll-behavior:none!important;touch-action:pan-y;-webkit-overflow-scrolling:auto}
#foodnatiCheckoutScreen .foodnati-checkout-qty{width:62px;min-width:62px;height:30px;background:#e7fff2;border:1px solid #171717;border-radius:11px;box-shadow:1.5px 2px 0 #171717;color:#e91e63;overflow:hidden}
#foodnatiCheckoutScreen .foodnati-checkout-qty button{width:20px;color:#e91e63;-webkit-text-fill-color:#e91e63;font-size:11px;font-weight:900;border-radius:0}
#foodnatiCheckoutScreen .fc-roll-window{color:#e91e63;font-weight:800}
#foodnatiCheckoutScreen .fc-out-up{opacity:1;animation:fcOldUp .18s ease both}
#foodnatiCheckoutScreen .fc-out-down{opacity:1;animation:fcOldDown .18s ease both}
@keyframes fcOldUp{to{transform:translateY(-100%)}}
@keyframes fcOldDown{to{transform:translateY(100%)}}
@media(prefers-reduced-motion:reduce){#foodnatiCheckoutScreen .fc-roll-window span{animation:none!important}#foodnatiCheckoutScreen :is(.fc-out-up,.fc-out-down){display:none}}
`;
  checkoutFixStyle.textContent += `
#foodnatiCheckoutScreen .foodnati-checkout-item{display:grid;grid-template-columns:minmax(0,1fr) 62px minmax(76px,max-content);align-items:center;gap:8px}
#foodnatiCheckoutScreen .foodnati-checkout-item-price{white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums;font-size:clamp(10px,3.2vw,13px)}
#foodnatiCheckoutScreen .foodnati-checkout-item-details{min-width:0}
#foodnatiCheckoutScreen .fc-pull-loader{position:absolute;top:103px;left:50%;transform:translate(-50%,calc(-50% + var(--fc-pull-offset,0px)));z-index:10001;width:26px;height:26px;background:transparent;border:0;box-shadow:none;display:grid;place-items:center;pointer-events:none;overflow:visible}
#foodnatiCheckoutScreen .fc-pull-loader svg{width:100%;height:100%;display:block;overflow:visible;transform-origin:center;animation:fcPullSpin .25s linear infinite}
#foodnatiCheckoutScreen .fc-pull-loader.fc-settling{transition:transform .22s cubic-bezier(.22,1,.36,1)}
@keyframes fcPullSpin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){#foodnatiCheckoutScreen .fc-pull-loader svg{animation:none}}
@media(max-width:360px){#foodnatiCheckoutScreen .foodnati-checkout-item{grid-template-columns:minmax(0,1fr) 62px minmax(66px,max-content);gap:5px}}
`;
  document.head.appendChild(checkoutFixStyle);
  const pullContent=screen.querySelector('.foodnati-checkout-content');
  const pullLoader=document.createElement('div');
  pullLoader.className='fc-pull-loader';pullLoader.hidden=true;
  pullLoader.setAttribute('aria-hidden','true');
  pullLoader.innerHTML=`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fcCheckoutPullGradient" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFD600"/><stop offset="20%" stop-color="#FFD600"/><stop offset="55%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#FFD600"/></linearGradient></defs><path d="M20 5 A15 15 0 1 1 5 20" fill="none" stroke="url(#fcCheckoutPullGradient)" stroke-width="4.5" stroke-linecap="round"/></svg>`;
  screen.appendChild(pullLoader);
  let pullStart=null,pullDistance=0,pullBusy=false,pullHapticPlayed=false;
  function hidePull(){if(!pullBusy){pullLoader.hidden=true;pullLoader.style.setProperty('--fc-pull-offset','0px');}}
  async function pullRefresh(){
    if(pullBusy||!screen.classList.contains('is-open'))return;
    pullBusy=true;pullLoader.hidden=false;pullLoader.classList.add('fc-settling');pullLoader.style.setProperty('--fc-pull-offset','0px');
    try{await Promise.all([refreshCheckout(true),new Promise(r=>setTimeout(r,450))]);}
    finally{pullBusy=false;hidePull();}
  }
  pullContent.addEventListener('touchstart',e=>{pullStart=!pullBusy&&screen.classList.contains('is-open')&&pullContent.scrollTop<=1&&e.touches.length===1&&!e.target.closest('button,input,textarea,select')?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;pullDistance=0;pullHapticPlayed=false;if(!pullBusy)pullLoader.classList.remove('fc-settling');},{passive:true});
  pullContent.addEventListener('touchmove',e=>{if(pullBusy&&pullContent.scrollTop<=0&&e.touches.length===1&&e.cancelable){e.preventDefault();return;}if(!pullStart)return;if(e.touches.length!==1){pullStart=null;hidePull();return;}const t=e.touches[0],dy=t.clientY-pullStart.y;if(Math.abs(t.clientX-pullStart.x)>Math.max(15,dy)||dy<0||pullContent.scrollTop>1){pullStart=null;hidePull();return;}pullDistance=dy;if(dy>0&&e.cancelable)e.preventDefault();if(dy>=12){pullLoader.hidden=false;pullLoader.style.setProperty('--fc-pull-offset',Math.min((dy-12)*.4,65)+'px');if(!pullHapticPlayed){pullHapticPlayed=true;try{window.foodnatiHapticBridge?.tap?.();}catch(_){}}}else hidePull();},{passive:false,capture:true});
  pullContent.addEventListener('touchend',()=>{if(pullStart&&pullDistance>=65)pullRefresh();else hidePull();pullStart=null;pullDistance=0;},{passive:true});
  pullContent.addEventListener('touchcancel',()=>{pullStart=null;pullDistance=0;hidePull();},{passive:true});

  // Keep checkout gestures inside the overlay, without cancelling native scrolling.
  for (const type of ['touchstart','touchmove','touchend','touchcancel','wheel','pointerdown','pointermove','pointerup','pointercancel']) {
    screen.addEventListener(type, event => event.stopPropagation(), {passive:true});
  }
  const banner = screen.querySelector('.foodnati-checkout-banner');
  function fitCheckoutBanner(){
    if (!banner || !banner.clientWidth) return;
    banner.style.fontSize = '';
    let size = parseFloat(getComputedStyle(banner).fontSize);
    while (banner.scrollWidth > banner.clientWidth && size > 6) {
      size -= .25; banner.style.fontSize = size+'px';
    }
  }
  window.addEventListener('resize',fitCheckoutBanner);
  if (window.ResizeObserver && banner) new ResizeObserver(fitCheckoutBanner).observe(banner);


  // Checkout-only, single-step edge swipe back.
  if (!screen.dataset.fcSwipeBackBound) {
    screen.dataset.fcSwipeBackBound = '1';
    let gesture = null;
    screen.addEventListener('touchstart', e => {
      gesture = null;
      if (!screen.classList.contains('is-open') || e.touches.length !== 1) return;
      const t = e.touches[0];
      if (document.elementFromPoint(t.clientX, t.clientY)?.closest('#foodnatiCheckoutScreen') !== screen) return;
      if (e.target.closest('input,textarea,select,[contenteditable=true], [role=dialog], .foodnati-pay-slider, .foodnati-pay-bottom')) return;
      const side = t.clientX <= 24 ? 1 : t.clientX >= window.innerWidth - 24 ? -1 : 0;
      if (side) gesture = {x:t.clientX,y:t.clientY,id:t.identifier,side};
    }, {passive:true});
    screen.addEventListener('touchmove', e => {
      if (!gesture) return;
      const t = e.touches[0];
      if (e.touches.length !== 1 || t.identifier !== gesture.id) { gesture = null; return; }
      const dx = (t.clientX-gesture.x)*gesture.side, dy = Math.abs(t.clientY-gesture.y);
      if (dy > 18 && dy > Math.abs(dx)) { gesture = null; return; }
      if (dx > 16 && dx > dy*1.5 && e.cancelable) e.preventDefault();
    }, {passive:false});
    screen.addEventListener('touchcancel', () => { gesture = null; }, {passive:true});
    screen.addEventListener('touchend', e => {
      const g = gesture; gesture = null;
      if (!g || !screen.classList.contains('is-open') || e.touches.length) return;
      const t = Array.from(e.changedTouches).find(t => t.identifier === g.id);
      if (!t) return;
      const dx = (t.clientX-g.x)*g.side, dy = Math.abs(t.clientY-g.y);
      if (dx >= 70 && dx > dy*1.6 && dy < 65) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        window.closeFoodnatiCheckout?.();
      }
    }, {passive:false});
  }



  // Referral points discount applied to checkout payable.
  const cartTotalRow = document.getElementById('foodnatiBillItemTotal')?.closest('.foodnati-bill-row');
  if (cartTotalRow && !document.getElementById('fcReferralPointsRow')) {
    cartTotalRow.insertAdjacentHTML('beforebegin', `<label id="fcReferralPointsRow" class="foodnati-option-row" hidden style="display:none"><input type="checkbox" id="fcReferralPointsCheck"><span class="foodnati-option-check" aria-hidden="true"></span><span id="fcReferralPointsText"></span></label>`);
  }
  const referralCheck = document.getElementById('fcReferralPointsCheck');
  const referralRow = document.getElementById('fcReferralPointsRow');
  const deliveryRow = document.getElementById('foodnatiDeliveryFee')?.closest('.foodnati-bill-row');
  if (deliveryRow && !document.getElementById('fcReferralBillRow')) {
    deliveryRow.insertAdjacentHTML('afterend', `<div id="fcReferralBillRow" class="foodnati-bill-row" hidden style="display:none;color:#16803d"><span>Coupon Applied</span><span id="fcReferralBillAmount"></span></div>`);
  }
  let referralBalance = 0, referralLoading = false, referralUid = null, referralVersion = 0;
  const referralText = document.getElementById('fcReferralPointsText');
  const referralStyle = document.createElement('style');
  referralStyle.textContent = `#fcReferralPointsRow{margin:0 0 10px;padding:4px 0 10px;border:0;border-bottom:1px solid #eee;border-radius:0;background:transparent;align-items:center;gap:10px} #fcReferralPointsRow[hidden]{display:none!important} #fcReferralPointsText.fc-loading{display:inline-block;width:130px;height:13px;border-radius:4px;background:linear-gradient(90deg,#eee,#fafafa,#eee);background-size:200% 100%;animation:foodnatiCheckoutShimmer 1.3s infinite} @media(prefers-reduced-motion:reduce){#fcReferralPointsText.fc-loading{animation:none}}`;
  document.head.appendChild(referralStyle);
  function referralUser(){return window.mithaiGetLoggedInUser?.() || null;}
  async function loadReferralPoints(){
    const user = referralUser(), request = ++referralVersion;
    referralUid = user?.uid || null;
    referralBalance = 0;
    referralLoading = !!user;
    if(referralCheck) referralCheck.checked = false;
    if(screen.classList.contains('is-open')) updateRealBill();
    if(!user) return;
    try {
      const number = String(user.mobile_number || '');
      if(!/^[6-9]\d{9}$/.test(number)) throw new Error('Invalid mobile');
      const client = window.mithaiSupabase || window.supabaseClient;
      const {data,error} = await client.from('foodnati_referrals').select('device_1_mobile,device_2_mobile,device_1_money,device_2_money,status').eq('status','claimed').or(`device_1_mobile.eq.${number},device_2_mobile.eq.${number}`);
      if(error) throw error;
      const amount = (data || []).reduce((sum,row)=>sum+(String(row.device_1_mobile)===number?Number(row.device_1_money??0):0)+(String(row.device_2_mobile)===number?Number(row.device_2_money??0):0),0);
      if(request===referralVersion && referralUser()?.uid===user.uid) referralBalance=Number.isFinite(amount)&&amount>0?amount:0;
    } catch(error){console.error('Checkout referral points:',error);}
    finally {if(request===referralVersion){referralLoading=false;if(screen.classList.contains('is-open')) updateRealBill();}}
  }
  for(const event of ['mithaiDemoLoginSuccess','mithaiDemoLogout']) window.addEventListener(event,loadReferralPoints);
  referralCheck?.addEventListener('change', updateRealBill);

  // Notification reminder directly below the bill card.
  (() => {
    const bill = document.getElementById('foodnatiBillCard');
    if (!bill || document.getElementById('fcNotificationRow')) return;
    bill.insertAdjacentHTML('afterend', `<div id="fcNotificationRow" hidden>
<style>
#fcNotificationRow[hidden]{display:none!important}
#fcNotificationRow{border-top:1px solid #e8e8e8;margin-top:14px;padding:14px 2px 4px;display:flex;align-items:center;gap:12px;font-family:'DM Sans',Arial,sans-serif}
#fcNotificationRow svg{width:36px;height:36px;flex:none;overflow:visible}
#fcNotificationRow .bell{transform-origin:32px 10px;animation:fcBellRing 2.5s infinite}
#fcNotificationRow .wave{animation:fcBellWave 2.5s infinite}
#fcNotificationRow .copy{flex:1;min-width:0}
#fcNotificationRow strong{display:block;font-size:15px;font-weight:700;color:#17243b}
#fcNotificationRow small{display:block;font-size:clamp(8px,2.5vw,11px);white-space:nowrap;color:#777;margin-top:4px}
#fcNotificationToggle{width:43px;height:25px;flex:none;border:0;border-radius:30px;background:#d1d1d6;padding:3px;display:flex;align-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
#fcNotificationToggle span{width:19px;height:19px;background:white;border-radius:50%;box-shadow:0 1px 4px #0002;transition:transform .2s}
#fcNotificationToggle[aria-checked=true]{background:#16a34a}
#fcNotificationToggle[aria-checked=true] span{transform:translateX(18px)}
@keyframes fcBellRing{0%,32%,100%{transform:rotate(0)}5%,15%,25%{transform:rotate(15deg)}10%,20%{transform:rotate(-15deg)}}
@keyframes fcBellWave{0%,32%,100%{opacity:0}10%{opacity:1}}
@media(prefers-reduced-motion:reduce){#fcNotificationRow .bell,#fcNotificationRow .wave{animation:none}}
</style>
<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="fcBellGreen" x2="1" y2="1"><stop stop-color="#8cf7a3"/><stop offset=".5" stop-color="#22c55e"/><stop offset="1" stop-color="#087c35"/></linearGradient></defs><g class="wave" fill="none" stroke="#22c55e" stroke-width="3" stroke-linecap="round"><path d="M12 15Q3 26 12 37M5 9Q-5 26 5 43M52 15Q61 26 52 37M59 9Q69 26 59 43"/></g><g class="bell"><circle cx="32" cy="10" r="4" fill="#138a42"/><path d="M14 43Q20 36 20 24C20 6 44 6 44 24Q44 36 50 43Q51 49 32 49Q13 49 14 43Z" fill="url(#fcBellGreen)"/><ellipse cx="32" cy="45" rx="17" ry="5" fill="#087c35"/><circle cx="32" cy="49" r="5" fill="#32d36b"/><path d="M25 18Q22 23 24 31" stroke="#d5ffe0" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>
<div class="copy"><strong>Notifications</strong><small>Enable notifications for order updates</small></div>
<button id="fcNotificationToggle" type="button" role="switch" aria-label="Enable notifications" aria-checked="false"><span></span></button>
</div>
`);
    const row = document.getElementById('fcNotificationRow');
    const toggle = document.getElementById('fcNotificationToggle');
    function sync() {
      const status = String(window.foodnatiNotificationStatus || '').toLowerCase();
      row.hidden = status !== 'off';
      toggle.setAttribute('aria-checked', String(status === 'on'));
    }
    let timer;
    function error() {
      if (!screen.classList.contains('is-open')) return;
      let toast = document.getElementById('fcNotificationToast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'fcNotificationToast';
        toast.setAttribute('role', 'alert');
        toast.style.cssText = 'position:fixed;bottom:110px;left:50%;transform:translateX(-50%);max-width:85%;width:max-content;background:#333;color:white;padding:10px 16px;border-radius:22px;font:12px DM Sans,Arial,sans-serif;z-index:2147483647;text-align:center;pointer-events:none';
        screen.appendChild(toast);
      }
      toast.textContent = 'Unable to open notification settings. Try again.';
      clearTimeout(timer);
      timer = setTimeout(() => toast.remove(), 3000);
    }
    window.addEventListener('foodnatiDeviceStatus', sync);
    window.addEventListener('foodnatiNotificationSettingsResult', e => { if (e.detail?.success === false) error(); });
    window.addEventListener('pageshow', sync);
    toggle.addEventListener('click', () => {
      try {
        if (typeof window.FoodnatiAndroid?.openNotificationSettings === 'function') window.FoodnatiAndroid.openNotificationSettings();
        else if (window.webkit?.messageHandlers?.foodnatiOpenNotificationSettings) window.webkit.messageHandlers.foodnatiOpenNotificationSettings.postMessage('open');
        else error();
      } catch (_) { error(); }
    });
    sync();
  })();

  let productsCache = new Map();
  let restaurantCoords = new Map();
  let loadVersion = 0;

  /* ==========================================
     SHIMMER STYLES
  ========================================== */

  const shimmerStyle = document.createElement("style");

  shimmerStyle.textContent = `
    @keyframes foodnatiCheckoutShimmer {
      0% {
        background-position: 100% 0;
      }
      100% {
        background-position: -100% 0;
      }
    }

    #foodnatiCheckoutScreen .checkout-skeleton {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 16px 0;
      width: 100%;
    }

    #foodnatiCheckoutScreen .checkout-skeleton +
    .checkout-skeleton {
      border-top: 1px solid #f0f0f0;
    }

    #foodnatiCheckoutScreen .checkout-skeleton-left {
      flex: 1;
      min-width: 0;
    }

    #foodnatiCheckoutScreen .checkout-skeleton-line,
    #foodnatiCheckoutScreen .checkout-skeleton-qty,
    #foodnatiCheckoutScreen .checkout-skeleton-price {
      background: linear-gradient(
        90deg,
        #eeeeee 0%,
        #f8f8f8 45%,
        #eeeeee 85%
      );
      background-size: 200% 100%;
      animation: foodnatiCheckoutShimmer 1.3s
        ease-in-out infinite;
    }

    #foodnatiCheckoutScreen .checkout-skeleton-line {
      height: 13px;
      width: 80%;
      border-radius: 5px;
      margin-bottom: 9px;
    }

    #foodnatiCheckoutScreen .checkout-skeleton-line.small {
      width: 42%;
      height: 10px;
      margin-bottom: 0;
    }

    #foodnatiCheckoutScreen .checkout-skeleton-qty {
      width: 85px;
      height: 32px;
      border-radius: 8px;
      flex-shrink: 0;
    }

    #foodnatiCheckoutScreen .checkout-skeleton-price {
      width: 60px;
      height: 15px;
      border-radius: 5px;
      flex-shrink: 0;
    }

    @media (max-width: 360px) {
      #foodnatiCheckoutScreen .checkout-skeleton {
        gap: 6px;
      }

      #foodnatiCheckoutScreen .checkout-skeleton-qty {
        width: 75px;
      }

      #foodnatiCheckoutScreen .checkout-skeleton-price {
        width: 52px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #foodnatiCheckoutScreen .checkout-skeleton-line,
      #foodnatiCheckoutScreen .checkout-skeleton-qty,
      #foodnatiCheckoutScreen .checkout-skeleton-price {
        animation: none;
      }
    }
  `;

  document.head.appendChild(shimmerStyle);

  /* ==========================================
     SHOW LOADING SHIMMER
  ========================================== */

  function showCheckoutShimmer(count = 3) {
    list.replaceChildren();

    list.setAttribute("aria-busy", "true");
    showBillLoading();
    if (referralRow && !referralLoading) { referralRow.hidden = true; referralRow.style.setProperty("display", "none", "important"); }
    const referralBill = document.getElementById("fcReferralBillRow");
    if (referralBill) { referralBill.hidden = true; referralBill.style.setProperty("display", "none", "important"); }

    for (let i = 0; i < count; i++) {
      const row = document.createElement("div");
      row.className = "checkout-skeleton";
      row.setAttribute("aria-hidden", "true");

      row.innerHTML = `
        <div class="checkout-skeleton-left">
          <div class="checkout-skeleton-line"></div>
          <div class="checkout-skeleton-line small"></div>
        </div>

        <div class="checkout-skeleton-qty"></div>

        <div class="checkout-skeleton-price"></div>
      `;

      list.appendChild(row);
    }
  }

  /* ==========================================
     READ EXISTING CART
  ========================================== */

  function getCartEntries() {
    return (window.foodnatiCart?.getItems?.() || []).map(i=>({key:`${i.restaurant_id}:${i.product_id}`,restaurantId:i.restaurant_id,productId:i.product_id,quantity:i.quantity}));
  }

  function setCurrencyText(el, value) {
    if (!el) return;
    const parts = String(value).split('₹');
    const nodes = [document.createTextNode(parts.shift())];
    for (const part of parts) {
      const symbol = document.createElement('span');
      symbol.className = 'fc-rupee-symbol';
      symbol.textContent = '₹';
      nodes.push(symbol, document.createTextNode(part));
    }
    el.replaceChildren(...nodes);
  }

  function formatPrice(value) {
    return "₹" + Number(value).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      }
    );
  }

  /* ==========================================
     MESSAGE
  ========================================== */

  function showMessage(message) {
    list.replaceChildren();
    list.setAttribute("aria-busy", "false");

    const text = document.createElement("p");

    text.textContent = message;
    text.style.cssText = `
      padding: 20px 5px;
      margin: 0;
      text-align: center;
      font-size: 13px;
      color: #888;
    `;

    list.appendChild(text);
    updateRealBill();
  }

  /* ==========================================
     FETCH ACTUAL PRODUCT DETAILS
  ========================================== */

  function restaurantImageURL(value) {
    if (value && typeof value === "object") {
      return typeof value.current === "string" ? value.current.trim() : "";
    }
    if (typeof value !== "string") return "";
    const url = value.trim();
    if (url.startsWith("{") || url.startsWith('"')) {
      try { return restaurantImageURL(JSON.parse(url)); } catch (_) { return ""; }
    }
    return url;
  }

  async function loadCartProducts(entries, version) {
    const db = window.mithaiSupabase || window.supabaseClient;

    if (!db) {
      throw new Error("Supabase not connected");
    }

    const restaurantIds = [
      ...new Set(entries.map(x => x.restaurantId))
    ];

    const productIds = [
      ...new Set(entries.map(x => x.productId))
    ];

    const [restaurantResult, productResult] =
      await Promise.all([
        db
          .from("patnersfoodnati")
          .select(
            "restaurant_id,restaurant_name,restaurant_image,restaurant_address,products,restaurant_latitude,restaurant_longitude,store_status"
          )
          .in("restaurant_id", restaurantIds),

        db
          .from("foodnati")
.select("id,product_name,quantity,veg_or_nonveg,gst_percentage")
          .in("id", productIds)
      ]);

    if (restaurantResult.error) {
      throw restaurantResult.error;
    }

    if (productResult.error) {
      throw productResult.error;
    }

    if (version !== loadVersion) return new Map();
    const restaurant = (restaurantResult.data || []).find(r => Number(r.restaurant_id) === entries[0]?.restaurantId);
    if (restaurant && String(restaurant.store_status).trim().toLowerCase() === 'closed') {
      window.foodnatiCheckoutQuote = null;
      window.foodnatiCart?.clearCart?.();
      window.closeFoodnatiCheckout?.();
      return new Map();
    }
    const image = screen.querySelector('.foodnati-restaurant-image');
    const raw = restaurantImageURL(restaurant?.restaurant_image);
    let url = '';
    try { const parsed = new URL(raw, location.href); if (raw && ['http:', 'https:', 'mithai-local:'].includes(parsed.protocol)) url = parsed.href; } catch (_) {}
    if (image) {
      image.onerror = () => { image.hidden = true; };
      image.hidden = !url;
      if (url) { if (image.getAttribute('src') !== url) image.src = url; }
      else image.removeAttribute('src');
    }
    document.getElementById('checkoutRestaurantAddress').textContent = String(restaurant?.restaurant_address || '').trim().split(/\s+/).slice(0,2).join(' ');
    document.getElementById("checkoutRestaurantName").textContent = (restaurantResult.data || []).map(r => r.restaurant_name).filter(Boolean).join(", ");
    restaurantCoords = new Map((restaurantResult.data || []).map(r => [
      Number(r.restaurant_id), { lat: r.restaurant_latitude, lon: r.restaurant_longitude }
    ]));

    const productMap = new Map(
      (productResult.data || []).map(p => [
        Number(p.id),
        p
      ])
    );

    const result = new Map();

    for (const restaurant of restaurantResult.data || []) {
      let restaurantProducts = restaurant.products || [];

      if (typeof restaurantProducts === "string") {
        restaurantProducts = JSON.parse(
          restaurantProducts
        );
      }

      if (!Array.isArray(restaurantProducts)) continue;

      for (const item of restaurantProducts) {
        const productId = Number(item.product_id);
        const product = productMap.get(productId);

        if (!product) continue;

        const key =
          `${restaurant.restaurant_id}:${productId}`;

        const rawPrice = item.foodnati_price;

        if (
          rawPrice === null ||
          rawPrice === undefined ||
          rawPrice === "" ||
          !Number.isFinite(Number(rawPrice))
        ) {
          continue;
        }

        result.set(key, {
          key,
          productId,
          restaurantId: Number(
            restaurant.restaurant_id
          ),
name: product.product_name || "",
unit: product.quantity || "",
veg_or_nonveg: product.veg_or_nonveg,
price: Number(rawPrice),
          gst: Number(product.gst_percentage ?? 0)
        });
      }
    }

    return result;
  }

  /* ==========================================
     CREATE PRODUCT ROW
  ========================================== */

  const checkoutPreviousQty = new Map();
  function createItemRow(product, quantity) {
    const row = document.createElement("div");
    row.className = "checkout-item foodnati-checkout-item";
    row.dataset.cartKey = product.key;
    row.dataset.cartSignature = JSON.stringify([product,quantity]);

    const details = document.createElement("div");
    details.className = "checkout-item-details foodnati-checkout-item-details";

   
const name = document.createElement("div");
name.className = "checkout-item-name foodnati-checkout-item-name";

if (
  product.veg_or_nonveg === "Yes" ||
  product.veg_or_nonveg === "No"
) {
  const icon = document.createElement("span");

  icon.className =
    product.veg_or_nonveg === "Yes"
      ? "checkout-veg-icon"
      : "checkout-nonveg-icon";

  icon.setAttribute(
    "aria-label",
    product.veg_or_nonveg === "Yes"
      ? "Vegetarian"
      : "Non-Vegetarian"
  );

  name.appendChild(icon);
}

const productTitle = document.createElement("span");
productTitle.className = "checkout-product-title";
productTitle.textContent = product.name;

name.appendChild(productTitle);


    const unit = document.createElement("div");
    unit.className = "checkout-item-unit foodnati-checkout-item-unit";
    unit.textContent = product.unit;

    details.append(name, unit);

    const qtyBox = document.createElement("div");
    qtyBox.className = "checkout-qty foodnati-checkout-qty";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.innerHTML = '<i class="fa-solid fa-minus" aria-hidden="true"></i>';
    minus.setAttribute(
      "aria-label",
      "Decrease " + product.name
    );

    const count = document.createElement("span");
    count.className = 'fc-roll-window';
    count.setAttribute('aria-live','polite');
    const previous = checkoutPreviousQty.get(product.key);
    checkoutPreviousQty.set(product.key, quantity);
    const digit = document.createElement('span');
    digit.textContent = quantity;
    if (previous > 0 && previous !== quantity) {
      const old = document.createElement('span');
      old.textContent = previous;
      old.setAttribute('aria-hidden','true');
      const up = quantity > previous;
      old.className = up ? 'fc-out-up' : 'fc-out-down';
      digit.className = up ? 'fc-in-up' : 'fc-in-down';
      count.append(old);
      setTimeout(() => old.remove(), 200);
    }
    count.append(digit);

    const plus = document.createElement("button");
    plus.type = "button";
    plus.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i>';
    plus.setAttribute(
      "aria-label",
      "Increase " + product.name
    );

    async function changeQuantity(delta) {
      const api = window.foodnatiCart;

      if (!api?.setQuantity || !api?.getQuantity) {
        console.error("Main cart is not ready");
        return;
      }

      const current = api.getQuantity(
        product.productId,
        product.restaurantId
      );

      const next = Math.max(0, current + delta);

      if (typeof window.mithaiHaptic === "function") {
        window.mithaiHaptic();
      } else { window.foodnatiHapticBridge?.tap?.(); }

      
await api.setQuantity(
  product.productId,
  product.restaurantId,
  next
);

// Close checkout only after removing the last item
if (delta < 0 && next === 0) {

  const remainingItems = getCartEntries();

  if (remainingItems.length === 0) {
    window.closeFoodnatiCheckout?.();
  }

}

    }

    minus.addEventListener("click", () => {
      changeQuantity(-1);
    });

    plus.addEventListener("click", () => {
      changeQuantity(1);
    });

    qtyBox.append(minus, count, plus);

    const price = document.createElement("div");
    price.className = "checkout-item-price foodnati-checkout-item-price";

    setCurrencyText(price, formatPrice(
      product.price * quantity
    ));

    row.append(details, qtyBox, price);

    return row;
  }

  /* ==========================================
     RENDER CART ITEMS
  ========================================== */

  // Checkout bill uses existing cart, saved app location, and restaurant coordinates.
  const FREE_LIMIT = 200;
  function billText(id, value) {
    const el = document.getElementById(id);
    if (el) setCurrencyText(el, value);
  }
  const billStyle = document.createElement('style');
  billStyle.textContent = `
    #foodnatiBillCard .foodnati-bill-discount-row { display: none; }
    #foodnatiBillCard .foodnati-bill-discount-row.fc-has-coupon { display: flex !important; }
    #foodnatiBillCard .fc-coupon-note {
      display: flex !important;
      flex-direction: column !important;
      align-items: flex-start !important;
      justify-content: center !important;
      gap: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.15 !important;
    }
    #foodnatiBillCard .fc-coupon-note > span,
    #foodnatiBillCard .fc-coupon-note > :not(.fc-remove-coupon) {
      display: block !important;
      margin: 0 !important;
      padding: 0 !important;
      line-height: 1.15 !important;
    }
    #foodnatiBillCard .fc-remove-coupon {
      display: block !important;
      margin: 1px 0 0 !important;
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
      color: #888;
      font: 400 10px/1.1 Poppins, Arial, sans-serif !important;
      text-align: left;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    #foodnatiBillCard .fc-remove-coupon:active { opacity: .6; }
    #foodnatiBillCard .foodnati-bill-loading {
      display:inline-block; width:65px; height:14px; border-radius:5px;
      vertical-align:middle; color:transparent !important;
      background:linear-gradient(90deg,#eeeeee 0%,#f8f8f8 45%,#eeeeee 85%);
      background-size:200% 100%; animation:foodnatiCheckoutShimmer 1.3s ease-in-out infinite;
    }
    #foodnatiBillCard .foodnati-bill-loading.small {width:40px}
    @media(prefers-reduced-motion:reduce){#foodnatiBillCard .foodnati-bill-loading{animation:none}}
  `;
  document.head.appendChild(billStyle);
  function showBillLoading() {
    const ids = ['foodnatiBillItemTotal','foodnatiBillTax','foodnatiDeliveryKm',
      'foodnatiDeliveryFee','foodnatiBillFinalTotal','foodnatiHeaderTotal'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) {el.textContent = ''; el.classList.add('foodnati-bill-loading');}
    });
    ['foodnatiOriginalTotal','foodnatiDeliveryOldFee','foodnatiBillSavings'].forEach(id => billText(id,''));
    const note = document.querySelector('#foodnatiBillCard .foodnati-bill-delivery-note');
    if (note) note.textContent = 'Calculating delivery...';
  }
  function stopBillLoading() {
    document.querySelectorAll('#foodnatiBillCard .foodnati-bill-loading').forEach(el => el.classList.remove('foodnati-bill-loading'));
  }
  function haversineKm(a, b, c, d) {
    const rad = Math.PI / 180;
    const deltaLat = (c - a) * rad;
    const deltaLon = (d - b) * rad;
    const h = Math.sin(deltaLat / 2) ** 2 +
      Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(deltaLon / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  // Requested bands: 1m–1km ₹13; 1.1km ₹14; 1.2km ₹15, etc.
  function deliveryCharge(km) {
    if (!Number.isFinite(km) || km < 0) return null;
    if (km <= 1) return 13;
    return 13 + Math.ceil((km - 1) * 10 - 1e-9);
  }
  function syncCouponBillRow(isApplied, coupon) {
    const value = document.getElementById('foodnatiBillDiscount');
    if (!value) return;
    const row = value.closest('.foodnati-bill-discount-row') || value.parentElement?.parentElement;
    if (!row) return;
    row.classList.toggle('fc-has-coupon', isApplied);
    row.style.display = isApplied ? 'flex' : 'none';
    let note = row.querySelector('.fc-coupon-note');
    if (!note) {
      const label = [...row.querySelectorAll('*')].find(el =>
        el.children.length === 0 && /extra discount for you/i.test(el.textContent || '')
      );
      if (label) {
        note = document.createElement('div');
        note.className = 'fc-coupon-note';
        label.parentNode.insertBefore(note, label);
        note.appendChild(label);
      } else {
        note = document.createElement('div');
        note.className = 'fc-coupon-note';
        row.insertBefore(note, row.firstChild);
        const heading = document.createElement('span');
        heading.textContent = 'Extra discount for you';
        note.appendChild(heading);
      }
    }
    let remove = note.querySelector('.fc-remove-coupon');
    if (!remove) {
      remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'fc-remove-coupon';
      remove.textContent = 'Tap to remove';
      remove.addEventListener('click', () => {
        window.foodnatiAppliedCoupon = null;
        window.dispatchEvent(new Event('foodnati:coupon-cleared'));
        updateRealBill();
      });
      note.appendChild(remove);
    }
    remove.hidden = !isApplied;
    if (isApplied && coupon) remove.setAttribute('aria-label', 'Remove coupon ' + coupon.code);
  }

  function updateRealBill() {
    stopBillLoading();
    const entries = getCartEntries();
    const complete = entries.length > 0 && entries.every(e => productsCache.has(e.key));
    const subtotal = entries.reduce((sum, e) =>
      sum + (productsCache.get(e.key)?.price || 0) * e.quantity, 0);
    // Expose subtotal only when every cart item has a verified price.
    window.foodnatiCheckoutSubtotal = complete ? subtotal : null;
    window.dispatchEvent(new Event('foodnati:checkout-subtotal-changed'));
    // Promotional savings display only (demo values, not verified menu prices).
    // Stable per product; changing quantity adjusts savings proportionally.
    const savingsChoices = [10, 20, 30, 40];
    const menuSavings = 0;
    const tax = entries.reduce((sum, e) => {
      const p = productsCache.get(e.key);
      return sum + (p ? p.price * e.quantity * (p.gst || 0) / 100 : 0);
    }, 0);
    const appLocation = window.APP_LOCATION || {};
    let latRaw = appLocation.latitude;
    let lonRaw = appLocation.longitude;
    if (latRaw == null || lonRaw == null || latRaw === '' || lonRaw === '') {
      try {
        latRaw = localStorage.getItem('mithaiUserLat');
        lonRaw = localStorage.getItem('mithaiUserLon');
      } catch (_) { latRaw = null; lonRaw = null; }
    }
    const userLat = latRaw == null || latRaw === '' ? NaN : Number(latRaw);
    const userLon = lonRaw == null || lonRaw === '' ? NaN : Number(lonRaw);
    const restaurants = [...new Set(entries.map(e => e.restaurantId))];
    let distanceKm = 0;
    let distanceReady = Boolean(window.foodnatiDeliveryAllowed?.()) && Number.isFinite(userLat) && Number.isFinite(userLon) &&
      Math.abs(userLat) <= 90 && Math.abs(userLon) <= 180 && restaurants.length === 1;
    if (distanceReady) {
      const coords = restaurantCoords.get(restaurants[0]);
      const lat = coords?.lat == null || coords.lat === '' ? NaN : Number(coords.lat);
      const lon = coords?.lon == null || coords.lon === '' ? NaN : Number(coords.lon);
      distanceReady = Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
      if (distanceReady) distanceKm = haversineKm(userLat, userLon, lat, lon);
    }
    const free = Boolean(window.foodnatiDeliveryAllowed?.()) && complete && subtotal >= FREE_LIMIT;
    const normalFee = distanceReady ? deliveryCharge(distanceKm) : null;
    const canPay = Boolean(window.foodnatiDeliveryAllowed?.()) && complete && (free || distanceReady);
    const fee = free ? 0 : normalFee;
    // Only one eligible coupon; auto-remove if cart falls below threshold.
    let coupon = window.foodnatiAppliedCoupon;
    if (coupon && (!complete || subtotal < Number(coupon.minOrder))) {
      window.foodnatiAppliedCoupon = null;
      coupon = null;
      window.dispatchEvent(new Event('foodnati:coupon-cleared'));
    }
    const couponDiscount = coupon ? Math.max(0, Math.min(subtotal, Number(coupon.discount) || 0)) : 0;
    const referralLoggedIn = !!referralUser() && referralUser().uid === referralUid;
    const referralEligible = referralLoggedIn && !referralLoading && complete && referralBalance > 0 && subtotal - couponDiscount >= referralBalance;
    const referralVisible = referralEligible || (referralLoggedIn && referralLoading);
    if (referralRow) { referralRow.hidden = !referralVisible; referralRow.style.setProperty('display', referralVisible ? 'flex' : 'none', 'important'); }
    if (referralText) { referralText.classList.toggle('fc-loading', referralLoading); referralText.textContent = referralLoading ? '' : `Use ${referralBalance} Referral Points`; }
    if (referralCheck) { referralCheck.disabled = !referralEligible; if(!referralEligible) referralCheck.checked = false; }
    const referralDiscount = referralEligible && referralCheck?.checked ? referralBalance : 0;
    const referralBillRow = document.getElementById('fcReferralBillRow');
    if (referralBillRow) { referralBillRow.hidden = !referralDiscount; referralBillRow.style.setProperty('display', referralDiscount ? 'flex' : 'none', 'important'); }
    billText('fcReferralBillAmount', referralDiscount ? '-' + formatPrice(referralDiscount) : '');
    // Apply each discount once; keep the original subtotal for bill reconciliation.
    window.foodnatiCheckoutQuote = canPay ? {subtotal,tax,fee,couponDiscount,referralDiscount,total:Math.max(0,subtotal+tax+fee-couponDiscount-referralDiscount)} : null;
    const totalDisplay = canPay ? formatPrice(Math.max(0, subtotal + tax + fee - couponDiscount - referralDiscount)) : '—';
    billText('foodnatiBillItemTotal', complete ? formatPrice(subtotal) : '—');
    billText('foodnatiBillTax', complete ? formatPrice(tax) : '—');
    billText('foodnatiDeliveryKm', distanceReady ? distanceKm.toFixed(2) : '—');
    billText('foodnatiDeliveryFee', free ? 'FREE' : complete && distanceReady ? formatPrice(fee) : '—');
    const deliveryFeeEl = document.getElementById('foodnatiDeliveryFee');
    if (deliveryFeeEl) {
      if (free) deliveryFeeEl.style.setProperty('color', '#008B3E', 'important');
      else deliveryFeeEl.style.removeProperty('color');
    }
    billText('foodnatiDeliveryOldFee', free && normalFee !== null ? formatPrice(normalFee) : '');
    billText('foodnatiBillDiscount', couponDiscount ? '-'+formatPrice(couponDiscount) : '');
    syncCouponBillRow(couponDiscount > 0, coupon);
    billText('foodnatiBillFinalTotal', totalDisplay);
    billText('foodnatiHeaderTotal', totalDisplay);
    // Include referral redemption in displayed savings.
    const deliverySavings = free && normalFee !== null ? normalFee : 0;
    const totalSavings = menuSavings + deliverySavings + couponDiscount + referralDiscount;
    billText('foodnatiOriginalTotal', '');
    billText('foodnatiBillSavings', complete && totalSavings > 0
      ? formatPrice(totalSavings) + ' saved on the total!'
      : '');
    const note = document.querySelector('#foodnatiBillCard .foodnati-bill-delivery-note');
    if (note) setCurrencyText(note, free ? 'FREE Delivery unlocked!' :
      complete ? 'Shop for ' + formatPrice(Math.max(0, FREE_LIMIT - subtotal)) + ' more to unlock FREE delivery' :
      'Add items to unlock FREE delivery');
  }

  function renderCheckoutItems() {
    const entries = getCartEntries();
    document.getElementById("checkoutRestaurantItems").textContent = entries.reduce((n,e)=>n+e.quantity,0)+" items";
    for (const key of checkoutPreviousQty.keys()) {
      if (!entries.some(e => e.key === key)) checkoutPreviousQty.delete(key);
    }

    const existingRows = new Map(Array.from(list.children).filter(row=>row.dataset.cartKey).map(row=>[row.dataset.cartKey,row]));
    const nextRows = [];
    list.setAttribute("aria-busy", "false");
    updateRealBill();

    if (!entries.length) {
      showMessage("Your cart is empty");
      return;
    }

    let missing = false;

    for (const entry of entries) {
      const product = productsCache.get(entry.key);

      if (!product) {
        missing = true;
        continue;
      }

      const existing = existingRows.get(entry.key);
      nextRows.push(existing?.dataset.cartSignature === JSON.stringify([product,entry.quantity]) ? existing : createItemRow(product, entry.quantity));
    }

    if (missing) {
      const note = document.createElement("p");

      note.textContent =
        "Some cart items could not be loaded.";

      note.style.cssText = `
        padding: 10px 0;
        font-size: 12px;
        color: #888;
      `;

      nextRows.push(note);
    }
    nextRows.forEach((row,index)=>{if(list.children[index]!==row) list.insertBefore(row,list.children[index]||null);});
    while(list.children.length>nextRows.length) list.lastElementChild.remove();
  }

  /* ==========================================
     REFRESH CHECKOUT
  ========================================== */

  async function refreshCheckout(forceFetch = false) {
    const entries = getCartEntries();

    if (!entries.length) {
      ++loadVersion;
      productsCache.clear();
      renderCheckoutItems();
      return;
    }

    const missingProducts = entries.some(
      item => !productsCache.has(item.key)
    );

    if (!forceFetch && !missingProducts) {
      ++loadVersion;
      renderCheckoutItems();
      return;
    }

    const version = ++loadVersion;

    // Show shimmer immediately
    showCheckoutShimmer(
      Math.min(Math.max(entries.length, 2), 5)
    );

    try {
      const products = await loadCartProducts(entries, version);

      if (version !== loadVersion) return;

      productsCache = products;

      renderCheckoutItems();

    } catch (error) {
      if (version !== loadVersion) return;

      console.error(
        "Checkout loading failed:",
        error
      );

      showMessage(
        "Unable to load cart items. Please try again."
      );
      stopBillLoading();
      updateRealBill();
    }
  }

  /* ==========================================
     OPEN CHECKOUT
  ========================================== */

  function openCheckout() {
    const city = document.getElementById(
      "locationName"
    );

    const address = document.getElementById(
      "locationAddress"
    );

    const checkoutCity = document.getElementById(
      "foodnatiCheckoutCity"
    );

    const checkoutAddress = document.getElementById(
      "foodnatiCheckoutAddress"
    );

    if (checkoutCity) {
      checkoutCity.textContent =
        document.querySelector(".foodnati-location-name span")?.textContent.trim() || city?.textContent.trim() || document.body.dataset.village || "";
    }

    if (checkoutAddress) {
      checkoutAddress.textContent =
        document.querySelector(".foodnati-location-address")?.textContent.trim() || address?.textContent.trim() || localStorage.getItem("mithaiUserAddress") || "";
    }

    if (!getCartEntries().length) return;
    screen.classList.add("is-open");
    fitCheckoutBanner();
    window.foodnatiCartBar?.hide();
    document.documentElement.classList.add("fn-checkout-active");

    loadReferralPoints();
    refreshCheckout(true);
  }

  /* ==========================================
     CLOSE CHECKOUT
  ========================================== */

  window.closeFoodnatiCheckout = function () {
    if (!screen.classList.contains("is-open")) return;
    ++loadVersion;
    ++referralVersion;
    referralLoading = false;
    if (screen.contains(document.activeElement)) document.activeElement.blur();
    screen.classList.remove("is-open");
    window.foodnatiCartBar?.show();
    document.documentElement.classList.remove("fn-checkout-active");
  };

  /* ==========================================
     CHECKOUT BUTTON
  ========================================== */

  document.addEventListener("foodnati:opencart", openCheckout);
  window.openFoodnatiCheckout = openCheckout;
  let statusChecking=false;
  async function checkCheckoutStatus(){
    if(statusChecking||!screen.classList.contains('is-open'))return;
    const rid=getCartEntries()[0]?.restaurantId;
    const db=window.mithaiSupabase||window.supabaseClient;
    if(!rid||!db)return;
    statusChecking=true;
    try{
      const {data,error}=await db.from('patnersfoodnati').select('restaurant_id,store_status').eq('restaurant_id',rid).maybeSingle();
      if(!error&&screen.classList.contains('is-open')&&getCartEntries()[0]?.restaurantId===rid&&String(data?.store_status).trim().toLowerCase()==='closed'){
        window.foodnatiCheckoutQuote=null;window.foodnatiCart?.clearCart?.();window.closeFoodnatiCheckout?.();
      }
    }catch(_){}finally{statusChecking=false;}
  }
  setInterval(checkCheckoutStatus,5000);

  checkoutButton?.addEventListener(
    "click",
    openCheckout
  );

  /* ==========================================
     SYNC MAIN CART QUANTITY CHANGES
  ========================================== */

  document.addEventListener(
    "foodnati:cartchange",
    () => {
      if (!screen.classList.contains("is-open")) {
        return;
      }

      window.foodnatiCartBar?.hide();
      if (!getCartEntries().length) {window.closeFoodnatiCheckout?.();return;}
      refreshCheckout(false);
    }
  );

  window.addEventListener('foodnati:coupon-selected', () => {
    if (screen.classList.contains('is-open')) updateRealBill();
  });

  function syncCheckoutLocation() {
    if (!screen.classList.contains("is-open")) return;
    for (const [target, source] of [["foodnatiCheckoutCity", "locationName"], ["foodnatiCheckoutAddress", "locationAddress"]]) {
      const el = document.getElementById(target);
      if (el) el.textContent = document.querySelector(target === "foodnatiCheckoutCity" ? ".foodnati-location-name span" : ".foodnati-location-address")?.textContent.trim() || document.getElementById(source)?.textContent.trim() || (target === "foodnatiCheckoutCity" ? document.body.dataset.village : localStorage.getItem("mithaiUserAddress")) || "";
    }
    updateRealBill();
  }
  window.addEventListener("foodnati:locationchange", syncCheckoutLocation);
  window.addEventListener("foodnati:location-updated", syncCheckoutLocation);
  if (/Android/i.test(navigator.userAgent)) {
    window.addEventListener("foodnatiLocationUpdated", syncCheckoutLocation);
    screen.addEventListener("click", event => {
      if (!event.target.closest(".foodnati-checkout-location")) return;
      const bridge = window.FoodnatiAndroid;
      if (typeof bridge?.openLocationPicker !== "function") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      bridge.openLocationPicker();
    }, true);
  }
  window.refreshFoodnatiCheckout = function () {
    return refreshCheckout(true);
  };

})();


(() => {
    const check = document.getElementById('foodnatiCooking');
    const panel = document.getElementById('foodnatiCookingPanel');
    const input = document.getElementById('foodnatiCookingText');
    const save = document.getElementById('foodnatiCookingSave');
    const checkout = document.getElementById('foodnatiCheckoutScreen');
    const scroller = checkout.querySelector('.foodnati-checkout-content');
    const viewport = window.visualViewport;
    let normalHeight = 0, frame = 0, wasOpen = false;
    function adjustKeyboard() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
            const open = checkout.classList.contains('is-open');
            document.documentElement.classList.toggle('fn-checkout-active', open);
            if (!open) {
                normalHeight = 0;
                checkout.classList.remove('fn-keyboard-open');
                checkout.style.removeProperty('--fn-viewport-height');
                checkout.style.removeProperty('--fn-viewport-top');
                return;
            }
            const height = viewport?.height || window.innerHeight;
            const top = Math.max(0, (viewport?.pageTop ?? window.scrollY));
            const focused = document.activeElement === input;
            normalHeight = Math.max(normalHeight, height);
            const keyboard = (focused || checkout.classList.contains('fn-keyboard-open')) && normalHeight - height > 80;
            checkout.classList.toggle('fn-keyboard-open', keyboard);
            checkout.style.setProperty('--fn-viewport-height', height + 'px');
            checkout.style.setProperty('--fn-viewport-top', top + 'px');
            if (focused && keyboard) {
                const bounds = scroller.getBoundingClientRect();
                const target = input.getBoundingClientRect();
                if (target.bottom > bounds.bottom - 16) scroller.scrollTop += target.bottom - bounds.bottom + 16;
                else if (target.top < bounds.top + 12) scroller.scrollTop -= bounds.top + 12 - target.top;
            }
        });
    }
    input.addEventListener('focus', adjustKeyboard);
    input.addEventListener('blur', adjustKeyboard);
    viewport?.addEventListener('resize', adjustKeyboard);
    viewport?.addEventListener('scroll', adjustKeyboard);
    window.addEventListener('resize', adjustKeyboard);
    window.addEventListener('scroll', adjustKeyboard, {passive:true});
    window.addEventListener('orientationchange', () => { normalHeight = 0; adjustKeyboard(); });
    new MutationObserver(() => {
        const open = checkout.classList.contains('is-open');
        if (open !== wasOpen) { wasOpen = open; adjustKeyboard(); }
    }).observe(checkout, {attributes:true, attributeFilter:['class']});
    adjustKeyboard();

    let saved = '';
    let editing = true;
    let saving = false;
    function sync() {
        panel.hidden = !check.checked;
        window.foodnatiCookingRequest = check.checked ? saved : '';
        input.readOnly = saving || !editing;
        save.disabled = saving || (editing && !input.value.trim());
        save.setAttribute('aria-busy', String(saving));
        save.setAttribute('aria-label', saving ? 'Saving request' : editing ? 'Save request' : 'Edit request');
        if (saving) {
            save.innerHTML = '<span class="foodnati-cooking-spinner" aria-hidden="true"></span>';
        } else {
            save.textContent = editing ? 'Save' : 'Edit';
        }
    }
    check.addEventListener('change', sync);
    input.addEventListener('input', sync);
    save.addEventListener('click', () => {
        if (saving) return;
        if (!editing) {
            editing = true;
            sync();
            input.focus();
            return;
        }
        const value = input.value.trim();
        if (!value) return;
        saving = true;
        input.blur();
        sync();
        setTimeout(() => {
            saved = value;
            input.value = value;
            saving = false;
            editing = false;
            sync();
        }, 650);
    });
    sync();
})();

(function () {
    const byId = id => document.getElementById(id);
    const row = byId('foodnatiContactRow'), divider = byId('foodnatiContactDivider');
    const name = byId('foodnatiContactName'), phone = byId('foodnatiContactPhone');
    // Temporary preview contact; replace with authenticated user data before production.
    function syncContact(){let u=null;try{u=window.mithaiGetLoggedInUser?.()||null}catch(_){} const mobile=String(u?.mobile||u?.phone||u?.phone_number||u?.mobile_number||'').trim(); const customer=String(u?.name||'').trim(); row.hidden=divider.hidden=!mobile; name.textContent=customer?customer+',':''; phone.textContent=mobile; window.foodnatiDeliveryContact=mobile?{name:customer,mobile}:null;} syncContact(); for(const e of ['pageshow','storage','mithaiDemoLoginSuccess','mithaiDemoLogout'])window.addEventListener(e,syncContact);
    const check = byId('foodnatiDeliveryRequest'), options = byId('foodnatiDeliveryOptions');
    const chips = [...options.querySelectorAll('button')];
    function syncOptions() {
        options.hidden = !check.checked;
        window.foodnatiDeliveryRequests = check.checked ? chips.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent.trim()) : [];
    }
    check.addEventListener('change', syncOptions);
    chips.forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); syncOptions(); }));
    syncOptions();

    // Decorative image below the entire delivery request box.
    const deliveryBox = check.closest('.foodnati-delivery-box');
    if (deliveryBox && !byId('foodnatiCheckoutVeggies')) {
        const image = document.createElement('img');
        image.id = 'foodnatiCheckoutVeggies';
        image.src = 'mithai-local://images/vegies.png';
        image.alt = '';
        image.style.cssText = 'display:block;width:180px;max-width:70%;height:auto;object-fit:contain;margin:18px auto 20px;pointer-events:none;';
        image.addEventListener('error', () => { image.style.display = 'none'; });
        deliveryBox.insertAdjacentElement('afterend', image);
    }
})();


(() => {
 const footer=document.querySelector('.foodnati-pay-bottom'), content=document.querySelector('.foodnati-checkout-content');
 if (!footer || !content) return;
 const action=document.getElementById("foodnatiPayAction");
 const slider=document.getElementById('foodnatiPaySlider'), knob=document.getElementById('foodnatiPayHandle'), fill=document.getElementById('foodnatiPayProgress');
 const arrow='<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
 knob.innerHTML=arrow;
 const css=document.createElement('style');css.textContent=`#foodnatiCheckoutScreen .foodnati-pay-action{position:relative}#foodnatiCheckoutScreen .foodnati-pay-action i{position:absolute;left:20px;color:#fafafa}#foodnatiCheckoutScreen .foodnati-pay-knob{color:#fafafa;background:#087a3b;transform:translateX(var(--slide-x,0px))}#foodnatiCheckoutScreen .foodnati-pay-slider{background:#08a34e}#foodnatiCheckoutScreen .foodnati-pay-text{color:#fff}#foodnatiCheckoutScreen .foodnati-pay-fill{background:#087a3b;width:58px;transform-origin:left center;border-radius:0}#foodnatiCheckoutScreen .foodnati-pay-knob:disabled{opacity:1}#foodnatiCheckoutScreen .foodnati-pay-slider[hidden]{display:none!important}`;css.textContent+=`#foodnatiCheckoutScreen .foodnati-pay-action{height:54px;border:1.5px solid #252525;border-radius:14px;background:#08a34e;box-shadow:3px 4px 0 #252525;color:#fafafa;gap:8px;padding:0 14px;font:500 clamp(12px,4.2vw,17px) Arial,sans-serif;white-space:nowrap;touch-action:manipulation;transition:transform .12s,box-shadow .12s}#foodnatiCheckoutScreen .foodnati-pay-action:active{transform:translate(2px,3px);box-shadow:1px 1px 0 #252525}#foodnatiCheckoutScreen .fc-action-label{min-width:0;white-space:nowrap}#foodnatiCheckoutScreen .fc-action-arrow{width:0;height:0;border-top:5px solid transparent;border-bottom:5px solid transparent;border-left:6px solid #fafafa;flex:none}#foodnatiCheckoutScreen .foodnati-pay-slider{height:54px;border:1.5px solid #252525;border-radius:14px;box-shadow:3px 4px 0 #252525}#foodnatiCheckoutScreen .foodnati-pay-knob{width:46px!important;height:46px!important;border-radius:10px!important;top:3px!important;left:4px!important}#foodnatiCheckoutScreen .foodnati-pay-text{font-size:clamp(11px,3.8vw,16px);white-space:nowrap}#foodnatiCheckoutScreen .foodnati-pay-bottom{padding-right:18px}`;css.textContent+='#foodnatiCheckoutScreen .fc-submit-spin{width:20px;height:20px;border:2px solid #ffffff55;border-top-color:#fff;border-radius:50%;animation:fcSubmitSpin .55s linear infinite}@keyframes fcSubmitSpin{to{transform:rotate(360deg)}}';document.head.appendChild(css);
  const textOf = id => document.getElementById(id)?.textContent?.trim() || '';
  const money = id => { const m = textOf(id).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/); return m ? Number(m[0]) : null; };
  function locationDetails(user) {
    const loc = window.APP_LOCATION || {};
    const form = loc.addressForm || loc.formDetails || {};
    const lat = loc.latitude ?? localStorage.getItem('mithaiUserLat');
    const lon = loc.longitude ?? localStorage.getItem('mithaiUserLon');
    const first = (...values) => values.find(v => typeof v === 'string' && v.trim())?.trim() || '';

    // User-provided recipient details take priority; otherwise use login details.
    const result = {
      latitude: lat == null || lat === '' ? null : Number(lat),
      longitude: lon == null || lon === '' ? null : Number(lon),
      address: first(textOf('foodnatiOrderingAddress'), loc.fullAddress, loc.address,
        form.fullAddress, form.address, [loc.doorNumber || loc.door_number || form.doorNumber || form.door_number, loc.buildingName || loc.building_name || form.buildingName || form.building_name, loc.streetName || form.streetName, loc.city || form.city].filter(Boolean).join(', '), localStorage.getItem('mithaiUserAddress')),
      recipient_name: first(loc.recipientName, loc.customerName, form.recipientName,
        form.customerName, textOf('foodnatiOrderingName'), user?.name),
      recipient_phone: first(loc.mobileNumber, loc.phoneNumber, loc.mobile, loc.phone,
        form.mobileNumber, form.phoneNumber, textOf('foodnatiOrderingPhone'),
        String(user?.mobile_number || ''))
    };
    const city = first(loc.city, loc.cityName);
    const door = first(loc.doorNumber, loc.door_number, form.doorNumber, form.door_number);
    const building = first(loc.buildingName, loc.building_name,
      form.buildingName, form.building_name);
    if (city) result.city = city;
    if (door) result.door_number = door;
    if (building) result.building_name = building;
    return result;
  }
  function cutleryNeeded() {
    const el = document.querySelector('#foodnatiCutlery, #foodnatiCutleryNeeded, #foodnatiCutleryToggle, input[name="cutlery_needed"]');
    if (!el) return null; // Update selector to actual cutlery control if different.
    if (el.matches('input[type="checkbox"],input[type="radio"]')) return el.checked;
    if (el.hasAttribute('aria-pressed')) return el.getAttribute('aria-pressed') === 'true';
    if (el.hasAttribute('aria-checked')) return el.getAttribute('aria-checked') === 'true';
    return null;
  }
  function deliveryFeeAmount() {
    const shown = textOf('foodnatiDeliveryFee').replace(/\s+/g, ' ').trim();
    if (/\bfree\b/i.test(shown) || /^(?:₹|rs\.?\s*)?0(?:\.00?)?$/i.test(shown)) return 0;
    const amount = money('foodnatiDeliveryFee');
    return Number.isFinite(amount) && amount >= 0 ? amount : null;
  }
  function billDetails() {
    const coupon = window.foodnatiAppliedCoupon || null;
    const charged = deliveryFeeAmount();
    // Checkout shows the original delivery charge struck through when delivery is FREE.
    // Preserve both the amount payable (0) and the original fee (e.g. 13).
    const oldFee = money('foodnatiDeliveryOldFee');
    const originalFee = Number.isFinite(oldFee) && oldFee >= 0 ? oldFee : charged;
    const bill = {
      subtotal: window.foodnatiCheckoutSubtotal == null ? null : Number(window.foodnatiCheckoutSubtotal),
      gst: money('foodnatiBillTax'),
      delivery_charge: charged,
      delivery_distance: textOf('foodnatiDeliveryKm'),
      coupon: coupon ? {code:coupon.code || '',discount:Number(coupon.discount)||0} : null,
      displayed_discount: money('foodnatiBillDiscount'),
      referral_points_used: (() => {
        const check = document.getElementById('fcReferralPointsCheck');
        const row = document.getElementById('fcReferralBillRow');
        const amount = Math.abs(money('fcReferralBillAmount') || 0);
        const subtotal = Number(window.foodnatiCheckoutSubtotal);
        return check?.checked && !check.disabled && row && !row.hidden &&
          Number.isFinite(amount) && amount > 0 && Number.isFinite(subtotal) && amount <= subtotal
          ? amount : 0;
      })(),
      final_total: money('foodnatiBillFinalTotal')
    };
    if (Number.isFinite(originalFee)) {
      bill.delivery_original_charge = originalFee;
      bill.delivery_discount = Math.max(0, originalFee - charged);
    }
    return bill;
  }
  function hasHouseAddress() {
    const loc = window.APP_LOCATION || {};
    const form = loc.addressForm || loc.formDetails || {};
    const present = (...values) => values.some(v => typeof v === 'string' && v.trim());
    return present(loc.doorNumber, loc.door_number, form.doorNumber, form.door_number) &&
      present(loc.buildingName, loc.building_name, form.buildingName, form.building_name);
  }
  function openHouseAddress() {
    try {
      const handler=window.webkit?.messageHandlers?.changeMithaiLocation;
      if(handler){handler.postMessage('open');return;}
      for(const bridge of [window.FoodnatiAndroid,window.Android,window.MithaiAndroid,window.AndroidBridge]){
        if(typeof bridge?.openLocationPicker==='function'){bridge.openLocationPicker();return;}
        if(typeof bridge?.changeMithaiLocation==='function'){bridge.changeMithaiLocation();return;}
      }
      if(typeof window.changeLocation==='function'){window.changeLocation();return;}
    }catch(e){}
    alert('Unable to open location. Please try again.');
  }

 let orderAudioContext=null;
 function prepareOrderSound(){
   try{
     const Audio=window.AudioContext||window.webkitAudioContext;
     if(!Audio)return;
     if(!orderAudioContext||orderAudioContext.state==='closed')orderAudioContext=new Audio();
     if(orderAudioContext.state!=='running')orderAudioContext.resume().catch(()=>{});
   }catch(_){}
 }
 function playOrderSuccessSound(){
   try{
     prepareOrderSound();
     const ctx=orderAudioContext;
     if(!ctx||ctx.state!=='running')return;
     const now=ctx.currentTime;
     [523.25,659.25,783.99].forEach((frequency,index)=>{
       const tone=ctx.createOscillator(),gain=ctx.createGain(),t=now+index*.085;
       tone.type='sine';tone.frequency.value=frequency;
       gain.gain.setValueAtTime(.001,t);
       gain.gain.linearRampToValueAtTime(.12,t+.012);
       gain.gain.exponentialRampToValueAtTime(.001,t+.18);
       tone.connect(gain);gain.connect(ctx.destination);
       tone.onended=()=>{tone.disconnect();gain.disconnect();};
       tone.start(t);tone.stop(t+.19);
     });
   }catch(_){}
 }
 let start=null,travel=0,locked=false;
 function reset(){start=null;travel=0;knob.style.setProperty('--slide-x','0px');fill.style.width='58px';fill.style.transform='scaleX(1)';}
 function syncPay(){if(locked)return;const user=window.mithaiGetLoggedInUser?.();const ready=!!user&&hasHouseAddress();action.hidden=ready;slider.hidden=!ready;if(!action.querySelector('.fc-action-label'))action.innerHTML='<span class="fc-action-label"></span><span class="fc-action-arrow" aria-hidden="true"></span>';const label=action.querySelector('.fc-action-label'),text=user?'Add Address':'Login to Continue';if(label.textContent!==text)label.textContent=text;knob.disabled=!window.foodnatiCheckoutQuote;}
 action.addEventListener('click',()=>{if(window.mithaiGetLoggedInUser?.()){if(!hasHouseAddress())openHouseAddress();return;}window.foodnatiLoginFromCheckout=true;window.closeFoodnatiCheckout?.();window.openFoodnatiLogin?.();});
 knob.addEventListener('pointerdown',e=>{if(knob.disabled||locked)return;prepareOrderSound();start=e.clientX;knob.setPointerCapture(e.pointerId);});
 knob.addEventListener('pointermove',e=>{if(start===null)return;const max=Math.max(1,slider.clientWidth-knob.offsetWidth-8);travel=Math.max(0,Math.min(max,e.clientX-start));knob.style.setProperty('--slide-x',travel+'px');fill.style.transform=`scaleX(${(58+travel)/58})`;});
 async function submit(){const user=window.mithaiGetLoggedInUser?.();if(locked)return;if(!user||!hasHouseAddress()||!window.foodnatiCheckoutQuote){reset();syncPay();return;}const db=window.mithaiSupabase||window.supabaseClient;const items=(window.foodnatiCart?.getItems?.()||[]).map(i=>({restaurant_id:Number(i.restaurant_id),product_id:Number(i.product_id),quantity:Number(i.quantity)}));const loc=locationDetails(user),bill=billDetails();if(!db||!items.length||new Set(items.map(i=>i.restaurant_id)).size!==1||!Number.isFinite(loc.latitude)||!Number.isFinite(loc.longitude)||!loc.address||!Number.isFinite(bill.final_total)||bill.final_total<=0){reset();alert('Please check your cart and delivery address.');return;}if(typeof window.foodnatiDeliveryAllowed==='function'&&!window.foodnatiDeliveryAllowed()){reset();alert('Delivery is unavailable at this location.');return;}locked=true;knob.disabled=true;fill.style.width='100%';fill.style.transform='none';slider.setAttribute('aria-busy','true');const screen=document.getElementById('foodnatiCheckoutScreen');screen.style.pointerEvents='none';let saved=false;const pendingSpinner=setTimeout(()=>{if(locked&&!saved)knob.innerHTML='<span class="fc-submit-spin" aria-hidden="true"></span>';},180);try{
      const restaurantId = items[0].restaurant_id;
      const ids = [...new Set(items.map(x => x.product_id))];
      const [{data:restaurants,error:re},{data:products,error:pe}] = await Promise.all([db.from('patnersfoodnati').select('restaurant_id,restaurant_name,products').eq('restaurant_id',restaurantId),db.from('foodnati').select('id,product_name,quantity,veg_or_nonveg,gst_percentage').in('id',ids)]);
      if (re) throw re;
      const restaurant = (restaurants || [])[0];
      if (!restaurant) throw new Error('Restaurant unavailable');
      if (pe) throw pe;
      const productMap = new Map((products || []).map(p => [Number(p.id),p]));
      const menu = typeof restaurant.products === 'string' ? JSON.parse(restaurant.products) : restaurant.products;
      const menuItems = Array.isArray(menu) ? menu : [];
      const detailedItems = items.map(item => {
        const product = productMap.get(item.product_id);
        const menuItem = menuItems.find(p => Number(p.product_id) === item.product_id);
        if (!product || !menuItem) throw new Error('Cart item unavailable');
        const price = Number(menuItem.foodnati_price);
        if (!Number.isFinite(price) || price < 0) throw new Error('Invalid product price');
        return {restaurant_id:item.restaurant_id,restaurant_name:restaurant.restaurant_name,
          product_id:item.product_id,product_name:product.product_name,unit:product.quantity || '',
          veg_or_nonveg:product.veg_or_nonveg || '',gst_percentage:Number(product.gst_percentage)||0,
          unit_price:price,quantity:item.quantity,line_total:Number((price*item.quantity).toFixed(2))};
      });
      const orderFCMToken=window.foodnatiGetFCMToken?.()||window.foodnatiFCMToken||window.foodnatiDeviceToken||null;
      const payload = {
        customer_name:user.name, mobile_number:String(user.mobile_number), delivery_location:loc,
        restaurant_details:{restaurant_id:restaurantId,restaurant_name:restaurant.restaurant_name},
        items:detailedItems,
        customer_preferences:{
          cooking_request:window.foodnatiCookingRequest || '',
          cutlery_needed:cutleryNeeded(),
          delivery_instruction:(window.foodnatiDeliveryRequests || []).join(', ')
        },
        bill_details:bill, payment_details:{method:'cash_on_delivery',status:'pending'},
        total_quantity:items.reduce((sum,i) => sum+i.quantity,0), total_amount:bill.final_total,
        fcm_token:orderFCMToken
      };
      const current=locationDetails(user);if(current.address!==loc.address||current.latitude!==loc.latitude||current.longitude!==loc.longitude)throw Error('Delivery address changed');
      const {data:orderId,error}=await db.rpc('foodnati_submit_order',{p_order:payload});if(error)throw error;if(!/^\d+$/.test(String(orderId||'')))throw Error('Order confirmation unavailable');saved=true;clearTimeout(pendingSpinner);knob.innerHTML=arrow;
      window.showFoodnatiOrderPlaced?.();playOrderSuccessSound();window.foodnatiHapticBridge?.success?.();window.foodnatiCart?.clearCart?.();window.closeFoodnatiCheckout?.();
      const [result]=await Promise.all([db.from('foodnati_orders').select('*').eq('mobile_number',String(user.mobile_number)).order('id',{ascending:false}).limit(30),new Promise(r=>setTimeout(r,3000))]);const row=result.data?.find(r=>String(r.id)===String(orderId)||String(r.order_id)===String(orderId));if(row&&window.openFoodnatiOrderDetails){await window.openFoodnatiOrderDetails(row);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}window.closeFoodnatiOrderPlaced?.();window.dispatchEvent(new CustomEvent('foodnati:order-placed',{detail:{order_id:orderId}}));
    }catch(e){if(saved){window.closeFoodnatiOrderPlaced?.();window.closeFoodnatiCheckout?.();}else{window.closeFoodnatiOrderPlaced?.();alert('Unable to confirm order. Please check Your Orders before retrying.');}}finally{clearTimeout(pendingSpinner);screen.style.pointerEvents='';slider.removeAttribute('aria-busy');knob.innerHTML=arrow;locked=false;reset();syncPay();}}
 knob.addEventListener('pointerup',()=>{if(start===null)return;const complete=travel>=Math.max(1,slider.clientWidth-knob.offsetWidth-8)*.9;if(complete){prepareOrderSound();start=null;submit();}else reset();});
 knob.addEventListener('pointercancel',()=>{if(!locked)reset();});knob.addEventListener('lostpointercapture',()=>{if(start!==null&&!locked)reset();});knob.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();prepareOrderSound();submit();}});
 window.foodnatiResetOrderSlider=()=>{if(!locked){reset();syncPay();}};
 window.addEventListener('mithaiDemoLoginSuccess',()=>{if(window.foodnatiLoginFromCheckout){window.foodnatiLoginFromCheckout=false;window.openFoodnatiCheckout?.();}syncPay();});
 for(const e of ['mithaiDemoLogout','mithaiLogoutSuccess','foodnati:checkout-subtotal-changed','foodnati:locationchange'])window.addEventListener(e,()=>queueMicrotask(syncPay));
 window.addEventListener('focus',syncPay);for(const e of ['foodnatiLocationUpdated','foodnati:location-updated','pageshow'])window.addEventListener(e,syncPay);setInterval(syncPay,400);new MutationObserver(syncPay).observe(document.getElementById('foodnatiCheckoutScreen'),{attributes:true,attributeFilter:['class']});syncPay();
 const resize=()=>{if(footer.offsetHeight) content.style.bottom=footer.offsetHeight+'px';};
 if(window.ResizeObserver) new ResizeObserver(resize).observe(footer);
 window.addEventListener('resize',resize); resize();
})();


}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initFoodnatiCheckout,{once:true});else initFoodnatiCheckout();

;(function(){
  let overlay, timer;
  const css=document.createElement('style');
  css.textContent=`#fnPlacedSuccess{position:fixed;inset:0;z-index:2147483647;background:#fff;display:grid;place-items:center;overflow:hidden;isolation:isolate;font-family:Arial,sans-serif}
#fnPlacedSuccess .fn-placed-box{display:flex;flex-direction:column;align-items:center;gap:20px}
#fnPlacedSuccess .fn-placed-scene{position:relative;width:100px;height:100px;isolation:isolate}
#fnPlacedSuccess .fn-placed-circle{position:relative;z-index:2;width:100px;height:100px;border-radius:50%;background:#008C4A;display:grid;place-items:center}
#fnPlacedSuccess .fn-placed-title{position:relative;z-index:3;font:600 23px Arial,sans-serif;color:#222}
#fnPlacedSuccess .fn-placed-blast{position:absolute;inset:0;pointer-events:none;z-index:1}
#fnPlacedSuccess .fn-placed-particle{position:absolute;left:50%;top:50%;width:7px;height:12px;border-radius:2px;background:var(--c);opacity:0;animation:fnPlacedBlast 1.8s cubic-bezier(.12,.65,.35,1) var(--d) infinite;}
#fnPlacedSuccess .fn-placed-particle.dot{width:7px;height:7px;border-radius:50%}
#fnPlacedSuccess .fn-placed-particle.star{width:15px;height:15px;clip-path:polygon(50% 0%,62% 35%,100% 50%,62% 65%,50% 100%,38% 65%,0% 50%,38% 35%)}
@keyframes fnPlacedBlast{0%{opacity:0;transform:translate3d(-50%,-50%,0) scale(.2)}8%{opacity:1}32%{opacity:1}50%,100%{opacity:0;transform:translate3d(calc(-50% + var(--x)),calc(-50% + var(--y)),0) rotate(var(--r)) scale(.65)}}
#fnPlacedSuccess .fn-placed-offer{position:absolute;bottom:-10px;left:calc(50% + 15px);transform:translateX(-50%);width:220px;max-width:85vw;height:auto;object-fit:contain}
@media(prefers-reduced-motion:reduce){#fnPlacedSuccess .fn-placed-blast{display:none}}
@media(max-width:320px){#fnPlacedSuccess .fn-placed-offer{width:170px}}`;
  document.head.appendChild(css);
  window.closeFoodnatiOrderPlaced=function(){clearTimeout(timer);const node=overlay;overlay=null;if(node){node.style.transition="transform .45s cubic-bezier(.22,1,.36,1)";node.style.transform="translate3d(0,-100%,0)";setTimeout(()=>node.remove(),460);}};
  window.confirmFoodnatiOrderPlaced=()=>{overlay?.removeAttribute('data-pending');};
  window.showFoodnatiOrderPlaced=function(options={}){
    if(options.pending)return;
    window.closeFoodnatiOrderPlaced();
    overlay=document.createElement('div');overlay.id='fnPlacedSuccess';overlay.setAttribute('role','status');
    overlay.innerHTML=`<div class="fn-placed-box"><div class="fn-placed-scene"><div class="fn-placed-blast" aria-hidden="true"></div><div class="fn-placed-circle"><svg width="65" height="65" viewBox="0 0 100 100" aria-hidden="true"><path d="M23 50L42 69L78 32" fill="none" stroke="white" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div><div class="fn-placed-title">Order Placed</div></div><img class="fn-placed-offer" alt="">`;
    const colors=['#008C4A','#FFD43B','#FF8A00','#4DA6FF','#E82B65','#8B5CF6'];
    const fragment=document.createDocumentFragment();
    for(let i=0;i<24;i++){
      const p=document.createElement('span'),a=i*Math.PI*2/24,d=95+(i%5)*10;
      p.className='fn-placed-particle '+(i%3===0?'star':i%3===1?'dot':'');
      p.style.cssText=`--x:${Math.round(Math.cos(a)*d)}px;--y:${Math.round(Math.sin(a)*d)}px;--r:${i*37}deg;--c:${colors[i%6]};--d:${.35+(i%4)*.025}s`;
      fragment.appendChild(p);
    }
    overlay.querySelector('.fn-placed-blast').appendChild(fragment);
    const img=overlay.querySelector('img');const paths=['images/offerss.webp','mithai-local://images/offerss.webp','offerss.webp'];let index=0;
    img.onerror=()=>{if(++index<paths.length)img.src=paths[index];else img.hidden=true;};img.src=paths[0];
    document.body.appendChild(overlay);
    if(Number(options.duration)>0)timer=setTimeout(window.closeFoodnatiOrderPlaced,Number(options.duration));
  };
})();
