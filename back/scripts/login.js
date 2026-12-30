(function () {
    "use strict";

    const style = document.createElement("style");

    style.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@700&family=Barlow+Condensed:ital,wght@1,800;1,900&family=Nunito+Sans:wght@400;600;700;800;900&display=swap');

        #foodnatiLogin,
        #foodnatiLogin * {
            box-sizing: border-box;
        }

        #foodnatiLogin {
            position: fixed;
            inset: 0;
            width: 100%;
            height: var(--fn-login-height, 100dvh);
            bottom: auto;
            top: var(--fn-viewport-offset, 0px);
            z-index: 2147483647;
            background: #111111;
            font-family: 'Nunito Sans', Arial, sans-serif;
            overflow: hidden;
            display: none;
        }

        #foodnatiLogin.is-open {
            display: block;
        }

        #foodnatiLogin .fn-login-video {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            pointer-events: none;
        }

        #foodnatiLogin .fn-login-gradient {
            position: absolute;
            inset: 0;
            background: linear-gradient(
                180deg,
                rgba(0,0,0,.12) 0%,
                transparent 35%,
                rgba(0,0,0,.05) 50%,
                rgba(0,0,0,.45) 75%,
                #000000 100%
            );
            pointer-events: none;
        }

        #foodnatiLogin .fn-login-back {
            position: absolute;
            top: calc(52px + env(safe-area-inset-top, 0px));
            left: 14px;
            width: 46px;
            height: 46px;
            display: grid;
            place-items: center;
            background: #ffffff;
            color: #282828;
            border: none;
            outline: none;
            border-radius: 50%;
            box-shadow: 0 0 12px #ffffff55;
            z-index: 10;
            padding: 0;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
        }

        #foodnatiLogin .fn-login-back svg {
            width: 23px;
            height: 23px;
        }

        #foodnatiLogin .fn-login-content {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            width: 100%;
            max-width: 480px;
            container-type: inline-size;
            margin: auto;
            padding: 0 20px calc(24px + env(safe-area-inset-bottom, 0px));
            z-index: 2;
        }

        #foodnatiLogin .fn-login-brand {
            text-align: center;
            margin-bottom: 14px;
        }

        #foodnatiLogin .fn-login-logo {
            font-family: 'Fredoka', Arial, sans-serif;
            font-size: clamp(30px, 12cqw, 65px);
            font-weight: 700;
            font-style: normal;
            line-height: 1;
            letter-spacing: -2px;
            white-space: nowrap;
            color: #ffffff;
            -webkit-text-stroke: 7px #000000;
            paint-order: stroke fill;
            text-shadow: 0 6px 0 #000000;
        }

        #foodnatiLogin .fn-login-tagline {
            margin-top: 15px;
            font-family: 'Barlow Condensed', Arial, sans-serif;
            font-size: clamp(13px, 5.5cqw, 23px);
            font-weight: 900;
            font-style: italic;
            line-height: 1.2;
            color: #ffffff;
            text-align: center;
        }

        #foodnatiLogin .fn-login-box {
            width: 100%;
            padding: 17px 15px 15px;
            background: rgba(255,255,255,.25);
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            border: 1px solid rgba(255,255,255,.12);
            border-radius: 20px;
        }

        #foodnatiLogin .fn-login-title {
            text-align: center;
            font-size: clamp(13px, 4.7cqw, 17px);
            font-weight: 800;
            color: #ffffff;
            margin-bottom: 15px;
        }

        #foodnatiLogin .fn-login-phone {
            width: 100%;
            height: 48px;
            background: #ffffff;
            border-radius: 12px;
            display: flex;
            align-items: center;
            padding: 0 15px;
            gap: 14px;
        }

        #foodnatiLogin .fn-login-code {
            font-size: 15px;
            font-weight: 900;
            color: #282828;
            flex-shrink: 0;
        }

        #foodnatiLogin .fn-login-input {
            flex: 1;
            width: 100%;
            min-width: 0;
            height: 100%;
            background: transparent;
            border: none;
            outline: none;
            font-family: inherit;
            font-size: clamp(16px, 4.5cqw, 18px);
            font-weight: 700;
            color: #222222;
            -webkit-user-select: text !important;
            user-select: text !important;
        }

        #foodnatiLogin .fn-login-input::placeholder {
            color: #b8b8b8;
            font-weight: 700;
        }

        #foodnatiLogin .fn-login-continue {
            width: 100%;
            height: 48px;
            margin-top: 12px;
            border: none;
            outline: none;
            border-radius: 12px;
            background: #e91e63;
            color: #ffffff;
            font-family: inherit;
            font-size: clamp(14px, 4.7cqw, 17px);
            font-weight: 700;
            cursor: pointer;
            transition: background .2s ease;
            -webkit-tap-highlight-color: transparent;
        }

        #foodnatiLogin .fn-login-continue:disabled {
            background: #adb0bc;
            cursor: default;
        }

        #foodnatiLogin .fn-login-terms {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;
            gap: 5px;
            margin-top: 20px;
            font-size: clamp(8px, 2.8cqw, 11px);
            font-weight: 400;
            color: #cccccc;
            text-align: center;
        }

        #foodnatiLogin .fn-login-terms a {
            color: #dddddd;
            text-decoration: none;
            border-bottom: 1px dashed #aaaaaa;
            padding-bottom: 2px;
        }

        html:has(body.foodnatiLoginOpen), body.foodnatiLoginOpen {
            overflow: hidden !important;
            overscroll-behavior: none;
        }

    `;

    style.textContent += `
        html.fn-login-active, html.fn-login-active body {
            height:100%!important; min-height:0!important; margin:0!important;
            padding:0!important; overflow:hidden!important; overscroll-behavior:none;
            background:#111!important;
        }
        html.fn-login-active body {position:relative!important;}
        html.fn-login-active body > :not(#foodnatiLogin):not(#foodnatiRecaptcha):not(iframe):not(:has(iframe[src*="recaptcha"])):not(script):not(style) {visibility:hidden!important;}
        html.fn-login-active body::after {content:none!important;}
        html.fn-login-active body #foodnatiLogin.is-open {
            position:absolute!important; inset:auto 0 auto 0!important;
            top:var(--fn-login-top,0px)!important;
            height:var(--fn-login-height,100vh)!important;
            visibility:visible!important; overflow:hidden!important;
            transition:none!important;
            z-index:2147483645!important;
        }
        body > div:has(iframe[src*="recaptcha"][src*="bframe"]), body > div:has(iframe[title*="recaptcha challenge" i]) {z-index:2147483647!important;visibility:visible!important;}
        #foodnatiLogin .fn-login-video, #foodnatiLogin .fn-login-gradient {
            height:var(--fn-login-art-height,100vh)!important; bottom:auto!important;
        }
        #foodnatiLogin .fn-login-content {
            top:0; bottom:auto; height:var(--fn-login-art-height,100vh);
            padding:0 20px; display:flex; flex-direction:column; justify-content:flex-end;
            padding-bottom:calc(24px + env(safe-area-inset-bottom,0px));
        }
        #foodnatiLogin .fn-login-box {position:relative; z-index:4; transition:none!important;}
        #foodnatiLogin.is-keyboard .fn-login-box {
            position:absolute; left:20px; right:20px; width:auto;
            top:var(--fn-login-sheet-top,0px); max-height:var(--fn-login-sheet-max,100vh);
            overflow-y:auto; overscroll-behavior:contain; background:rgba(35,35,35,.88);
        }
        #foodnatiLogin.is-keyboard .fn-login-brand {margin-bottom:var(--fn-login-box-space,0px);}
        #foodnatiLogin.is-keyboard .fn-login-terms {visibility:hidden;}
        #foodnatiLogin input {font-size:16px!important;}
    `;
    document.head.appendChild(style);

    const login = document.createElement("section");

    login.id = "foodnatiLogin";

    login.setAttribute("role", "dialog");
    login.setAttribute("aria-modal", "true");
    login.setAttribute("aria-label", "Foodnati Login");

    login.innerHTML = `

        <video
            class="fn-login-video"
            src="images/login.mp4"
            autoplay
            muted
            loop
            playsinline
            webkit-playsinline
            preload="metadata"
            disablepictureinpicture
            disableremoteplayback>
        </video>

        <div class="fn-login-gradient"></div>

        <button
            class="fn-login-back"
            type="button"
            aria-label="Go back">

            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 stroke-linejoin="round">

                <path d="M15 5L8 12L15 19"/>

            </svg>

        </button>

        <div class="fn-login-content">

            <div class="fn-login-brand">

                <div class="fn-login-logo">
                    foodnati
                </div>

                <div class="fn-login-tagline">
                    DELICIOUS FOOD IN MINUTES
                </div>

            </div>

            <div class="fn-login-box">

                <div class="fn-login-title">
                    Log In or Sign Up
                </div>

                <div class="fn-login-phone">

                    <span class="fn-login-code">
                        +91
                    </span>

                    <input
                        class="fn-login-input"
                        type="tel"
                        inputmode="numeric"
                        autocomplete="tel-national"
                        maxlength="10"
                        placeholder="Enter mobile number"
                        aria-label="Mobile number">

                </div>

                <button
                    class="fn-login-continue"
                    type="button"
                    disabled>

                    Continue

                </button>

            </div>

            <div class="fn-login-terms">

                <span>By continuing, you agree to our:</span>

                <a href="terms.html">
                    Terms of Service
                </a>

                <span>&</span>

                <a href="privacy.html">
                    Privacy Policy
                </a>

            </div>

        </div>

    `;

    document.body.appendChild(login);

    const video = login.querySelector(".fn-login-video");

    const input = login.querySelector(".fn-login-input");

    const continueBtn = login.querySelector(".fn-login-continue");

    const backBtn = login.querySelector(".fn-login-back");

    function haptic() {
        try {
            window.foodnatiHapticBridge?.tap();
        } catch {}
    }

    const otpPanel = document.createElement('div');
    otpPanel.hidden = true;
    otpPanel.innerHTML = `<div class="fn-otp-caption"></div><div class="fn-otp-wrap"><div class="fn-otp-cells" aria-hidden="true">${'<span></span>'.repeat(6)}</div><input class="fn-otp-input" aria-label="Six digit OTP" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div><button type="button" class="fn-change-number">Change number</button>`;
    continueBtn.before(otpPanel);
    const otpInput = otpPanel.querySelector('input');
    const cells = [...otpPanel.querySelectorAll('.fn-otp-cells span')];
    const phone = login.querySelector('.fn-login-phone');
    const title = login.querySelector('.fn-login-title');
    const extra = document.createElement('style');
    extra.textContent = `#foodnatiLogin [hidden]{display:none!important} #foodnatiLogin .fn-otp-caption{text-align:center;color:white;font-size:12px;margin-bottom:12px} #foodnatiLogin .fn-otp-wrap{position:relative} #foodnatiLogin .fn-otp-cells{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px} #foodnatiLogin .fn-otp-cells span{height:45px;background:white;border:2px solid transparent;border-radius:9px;display:grid;place-items:center;color:#222;font-size:20px;font-weight:700} #foodnatiLogin .fn-otp-wrap.bad span{border-color:#ff4545} #foodnatiLogin .fn-otp-input{position:absolute;inset:0;width:100%;height:100%;opacity:.01;font-size:16px;color:transparent;caret-color:transparent} #foodnatiLogin .fn-change-number{display:block;margin:10px auto 0;background:none;border:0;color:white;font-size:12px;text-decoration:none;padding:0;margin:0;font-family:inherit;cursor:pointer} #foodnatiLogin .fn-otp-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:10px} #foodnatiLogin .fn-change-number:disabled{opacity:.45;cursor:default} #foodnatiLogin .fn-login-continue{display:grid;place-items:center} #foodnatiLogin .fn-auth-spin{width:22px;height:22px;border:3px solid #ffdf00;border-top-color:#171717;border-right-color:#171717;border-radius:50%;background:none;-webkit-mask:none;mask:none;animation:fnAuthSpin .35s linear infinite} @keyframes fnAuthSpin{to{transform:rotate(360deg)}}`;
    document.head.appendChild(extra);
    const namePanel=document.createElement('div');
    namePanel.className='fn-login-phone'; namePanel.hidden=true;
    namePanel.innerHTML='<input class="fn-login-input" type="text" autocomplete="name" placeholder="Enter your name" aria-label="Your name" maxlength="80">';
    continueBtn.before(namePanel);
    const nameInput=namePanel.querySelector('input');
    const resend=document.createElement('button'); resend.type='button'; resend.className='fn-change-number'; const otpActions=document.createElement('div'); otpActions.className='fn-otp-actions';
    otpActions.append(otpPanel.querySelector('.fn-change-number'),resend); otpPanel.append(otpActions);
    const deadlines=new Map(); let timer=0, customerName='', verifiedUser=null;
    function db(){return window.mithaiSupabase||window.supabaseClient;}
  async function findUser(number) {

    const {
      data: profiles,
      error: profileError
    } = await db()
      .from('mithai_profiles')
      .select('name')
      .eq('mobile_number', number)
      .limit(1);

    if (profileError) {
      throw profileError;
    }

    const profileName = profiles
      ?.find(
        p =>
          typeof p.name === 'string' &&
          p.name.trim()
      )
      ?.name.trim();

    if (profileName) {
      return profileName;
    }

    const {
      data: orders,
      error: ordersError
    } = await db()
      .from('mithai_orders')
      .select('customer_name')
      .eq('mobile_number', number)
      .limit(20);

    if (ordersError) {
      throw ordersError;
    }

    return orders
      ?.find(
        o =>
          typeof o.customer_name === 'string' &&
          o.customer_name.trim()
      )
      ?.customer_name.trim() || null;
  }

    function tick(){const left=Math.max(0,Math.ceil(((deadlines.get(number)||0)-Date.now())/1000));resend.textContent='Resend OTP';resend.disabled=busy||left>0;}
    function startTimer(){deadlines.set(number,Date.now()+59000);clearInterval(timer);timer=setInterval(tick,250);tick();}
    let version=0, stage='mobile', busy=false, number='';
  let auth, initPromise, confirmation, verifier;
  let authRestored = false;
  let logoutPending = false;
  let verifiedPhone = '';
  let authQueue = Promise.resolve();
  const configURL = 'https://cezooooo-backend.onrender.com/firebase-config';
  function resetOtp() {
    confirmation = null;
    verifiedPhone = '';
    if (verifier) { try { verifier.clear(); } catch (_) {} }
    verifier = null;
    document.getElementById('foodnatiRecaptcha')?.remove();
    otpInput.value = '';
  }
  function loadSDK(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('Firebase SDK download failed')); };
      document.head.appendChild(script);
    });
  }
  async function readyAuth() {
    if (!initPromise) initPromise = (async () => {
      if (!window.firebase?.initializeApp) await loadSDK('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
      if (!window.firebase?.auth) await loadSDK('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
      if (!window.firebase?.auth) throw new Error('Firebase compat SDK missing');
      let config;
      try {
        const response = await fetch(configURL, {cache:'no-store'});
        if (!response.ok) throw new Error('Firebase config unavailable');
        config = await response.json();
        localStorage.setItem('foodnati_firebase_config', JSON.stringify(config));
      } catch (error) {
        const cached = localStorage.getItem('foodnati_firebase_config');
        if (!cached) throw error;
        config = JSON.parse(cached);
      }
      const app = firebase.apps.find(a => a.name === 'foodnati') || firebase.initializeApp(config, 'foodnati');
      auth = app.auth();
      await new Promise((resolve,reject) => {
        const stop = auth.onAuthStateChanged(() => { stop(); resolve(); }, reject);
      });
      await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      authRestored = true;
      return auth;
    })().catch(e => { initPromise = null; throw e; });
    return initPromise;
  }
  async function sendOtp(number, request) {
    const service = await readyAuth();
    if (request !== version) return false;
    resetOtp();
    const host = document.createElement('div');
    host.id = 'foodnatiRecaptcha';
    host.style.position = 'fixed';
    host.style.top = '0';
    host.style.left = '0';
    host.style.zIndex = '2147483647';
    document.body.appendChild(host);
    verifier = new firebase.auth.RecaptchaVerifier(host.id, {size:'invisible'}, service.app);
    const currentVerifier = verifier;
    login.classList.add('is-captcha');
    try {
      await currentVerifier.render();
      if (request !== version) return false;
      const result = await service.signInWithPhoneNumber('+91' + number, currentVerifier);
      if (request !== version) return false;
      confirmation = result;
      return true;
    } finally {
      login.classList.remove('is-captcha');
      if (verifier === currentVerifier) {
        try { currentVerifier.clear(); } catch (_) {}
        verifier = null;
        host.remove();
      }
      scheduleKeyboard();
    }
  }

    function paintOtp(){cells.forEach((cell,i)=>cell.textContent=otpInput.value[i]||'');}
    function loading(active){busy=active;input.readOnly=nameInput.readOnly=otpInput.readOnly=active;continueBtn.disabled=active||(stage==='mobile'?!/^[6-9]\d{9}$/.test(input.value):stage==='name'?nameInput.value.trim().length<2:otpInput.value.length!==6);continueBtn.innerHTML=active?'<span class="fn-auth-spin" role="status" aria-label="Loading"></span>':stage==='otp'?'Verify':'Continue';tick();}
    function showStage(next){stage=next;phone.hidden=next!=='mobile';namePanel.hidden=next!=='name';otpPanel.hidden=next!=='otp';title.textContent=next==='mobile'?'Log In or Sign Up':next==='name'?'Enter your name':'Verify OTP';scheduleKeyboard();}
    function mobileStep(){++version;resetOtp();verifiedUser=null;customerName='';nameInput.value='';clearInterval(timer);showStage('mobile');otpPanel.querySelector('.fn-otp-wrap').classList.remove('bad');paintOtp();loading(false);}
    otpPanel.querySelector('.fn-change-number').onclick=()=>{if(busy)return;otpInput.blur();mobileStep();input.focus();};
    nameInput.addEventListener('input',()=>{if(!busy)loading(false);});
    otpInput.addEventListener('input',()=>{otpInput.value=otpInput.value.replace(/\D/g,'').slice(0,6);otpPanel.querySelector('.fn-otp-wrap').classList.remove('bad');paintOtp();if(!busy){loading(false);if(otpInput.value.length===6)verify();}});
    async function requestOtp(request){if(!await sendOtp(number,request)||request!==version)return;verifiedUser=null;showStage('otp');otpPanel.querySelector('.fn-otp-caption').textContent='OTP sent to +91 '+number;otpPanel.querySelector('.fn-otp-wrap').classList.remove('bad');paintOtp();startTimer();}
    resend.onclick=async()=>{if(busy||stage!=='otp'||Date.now()<(deadlines.get(number)||0))return;const request=++version;loading(true);try{await requestOtp(request);}catch(e){if(request===version){otpPanel.querySelector('.fn-otp-caption').textContent='Unable to send OTP. Please retry.';}}finally{if(request===version)loading(false);}};
    async function verify(){if(busy||stage!=='otp'||otpInput.value.length!==6||(!confirmation&&!verifiedUser))return;const request=version;loading(true);otpInput.blur();try{if(!verifiedUser){const result=await confirmation.confirm(otpInput.value);if(request!==version){await auth.signOut();return;}verifiedUser=result.user;}const user=verifiedUser;if(user.phoneNumber!=='+91'+number)throw Error('Phone mismatch');const {data,error}=await db().from('mithai_profiles').select('name').eq('mobile_number',number).limit(1);if(error)throw error;if(request!==version)return;if(!data?.length){const {error:saveError}=await db().from('mithai_profiles').insert({mobile_number:number,name:customerName});if(saveError)throw saveError;}if(request!==version)return;const session={uid:user.uid,mobile_number:number,name:data?.[0]?.name||customerName,loggedInAt:new Date().toISOString()};localStorage.setItem('mithai_demo_session',JSON.stringify(session));closeLogin();window.dispatchEvent(new CustomEvent('mithaiDemoLoginSuccess',{detail:session}));}catch(e){if(request!==version)return;if(String(e.code).includes('invalid-verification-code')){otpPanel.querySelector('.fn-otp-wrap').classList.add('bad');otpInput.value='';paintOtp();}else{otpPanel.querySelector('.fn-otp-caption').textContent='Unable to complete login. Please retry.';}}finally{if(request===version)loading(false);}}
    window.mithaiGetLoggedInUser=()=>{try{const u=JSON.parse(localStorage.getItem('mithai_demo_session'));return u&&auth?.currentUser?.uid===u.uid&&auth.currentUser.phoneNumber==='+91'+u.mobile_number?u:null;}catch{return null;}};
    window.foodnatiAuthReady=()=>readyAuth().then(window.mithaiGetLoggedInUser);
    readyAuth().catch(()=>{});
    const box = login.querySelector(".fn-login-box");
    const viewport = window.visualViewport;
    const root = document.documentElement;
    let fullHeight = 0, savedScroll = 0, frame = 0;
    function updateKeyboard() {
        frame = 0;
        if (!login.classList.contains("is-open") || login.classList.contains("is-captcha")) return;
        const height = viewport?.height || window.innerHeight;
        fullHeight = Math.max(fullHeight, height);
        const keyboard = fullHeight - height > 80;
        const set = (key, value) => {
            const next = Math.round(value) + "px";
            if (login.style.getPropertyValue(key) !== next) login.style.setProperty(key, next);
        };
        set("--fn-login-height", height);
        set("--fn-login-art-height", fullHeight);
        set("--fn-login-top", Math.max(0, viewport?.pageTop ?? window.scrollY));
        if (!login.classList.contains("is-keyboard")) set("--fn-login-box-space", box.offsetHeight + 14);
        set("--fn-login-sheet-max", Math.max(1, height - 24));
        set("--fn-login-sheet-top", Math.max(12, height - box.offsetHeight - 12));
        if (login.classList.contains("is-keyboard") !== keyboard) login.classList.toggle("is-keyboard", keyboard);
    }
    function scheduleKeyboard() {
        if (!frame) frame = requestAnimationFrame(updateKeyboard);
    }
    viewport?.addEventListener("resize", scheduleKeyboard);
    viewport?.addEventListener("scroll", scheduleKeyboard);
    window.addEventListener("resize", scheduleKeyboard);
    window.addEventListener("scroll", scheduleKeyboard, {passive:true});
    window.addEventListener("orientationchange", () => {fullHeight=0; scheduleKeyboard();});
    login.addEventListener("focusin", scheduleKeyboard);
    login.addEventListener("focusout", scheduleKeyboard);

    let swipeStart = null;
    login.addEventListener("touchstart", event => {
        const touch = event.touches[0];
        swipeStart = [input,otpInput,nameInput].includes(document.activeElement) && touch && event.touches.length === 1
            ? {x: touch.clientX, y: touch.clientY} : null;
    }, {passive:true});
    login.addEventListener("touchmove", event => {
        if (!login.classList.contains("is-open")) return;
        if (event.cancelable) event.preventDefault();
        const touch = event.touches[0];
        if (swipeStart && touch && Math.abs(touch.clientY - swipeStart.y) > 12) {
            swipeStart = null;
            document.activeElement?.blur();
            scheduleKeyboard();
        }
    }, {passive:false});
    login.addEventListener("touchend", () => { swipeStart = null; }, {passive:true});
    login.addEventListener("touchcancel", () => { swipeStart = null; }, {passive:true});
    login.addEventListener("wheel", event => {
        if (event.cancelable) event.preventDefault();
        if ([input,otpInput,nameInput].includes(document.activeElement)) document.activeElement.blur();
    }, {passive:false});

    function openLogin() {
        if (login.classList.contains("is-open")) return;
        fullHeight = Math.max(window.innerHeight, viewport?.height || 0);
        savedScroll = window.scrollY;
        root.classList.add("fn-login-active");
        window.scrollTo(0,0);
        haptic();

        login.classList.add("is-open");

        document.body.classList.add("foodnatiLoginOpen");

        video.muted = true;
        video.defaultMuted = true;
        video.volume = 0;
        video.loop = true;
        video.playsInline = true;

        video.play().catch(() => {});
        updateKeyboard();

    }

    function closeLogin() {
        if (!login.classList.contains("is-open")) return;

        haptic();

        input.blur(); otpInput.blur(); nameInput.blur(); mobileStep();

        login.classList.remove("is-open");

        document.body.classList.remove("foodnatiLoginOpen");

        video.pause();
        root.classList.remove("fn-login-active");
        login.classList.remove("is-keyboard");
        cancelAnimationFrame(frame); frame=0; fullHeight=0;
        ["--fn-login-top","--fn-login-height","--fn-login-art-height","--fn-login-sheet-top","--fn-login-sheet-max"].forEach(key => login.style.removeProperty(key));
        window.scrollTo(0, savedScroll);

    }

    input.addEventListener("input", function () {
        input.value = input.value.replace(/\D/g, "").slice(0, 10);
        if(!busy) loading(false);
    });

    backBtn.addEventListener("click", ()=>{if(busy)return;if(stage!=="mobile"){document.activeElement?.blur();mobileStep();}else closeLogin();});

    continueBtn.addEventListener('click', async () => {
        if(busy)return;
        if(stage==='otp'){verify();return;}
        if(stage==='mobile'&&!/^[6-9]\d{9}$/.test(input.value))return;
        if(stage==='name'&&nameInput.value.trim().length<2)return;
        input.blur();nameInput.blur();haptic();const request=++version;loading(true);
        try{if(stage==='mobile'){number=input.value;customerName=await findUser(number);if(request!==version)return;if(!customerName){showStage('name');return;}}else{customerName=nameInput.value.trim().replace(/\s+/g,' ');}await requestOtp(request);}
        catch(e){if(request===version){resetOtp();title.textContent='Please try again';}}
        finally{if(request===version)loading(false);}
    });

    document.addEventListener("click", function (event) {
        if (event.target.closest?.("#foodnatiProfileBtn, .foodnati-profile")) {
            openLogin();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && login.classList.contains("is-open")) closeLogin();
    });

    window.openMithaiLogin = openLogin;
    window.openFoodnatiLogin = openLogin;
    window.closeFoodnatiLogin = closeLogin;
    video.pause();
})();
