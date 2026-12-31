(function () {
    "use strict";
    let currentLocation = null;
    // Existing Tanuku delivery boundary
const CEZOO_TANUKU_DELIVERY_AREA = [
  [16.7433098, 81.6625786],
  [16.7416677, 81.6623211],
  [16.7390403, 81.6624069],
  [16.7383014, 81.6627502],
  [16.7377266, 81.6620636],
  [16.7371519, 81.6624928],
  [16.7362487, 81.6628361],
  [16.7363303, 81.6629219],
  [16.7341955, 81.6639519],
  [16.7341955, 81.6641235],
  [16.7327176, 81.6656685],
  [16.7309054, 81.6665268],
  [16.7301664, 81.6663551],
  [16.7289347, 81.6662693],
  [16.7276210, 81.6658401],
  [16.7268820, 81.6654968],
  [16.7261429, 81.6648960],
  [16.7254861, 81.6645527],
  [16.7243365, 81.6640377],
  [16.7233511, 81.6635227],
  [16.7222015, 81.6636086],
  [16.7222015, 81.6627502],
  [16.7221194, 81.6612053],
  [16.7220373, 81.6609478],
  [16.7212488, 81.6600466],
  [16.7210435, 81.6594458],
  [16.7207561, 81.6591454],
  [16.7202224, 81.6589737],
  [16.7193602, 81.6590166],
  [16.7187033, 81.6591454],
  [16.7180874, 81.6595745],
  [16.7171842, 81.6603041],
  [16.7168146, 81.6606045],
  [16.7164451, 81.6615057],
  [16.7166093, 81.6621494],
  [16.7169378, 81.6627932],
  [16.7169789, 81.6633511],
  [16.7169378, 81.6641235],
  [16.7168146, 81.6643381],
  [16.7168146, 81.6649389],
  [16.7167736, 81.6649389],
  [16.7162809, 81.6651535],
  [16.7162398, 81.6657972],
  [16.7159114, 81.6657972],
  [16.7157061, 81.6657972],
  [16.7148438, 81.6658401],
  [16.7144743, 81.6660547],
  [16.7140637, 81.6663980],
  [16.7132015, 81.6669130],
  [16.7125856, 81.6680288],
  [16.7113128, 81.6695738],
  [16.7114770, 81.6705608],
  [16.7116002, 81.6710329],
  [16.7118466, 81.6715908],
  [16.7119697, 81.6726208],
  [16.7122982, 81.6730928],
  [16.7131194, 81.6736507],
  [16.7140637, 81.6744661],
  [16.7149260, 81.6753244],
  [16.7149260, 81.6753244],
  [16.7154597, 81.6757536],
  [16.7167736, 81.6769981],
  [16.7176358, 81.6774702],
  [16.7177590, 81.6774702],
  [16.7184569, 81.6777706],
  [16.7192370, 81.6785860],
  [16.7198529, 81.6789722],
  [16.7198529, 81.6789722],
  [16.7215383, 81.6795731],
  [16.7227700, 81.6800022],
  [16.7244944, 81.6803455],
  [16.7258082, 81.6805172],
  [16.7269577, 81.6812897],
  [16.7285179, 81.6813755],
  [16.7298316, 81.6818905],
  [16.7285450, 81.6834354],
  [16.7278881, 81.6841221],
  [16.7277238, 81.6848946],
  [16.7277238, 81.6867828],
  [16.7270670, 81.6878128],
  [16.7266564, 81.6884995],
  [16.7260816, 81.6898727],
  [16.7259995, 81.6903877],
  [16.7245215, 81.6915894],
  [16.7246036, 81.6917610],
  [16.7246036, 81.6944218],
  [16.7239467, 81.6965675],
  [16.7244394, 81.6974258],
  [16.7245215, 81.6974258],
  [16.7259174, 81.6975117],
  [16.7272312, 81.6974258],
  [16.7301050, 81.6972542],
  [16.7315009, 81.6965675],
  [16.7331431, 81.6961384],
  [16.7343747, 81.6955376],
  [16.7351958, 81.6948509],
  [16.7359348, 81.6938210],
  [16.7365916, 81.6925335],
  [16.7370022, 81.6916752],
  [16.7375769, 81.6909027],
  [16.7392190, 81.6905594],
  [16.7416001, 81.6903019],
  [16.7413497, 81.6909885],
  [16.7413086, 81.6922760],
  [16.7415139, 81.6940355],
  [16.7415960, 81.6948509],
  [16.7422939, 81.6964388],
  [16.7424581, 81.6977262],
  [16.7433613, 81.6980267],
  [16.7442644, 81.6977692],
  [16.7449623, 81.6978121],
  [16.7455370, 81.6978121],
  [16.7444647, 81.6996574],
  [16.7440542, 81.7017174],
  [16.7447931, 81.7034340],
  [16.7449573, 81.7041206],
  [16.7454499, 81.7042923],
  [16.7469278, 81.7042923],
  [16.7484877, 81.7041206],
  [16.7493088, 81.7030907],
  [16.7507866, 81.7026615],
  [16.7513613, 81.7036915],
  [16.7513613, 81.7041206],
  [16.7523465, 81.7055798],
  [16.7532496, 81.7065239],
  [16.7553842, 81.7064381],
  [16.7586681, 81.7052364],
  [16.7602280, 81.7052364],
  [16.7625267, 81.7057514],
  [16.7651537, 81.7037773],
  [16.7664672, 81.7036057],
  [16.7683554, 81.7036057],
  [16.7704077, 81.7035198],
  [16.7730347, 81.7033482],
  [16.7751690, 81.7030048],
  [16.7761541, 81.7019749],
  [16.7771392, 81.7004299],
  [16.7786168, 81.6997433],
  [16.7791093, 81.6981125],
  [16.7793556, 81.6967392],
  [16.7792735, 81.6946793],
  [16.7789451, 81.6924477],
  [16.7795198, 81.6903019],
  [16.7801765, 81.6891003],
  [16.7805869, 81.6863537],
  [16.7810794, 81.6836929],
  [16.7809153, 81.6815472],
  [16.7809153, 81.6797447],
  [16.7808332, 81.6776848],
  [16.7805869, 81.6755390],
  [16.7798481, 81.6743374],
  [16.7790272, 81.6721916],
  [16.7786989, 81.6703892],
  [16.7783705, 81.6692734],
  [16.7785347, 81.6679859],
  [16.7776317, 81.6672134],
  [16.7770571, 81.6666126],
  [16.7774675, 81.6651535],
  [16.7772213, 81.6632652],
  [16.7772213, 81.6627502],
  [16.7768929, 81.6611195],
  [16.7765646, 81.6594887],
  [16.7763183, 81.6573429],
  [16.7755795, 81.6561413],
  [16.7744302, 81.6544247],
  [16.7736093, 81.6538239],
  [16.7718854, 81.6535664],
  [16.7704077, 81.6528797],
  [16.7684375, 81.6527081],
  [16.7645791, 81.6527081],
  [16.7600638, 81.6544247],
  [16.7583397, 81.6544247],
  [16.7560410, 81.6550255],
  [16.7543990, 81.6554546],
  [16.7535780, 81.6561413],
  [16.7513613, 81.6570854],
  [16.7492267, 81.6578579],
  [16.7465994, 81.6594887],
  [16.7458605, 81.6602612],
  [16.7451215, 81.6610336],
  [16.7446289, 81.6616344]];
function mithaiInsidePolygon(lat, lon, polygon) {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [y1, x1] = polygon[i];
    const [y2, x2] = polygon[j];

    const cross = (lon - x1) * (y2 - y1) - (lat - y1) * (x2 - x1);

    if (
      Math.abs(cross) < 1e-9 &&
      lat >= Math.min(y1, y2) - 1e-9 &&
      lat <= Math.max(y1, y2) + 1e-9 &&
      lon >= Math.min(x1, x2) - 1e-9 &&
      lon <= Math.max(x1, x2) + 1e-9
    ) return true;

    if (
      (y1 > lat) !== (y2 > lat) &&
      lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1
    ) inside = !inside;
  }

  return inside;
}
    window.foodnatiDeliveryAllowed = () => Boolean(currentLocation && mithaiInsidePolygon(currentLocation.latitude, currentLocation.longitude, CEZOO_TANUKU_DELIVERY_AREA));
    const style = document.createElement("style");
    style.textContent = `
        .foodnati-location-shimmer {
            display:block;
            background:linear-gradient(90deg,#e8e8e8 25%,#f7f7f7 50%,#e8e8e8 75%);
            background-size:200% 100%;
            animation:foodnatiShimmer 1.3s infinite linear;
            border-radius:5px;
        }
        .foodnati-city-shimmer {width:100px;height:20px;}
        .foodnati-address-shimmer {width:90%;height:12px;margin-top:7px;}
        @keyframes foodnatiShimmer {
            from {background-position:200% 0;}
            to {background-position:-200% 0;}
        }
        .foodnati-location-name span {
            white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        }
    `;
    document.head.appendChild(style);

    function getCity(data, address) {
        const invalid = ["india", "andhra pradesh", "telangana", "west godavari", "east godavari", "current location", "selected location", "town / village unavailable"];
        function isValid(value) {
            const text = String(value || "").trim().toLowerCase();
            return text.length > 1 && !invalid.includes(text) &&
                !/\d/.test(text) && !/district|mandal|division|road|street|pinned location/i.test(text);
        }
        if (isValid(data.city)) return String(data.city).trim();
        if (isValid(data.village)) return String(data.village).trim();
        const parts = address.split(",").map(part => part.trim()).filter(Boolean);
        return parts.reverse().find(isValid) || "";
    }

    // Coming Soon links: enter the official URLs here.
    const comingSoonLinks = { instagram: 'https://www.instagram.com/the_foodnati/', youtube: 'https://www.youtube.com/@TheFoodnati', about: 'https://www.instagram.com/cezonal_solutions_pvt_ltd/' };
    function openComingSoonLink(url) {
        const ios = window.webkit?.messageHandlers?.foodnatiOpenExternalLink || window.webkit?.messageHandlers?.openSocialLink;
        if (typeof ios?.postMessage === 'function') { ios.postMessage(url); return; }
        for (const name of ['FoodnatiAndroid','Android','MithaiAndroid','AndroidBridge']) {
            const bridge = window[name];
            if (typeof bridge?.openExternalLink === 'function') { bridge.openExternalLink(url); return; }
            if (typeof bridge?.openSocialLink === 'function') { bridge.openSocialLink(url); return; }
        }
        window.open(url, '_blank', 'noopener,noreferrer');
    }
    let unavailablePage;
    function updateUnavailableScreen() {
        if (!document.body) return;
        const outside = !!currentLocation && !window.foodnatiDeliveryAllowed();
        if (!outside) {
            if (unavailablePage) unavailablePage.hidden = true;
            document.documentElement.classList.remove('foodnati-outside-area');
            return;
        }
        if (!unavailablePage) {
            const css = document.createElement('style');
            css.textContent = `
            html.foodnati-outside-area,html.foodnati-outside-area body{overflow:hidden!important;overscroll-behavior:none}
            html.foodnati-outside-area #foodnatiCartBar,
            html.foodnati-outside-area #foodnatiFreeOffer{display:none!important}
            #foodnatiUnavailable[hidden]{display:none!important}
            #foodnatiUnavailable,#foodnatiUnavailable *{box-sizing:border-box}
            #foodnatiUnavailable{position:fixed;inset:0;height:100vh;height:100dvh;z-index:2147482400;display:flex;flex-direction:column;overflow:hidden;background:white;font-family:Arial,sans-serif;color:#222}
            #foodnatiUnavailable .fu-hero{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(180deg,#ff91bc,#f65b98 45%,#e82b65 100%)}
            #foodnatiUnavailable .fu-hero:before{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-conic-gradient(from 0deg at 50% 32%,#ffffff0b 0deg 15deg,#00000006 15deg 30deg);mask-image:linear-gradient(#000 0%,#000 65%,transparent 100%);-webkit-mask-image:linear-gradient(#000 0%,#000 65%,transparent 100%)}
            #foodnatiUnavailable .fu-header{position:relative;display:flex;align-items:center;gap:10px;flex-shrink:0;padding:clamp(15px,5.5dvh,48px) 12px 12px}
            #foodnatiUnavailable .fu-soon{width:58px;height:clamp(46px,7.5dvh,62px);flex-shrink:0;border-radius:10px;background:#075c38;color:white;display:grid;align-content:center;justify-items:center;font:italic 900 21px/.9 'Barlow Condensed',Arial,sans-serif}
            #foodnatiUnavailable button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
            #foodnatiUnavailable .fu-location{flex:1;min-width:0;border:0;background:none;text-align:left;color:#292929;padding:0}
            #foodnatiUnavailable .fu-status{display:flex;align-items:center;gap:5px;font-size:clamp(8px,2.6vw,11px);font-weight:800;white-space:nowrap;margin-bottom:5px}
            #foodnatiUnavailable .fu-address{font-size:clamp(11px,3.5vw,14px);line-height:1.4;display:block;max-height:2.8em;overflow:hidden;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}
            #foodnatiUnavailable .fu-profile{width:42px;height:42px;flex-shrink:0;border:0;border-radius:50%;overflow:hidden;background:transparent;padding:0}
            #foodnatiUnavailable .fu-profile img{width:100%;height:100%;object-fit:contain}
            #foodnatiUnavailable .fu-message{position:relative;text-align:center;flex-shrink:0;padding:clamp(8px,5dvh,45px) 24px 12px}
            #foodnatiUnavailable h1{font:italic 900 clamp(26px,6dvh,48px)/1 'Barlow Condensed',Arial,sans-serif;color:white;letter-spacing:1px;-webkit-text-stroke:1px #111;text-shadow:-3px 4px #111;margin:0 0 12px}
            #foodnatiUnavailable p{font-size:clamp(11px,1.85dvh,15px);line-height:1.45;color:white;max-width:340px;margin:auto}
            #foodnatiUnavailable .fu-art{position:relative;flex:1;min-height:0;overflow:hidden;background:linear-gradient(to bottom,transparent 0%,transparent 42%,rgba(255,255,255,.35) 60%,#fff 85%,#fff 100%)}
            #foodnatiUnavailable .fu-art img{display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom}
            #foodnatiUnavailable .fu-options{flex-shrink:0;background:white;padding-bottom:env(safe-area-inset-bottom,0px)}
            #foodnatiUnavailable .fu-option{display:flex;align-items:center;gap:13px;width:100%;height:clamp(35px,8.2dvh,68px);padding:0 18px;border:0;border-bottom:1px solid #eee;background:white;text-align:left;color:#222}
            #foodnatiUnavailable .fu-icon{display:grid;place-items:center;width:clamp(25px,4.8dvh,38px);aspect-ratio:1;border-radius:9px;background:#f5f5f5;flex-shrink:0;font-size:clamp(14px,2.3dvh,19px)}
            #foodnatiUnavailable .fu-label{flex:1;min-width:0;font-size:clamp(11px,3.5vw,14px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
            #foodnatiUnavailable .fu-arrow{color:#777;font-size:12px}
            #foodnatiUnavailable .fu-note{position:absolute;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);background:#222;color:white;padding:10px 14px;border-radius:8px;font-size:12px;z-index:4;white-space:nowrap}
            #foodnatiUnavailable{isolation:isolate;background:linear-gradient(180deg,#ff91bc 0%,#f65b98 40%,#e82b65 57%,#fff 84%,#fff 100%)}
            #foodnatiUnavailable:before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:repeating-conic-gradient(from 0deg at 50% 35%,#ffffff0b 0deg 15deg,#00000006 15deg 30deg);-webkit-mask-image:linear-gradient(#000 0%,#000 48%,transparent 82%);mask-image:linear-gradient(#000 0%,#000 48%,transparent 82%)}
            #foodnatiUnavailable .fu-header{z-index:3;background:transparent;width:100%;flex:0 0 auto;margin:0;border:0}
            #foodnatiUnavailable .fu-scroll{position:relative;flex:1 1 0;min-height:0;width:100%;margin:0;padding:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:transparent;display:block}
            #foodnatiUnavailable .fu-scroll::-webkit-scrollbar{display:none}
            #foodnatiUnavailable .fu-hero{display:block;width:100%;height:auto;min-height:0;margin:0;padding:0;overflow:hidden;background:transparent}
            #foodnatiUnavailable .fu-hero:before{display:none}
            #foodnatiUnavailable .fu-art{width:100%;max-width:none;margin:-8px 0 0;padding:0;line-height:0;background:linear-gradient(to bottom,transparent 45%,#fff 95%)}
            #foodnatiUnavailable .fu-art img{display:block;width:100%;max-width:none;height:auto;max-height:none;margin:0;padding:0;border:0;object-fit:initial}
            #foodnatiUnavailable .fu-options{width:100%;min-height:0;margin:0;background:#fff}
            #foodnatiUnavailable .fu-pull{position:absolute;top:0;left:50%;width:18px;height:18px;margin-left:-9px;z-index:5;pointer-events:none;opacity:0;transform:translateY(-30px);transition:none;will-change:transform,opacity}
            #foodnatiUnavailable .fu-pull.active{opacity:1}
            #foodnatiUnavailable .fu-pull-ring{display:block;width:100%;height:100%;transform-origin:center;will-change:transform;animation:fuPullSpin .28s linear infinite;animation-play-state:paused}
            #foodnatiUnavailable .fu-pull.active .fu-pull-ring{animation-play-state:running}
            @keyframes fuPullSpin{from{transform:rotate(0deg) translateZ(0)}to{transform:rotate(360deg) translateZ(0)}}
            @media(max-height:650px){#foodnatiUnavailable .fu-header{padding-top:20px;padding-bottom:5px}#foodnatiUnavailable .fu-message{padding-top:10px;padding-bottom:8px}#foodnatiUnavailable h1{margin-bottom:6px}}
            @media(max-height:450px){#foodnatiUnavailable .fu-header{padding-top:4px}#foodnatiUnavailable .fu-message{padding:4px 12px}#foodnatiUnavailable .fu-option{height:30px}#foodnatiUnavailable p{font-size:10px}}
            `;
            document.head.appendChild(css);
            unavailablePage = document.createElement('section');
            unavailablePage.id = 'foodnatiUnavailable';
            unavailablePage.innerHTML = `<header class="fu-header"><div class="fu-soon"><span>COMING</span><span>SOON</span></div><button type="button" class="fu-location"><span class="fu-status"><i class="fa-solid fa-clock"></i> CURRENTLY UNAVAILABLE</span><span class="fu-address"></span></button><button type="button" class="fu-profile" aria-label="Profile"><img data-local-image="images/profile.webp" alt="Profile"></button></header><div class="fu-scroll"><div class="fu-hero"><div class="fu-message"><h1>HANG TIGHT</h1><p>We're currently live in select areas and expanding quickly to more neighbourhoods and cities. Stay tuned for updates!</p></div><div class="fu-art"><img data-local-image="images/comingsoon.webp" alt=""></div></div><div class="fu-options"><button type="button" class="fu-option" data-link="instagram"><span class="fu-icon" style="color:#e1306c"><i class="fa-brands fa-instagram"></i></span><span class="fu-label">Follow us on Instagram</span><i class="fa-solid fa-chevron-right fu-arrow"></i></button><button type="button" class="fu-option" data-link="youtube"><span class="fu-icon" style="color:#ff0000"><i class="fa-brands fa-youtube"></i></span><span class="fu-label">Subscribe on YouTube</span><i class="fa-solid fa-chevron-right fu-arrow"></i></button><button type="button" class="fu-option" data-link="about"><span class="fu-icon" style="color:#555"><i class="fa-solid fa-circle-info"></i></span><span class="fu-label">About us</span><i class="fa-solid fa-chevron-right fu-arrow"></i></button></div></div>`;
            document.body.appendChild(unavailablePage);
            unavailablePage.querySelector('.fu-location').onclick = () => window.changeLocation?.();
            unavailablePage.querySelector('.fu-profile').onclick = () => document.getElementById('foodnatiProfileBtn')?.click();
            unavailablePage.querySelectorAll('[data-link]').forEach(button => button.onclick = () => {
                const url = comingSoonLinks[button.dataset.link];
                if (url) { openComingSoonLink(url); return; }
                unavailablePage.querySelector('.fu-note')?.remove();
                const note = document.createElement('div'); note.className = 'fu-note'; note.textContent = 'Coming soon'; note.setAttribute('role','status'); unavailablePage.appendChild(note); setTimeout(() => note.remove(), 1800);
            });
            const scroll = unavailablePage.querySelector('.fu-scroll');
            const content = document.createElement('div');
            content.className = 'fu-pull-content';
            while (scroll.firstChild) content.appendChild(scroll.firstChild);
            scroll.appendChild(content);
            const pull = document.createElement('div');
            pull.className = 'fu-pull';
            pull.setAttribute('aria-hidden','true');
            pull.innerHTML = '<svg class="fu-pull-ring" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#a51250" stroke-opacity=".15" stroke-width="4"/><path d="M7.5 19.794 A9 9 0 0 1 3 12" stroke="#a51250" stroke-opacity=".85" stroke-width="4" stroke-linecap="round"/></svg>';
            unavailablePage.querySelector('.fu-header').appendChild(pull);
            pull.style.top = '100%';
            let startX = 0, startY = 0, pulling = false, pullTimer;
            let feedbackPlayed = false, pullAudioContext = null;
            function preparePullAudio() {
                try {
                    const Audio = window.AudioContext || window.webkitAudioContext;
                    if (!Audio) return;
                    if (!pullAudioContext) pullAudioContext = new Audio();
                    if (pullAudioContext.state === 'suspended') pullAudioContext.resume().catch(() => {});
                } catch {}
            }
            function pullFeedback() {
                if (feedbackPlayed) return;
                feedbackPlayed = true;
                try {
                    const ctx = pullAudioContext;
                    if (ctx && ctx.state === 'running') {
                        const t = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(950,t);
                        osc.frequency.exponentialRampToValueAtTime(450,t+.08);
                        gain.gain.setValueAtTime(.12,t);
                        gain.gain.exponentialRampToValueAtTime(.001,t+.08);
                        osc.connect(gain); gain.connect(ctx.destination);
                        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
                        osc.start(t); osc.stop(t+.09);
                    }
                } catch {}
                try {
                    if (typeof window.foodnatiHapticBridge?.tap === 'function') { window.foodnatiHapticBridge.tap(); return; }
                    const ios = window.webkit?.messageHandlers?.haptic;
                    if (typeof ios?.postMessage === 'function') { ios.postMessage('light'); return; }
                    for (const name of ['FoodnatiAndroid','Android','MithaiAndroid','AndroidBridge']) {
                        const bridge = window[name];
                        if (typeof bridge?.haptic === 'function') { bridge.haptic('light'); return; }
                        if (typeof bridge?.vibrate === 'function') { bridge.vibrate(20); return; }
                    }
                    navigator.vibrate?.(20);
                } catch {}
            }
            function hidePull() {
                pulling = false;
                clearTimeout(pullTimer);
                pull.classList.remove('active');
                pull.style.transform = 'translateY(-30px)';
                content.style.transition = 'transform .24s cubic-bezier(.22,1,.36,1)';
                content.style.transform = 'translateY(0)';
            }
            scroll.addEventListener('touchstart', e => {
                hidePull();
                if (e.touches.length !== 1 || scroll.scrollTop > 1) return;
                feedbackPlayed = false;
                preparePullAudio();
                startX = e.touches[0].clientX;
                startY = e.touches[0].clientY;
                pulling = true;
            }, {passive:true});
            scroll.addEventListener('touchmove', e => {
                if (!pulling || e.touches.length !== 1) return;
                const dy = e.touches[0].clientY - startY;
                const dx = e.touches[0].clientX - startX;
                if (dy < -5 || Math.abs(dx) > Math.max(10,dy)) { hidePull(); return; }
                if (dy < 10 || scroll.scrollTop > 1) { if (pull.classList.contains('active')) hidePull(); return; }
                if (e.cancelable) e.preventDefault();
                pull.classList.add('active');
                pullFeedback();
                const offset = Math.min(72, dy * .48);
                content.style.transition = 'none';
                content.style.transform = `translateY(${offset}px)`;
                pull.style.transform = `translateY(${Math.max(0,(offset - 18) / 2)}px)`;
            }, {passive:false});
            scroll.addEventListener('touchend', () => {
                if (pulling) preparePullAudio();
                pulling = false;
                hidePull();
            }, {passive:true});
            scroll.addEventListener('touchcancel', hidePull, {passive:true});
            // Keep home pull gestures from receiving touches on this screen.
            ['touchstart','touchmove','touchend','touchcancel'].forEach(type => unavailablePage.addEventListener(type, e => e.stopPropagation(), {passive:true}));
        }
        const address = unavailablePage.querySelector('.fu-address');
        address.textContent = currentLocation.fullAddress || currentLocation.address || currentLocation.mapAddress || getCity(currentLocation, '') || 'Selected location';
        const arrow = document.createElement('i'); arrow.className = 'fa-solid fa-caret-down'; arrow.style.marginLeft = '5px'; address.appendChild(arrow);
        unavailablePage.hidden = false;
        document.documentElement.classList.add('foodnati-outside-area');
        if (document.getElementById("foodnatiCheckoutScreen")?.classList.contains("is-open")) {
            window.foodnatiCheckoutQuote = null;
            window.closeFoodnatiCheckout?.();
        }
    }

    function updateHeader() {
        const name = document.querySelector(".foodnati-location-name span");
        const addressElement = document.querySelector(".foodnati-location-address");
        const data = currentLocation || {};
        const address = String(data.fullAddress || data.address || data.mapAddress || "");
        const city = currentLocation ? getCity(data, address) : "";
        const remainingAddress = address.split(",").map(part => part.trim())
            .filter(part => part && part.toLowerCase() !== city.toLowerCase()).join(", ");
        if (name) {
            name.textContent = city;
            name.classList.toggle("foodnati-location-shimmer", !city);
            name.classList.toggle("foodnati-city-shimmer", !city);
        }
        if (addressElement) {
            addressElement.textContent = remainingAddress;
            addressElement.classList.toggle("foodnati-location-shimmer", !remainingAddress);
            addressElement.classList.toggle("foodnati-address-shimmer", !remainingAddress);
        }
        if (document.body) {
            document.body.dataset.deliveryVillage = window.foodnatiDeliveryAllowed() ? "tanuku" : "";
            document.body.dataset.village = currentLocation ? "tanuku" : "";
        }
    }

    function receiveLocation(data) {
        if (!data) return;
        if (typeof data === "string") {
            try { data = JSON.parse(data); } catch { return; }
        }
        if (!data || typeof data !== "object") return;
        const latitude = Number(data.latitude);
        const longitude = Number(data.longitude);
        if (data.latitude == null || data.longitude == null || data.latitude === "" || data.longitude === "" ||
            !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
            Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return;
        currentLocation = {...data, latitude, longitude};
        window.APP_LOCATION = currentLocation;
        try {
            localStorage.setItem("mithaiUserLat", String(latitude));
            localStorage.setItem("mithaiUserLon", String(longitude));
            localStorage.setItem("mithaiUserAddress", data.address || "");
        } catch {}
        updateHeader();
        updateUnavailableScreen();
        window.dispatchEvent(new CustomEvent("foodnati:locationchange", {detail: currentLocation}));
    }

    window.onAppLocationReceived = receiveLocation;
    window.addEventListener("foodnatiLocationUpdated", event => receiveLocation(event.detail));
    window.FoodnatiLocation = {
        getLocation: () => currentLocation,
        getLatitude: () => currentLocation?.latitude ?? null,
        getLongitude: () => currentLocation?.longitude ?? null,
        getAddress: () => currentLocation?.address || ""
    };
    function initialize() {
        const pending = window.APP_LOCATION || window.__MITHAI_PENDING_SWIFT_LOCATION__;
        if (pending) receiveLocation(pending);
        else { updateHeader(); updateUnavailableScreen(); }
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, {once:true});
    } else initialize();
})();
window.changeLocation = function () {

    const ios =
        window.webkit?.messageHandlers?.changeMithaiLocation;

    if (typeof ios?.postMessage === "function") {
        ios.postMessage("open");
        return;
    }

    for (const name of [
        "FoodnatiAndroid",
        "Android",
        "MithaiAndroid",
        "AndroidBridge"
    ]) {
        const bridge = window[name];

        if (!bridge) continue;

        for (const method of [
            "changeMithaiLocation",
            "openLocationPicker",
            "requestLocation"
        ]) {
            if (typeof bridge[method] === "function") {
                bridge[method]();
                return;
            }
        }
    }
};
