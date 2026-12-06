
(() => {
  'use strict';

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
    if (otpInput) otpInput.value = '';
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
    await verifier.render();
    if (request !== version) return false;
    const result = await service.signInWithPhoneNumber('+91' + number, verifier);
    if (request !== version) return false;
    confirmation = result;
    return true;
  }
  function authError(error) {
    if (String(error?.code).includes('too-many-requests')) return 'Too many requests. Please try again later.';
    const code = String(error?.code || '');
    console.error('Foodnati OTP:', code, error?.message);
    if (code.includes('unauthorized-domain')) return 'Firebase: website domain not authorized.';
    if (code.includes('operation-not-allowed')) return 'Firebase: phone sign-in is disabled.';
    if (code.includes('quota-exceeded')) return 'Firebase SMS quota exceeded.';
    if (/captcha|app-credential/.test(code)) return 'reCAPTCHA failed. Please retry.';
    if (code.includes('network-request-failed')) return 'Network error. Please retry.';
    return 'OTP error: ' + (code || error?.message || 'Unknown error');
  }
  const SESSION_KEY = 'mithai_demo_session';

  let step = 'mobile';
  let mobile = '';
  let name = '';
  let existing = false;

  let version = 0;
  let checking = false;
  let verifying = false;

  let overlay;
  let profilePage;

  let mobileForm;
  let nameForm;
  let otpForm;

  let mobileInput;
  let nameInput;
  let otpInput;

  let mobileError;
  let nameError;
  let otpError;
  let otpMobile;

  let nextButton;
  let verifyButton;

  /* ==========================================
     SUPABASE CLIENT
  ========================================== */

  function db() {
    const client =
      window.mithaiSupabase ||
      window.supabaseClient;

    if (!client || typeof client.from !== 'function') {
      throw new Error(
        'MITHAI Supabase client not initialized.'
      );
    }

    return client;
  }

  /* ==========================================
     GET LOGGED-IN USER
  ========================================== */

  function getUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);

      if (!raw) return null;

      const user = JSON.parse(raw);

      if (
        !user ||
        logoutPending ||
        !auth?.currentUser ||
        user.uid !== auth.currentUser.uid ||
        auth.currentUser.phoneNumber !== '+91' + user.mobile_number ||
        typeof user.name !== 'string' ||
        !/^[6-9]\d{9}$/.test(user.mobile_number || '')
      ) {
        return null;
      }

      return user;

    } catch (error) {
      return null;
    }
  }

  window.mithaiGetLoggedInUser = getUser;
  window.foodnatiAuthReady = () => readyAuth().then(getUser);

  /* ==========================================
     UPDATE PROFILE NAME AND MOBILE
  ========================================== */

  function updateProfile(user) {

    if (!user) return;

    const profileName =
      document.getElementById('profileName');

    const profilePhone =
      document.getElementById('profilePhone');

    if (profileName) {
      profileName.textContent = user.name;
    }

    if (profilePhone) {
      profilePhone.textContent =
        '+91 ' + user.mobile_number;
    }
  }

  /* ==========================================
     OPEN PROFILE
  ========================================== */

  let walletRequest = 0, walletTimer, walletChannel, walletBusy = false, walletQueued = false;
  let walletValue = null;
  function stopWallet() {
    ++walletRequest;
    clearInterval(walletTimer);
    walletTimer = null;
    if (walletChannel) { try { db().removeChannel(walletChannel); } catch (_) {} walletChannel = null; }
    walletBusy = walletQueued = false;
    walletValue = null;
  }
  function startWallet(user) {
    stopWallet();
    const update = () => { if (!document.hidden && getUser()?.uid === user.uid && profilePage?.classList.contains('is-open')) refreshWallet(user); };
    update();
    walletTimer = setInterval(update, 2000);
    try {
      walletChannel = db().channel('wallet-' + Date.now())
        .on('postgres_changes', {event:'*',schema:'public',table:'foodnati_referrals',filter:'device_1_mobile=eq.'+user.mobile_number}, update)
        .on('postgres_changes', {event:'*',schema:'public',table:'foodnati_referrals',filter:'device_2_mobile=eq.'+user.mobile_number}, update)
        .subscribe();
    } catch (_) { /* Polling remains active. */ }
  }
  function showWalletAmount(count, amount) {
    const next = String(amount), old = walletValue;
    if (old === next) return;
    walletValue = next;
    count.textContent = next;
    if (old === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !count.animate) return;
    const track = document.createElement('span');
    track.style.cssText = 'display:inline-grid;overflow:hidden;vertical-align:middle;line-height:1.2;';
    const before = document.createElement('span'), after = document.createElement('span');
    before.textContent = old; after.textContent = next;
    before.style.gridArea = after.style.gridArea = '1 / 1';
    before.setAttribute('aria-hidden','true');
    track.append(before, after); count.replaceChildren(track);
    const options = {duration:300,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'};
    before.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-100%)',opacity:0}],options);
    const animation = after.animate([{transform:'translateY(100%)',opacity:0},{transform:'translateY(0)',opacity:1}],options);
    animation.onfinish = () => { if (count.firstChild === track) count.textContent = next; };
  }
  async function refreshWallet(user) {
    const count = document.getElementById('foodnatiProfileWalletCount');
    if (!count) return;
    if (walletBusy) { walletQueued = true; return; }
    walletBusy = true;
    const request = ++walletRequest;
    if (!document.getElementById('fnWalletSpinnerStyle')) {
      const style = document.createElement('style');
      style.id = 'fnWalletSpinnerStyle';
      style.textContent = '@keyframes fnWalletSpin{to{transform:rotate(360deg)}} .fn-wallet-spinner{display:inline-block;width:14px;height:14px;box-sizing:border-box;border:2px solid #d9f5df;border-top-color:#55b96c;border-radius:50%;vertical-align:middle;animation:fnWalletSpin .7s linear infinite;}';
      document.head.appendChild(style);
    }
    if (walletValue === null) count.innerHTML = '<span class="fn-wallet-spinner" role="status" aria-label="Loading balance"></span>';
    try {
      const number = user.mobile_number;
      const {data, error} = await db()
        .from('foodnati_referrals')
        .select('device_1_mobile,device_2_mobile,device_1_money,device_2_money,status')
        .eq('status', 'claimed')
        .or(`device_1_mobile.eq.${number},device_2_mobile.eq.${number}`);
      if (error) throw error;
      const amount = (data || []).reduce((total, row) => {
        if (String(row.device_1_mobile) === number) total += Number(row.device_1_money ?? 0);
        if (String(row.device_2_mobile) === number) total += Number(row.device_2_money ?? 0);
        return total;
      }, 0);
      if (!Number.isFinite(amount) || amount < 0) throw new Error('Invalid wallet balance');
      if (request === walletRequest && getUser()?.uid === user.uid) showWalletAmount(count, amount);
    } catch (error) {
      if (request === walletRequest && getUser()?.uid === user.uid && walletValue === null) count.textContent = '—';
      console.error('Foodnati wallet:', error);
    } finally {
      if (request === walletRequest) {
        walletBusy = false;
        if (walletQueued) { walletQueued = false; refreshWallet(user); }
      }
    }
  }

  function openProfile() {

    const user = getUser();

    if (!user) {
      openLogin();
      return;
    }

    profilePage = document.getElementById('mithaiProfilePage');

    if (!profilePage) {
      console.error('Profile page not found');
      return;
    }

    closeLogin();

    updateProfile(user);

    // Wallet artwork in the existing profile top bar.
    const topBar = profilePage.querySelector('.mithai-profile-top');
    if (topBar && !topBar.querySelector('#foodnatiProfileWallet')) {
      const wallet = document.createElement('img');
      wallet.id = 'foodnatiProfileWallet';
      wallet.src = 'mithai-local://images/wall.webp';
      wallet.alt = 'Wallet';
      wallet.draggable = false;
      wallet.style.cssText = 'display:block;width:32px;height:32px;object-fit:contain;margin-left:auto;flex:0 0 32px;';
      const count = document.createElement('span');
      count.id = 'foodnatiProfileWalletCount';
      count.textContent = '0';
      count.style.cssText = 'font-size:18px;font-weight:700;color:#202020;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums;';
      const group = document.createElement('div');
      group.style.cssText = 'display:flex;align-items:center;gap:4px;margin-left:auto;flex-shrink:0;';
      wallet.style.marginLeft = '0';
      group.append(wallet, count);
      topBar.appendChild(group);
    }

    profilePage.classList.add('is-open');
    profilePage.style.pointerEvents = 'auto';

    document.body.classList.add(
      'mithai-profile-open'
    );

    profilePage.scrollTop = 0;
    startWallet(user);
  }

  /* ==========================================
     CLOSE PROFILE
  ========================================== */

  function closeProfile() {
    stopWallet();

    profilePage = document.getElementById('mithaiProfilePage');

    profilePage?.classList.remove('is-open');

    document.body.classList.remove(
      'mithai-profile-open'
    );
  }

  window.openMithaiProfile = openProfile;
  window.closeMithaiProfile = closeProfile;

  /* ==========================================
     MENU CLICK
     Logged in → Profile
     Not logged in → Login
  ========================================== */

  function openMenu() {

    const user = getUser();

    if (user) {
      openProfile();
    } else {
      openLogin();
    }
  }

  window.openMenu = openMenu;

  /* ==========================================
     BUTTON SPINNER
  ========================================== */

  function spinner(button, active, text) {

    if (!button) return;

    button.disabled = active;

    button.setAttribute(
      'aria-busy',
      String(active)
    );

    if (active) {

      button.innerHTML =
        '<span class="mithai-btn-spinner" aria-hidden="true"></span>';

    } else {

      button.textContent = text;

    }
  }

  // Optional referral entry for newly registered customers.
  function askReferralCode() {
    return new Promise(resolve => {
      const screen = document.createElement('div');
      screen.id = 'fnSignupReferral';
      screen.innerHTML = `<style>
      #fnSignupReferral {position:fixed!important;inset:0!important;width:100%!important;height:100%!important;z-index:2147483647!important;visibility:visible!important;opacity:1!important;overflow:hidden;isolation:isolate;background:linear-gradient(180deg,#1254b5 0%,#1254b5 25%,#176bd9 50%,#3298ff 75%,#1254b5 100%);font-family:'DM Sans',sans-serif;color:white;}
      html.fn-referral-active,html.fn-referral-active body{overflow:hidden!important;overscroll-behavior:none!important;}
      #fnSignupReferral{position:fixed!important;inset:0!important;height:var(--fn-ref-normal,100vh)!important;overscroll-behavior:none;transform:translate3d(0,var(--fn-ref-offset,0px),0);}
      #fnSignupReferral .fn-content{transition:transform 220ms cubic-bezier(.22,.61,.36,1);will-change:transform;}
      #fnSignupReferral.fn-keyboard .fn-content{transform:translate(-50%,calc(-50% - var(--fn-ref-lift,0px)));}
      #fnSignupReferral.fn-keyboard .fn-art{max-height:var(--fn-ref-art,55vh);}
      #fnSignupReferral .fn-art{transition:max-height 220ms cubic-bezier(.22,.61,.36,1);}
      @media(prefers-reduced-motion:reduce){#fnSignupReferral .fn-content,#fnSignupReferral .fn-art{transition:none!important;}}
      
      #fnSignupReferral *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
      #fnSignupReferral:before{content:'';position:absolute;top:50%;left:50%;width:160vmax;height:160vmax;z-index:-1;pointer-events:none;background:repeating-conic-gradient(rgba(0,30,100,.14) 0deg 15deg,transparent 15deg 30deg);animation:fnSignupRays 25s linear infinite;}
      @keyframes fnSignupRays{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}
      #fnSignupReferral .fn-content{position:absolute;top:45%;left:50%;transform:translate(-50%,-50%);width:420px;max-width:100%;text-align:center;z-index:5;}
      #fnSignupReferral .fn-art{display:block;width:100%;height:auto;max-height:55vh;object-fit:contain;pointer-events:none;-webkit-mask-image:linear-gradient(#000 65%,rgba(0,0,0,.7) 80%,transparent);mask-image:linear-gradient(#000 65%,rgba(0,0,0,.7) 80%,transparent);}
      #fnSignupReferral form{width:230px;max-width:85%;margin:8px auto 0;text-align:center;}
      #fnSignupReferral h2{font-size:16px;font-weight:600;color:white;margin:0 0 10px;}
      #fnSignupReferral input{display:block;width:100%;height:43px;margin:0;padding:0;border:0;border-radius:9px;background:white;color:#17243b;font:600 17px 'DM Sans',sans-serif;text-align:center!important;text-indent:0;letter-spacing:0;text-transform:uppercase;outline:none;appearance:none;-webkit-appearance:none;}
      #fnSignupReferral input::placeholder{font:400 12px 'DM Sans',sans-serif;color:#999;text-transform:none;text-align:center;opacity:1;}
      #fnSignupReferral button{display:flex;align-items:center;justify-content:center;width:100%;height:43px;margin:10px 0 0;padding:0;border:0;border-radius:9px;font:700 15px 'DM Sans',sans-serif;cursor:pointer;}
      #fnSignupReferral .fn-apply{background:#FFDF50;color:#173c24;opacity:1;}
      #fnSignupReferral .fn-skip{background:transparent;color:white;font-size:13px;height:30px;}
      #fnSignupReferral .fn-spin{width:19px;height:19px;border:2px solid #173c2433;border-top-color:#173c24;border-radius:50%;animation:fnReferralSpin .65s linear infinite;}
      @keyframes fnReferralSpin{to{transform:rotate(360deg)}}
      #fnSignupReferral .fn-toast{position:absolute;top:max(60px,calc(env(safe-area-inset-top,0px) + 16px));left:50%;display:flex;align-items:center;gap:8px;width:max-content;max-width:calc(100% - 32px);min-height:34px;padding:8px 13px;border:1px solid white;border-bottom:3px solid #d5d5d5;border-radius:10px;background:linear-gradient(white,#f2f2f2);color:#242424;font-size:11px;font-weight:600;box-shadow:0 4px 0 #0002,0 9px 18px #0003;opacity:0;visibility:hidden;transform:translate(-50%,-25px) scale(.9);transition:opacity .25s,visibility .25s,transform .35s cubic-bezier(.34,1.56,.64,1);pointer-events:none;z-index:10;}
      #fnSignupReferral .fn-toast.success{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 35px);transform:translate(-50%,25px) scale(.9);}
      #fnSignupReferral .fn-toast.show{opacity:1;visibility:visible;transform:translate(-50%,0) scale(1);}
      #fnSignupReferral .fn-icon{display:grid;place-items:center;width:18px;height:18px;flex:none;border-radius:50%;background:linear-gradient(#ff7777,#df2020);color:white;box-shadow:0 2px 0 #a91a1a;font-size:12px;}
      #fnSignupReferral .success .fn-icon{background:linear-gradient(#45dc79,#07943b);box-shadow:0 2px 0 #086c2d;}
      #fnSignupReferral .fn-rupee{font-family:Arial,sans-serif;}
      #fnSignupReferral .fn-celebration{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1;}
      #fnSignupReferral .fn-particle{position:absolute;left:var(--sx);top:var(--sy);width:var(--w);height:var(--h);background:var(--c);border-radius:2px;opacity:0;animation:fnReferralBlast var(--duration) linear var(--delay) both;}
      #fnSignupReferral .fn-ribbon{width:12px;height:40px;background:none;border:3px solid var(--c);border-right-color:transparent;border-bottom-color:transparent;border-radius:50%;}
      #fnSignupReferral .fn-balloon{width:var(--size);height:calc(var(--size) * 1.22);border-radius:50%;background:radial-gradient(circle at 30% 25%,#fffe,var(--c) 35%,var(--c) 65%,#0004);}
      #fnSignupReferral .fn-balloon:after{content:'';position:absolute;top:100%;left:50%;height:34px;width:7px;border-left:1px solid white;border-radius:50%;}
      @keyframes fnReferralBlast{0%{opacity:0;transform:translate3d(0,0,0) scale(.3)}5%{opacity:1}30%{opacity:1;transform:translate3d(var(--x),var(--y),0) rotate(var(--r));animation-timing-function:ease-in}75%{opacity:1}100%{opacity:0;transform:translate3d(var(--ex),var(--ey),0) rotate(var(--er)) scale(.7)}}
      @media(prefers-reduced-motion:reduce){#fnSignupReferral:before{animation:none;transform:translate(-50%,-50%)}#fnSignupReferral .fn-celebration{display:none}#fnSignupReferral .fn-toast{transition:none}}
      </style><div class="fn-celebration" aria-hidden="true"></div><div class="fn-content"><img class="fn-art" src="mithai-local://images/skk.webp" alt=""><form><h2>Referral Code</h2><input aria-label="Referral code" maxlength="7" placeholder="Enter referral code" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="fn-apply" type="submit">Claim</button><button class="fn-skip" type="button">Skip</button></form></div><div class="fn-toast" role="status" aria-live="polite"><span class="fn-icon">!</span><span class="fn-message"></span></div>`;
      const input=screen.querySelector('input'), apply=screen.querySelector('.fn-apply'), skip=screen.querySelector('.fn-skip'), toast=screen.querySelector('.fn-toast'), message=screen.querySelector('.fn-message'), layer=screen.querySelector('.fn-celebration');
      let busy=false, toastTimer, blastTimer, finishTimer;
      // Same visual viewport approach as the mobile-number login screen.
      const root=document.documentElement, vv=window.visualViewport;
      let viewportFrame=0, normalHeight=0;
      function updateViewport(){
        cancelAnimationFrame(viewportFrame);
        viewportFrame=requestAnimationFrame(()=>{
          if(!screen.isConnected)return;
          const height=vv?.height||window.innerHeight;
          const focused=document.activeElement===input;
          if(!focused && height>=normalHeight-30) normalHeight=Math.max(height,window.innerHeight);
          if(!normalHeight)normalHeight=height;
          const loss=Math.max(0,normalHeight-height);
          const keyboard=loss>60;
          const set=(key,value)=>{const v=Math.round(value)+'px';if(screen.style.getPropertyValue(key)!==v)screen.style.setProperty(key,v);};
          set('--fn-ref-normal',normalHeight);
          set('--fn-ref-offset',Math.max(0,vv?.offsetTop||0));
          set('--fn-ref-art',Math.max(0,Math.min(normalHeight*.55,height-220)));
          set('--fn-ref-lift',Math.max(0,normalHeight*.45-height*.5));
          if(screen.classList.contains('fn-keyboard')!==keyboard)screen.classList.toggle('fn-keyboard',keyboard);
        });
      }
      function resetViewport(){normalHeight=0;updateViewport();}
      function stopTouchScroll(event){if(event.cancelable)event.preventDefault();}
      function installViewport(){
        root.classList.add('fn-referral-active');
        normalHeight=Math.max(window.innerHeight,vv?.height||0,parseFloat(overlay?.style.getPropertyValue('--fn-login-art-height'))||0);
        vv?.addEventListener('resize',updateViewport);vv?.addEventListener('scroll',updateViewport);
        window.addEventListener('resize',updateViewport);window.addEventListener('scroll',updateViewport,{passive:true});
        window.addEventListener('orientationchange',resetViewport);
        screen.addEventListener('focusin',updateViewport);screen.addEventListener('focusout',updateViewport);
        screen.addEventListener('touchmove',stopTouchScroll,{passive:false});
        updateViewport();
      }
      function removeViewport(){
        cancelAnimationFrame(viewportFrame);
        vv?.removeEventListener('resize',updateViewport);vv?.removeEventListener('scroll',updateViewport);
        window.removeEventListener('resize',updateViewport);window.removeEventListener('scroll',updateViewport);
        window.removeEventListener('orientationchange',resetViewport);
        screen.removeEventListener('focusin',updateViewport);screen.removeEventListener('focusout',updateViewport);
        screen.removeEventListener('touchmove',stopTouchScroll);
        root.classList.remove('fn-referral-active');
      }
      function showToast(text, success=false){
        clearTimeout(toastTimer); message.textContent='';
        text.split('₹').forEach((part,i)=>{if(i){const span=document.createElement('span');span.className='fn-rupee';span.textContent='₹';message.appendChild(span);}message.appendChild(document.createTextNode(part));});
        toast.querySelector('.fn-icon').textContent=success?'✓':'!';toast.classList.toggle('success',success);toast.classList.add('show');toastTimer=setTimeout(()=>toast.classList.remove('show'),3000);
      }
      function blast(){
        if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden)return;
        const w=layer.clientWidth,h=layer.clientHeight,r=screen.querySelector('.fn-art').getBoundingClientRect(), l=layer.getBoundingClientRect();
        const cx=r.left-l.left+r.width/2,cy=r.top-l.top+r.height*.65;
        const origins=[[-8,h*.72,1,true],[w+8,h*.72,-1,true],[cx-r.width*.12,cy,-1,false],[cx+r.width*.12,cy,1,false]];
        const colors=['#FFDF50','#FF527D','#FFFFFF','#FF922B','#8BEAFF','#B89AFF','#8AFF9C'];
        const rand=(a,b)=>a+Math.random()*(b-a);const frag=document.createDocumentFragment();
        origins.forEach(([sx,sy,dir,edge])=>{for(let i=0;i<14;i++){
          const p=document.createElement('span'),balloon=i>=12;p.className='fn-particle'+(balloon?' fn-balloon':i>=9?' fn-ribbon':'');
          const x=rand(w*.12,w*(edge?.70:.46))*dir,y=rand(-h*.18,h*.10)-sy;
          const vars={sx:sx+'px',sy:sy+'px',x:x+'px',y:y+'px',ex:x*rand(.9,1.2)+'px',ey:(balloon?-sy-150:h*rand(.55,.95)-sy)+'px',r:rand(-360,360)+'deg',er:rand(-720,720)+'deg',c:colors[Math.floor(rand(0,colors.length))],w:rand(4,8)+'px',h:rand(7,15)+'px',size:rand(22,38)+'px',delay:rand(0,.25)+'s',duration:rand(3,3.7)+'s'};
          Object.entries(vars).forEach(([k,v])=>p.style.setProperty('--'+k,v));frag.appendChild(p);p.addEventListener('animationend',()=>p.remove(),{once:true});
        }});layer.appendChild(frag);
      }
      const finish=code=>{clearTimeout(toastTimer);clearTimeout(blastTimer);clearTimeout(finishTimer);document.removeEventListener('visibilitychange',onHidden);const uid=auth.currentUser?.uid;if(uid&&code){localStorage.setItem('foodnati_referral_claim_success_v3_'+uid,'1');localStorage.removeItem('foodnati_referral_required_'+uid);}input.blur();removeViewport();screen.remove();resolve(code);};
      function onHidden(){if(document.hidden){clearTimeout(blastTimer);layer.replaceChildren();}}
      document.addEventListener('visibilitychange',onHidden);
      input.addEventListener('input',()=>{input.value=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,7);});
      screen.querySelector('form').addEventListener('submit',async event=>{
        event.preventDefault();if(busy)return;const code=input.value;input.blur();updateViewport();
        if(!/^[A-Z0-9]{7}$/.test(code)){showToast(code?'Enter a valid 7-character code.':'Please enter your referral code.');return;}
        busy=true;apply.disabled=skip.disabled=input.disabled=true;apply.innerHTML='<span class="fn-spin" aria-hidden="true"></span>';apply.setAttribute('aria-busy','true');
        try{
          const device=window.FOODNATI_DEVICE_ID,platform=window.FOODNATI_DEVICE_PLATFORM;
          if(!device||!['ios','android'].includes(platform))throw new Error('Device unavailable');
          if(verifiedPhone!==mobile||auth.currentUser?.phoneNumber!=='+91'+mobile)throw new Error('Phone verification required');
          const {data,error}=await db().rpc('foodnati_claim_referral_basic',{p_code:code,p_mobile:mobile,p_device:device,p_platform:platform});
          if(error)throw error;if(data?.claimed!==true)throw new Error(data?.error||'Claim not confirmed');
          apply.removeAttribute('aria-busy');apply.textContent='Claimed';showToast('₹'+Number(data.amount)+' offer claimed successfully!',true);
          blast();blastTimer=setTimeout(blast,1400);finishTimer=setTimeout(()=>finish(code),5500);
        }catch(error){
          const reason=String(error?.message||'').toLowerCase();
          showToast(/already.*claim|already.*refer|already.*redeem/.test(reason)?'You have already claimed this offer.':/already.*used|coupon.*used/.test(reason)?'Coupon already used.':/invalid.*(code|coupon|referral)|(code|coupon|referral).*(invalid|not found)|^invalid$/.test(reason)?'Invalid coupon code.':'Something went wrong. Please try again.');
          apply.removeAttribute('aria-busy');busy=false;apply.disabled=skip.disabled=input.disabled=false;apply.textContent='Claim';
        }
      });
      skip.addEventListener('click',()=>{if(!busy)finish(null);});document.activeElement?.blur?.();document.body.appendChild(screen);installViewport();
    });
  }

  /* ==========================================
     LOGIN STEPS
  ========================================== */

  function showStep(value) {

    step = value;

    mobileForm.style.display =
      value === 'mobile' ? 'block' : 'none';

    nameForm.style.display =
      value === 'name' ? 'block' : 'none';

    otpForm.style.display =
      value === 'otp' ? 'block' : 'none';
  }

  /* ==========================================
     OPEN LOGIN
  ========================================== */

  async function openLogin() {

    if (!overlay) return;
    const openingVersion = version;
    if (!authRestored) {
      try { await readyAuth(); } catch (error) {
        console.error('Session restore failed:', error);
        alert('Unable to restore login. Please check your connection and try again.');
        return;
      }
    }
    if (openingVersion !== version) return;
    const savedUser = getUser();
    if (savedUser) {
      if (window.foodnatiLoginFromCheckout) {
        window.foodnatiLoginFromCheckout = false;
        closeLogin();
        window.dispatchEvent(new CustomEvent('mithaiDemoLoginSuccess', {detail:savedUser}));
      } else openProfile();
      return;
    }

    ++version;
    resetOtp();

    closeProfile();

    if (overlay.parentElement !== document.body) document.body.appendChild(overlay);
    overlay.style.removeProperty('display');
    overlay.style.removeProperty('pointer-events');
    overlay.classList.add('is-open');

    overlay.setAttribute(
      'aria-hidden',
      'false'
    );

    document.body.classList.add(
      'mithai-login-open'
    );

    mobileForm.reset();
    nameForm.reset();
    otpForm.reset();

    mobileError.textContent = '';
    nameError.textContent = '';
    otpError.textContent = '';

    mobile = '';
    name = '';
    existing = false;

    checking = false;
    verifying = false;

    spinner(nextButton, false, 'Next');
    spinner(verifyButton, false, 'Verify');

    showStep('mobile');
  }

  /* ==========================================
     CLOSE LOGIN
  ========================================== */

  function closeLogin() {

    if (document.getElementById('fnSignupReferral')) return;
    ++version;
    resetOtp();

    overlay?.classList.remove('is-open', 'fn-login-keyboard');
    if (overlay) { overlay.style.setProperty('display', 'none', 'important'); overlay.style.pointerEvents = 'none'; }
    document.documentElement.classList.remove('fn-referral-active');
    document.documentElement.classList.remove('fn-login-active');
    overlay?.style.removeProperty('--fn-login-height');
    overlay?.style.removeProperty('--fn-login-top');
    overlay?.style.removeProperty('--fn-login-art-height');

    overlay?.setAttribute(
      'aria-hidden',
      'true'
    );

    document.body.classList.remove(
      'mithai-login-open'
    );

    document.activeElement?.blur?.();
  }

  /* ==========================================
     LOGIN BACK BUTTON
  ========================================== */

  function loginBack() {
    if (document.getElementById('fnSignupReferral')) return;

    ++version;
    resetOtp();

    checking = false;
    verifying = false;

    spinner(nextButton, false, 'Next');
    spinner(verifyButton, false, 'Verify');

    if (step === 'otp') {

      otpInput.value = '';
      otpError.textContent = '';

      showStep(
        existing ? 'mobile' : 'name'
      );

    } else if (step === 'name') {

      showStep('mobile');

    } else {
  closeLogin();

  if (window.foodnatiLoginFromCheckout) {
    window.foodnatiLoginFromCheckout = false;
    // Checkout already behind login overlay.
    // Closing overlay reveals checkout again.
  }
}
  }

  window.openMithaiLogin = openLogin;
  window.closeMithaiLogin = closeLogin;
  window.mithaiLoginBack = loginBack;

  /* ==========================================
     LOGOUT
  ========================================== */

  function logout() {

    logoutPending = true;
    localStorage.removeItem(SESSION_KEY);
    authQueue = authQueue.catch(() => {}).then(async () => { if (auth || initPromise) { const service = await readyAuth(); await service.signOut(); } }).catch(console.error);

    closeProfile();
    closeLogin();

    mobile = '';
    name = '';
    existing = false;

    window.dispatchEvent(
      new CustomEvent('mithaiDemoLogout')
    );
  }

  window.mithaiLogout = logout;

  /* ==========================================
     FIND USER IN DATABASE
  ========================================== */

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

  /* ==========================================
     INITIALIZE
  ========================================== */

  function init() {

    overlay =
      document.getElementById('mithaiLoginOverlay');

    profilePage =
      document.getElementById('mithaiProfilePage');

    mobileForm =
      document.getElementById('loginForm');

    nameForm =
      document.getElementById('mithaiNameForm');

    otpForm =
      document.getElementById('mithaiOtpForm');

    mobileInput =
      document.getElementById('mobileNumber');

    nameInput =
      document.getElementById('mithaiUserName');

    otpInput =
      document.getElementById('mithaiOtpInput');

    mobileError =
      document.getElementById('loginError');

    nameError =
      document.getElementById('mithaiNameError');

    otpError =
      document.getElementById('mithaiOtpError');

    otpMobile =
      document.getElementById('mithaiOtpMobile');

    const required = [
      overlay,
      profilePage,
      mobileForm,
      nameForm,
      otpForm,
      mobileInput,
      nameInput,
      otpInput,
      mobileError,
      nameError,
      otpError,
      otpMobile
    ];

    if (required.some(el => !el)) {

      console.error(
        'MITHAI: Missing required HTML elements.'
      );

      return;
    }

    nextButton =
      mobileForm.querySelector(
        'button[type="submit"]'
      );

    verifyButton =
      otpForm.querySelector(
        'button[type="submit"]'
      );

    if (!nextButton || !verifyButton) return;

    /* ==========================================
       SPINNER STYLE
    ========================================== */

    if (!document.getElementById('mithaiSpinnerStyle')) {

      const style = document.createElement('style');

      style.id = 'mithaiSpinnerStyle';

      style.textContent = `
        #mithaiLoginOverlay .mithai-btn-spinner {
          display: inline-block;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 2.5px solid rgba(255,255,255,.35);
          border-top-color: white;
          animation: mithaiButtonSpin .65s linear infinite;
          vertical-align: middle;
        }

        @keyframes mithaiButtonSpin {
          to {
            transform: rotate(360deg);
          }
        }

        #mithaiLoginOverlay .login-next-btn:disabled {
          cursor: wait;
        }
      `;

      document.head.appendChild(style);
    }

    /* ==========================================
       PROFILE BACK BUTTON
    ========================================== */

    // Delegate profile actions so they survive referral/profile re-rendering.
    document.addEventListener('click', event => {
      const target = event.target.closest?.('.mithai-profile-back, #mithaiProfileLogoutBtn, .mithai-logout-btn');
      const currentProfile = document.getElementById('mithaiProfilePage');
      if (!target || !currentProfile?.contains(target) || !currentProfile.classList.contains('is-open')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      profilePage = currentProfile;
      if (target.matches('#mithaiProfileLogoutBtn, .mithai-logout-btn')) logout();
      else closeProfile();
    }, true);

    /* ==========================================
       MOBILE INPUT
    ========================================== */

    mobileInput.addEventListener('input', () => {

      mobileInput.value =
        mobileInput.value
          .replace(/\D/g, '')
          .slice(0, 10);

      ++version;
      resetOtp();
      checking = false;
      spinner(nextButton, false, 'Next');
      mobileError.textContent = '';
    });

    /* ==========================================
       NAME INPUT
    ========================================== */

    nameInput.addEventListener('input', () => {

      nameError.textContent = '';
    });

    /* ==========================================
       OTP INPUT
    ========================================== */

    otpInput.addEventListener('input', () => {

      otpInput.value =
        otpInput.value
          .replace(/\D/g, '')
          .slice(0, 6);

      otpError.textContent = '';
    });

    /* ==========================================
       MOBILE FORM SUBMIT
    ========================================== */

    mobileForm.addEventListener(
      'submit',
      async event => {

        event.preventDefault();

        if (checking) return;

        const number =
          mobileInput.value.trim();

        if (!/^[6-9]\d{9}$/.test(number)) {

          mobileError.textContent =
            'Enter a valid 10-digit mobile number';

          return;
        }

        checking = true;

        const request = ++version;

        mobileError.textContent = '';

        spinner(nextButton, true, 'Next');

        try {

          const found = await findUser(number);

          if (request !== version) return;

          mobile = number;
          existing = !!found;
          name = found || '';

          if (existing) {

            otpMobile.textContent =
              '+91 ' + mobile;

            otpInput.value = '';

            if (await sendOtp(number, request)) showStep('otp');

          } else {

            nameInput.value = '';

            showStep('name');

          }

        } catch (error) {

          if (request !== version) return;

          console.error(
            'MITHAI mobile lookup:',
            error
          );

          mobileError.textContent =
            authError(error);

        } finally {

          if (request === version) {

            checking = false;

            spinner(nextButton, false, 'Next');
          }
        }
      }
    );

    /* ==========================================
       NAME FORM SUBMIT
    ========================================== */

    nameForm.addEventListener(
      'submit',
      async event => {

        event.preventDefault();
        if (checking) return;

        const entered =
          nameInput.value
            .trim()
            .replace(/\s+/g, ' ');

        if (entered.length < 2) {

          nameError.textContent =
            'Please enter your name';

          return;
        }

        name = entered;

        nameError.textContent = '';

        otpMobile.textContent =
          '+91 ' + mobile;

        otpInput.value = '';

        checking = true;
        const request = ++version;
        const button = nameForm.querySelector('button[type="submit"]');
        const label = button?.textContent || 'Next';
        spinner(button, true, label);
        try { if (await sendOtp(mobile, request)) showStep('otp'); }
        catch (error) { if (request === version) nameError.textContent = authError(error); }
        finally { if (request === version) checking = false; spinner(button, false, label); }
      }
    );

    /* ==========================================
       OTP VERIFY + LOGIN
    ========================================== */

    otpForm.addEventListener(
      'submit',
      async event => {

        event.preventDefault();

        if (verifying) return;

        if (!/^\d{6}$/.test(otpInput.value.trim())) {

          otpError.textContent =
            'Incorrect OTP. Please try again.';

          return;
        }

        if (!mobile || !name || (!confirmation && verifiedPhone !== mobile)) {

          otpError.textContent =
            'Please restart login.';

          return;
        }

        verifying = true;

        const request = ++version;

        otpError.textContent = '';

        spinner(verifyButton, true, 'Verify');

        try {
          const number = mobile;
          if (verifiedPhone !== number) {
            const pending = confirmation;
            const code = otpInput.value.trim();
            const task = authQueue.catch(() => {}).then(async () => {
              if (request !== version) return;
              const result = await pending.confirm(code);
              if (request !== version || result.user.phoneNumber !== '+91' + number) {
                await auth.signOut();
                return;
              }
              verifiedPhone = number;
            });
            authQueue = task;
            await task;
          }
          if (request !== version) return;
          if (verifiedPhone !== number || auth.currentUser?.phoneNumber !== '+91' + number) throw new Error('Phone verification failed');

          const {
            data: profiles,
            error: checkError
          } = await db()
            .from('mithai_profiles')
            .select('mobile_number')
            .eq('mobile_number', mobile)
            .limit(1);

          if (checkError) throw checkError;

          if (request !== version) return;

          if (!profiles?.length) {
            localStorage.setItem('foodnati_referral_required_' + auth.currentUser.uid, '1');

            const {
              error: insertError
            } = await db()
              .from('mithai_profiles')
              .insert({
                mobile_number: mobile,
                name
              });

            if (insertError) {
              throw insertError;
            }
          }

          if (request !== version) return;

          const referralUid = auth.currentUser.uid;
          const referralDoneKey = "foodnati_referral_claim_success_v3_" + referralUid;
          if (localStorage.getItem(referralDoneKey) !== "1") {
            if (verifier) { try { verifier.clear(); } catch (_) {} verifier = null; }
            document.getElementById("foodnatiRecaptcha")?.remove();
            const referralCode = await askReferralCode();
            if (request !== version) return;
            if (referralCode) {
              localStorage.removeItem('foodnati_pending_referral_' + auth.currentUser.uid);
            }
          }

          localStorage.removeItem("foodnati_referral_required_" + referralUid);

          const session = {
            name,
            mobile_number: mobile,
            uid: auth.currentUser.uid,
            loggedInAt: new Date().toISOString()
          };

          logoutPending = false;
          localStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
          );
          localStorage.removeItem('foodnati_referral_required_' + session.uid);

          
const fromCheckout =
  window.foodnatiLoginFromCheckout === true;

window.foodnatiLoginFromCheckout = false;

closeLogin();

window.dispatchEvent(
  new CustomEvent(
    "mithaiDemoLoginSuccess",
    { detail: session }
  )
);

if (!fromCheckout) {
  // Normal login → Profile
  openProfile();
}

// Checkout login → stay on Checkout.
// User can slide again to place the order.


        } catch (error) {

          if (request !== version) return;

          console.error(
            'MITHAI profile save:',
            error
          );

          otpError.textContent =
            String(error?.code || '').includes('invalid-verification-code') ? 'Incorrect OTP. Please try again.' : 'Unable to verify or save login. Please try again.';

        } finally {

          if (request === version || !overlay.classList.contains('is-open')) {

            verifying = false;

            spinner(
              verifyButton,
              false,
              'Verify'
            );
          }
        }
      }
    );

    /* Edge swipe back: login and profile only. */
    let edgeSwipe = null;
    function swipePage() {
      if (document.querySelector('iframe[src*="/recaptcha/"][src*="bframe"]') && checking) return null;
      if (overlay.classList.contains('is-open')) return overlay;
      if (profilePage.classList.contains('is-open')) return profilePage;
      return null;
    }
    document.addEventListener('touchstart', event => {
      edgeSwipe = null;
      if (event.touches.length !== 1) return;
      profilePage = document.getElementById('mithaiProfilePage') || profilePage;
      const page = swipePage();
      const t = event.touches[0];
      if (!page || !page.contains(event.target)) return;
      if (event.target.closest?.('input, textarea, select, [contenteditable=true]')) return;
      const width = document.documentElement.clientWidth;
      const direction = t.clientX <= 24 ? 1 : t.clientX >= width - 24 ? -1 : 0;
      if (!direction) return;
      edgeSwipe = {page, direction, x:t.clientX, y:t.clientY, id:t.identifier, step};
    }, {passive:true});
    document.addEventListener('touchmove', event => {
      if (!edgeSwipe) return;
      const t = event.touches[0];
      if (event.touches.length !== 1 || t.identifier !== edgeSwipe.id ||
          Math.abs(t.clientY-edgeSwipe.y) > 45) edgeSwipe = null;
    }, {passive:true});
    document.addEventListener('touchcancel', () => { edgeSwipe = null; }, {passive:true});
    document.addEventListener('touchend', event => {
      const g = edgeSwipe;
      edgeSwipe = null;
      if (!g || event.touches.length || swipePage() !== g.page || step !== g.step) return;
      const t = Array.from(event.changedTouches).find(t => t.identifier === g.id);
      if (!t) return;
      const dx = (t.clientX-g.x)*g.direction;
      const dy = Math.abs(t.clientY-g.y);
      if (dx < 75 || dy > 45 || dx < dy*2) return;
      const hit = document.elementFromPoint(t.clientX,t.clientY);
      if (!hit || !g.page.contains(hit)) return;
      if (event.cancelable) event.preventDefault();
      if (g.page === overlay) loginBack();
      else closeProfile();
    }, {passive:false});

    /* ==========================================
       ESCAPE KEY
    ========================================== */

    document.addEventListener(
      'keydown',
      event => {

        if (event.key !== 'Escape') return;

        if (overlay.classList.contains('is-open')) {

          loginBack();

        } else if (
          profilePage.classList.contains('is-open')
        ) {

          closeProfile();

        }
      }
    );

    /* ==========================================
       RESTORE EXISTING SESSION
       Do not automatically open Profile.
       Menu click → Direct Profile.
    ========================================== */

    readyAuth().then(() => {
      const savedUser = getUser();
      if (savedUser) {
        updateProfile(savedUser);
        window.dispatchEvent(new CustomEvent('mithaiDemoLoginSuccess', {detail:savedUser}));
      } else if (authRestored && !auth.currentUser) localStorage.removeItem(SESSION_KEY);
    }).catch(console.error);
  }

  /* ==========================================
     DOM READY
  ========================================== */

  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      init,
      { once: true }
    );

  } else {

    init();
  }

})();

/* Login-only iOS visual viewport isolation. */
(function () {
  function install() {
    const overlay = document.getElementById('mithaiLoginOverlay');
    if (!overlay || overlay.dataset.keyboardInstalled) return;
    overlay.dataset.keyboardInstalled = '1';
    const root = document.documentElement;
    const vv = window.visualViewport;
    const style = document.createElement('style');
    style.textContent = `
      html.fn-login-active, html.fn-login-active body {
        background:#fff!important; height:100%!important; min-height:0!important;
        padding:0!important; margin:0!important; overflow:hidden!important;
        overscroll-behavior:none;
      }
      html.fn-login-active body {position:relative!important;}
      html.fn-login-active body > :not(#mithaiLoginOverlay):not(#fnSignupReferral):not(#foodnatiRecaptcha):not(#fnSignupReferral):not(iframe):not([class*="recaptcha"]):not(script):not(style) {visibility:hidden!important;}
      html.fn-login-active body::after {content:none!important;}
      html.fn-login-active body #mithaiLoginOverlay.is-open {
        position:absolute!important; inset:auto 0 auto 0!important;
        top:var(--fn-login-top,0px)!important;
        height:var(--fn-login-height,100vh)!important;
        width:100%!important; background:#fff!important;
        overflow:hidden!important; visibility:visible!important;
        transition:height 180ms cubic-bezier(.22,.61,.36,1);
        z-index:2147483645!important;
      }
      body.mithai-login-open > div:has(iframe[src*="/recaptcha/"][src*="bframe"]),
      body.mithai-login-open > div:has(iframe[title*="recaptcha challenge" i]) {
        z-index:2147483647!important;
      }
      body.mithai-login-open #foodnatiRecaptcha {z-index:2147483646!important;}
      body:not(.mithai-login-open) > div:has(iframe[src*="/recaptcha/"][src*="bframe"]),
      body:not(.mithai-login-open) > div:has(iframe[title*="recaptcha challenge" i]) {
        display:none!important; pointer-events:none!important;
      }
      #mithaiLoginOverlay input {font-size:16px!important;}
      #mithaiLoginOverlay #mithaiOtpInput {font-size:23px!important;}
      #mithaiLoginOverlay .login-bottom-box {
        transition:padding-bottom 180ms cubic-bezier(.22,.61,.36,1);
      }
      @media (prefers-reduced-motion:reduce) {
        html.fn-login-active body #mithaiLoginOverlay.is-open,
        #mithaiLoginOverlay .login-bottom-box {transition:none!important;}
      }
      #mithaiLoginOverlay.fn-login-keyboard .login-bottom-box {
        max-height:100%; overflow-y:auto; overscroll-behavior:contain;
        padding-bottom:16px!important;
      }
      html.fn-login-active #mithaiLoginOverlay .login-image-area {
        visibility:visible!important;
        height:var(--fn-login-art-height,100vh)!important;
        bottom:auto!important;
        pointer-events:none;
      }
    `;
    document.head.appendChild(style);
    let frame=0, normalHeight=0, wasOpen=false, savedY=0;
    function update() {
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(() => {
        if(document.getElementById('fnSignupReferral'))return;
        const open=overlay.classList.contains('is-open');
        if (!open) {
          if(wasOpen){root.classList.remove('fn-login-active'); overlay.classList.remove('fn-login-keyboard'); overlay.style.removeProperty('--fn-login-height'); overlay.style.removeProperty('--fn-login-top'); overlay.style.removeProperty('--fn-login-art-height'); if(!root.classList.contains('fn-checkout-active')) window.scrollTo(0,savedY);}
          wasOpen=false; normalHeight=0; return;
        }
        if(!wasOpen){savedY=window.scrollY; normalHeight=Math.max(window.innerHeight,vv?.height||0); root.classList.add('fn-login-active'); wasOpen=true; window.scrollTo(0,0);}
        const height=vv?.height||window.innerHeight;
        normalHeight=Math.max(normalHeight,height);
        const keyboard=normalHeight-height>80;
        overlay.style.setProperty('--fn-login-height',height+'px');
        overlay.style.setProperty('--fn-login-art-height',normalHeight+'px');
        overlay.style.setProperty('--fn-login-top',Math.max(0,vv?.pageTop??window.scrollY)+'px');
        if(overlay.classList.contains('fn-login-keyboard')!==keyboard) overlay.classList.toggle('fn-login-keyboard',keyboard);
      });
    }
    new MutationObserver(update).observe(overlay,{attributes:true,attributeFilter:['class']});
    overlay.addEventListener('focusin',update); overlay.addEventListener('focusout',update);
    vv?.addEventListener('resize',update); vv?.addEventListener('scroll',update);
    window.addEventListener('resize',update); window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('orientationchange',()=>{normalHeight=0;update();});
    update();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

/* Android profile spacing only. */
if (/Android/i.test(navigator.userAgent)) {
  document.documentElement.classList.add("fn-android-profile");
}
