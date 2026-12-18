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

/* FOODNATI SLIDE TO ORDER — DIRECT SUPABASE (PILOT) */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const slider = document.getElementById('foodnatiPaySlider');
  const handle = document.getElementById('foodnatiPayHandle');
  const progress = document.getElementById('foodnatiPayProgress');
  const label = document.getElementById('foodnatiPayText');
  if (!slider || !handle || !progress || !label) return;
  if (slider.dataset.fnSliderInitialized) return;
  slider.dataset.fnSliderInitialized = '1';
  const gateStyle = document.createElement('style');
  gateStyle.textContent = '#foodnatiPaySlider[hidden], #foodnatiPayAction[hidden] { display:none !important; }';
  document.head.appendChild(gateStyle);
  const getFoodnatiFCMToken = () => window.foodnatiGetFCMToken();
  const waitForFCMToken = (timeoutMs = 2500) => new Promise(resolve => {
    const existing = getFoodnatiFCMToken();
    if (existing) return resolve(existing);
    let finished = false;
    const done = token => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      window.removeEventListener('foodnati:token-ready', onToken);
      resolve(token || null);
    };
    const onToken = () => done(getFoodnatiFCMToken());
    window.addEventListener('foodnati:token-ready', onToken);
    const timer = setTimeout(() => done(getFoodnatiFCMToken()), timeoutMs);
  });

  // FCM diagnostics: visible directly above the Slide to Order control.
  // Does not interrupt or falsely mark the order as failed.
  const fcmNotice = document.createElement('div');
  fcmNotice.id = 'foodnatiFCMSlideStatus';
  fcmNotice.setAttribute('role', 'status');
  fcmNotice.setAttribute('aria-live', 'polite');
  fcmNotice.style.cssText = 'display:none;box-sizing:border-box;width:100%;margin:0 0 10px;padding:10px 12px;border-radius:10px;font:500 13px/1.45 system-ui,sans-serif;overflow-wrap:anywhere;white-space:pre-wrap;';
  slider.parentNode.insertBefore(fcmNotice, slider);
  let noticeTimer;
  function showFCMStatus(message, isError = true) {
    clearTimeout(noticeTimer);
    fcmNotice.style.display = 'none';
    (isError ? console.error : console.info)('[Foodnati FCM Slide]', message);
  }
  window.foodnatiShowFCMStatus = showFCMStatus;
  const originalHandle = handle.innerHTML;
  const originalLabel = label.textContent;
  let dragging = false, busy = false, completed = false, currentX = 0;
  let startX = 0, startLeft = 0, resetTimer;
  const css = document.createElement('style');
   css.textContent = `
   @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&display=swap');
   /* Keep the full pink ring visible independently of progress width. */
   #foodnatiPaySlider #foodnatiPayHandle{box-shadow:0 0 0 4px #ff007f!important;border-radius:50%!important;}
   @keyframes fnScreenExitUp{from{transform:translateY(0)}to{transform:translateY(-105%)}}
   @keyframes fnOrderDetailsEnterUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
   #foodnatiOrderDetailsPage.fn-from-success-slide{animation:fnOrderDetailsEnterUp .7s cubic-bezier(.22,1,.36,1) both!important;will-change:transform}
   body > .fn-success.fn-exit-up{animation:fnScreenExitUp .65s cubic-bezier(.65,0,.3,1) forwards!important;pointer-events:none!important}
   body > .fn-success{position:fixed!important;inset:0!important;z-index:2147483647!important;background:#fff!important;display:grid!important;place-items:center;overflow:hidden;padding:20px;font-family:'Fredoka',sans-serif;isolation:isolate}
   body:has(> .fn-success) #foodnatiCheckoutScreen{z-index:1!important}
   .fn-success-box{display:flex;flex-direction:column;align-items:center;gap:15px}
   .fn-animation-box{position:relative;width:270px;height:120px;display:grid;place-items:center;isolation:isolate}
   .fn-blast{position:absolute;inset:0;z-index:0;pointer-events:none}
   .fn-celebration-particle{position:absolute;left:50%;top:50%;opacity:0;animation:fnExplode 3s ease-in-out infinite}
   .fn-coin{width:22px;height:22px;background:#ffd24d;border:3px solid #e6a923;border-radius:50%}
   .fn-coin::after{content:'★';display:grid;place-items:center;height:100%;font-size:10px;color:#aa760d}
   .fn-confetti{width:8px;height:14px;border-radius:2px;background:var(--color)}
   .fn-star{width:18px;height:18px;background:#ffc83d;clip-path:polygon(50% 0%,62% 35%,100% 50%,62% 65%,50% 100%,38% 65%,0% 50%,38% 35%)}
   .fn-dot{width:8px;height:8px;border-radius:50%;background:var(--color)}
   .fn-ripple{position:absolute;width:105px;height:105px;border:3px solid #008C4A;border-radius:50%;z-index:1;opacity:0;animation:fnRippleLoop 3s ease-out infinite}
   .fn-ripple.second{animation-delay:1.5s}
   .fn-circle{width:105px;height:105px;border-radius:50%;background:#008C4A;display:grid;place-items:center;position:relative;z-index:3;transform:scale(0);animation:fnCirclePop .7s cubic-bezier(.2,1.5,.4,1) .2s forwards;box-shadow:0 8px 25px rgba(0,140,74,.18)}
   .fn-tick-svg{width:72px;height:72px;display:block}
   .fn-tick{fill:none;stroke:#fff;stroke-width:10;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100;stroke-dashoffset:100;animation:fnDrawTick .55s ease .8s forwards}
   .fn-status{font-size:25px;font-weight:500;line-height:1.2;color:#222;opacity:0;transform:translateY(12px);animation:fnTextShow .5s ease 1.15s forwards}
   .fn-offers-image{position:fixed;bottom:-10px;left:calc(50% + 15px);transform:translateX(-50%);width:220px;max-width:85vw;height:auto;object-fit:contain;border:none;border-radius:0;box-shadow:none;background:transparent}
   @keyframes fnCirclePop{0%{transform:scale(0)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
   @keyframes fnDrawTick{to{stroke-dashoffset:0}}
   @keyframes fnRippleLoop{0%{transform:scale(.85);opacity:.65}70%,100%{transform:scale(2);opacity:0}}
   @keyframes fnExplode{0%,12%{opacity:0;transform:translate(-50%,-50%) scale(.1)}25%{opacity:1}55%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(.7) rotate(260deg)}56%,100%{opacity:0}}
   @keyframes fnTextShow{to{opacity:1;transform:translateY(0)}}
   @media(max-width:480px){.fn-animation-box{width:250px;height:115px}.fn-circle,.fn-ripple{width:100px;height:100px}.fn-tick-svg{width:68px;height:68px}.fn-status{font-size:23px}}
   @media(prefers-reduced-motion:reduce){.fn-circle{animation:none;transform:scale(1)}.fn-tick{animation:none;stroke-dashoffset:0}.fn-status{animation:none;opacity:1;transform:none}.fn-celebration-particle,.fn-ripple{display:none}}
   .fn-success[data-state="error"] .fn-circle{background:#e74c3c}.fn-success[data-state="error"] .fn-blast,.fn-success[data-state="error"] .fn-ripple,.fn-success[data-state="error"] .fn-offers-image{display:none}.fn-success[data-state="error"] .fn-status{opacity:1;animation:none;transform:none}
  `;
   css.textContent += `
.fn-food-loading{position:absolute;inset:0;display:grid;place-items:center;overflow:visible}
.fn-food-loading img{position:absolute;width:82px;height:82px;object-fit:contain;opacity:0;animation:fnFoodCycle 2.55s var(--d) infinite backwards}
.fn-food-ray{position:absolute;left:50%;top:50%;width:2px;height:55px;background:linear-gradient(transparent,#ee82a7,transparent);animation:fnFoodRay .85s var(--d) infinite both}
@keyframes fnFoodCycle{0%{opacity:0;transform:scale(.4) rotate(-15deg)}7%,26%{opacity:1;transform:scale(1)}33%,100%{opacity:0;transform:scale(.5) rotate(15deg)}}
@keyframes fnFoodRay{0%{opacity:0;transform:rotate(var(--a)) translateY(-35px) scaleY(.3)}30%{opacity:.8}100%{opacity:0;transform:rotate(var(--a)) translateY(-150px) scaleY(1.5)}}
.fn-success[data-state="pending"] .fn-circle,.fn-success[data-state="pending"] .fn-blast,.fn-success[data-state="pending"] .fn-ripple,.fn-success:not([data-state="success"]) .fn-offers-image{display:none!important}
.fn-success[data-state="pending"] .fn-status{display:none!important}
.fn-success:not([data-state="pending"]) .fn-food-loading{display:none}
.fn-success[data-state="success"] .fn-circle{background:transparent;box-shadow:none}.fn-success[data-state="success"] .fn-tick-svg{width:100%;height:100%}.fn-success[data-state="success"] .fn-ripple{border-color:#d71969}
@media(prefers-reduced-motion:reduce){.fn-food-loading img{animation:none;opacity:0}.fn-food-loading img:first-of-type{opacity:1}.fn-food-ray{display:none}}
`;
   document.head.appendChild(css);
  const haptic = () => { try { window.mithaiHaptic?.(); } catch (_) {} };
  // Unlock audio during the user's slider gesture (iOS/Android WebView).
  let successAudio;
  function unlockSuccessAudio() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!successAudio) successAudio = new AudioContext();
      if (successAudio.state !== 'running') successAudio.resume().catch(() => {});
    } catch (_) {}
  }
  function orderSuccessFeedback() {
    try {
      if (typeof window.mithaiHaptic === 'function') window.mithaiHaptic();
      else navigator.vibrate?.([60, 45, 90]);
    } catch (_) {}
    try {
      if (!successAudio || successAudio.state !== 'running') return;
      const t = successAudio.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => {
        const oscillator = successAudio.createOscillator();
        const gain = successAudio.createGain();
        const start = t + i * 0.085;
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        oscillator.connect(gain); gain.connect(successAudio.destination);
        oscillator.start(start); oscillator.stop(start + 0.25);
      });
    } catch (_) {}
  }
  handle.addEventListener('pointerdown', unlockSuccessAudio, {passive:true});
  handle.addEventListener('keydown', unlockSuccessAudio);

  const maxX = () => Math.max(0, slider.clientWidth - handle.offsetWidth - 8);
  const stopHint = () => handle.classList.remove('is-hinting');
  const startHint = () => { if (!dragging && !busy && !completed && currentX === 0) handle.classList.add('is-hinting'); };
  function moveTo(value) {
    currentX = Math.max(0, Math.min(value, maxX()));
    handle.style.left = (currentX + 4) + 'px';
    progress.style.width = (currentX + handle.offsetWidth + 8) + 'px';
    label.style.color = currentX > maxX()*.5 ? '#fff' : '#ff007f';
    handle.setAttribute('aria-valuenow', String(maxX() ? Math.round(currentX / maxX() * 100) : 0));
  }
  function reset() {
    clearTimeout(resetTimer); busy = false; completed = false; dragging = false;
    handle.innerHTML = originalHandle; label.textContent = originalLabel;
    handle.style.transition = 'left .3s ease'; progress.style.transition = 'width .3s ease';
    moveTo(0);
    resetTimer = setTimeout(() => { handle.style.transition = ''; progress.style.transition = ''; startHint(); }, 320);
  }
  function fail(message) {
    reset(); label.textContent = message || 'Order failed. Try again.'; haptic();
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { label.textContent = originalLabel; startHint(); }, 3500);
  }
  function cart() {
    if (typeof window.foodnatiCart?.getAll === 'function') return window.foodnatiCart.getAll();
    try { return JSON.parse(localStorage.getItem('foodnati_cart_quantities_v1') || '{}'); }
    catch { return {}; }
  }
  function itemsFromCart() {
    return Object.entries(cart()).filter(([key,qty]) => /^\d+:\d+$/.test(key) && Number.isInteger(Number(qty)) && Number(qty) > 0)
      .map(([key,qty]) => { const [restaurant_id,product_id] = key.split(':').map(Number); return {restaurant_id,product_id,quantity:Number(qty)}; });
  }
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
  function clearCart() {
    const existing = cart();
    if (typeof window.foodnatiCart?.setQuantity === 'function') {
      for (const key of Object.keys(existing)) {
        const [rid,pid] = key.split(':').map(Number);
        if (Number.isFinite(rid) && Number.isFinite(pid)) window.foodnatiCart.setQuantity(pid,rid,0);
      }
    } else {
      localStorage.removeItem('foodnati_cart_quantities_v1');
      document.dispatchEvent(new CustomEvent('foodnati:cartchange'));
    }
    sessionStorage.removeItem('foodnati_cooking_request');
    sessionStorage.removeItem('foodnati_delivery_instruction');
    window.foodnatiAppliedCoupon = null;
  }
   const fnFoodAssets = ["data:image/webp;base64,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", "data:image/webp;base64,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", "data:image/webp;base64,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"];
   let overlayUI = null;
  let overlayStart = 0;
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
   function showOrderOverlay(address) {
     const overlay = document.createElement('div');
     overlay.className = 'fn-success';
     overlay.dataset.state = 'pending';
     overlay.setAttribute('role','status');
     overlay.setAttribute('aria-live','polite');
     overlay.setAttribute('aria-label','Order confirmation, saving order');
     const particles = [
       ['coin',-112,-75],['coin',115,-65],['coin',-115,55],['coin',110,70],['coin',10,-112],
       ['confetti',-70,-108,'#31c77b'],['confetti',75,-110,'#ffca3a'],['confetti',-128,-15,'#4ab8ff'],['confetti',130,5,'#ff9944'],['confetti',-75,100,'#ffd23d'],['confetti',75,105,'#42c985'],
       ['star',-105,-105],['star',105,-100],['star',-105,95],['star',105,95],
       ['dot',-130,-65,'#008C4A'],['dot',135,-40,'#ffc83d'],['dot',-125,80,'#4ab8ff'],['dot',125,90,'#ff9944']
     ];
     const foodLoading = '<div class="fn-food-loading">' + Array.from({length:28},(_,i)=>`<i class="fn-food-ray" style="--a:${i*360/28}deg;--d:${i%5*.07}s"></i>`).join('') + fnFoodAssets.map((src,i)=>`<img src="${src}" alt="" style="--d:${i*.85}s">`).join('') + '</div>';
     const blast = particles.map(([type,x,y,color]) => `<span class="fn-celebration-particle fn-${type}" style="--x:${x}px;--y:${y}px;${color?'--color:'+color:''}"></span>`).join('');
     overlay.innerHTML = `<div class="fn-success-box"><div class="fn-animation-box">${foodLoading}<div class="fn-blast">${blast}</div><div class="fn-ripple"></div><div class="fn-ripple second"></div><div class="fn-circle"><svg class="fn-tick-svg" viewBox="0 0 100 100"><path fill="#d71969" d="M50 5Q60 5 66 14Q78 11 85 22Q94 29 91 41Q100 50 91 59Q94 71 85 78Q78 89 66 86Q60 95 50 95Q40 95 34 86Q22 89 15 78Q6 71 9 59Q0 50 9 41Q6 29 15 22Q22 11 34 14Q40 5 50 5Z"/><path class="fn-tick" d="M29 49L43 63L71 35" fill="none" stroke="white" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div><div class="fn-status"></div></div><img src="mithai-local://images/offerss.webp" class="fn-offers-image" alt="Offers" onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src='offerss.webp';}else{console.warn('Foodnati: offerss.webp not found in app images or webpage folder');}">`;
     document.body.appendChild(overlay);
     overlayStart = performance.now();
     overlay.style.setProperty('z-index','2147483647','important');
     overlayUI = {overlay,scene:overlay.querySelector('.fn-circle'),title:overlay.querySelector('.fn-status')};
   }

     async function success(orderId, submittedPayload) {
     busy = true; completed = true;
     handle.innerHTML = '<i class="fa-solid fa-check"></i>';
     label.textContent = ''; orderSuccessFeedback();
     if (overlayUI) {
       overlayUI.overlay.dataset.state = 'success';
       overlayUI.overlay.setAttribute('aria-label', 'Order placed successfully');
       overlayUI.title.textContent = 'Order Placed';
     }
      // Use the EXACT same list query as the working Profile > Your Orders.
      // Only open the actual saved database row, never a fabricated order.
      const readSavedOrder = async () => {
        const client = window.mithaiSupabase;
        const {data,error} = await client.from('foodnati_orders')
          .select('*').order('id',{ascending:false});
        if (error) throw error;
        const rows = data || [];
        return rows.find(row =>
          String(row.id) === String(orderId) ||
          (row.order_id != null && String(row.order_id) === String(orderId))
        ) || null;
      };

      // Fetch in parallel with animation; continue trying while awaiting DB visibility.
      const realOrderPromise = (async () => {
        let lastError = null;
        for (let attempt=0;attempt<30;attempt++) {
          try {
            const row = await readSavedOrder();
            if (row) return row;
          } catch (error) {
            lastError = error;
            console.warn('Foodnati Your Orders lookup:', error);
          }
          if (attempt<29) await delay(700);
        }
        throw lastError || new Error('Placed order not visible in Your Orders yet');
      })().then(order=>({order,error:null}),error=>({order:null,error}));

      await delay(3000);
      const {order,error:readError} = await realOrderPromise;
      if (!order) {
        console.error('Foodnati: unable to locate newly placed order in Your Orders:', orderId, readError);
        // Do not silently navigate to the wrong order or invent order data.
        if (overlayUI?.title) overlayUI.title.textContent='Order saved. Please check Your Orders';
        await delay(2200);
        overlayUI?.overlay?.remove(); overlayUI=null;
        clearCart();
        try { window.closeFoodnatiCheckout?.(); } catch(e) { console.warn(e); }
        window.dispatchEvent(new CustomEvent('foodnati:order-placed',
          {detail:{order_id:orderId,order_details_opened:false}}));
        reset();
        return;
      }
      // This is the authoritative row, same as Profile > Your Orders.
clearCart();
      try { window.closeFoodnatiCheckout?.(); }
      catch (e) { console.warn('Foodnati checkout close:', e); }
// Open details behind the success overlay, without the menu loader.
     // Then slide the success screen UP while the details page slides UP from below.
     let detailsOpened = false;
     if (typeof window.openFoodnatiOrderDetails === 'function') {
       try {
         window.openFoodnatiOrderDetails(order, {skipMenuLoader:true});
         detailsOpened = true;
       } catch (e) { console.warn('Foodnati order details open:', e); }
     } else {
       console.warn('Foodnati: order details script has not loaded');
     }
     const detailsPage = detailsOpened ? document.getElementById('foodnatiOrderDetailsPage') : null;
     if (detailsPage) {
       detailsPage.classList.remove('fn-from-success-slide');
       void detailsPage.offsetWidth;
       detailsPage.classList.add('fn-from-success-slide');
     }
     if (overlayUI?.overlay) overlayUI.overlay.classList.add('fn-exit-up');
     await delay(700);
     detailsPage?.classList.remove('fn-from-success-slide');
     overlayUI?.overlay.remove(); overlayUI = null;
     window.dispatchEvent(new CustomEvent('foodnati:order-placed',
       {detail:{order_id:orderId, order_details_opened:detailsOpened}}));
     reset();
   }
async function submit() {
    if (busy || completed || slider.hidden || !document.getElementById('foodnatiCheckoutScreen')?.classList.contains('is-open')) return;
    if (authChecking) return;
    const user = verifiedUser() || await restoreCheckoutUser();
    if (busy || completed || slider.hidden || !document.getElementById('foodnatiCheckoutScreen')?.classList.contains('is-open')) return;
    if (!user) {
      reset(); haptic(); window.foodnatiLoginFromCheckout = true;
      if (typeof window.openMithaiLogin === 'function') window.openMithaiLogin();
      else { window.foodnatiLoginFromCheckout = false; fail('Login unavailable'); }
      return;
    }
    if (!window.foodnatiDeliveryAllowed?.()) {
      reset(); haptic();
      if (typeof changeLocation === 'function') changeLocation();
      else openHouseAddress();
      return;
    }
    if (!hasHouseAddress()) { reset(); syncCheckoutLogin(); return; }
    // Never ask again for name/mobile: use existing login only.
    if (!user.name || !/^[6-9]\d{9}$/.test(String(user.mobile_number || ''))) {
      fail('Login session invalid. Please log in again.'); return;
    }
    const db = window.mithaiSupabase;
    if (!db) { fail('Supabase connection unavailable'); return; }
    const items = itemsFromCart();
    if (!items.length) { fail('Your cart is empty'); return; }
    if (new Set(items.map(x => x.restaurant_id)).size !== 1) { fail('Only one restaurant per order'); return; }
    const loc = locationDetails(user), bill = billDetails();
    if (!Number.isFinite(loc.latitude) || !Number.isFinite(loc.longitude) || !loc.address) { fail('Select delivery location'); return; }
    if (!Number.isFinite(bill.subtotal) || bill.subtotal <= 0 || !Number.isFinite(bill.final_total) || bill.final_total <= 0) { fail('Bill is not ready'); return; }
    if (!Number.isFinite(bill.delivery_charge)) { fail('Delivery charge is not ready'); return; }
    busy = true; dragging = false; stopHint(); moveTo(maxX());
    handle.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>'; label.textContent = ''; haptic();
    showOrderOverlay(loc.address);
    try {
      const restaurantId = items[0].restaurant_id;
      const {data:restaurants,error:re} = await db.from('patnersfoodnati').select('restaurant_id,restaurant_name,products').eq('restaurant_id',restaurantId);
      if (re) throw re;
      const restaurant = (restaurants || [])[0];
      if (!restaurant) throw new Error('Restaurant unavailable');
      const ids = [...new Set(items.map(x => x.product_id))];
      const {data:products,error:pe} = await db.from('foodnati').select('id,product_name,quantity,veg_or_nonveg,gst_percentage').in('id',ids);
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
      // Allow the native WebView bridge a short time to deliver the token.
      const orderFCMToken = await waitForFCMToken(5000);
      if (!orderFCMToken) {
        showFCMStatus('FCM ERROR: Device token not received from Android/iOS app after 5 seconds. Order can still be placed. Check native Firebase bridge.');
      }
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
      const currentLocation = locationDetails(user);
      if (!window.foodnatiDeliveryAllowed?.() || currentLocation.latitude !== loc.latitude || currentLocation.longitude !== loc.longitude || currentLocation.address !== loc.address) {
        overlayUI?.overlay.remove(); overlayUI = null;
        reset();
        if (typeof changeLocation === 'function') changeLocation();
        else openHouseAddress();
        return;
      }
      const {data:orderId,error} = await db.rpc('foodnati_submit_order',{p_order:payload});
      if (error) throw error;
      if (!/^\d+$/.test(String(orderId || ''))) throw new Error('Invalid order confirmation');
       // Complete the first full food sequence before showing confirmed success.
       await delay(Math.max(0, 2550 - (performance.now() - overlayStart)));
       // The submit RPC can ignore p_order.fcm_token. Save the real column,
      // checking both possible identifiers and verifying the persisted value.
      const saveOrderToken = async token => {
        if (!token) {
          showFCMStatus('FCM NOT RECEIVED: Native app has not sent a device token. Order ID: ' + orderId);
          return false;
        }
        const filters = [ ['id', orderId], ['order_id', orderId] ];
        const failures = [];
        for (const [column, value] of filters) {
          try {
            const {data, error: updateError} = await db.from('foodnati_orders')
              .update({fcm_token:token}).eq(column,value).select('id,fcm_token');
            if (updateError) {
              failures.push(column + ': ' + updateError.message + ' (' + (updateError.code || 'no code') + ')');
              continue;
            }
            if (Array.isArray(data) && data.some(row => row.fcm_token === token)) {
              showFCMStatus('FCM saved in foodnati_orders for order ' + orderId + ' (matched ' + column + ').', false);
              return true;
            }
            failures.push(column + ': 0 rows updated (possible RLS restriction or unmatched order ID)');
          } catch (e) { failures.push(column + ': ' + (e?.message || String(e))); }
        }
        showFCMStatus('FCM DATABASE SAVE FAILED for order ' + orderId + '. ' + failures.join(' | '));
        return false;
      };
      let tokenSaved = await saveOrderToken(orderFCMToken || getFoodnatiFCMToken());
      if (!tokenSaved) {
        // If native WebView delivers the token after order creation, retry once.
        window.addEventListener('foodnati:token-ready', async function retryLateToken() {
          window.removeEventListener('foodnati:token-ready', retryLateToken);
          await saveOrderToken(getFoodnatiFCMToken());
        }, {once:true});
      }
      await success(String(orderId), payload);
    } catch(err) {
      console.error('Foodnati order submission failed:',err);
      if (overlayUI) {
        overlayUI.overlay.dataset.state = 'error';
        overlayUI.scene.innerHTML = '<svg class="fn-tick-svg" viewBox="0 0 100 100"><path d="M30 30 L70 70 M70 30 L30 70" fill="none" stroke="white" stroke-width="10" stroke-linecap="round"/></svg>';
        overlayUI.title.textContent = 'Order not placed';
        await delay(2200);
        overlayUI.overlay.remove(); overlayUI = null;
      }
      fail(err.message || 'Order failed. Please retry.');
    }
  }
  handle.addEventListener('pointerdown', e => {
    if (busy || completed || slider.hidden || e.button !== 0) return;
    clearTimeout(resetTimer); stopHint(); dragging = true; startX = e.clientX; startLeft = currentX;
    handle.style.transition = 'none'; progress.style.transition = 'none'; handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => { if (dragging && !busy && !completed) moveTo(startLeft + e.clientX - startX); });
  handle.addEventListener('pointerup', () => {
    if (!dragging || busy || completed) return;
    dragging = false;
    if (maxX() > 0 && currentX >= maxX()*.85) submit(); else reset();
  });
  handle.addEventListener('pointercancel', () => { if (!busy && !completed) reset(); });
  handle.addEventListener('keydown', e => {
    if (busy || completed) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stopHint(); moveTo(currentX+20); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stopHint(); moveTo(currentX-20); }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); if (maxX() > 0 && currentX >= maxX()*.85) submit(); else reset();
    }
  });
  // Show a login button instead of the slider until a session exists.
  const loginButton = document.getElementById('foodnatiPayAction');
  if (!loginButton) return;
  function hasHouseAddress() {
    const loc = window.APP_LOCATION || {};
    const form = loc.addressForm || loc.formDetails || {};
    const present = (...values) => values.some(v => typeof v === 'string' && v.trim());
    return present(loc.doorNumber, loc.door_number, form.doorNumber, form.door_number) &&
      present(loc.buildingName, loc.building_name, form.buildingName, form.building_name);
  }
  function openHouseAddress() {
    const handlers = window.webkit?.messageHandlers;
    try {
      if (typeof handlers?.foodnatiOpenHouseAddress?.postMessage === 'function') {
        handlers.foodnatiOpenHouseAddress.postMessage('open');
        return;
      }
      if (typeof handlers?.changeMithaiLocation?.postMessage === 'function') {
        handlers.changeMithaiLocation.postMessage('open');
        return;
      }
    } catch (error) { console.warn('iOS address bridge:', error); }
    for (const bridge of [window.FoodnatiAndroid, window.Android, window.MithaiAndroid, window.AndroidBridge]) {
      if (!bridge) continue;
      try {
        if (typeof bridge.addNewAddress === 'function') { bridge.addNewAddress(); return; }
        if (typeof bridge.openLocationPicker === 'function') { bridge.openLocationPicker(); return; }
      } catch (error) { console.warn('Android address bridge:', error); }
    }
    loginButton.textContent = 'Address form unavailable';
    setTimeout(() => { lastLoginState = undefined; syncCheckoutLogin(); }, 2000);
  }
  let lastLoginState;
  let authChecking = true, authPromise = null, authFailed = false;
  function verifiedUser() {
    try { return window.mithaiGetLoggedInUser?.() || null; } catch (_) { return null; }
  }
  function restoreCheckoutUser() {
    if (authPromise) return authPromise;
    authChecking = true; authFailed = false; syncCheckoutLogin();
    authPromise = Promise.resolve().then(() => {
      if (typeof window.foodnatiAuthReady !== 'function') throw new Error('Login API unavailable');
      return window.foodnatiAuthReady();
    }).catch(error => { authFailed = true; console.warn('Checkout session restore:', error); return null; })
      .finally(() => { authChecking = false; authPromise = null; syncCheckoutLogin(); });
    return authPromise;
  }
  function syncCheckoutLogin() {
    const loggedIn = !!verifiedUser();
    const state = loggedIn ? (hasHouseAddress() ? 'ready' : 'address') : authChecking ? 'checking' : authFailed ? 'retry' : 'login';
    if (busy || completed) return;
    if (state === lastLoginState && slider.hidden === (state !== 'ready') && loginButton.hidden === (state === 'ready')) return;
    lastLoginState = state;
    loginButton.disabled = state === 'checking';
    if (state === 'ready') {
      loginButton.hidden = true;
      slider.hidden = false;
      if (!busy && !completed) reset();
    } else {
      slider.hidden = true;
      loginButton.textContent = state === 'checking' ? 'Checking login…' : state === 'retry' ? 'Retry connection' : state === 'login' ? 'Login to Continue' : 'Add Address';
      loginButton.hidden = false;
      if (!busy && !completed) reset();
    }
  }
  loginButton.addEventListener('click', async event => {
    event.preventDefault();
    event.stopPropagation();
    haptic();
    if (authChecking) return;
    const user = verifiedUser() || await restoreCheckoutUser();
    if (user) { syncCheckoutLogin(); if (!hasHouseAddress()) openHouseAddress(); return; }
    if (authFailed) return;
    if (typeof window.openMithaiLogin === 'function') {
      window.foodnatiLoginFromCheckout = true;
      window.openMithaiLogin();
    } else {
      loginButton.textContent = 'Login unavailable. Try again';
      setTimeout(() => { loginButton.textContent = 'Login to Continue'; }, 2000);
    }
  });
  syncCheckoutLogin();
  restoreCheckoutUser();
  window.addEventListener('focus', syncCheckoutLogin);
  window.addEventListener('storage', syncCheckoutLogin);
  for (const event of ['mithaiDemoLoginSuccess','mithaiDemoLogout','foodnati:location-updated','foodnatiLocationUpdated','pageshow']) window.addEventListener(event,syncCheckoutLogin);
  handle.addEventListener('lostpointercapture',()=>{if(dragging&&!busy&&!completed) reset();});
  document.addEventListener('visibilitychange', syncCheckoutLogin);
  // Same-page native login may not dispatch a storage event.
  setInterval(syncCheckoutLogin, 400);
  startHint();
});
