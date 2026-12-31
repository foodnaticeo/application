(function(){
'use strict';
if(document.getElementById('mithaiAppSettings'))return;
const style=document.createElement('style');style.textContent=`
#mithaiAppSettings{position:fixed;inset:0;height:100vh;height:100dvh;background:#fff;z-index:2147483000;display:none;flex-direction:column;font-family:Inter,Arial,sans-serif;color:#282828;touch-action:pan-y;overflow:hidden}
#mithaiAppSettings{display:flex;visibility:hidden;pointer-events:none;transform:translateX(100%);transition:transform .32s cubic-bezier(.22,1,.36,1),visibility 0s linear .32s}
#mithaiAppSettings.is-open{visibility:visible;pointer-events:auto;transform:translateX(0);transition:transform .32s cubic-bezier(.22,1,.36,1),visibility 0s}
@media(prefers-reduced-motion:reduce){#mithaiAppSettings,#mithaiAppSettings.is-open{transition:none}}#mithaiAppSettings *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.fn-settings-header{display:flex;align-items:center;gap:16px;padding:calc(56px + env(safe-area-inset-top,0px)) 18px 18px;border-bottom:1px solid #eee;flex-shrink:0}.is-android .fn-settings-header{padding-top:27px}.is-android .fn-settings-header #mithaiSettingsBack,.is-android .fn-settings-header h2{transform:translateY(4px)}
#mithaiSettingsBack{width:32px;height:32px;background:none;border:0;font-size:19px;color:#282828}.fn-settings-header h2{font-size:clamp(16px,4.6vw,19px);margin:0;font-weight:600}
.fn-settings-content{padding:12px 20px 30px;overflow:auto;flex:1}.fn-settings-item{width:100%;min-height:64px;display:flex;align-items:center;gap:13px;padding:18px 2px;background:#fff;border:0;border-bottom:1px solid #eee;font:500 clamp(13px,3.8vw,15px) Inter,Arial,sans-serif;color:#282828;text-align:left}.fn-settings-item span{flex:1}.fn-settings-item i:last-child{font-size:12px;color:#999}#mithaiDeleteAccountBtn{color:#e53935;margin-top:20px;border:0}
#fnPrivacyPage .fnPrivacySidebar,#fnTermsPage .fnTermsSidebar,#fnPrivacyPage .fnPrivacyContent,#fnTermsPage .fnTermsContent,#mithaiAppSettings main{scrollbar-width:none;-ms-overflow-style:none}
#fnPrivacyPage .fnPrivacySidebar::-webkit-scrollbar,#fnTermsPage .fnTermsSidebar::-webkit-scrollbar,#fnPrivacyPage .fnPrivacyContent::-webkit-scrollbar,#fnTermsPage .fnTermsContent::-webkit-scrollbar,#mithaiAppSettings main::-webkit-scrollbar{display:none;width:0;height:0}
#fnSettingsLogout:not([hidden]){animation:fnSettingsBackdrop .28s ease-out both}
#fnSettingsLogout:not([hidden]) .fn-logout-panel{animation:fnSettingsSheetUp .32s cubic-bezier(.22,1,.36,1) both}
@keyframes fnSettingsBackdrop{from{background-color:transparent}to{background-color:#0007}}
@keyframes fnSettingsSheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){#fnSettingsLogout:not([hidden]),#fnSettingsLogout:not([hidden]) .fn-logout-panel{animation:none}}
#fnSettingsLogout[hidden],#fnSettingsLogout [hidden]{display:none!important}#fnSettingsLogout{position:fixed;inset:0;z-index:2147483200;background:#0007;display:flex;align-items:flex-end;font-family:Inter,Arial,sans-serif}#fnSettingsLogout *{box-sizing:border-box}.fn-logout-panel{background:white;width:100%;padding:18px 18px calc(30px + env(safe-area-inset-bottom,0px));border-radius:24px 24px 0 0;text-align:center}.fn-logout-panel h2{font-size:18px;margin:12px 0 24px}.fn-logout-track{height:56px;position:relative;background:#E82B65;border-radius:14px;color:white;display:grid;place-items:center;font-weight:600;touch-action:none;user-select:none}.fn-logout-thumb{position:absolute;left:5px;top:5px;width:46px;height:46px;border:0;border-radius:10px;background:white;color:#E82B65;touch-action:none;font-size:19px}.fn-settings-spin{width:26px;height:26px;border:3px solid #f7c6d6;border-top-color:#E82B65;border-right-color:#E82B65;border-radius:50%;animation:fnSettingsSpin .32s linear infinite;margin:24px auto}@keyframes fnSettingsSpin{to{transform:rotate(360deg)}}.fn-logout-error{font-size:12px;color:#b91c1c}
`;document.head.append(style);
const page=document.createElement('section');page.id='mithaiAppSettings';page.innerHTML=`<header class="fn-settings-header"><button id="mithaiSettingsBack" aria-label="Back" type="button"><i class="fa-solid fa-arrow-left"></i></button><h2>App Settings</h2></header><main class="fn-settings-content"><button id="mithaiPrivacyPolicyBtn" class="fn-settings-item"><i class="fa-solid fa-shield-halved"></i><span>Privacy Policy</span><i class="fa-solid fa-chevron-right"></i></button><button id="mithaiTermsConditionsBtn" class="fn-settings-item"><i class="fa-regular fa-file-lines"></i><span>Terms &amp; Conditions</span><i class="fa-solid fa-chevron-right"></i></button><button id="mithaiDeleteAccountBtn" class="fn-settings-item"><i class="fa-solid fa-trash-can"></i></i><span>Delete</span><i class="fa-solid fa-chevron-right"></i></button></main>`;document.body.append(page);
function detect(){page.classList.toggle('is-android',String(window.foodnatiPlatform||'').toLowerCase()==='android'||/android/i.test(navigator.userAgent));}
function open(){detect();page.classList.add('is-open');page.inert=false;page.setAttribute('aria-hidden','false');page.querySelector('main').scrollTop=0;}
function close(){window.closeMithaiPrivacyPolicy?.();window.closeMithaiTermsConditions?.();page.classList.remove('is-open');page.inert=true;page.setAttribute('aria-hidden','true');}
window.openMithaiSettings=open;window.closeMithaiSettings=close;window.addEventListener('foodnatiDeviceStatus',detect);document.addEventListener('click',e=>{if(e.target.closest?.('#mithaiAppSettingsBtn'))open();});page.querySelector('#mithaiSettingsBack').onclick=close;page.querySelector('#mithaiPrivacyPolicyBtn').onclick=()=>window.openMithaiPrivacyPolicy();page.querySelector('#mithaiTermsConditionsBtn').onclick=()=>window.openMithaiTermsConditions();
let start;page.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});page.addEventListener('touchcancel',()=>start=null);page.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.5)close();},{passive:true});for(const n of ['touchstart','touchmove','touchend','touchcancel','wheel'])page.addEventListener(n,e=>e.stopPropagation(),{passive:true});
const sheet=document.createElement('div');sheet.id='fnSettingsLogout';sheet.hidden=true;sheet.innerHTML=`<section class="fn-logout-panel" role="dialog" aria-modal="true" aria-label="Confirm logout"><h2>Are you sure you want<br>to Delete?</h2><div class="fn-logout-track"><span>Slide to Delete</span><button class="fn-logout-thumb" aria-label="Confirm logout"><i class="fa-solid fa-arrow-right"></i></button></div><div class="fn-settings-spin" role="status" aria-label="Loading" hidden></div><p class="fn-logout-error" role="alert" hidden></p></section>`;document.body.append(sheet);
const track=sheet.querySelector('.fn-logout-track'),thumb=sheet.querySelector('button'),spin=sheet.querySelector('.fn-settings-spin'),err=sheet.querySelector('.fn-logout-error');let busy=false,drag=null;function reset(){thumb.style.transform='';drag=null;}function dismiss(){if(busy)return;sheet.hidden=true;page.inert=false;reset();}page.querySelector('#mithaiDeleteAccountBtn').onclick=()=>{sheet.hidden=false;page.inert=true;err.hidden=true;reset();};sheet.onclick=e=>{if(e.target===sheet)dismiss();};
async function confirm(){if(busy)return;busy=true;track.hidden=true;spin.hidden=false;err.hidden=true;try{if(typeof window.mithaiLogout!=='function')throw Error();await window.mithaiLogout();if(window.mithaiGetLoggedInUser?.())throw Error();sheet.hidden=true;close();}catch{err.textContent='Unable to log out. Please try again.';err.hidden=false;}finally{busy=false;track.hidden=false;spin.hidden=true;reset();}}
const max=()=>Math.max(1,track.clientWidth-thumb.offsetWidth-10);thumb.onpointerdown=e=>{if(busy||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,pos:0};thumb.setPointerCapture(e.pointerId);};thumb.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;drag.pos=Math.min(max(),Math.max(0,e.clientX-drag.x));thumb.style.transform=`translateX(${drag.pos}px)`;};thumb.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const done=drag.pos>=max()*.9;reset();if(done)confirm();};thumb.onpointercancel=reset;thumb.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();confirm();}};window.addEventListener('mithaiLogoutSuccess',()=>{sheet.hidden=true;close();});
})();

(function () {
  'use strict';
  let page, opened = false, bodyOverflow, rootOverflow;
  const sections = [
    ['I. Introduction and scope', 'Foodnati is operated by Cezonal Solutions Pvt Ltd. This policy describes how we handle personal information when you use the Foodnati application and its restaurant food ordering and delivery services.'],
    ['II. Information we collect', 'We collect information you provide, including your name, mobile number, delivery address and order details. We may also process device notification tokens and technical information necessary to operate and secure the service.'],
    ['III. Mobile number and OTP verification', 'Your mobile number is used for registration, login and account verification. One-time passwords (OTPs) help verify your identity. Never share your OTP with anyone. Foodnati does not charge for registration or OTP verification.'],
    ['IV. Location information', 'With your permission, we use your location to identify your delivery area, check service availability and facilitate delivery. You may manage location permissions through your device settings or select an address manually.'],
    ['V. How we use information', 'We use information to manage your account, process orders, coordinate deliveries, provide order updates, respond to support requests and maintain service security.'],
    ['VI. Information sharing', 'We may share information necessary to fulfil orders with restaurants, delivery partners and relevant service providers, including authentication, mapping, hosting and notification providers. Information may also be disclosed where required by applicable law.'],
    ['VII. Payments and charges', 'Applicable product prices, delivery fees and other order charges are displayed before order confirmation. We do not ask you to share your UPI PIN, card PIN or banking OTP with Foodnati staff. Payment providers may process payment information under their own privacy policies.'],
    ['VIII. Local storage and notifications', 'The application may use local storage to remember your selected address, account session, cart and preferences. Device notification tokens may be used to send order updates. You can manage notification permissions in your device settings.'],
    ['IX. Data retention and security', 'We seek to retain personal information only as necessary for service delivery, security and applicable legal obligations. We take reasonable measures to protect information against unauthorized access, loss and misuse.'],
    ['X. Your privacy rights and account deletion', 'You may request access to or correction of your personal information and request account deletion through support channels. Certain records may need to be retained for legal, accounting or dispute-resolution purposes.'],
    ['XI. Changes to this policy', 'We may update this policy to reflect changes to our services, practices or legal requirements. The updated policy will be made available through the application.'],
    ['XII. Account accuracy', 'Please keep your name, mobile number and delivery address accurate. If your number changes, contact support for assistance with your account.'],
    ['XIII. Delivery instructions', 'Delivery instructions and address details are used to help fulfil your order. Avoid including unnecessary sensitive information in delivery notes.'],
    ['XIV. Customer support', 'When you contact support, information about your enquiry and relevant orders may be processed to investigate and resolve your request.'],
    ['XV. Device permissions', 'Location and notification permissions can be managed through your device settings. Disabling a permission may limit related features.'],
    ['XVI. Consent and choices', 'Where consent is required, you may withdraw it through available settings or by contacting support. This may affect features that depend on the information concerned.'],
    ['XVII. Service providers', 'Authentication, mapping, hosting and payment services may process information needed to provide their respective functions. Their handling of information may also be governed by their own policies.'],
    ['XVIII. Order records', 'Order details may be used to provide receipts, resolve delivery issues, administer refunds where applicable and meet recordkeeping obligations.'],
    ['XIX. Account protection', 'Keep your device and account secure. Do not disclose OTPs or payment credentials. Contact support if you suspect unauthorized account activity.'],
    ['XX. Privacy requests', 'Contact support to request correction, access or deletion of personal information, subject to applicable law. We may need to verify your identity before acting on a request.'],
    ['XXI. Contact us', 'For questions about this policy or your personal information, contact Foodnati at the details below.']
  ];
  function init() {
    if (page) return;
    if (!document.getElementById('fnPrivacyFredoka')) {
      const font = document.createElement('link'); font.id='fnPrivacyFredoka'; font.rel='stylesheet'; font.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap'; document.head.appendChild(font);
    }
    const style=document.createElement('style'); style.id='fnPrivacyStyles'; style.textContent=`
      #fnPrivacyPage{position:fixed;inset:0;width:100%;height:100dvh;z-index:2147483100;background:#fff;color:#25252b;display:flex;flex-direction:column;font-family:'Plus Jakarta Sans',sans-serif;overflow:hidden;visibility:hidden;transform:translateX(100%);transition:transform .28s ease,visibility .28s;overscroll-behavior:none}
      #fnPrivacyPage.fnPrivacyOpen{visibility:visible;transform:translateX(0)}
      #fnPrivacyPage *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      .fnPrivacyHeader{flex-shrink:0;display:flex;align-items:center;gap:14px;padding:calc(56px + env(safe-area-inset-top,0px)) 16px 16px;border-bottom:1px solid #eee;background:#fff}
      .fnPrivacyBack{width:30px;height:32px;padding:0;border:0;background:transparent;color:#141419;font-size:19px;cursor:pointer}
      .fnPrivacyTitle{font-size:16px;font-weight:600;margin:0}
      ${/Android/i.test(navigator.userAgent) || String(window.foodnatiPlatform||'').toLowerCase()==='android' ? `#fnPrivacyPage .fnPrivacyHeader{padding-top:27px}#fnPrivacyPage .fnPrivacyBack,#fnPrivacyPage .fnPrivacyTitle{transform:translateY(4px)}` : ''}
      .fnPrivacyLayout{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);flex:1;min-height:0;overflow:hidden}.fnPrivacySidebar{overflow-y:auto;overscroll-behavior:contain;border-right:1px solid #e5e5e5;padding:8px 0 24px;min-width:0}.fnPrivacyNav{display:block;width:100%;border:0;border-left:3px solid transparent;background:white;color:#666;text-align:left;font:500 11px/1.55 'Plus Jakarta Sans',sans-serif;padding:10px 8px;overflow-wrap:anywhere;cursor:pointer}.fnPrivacyNav[aria-current=true]{border-left-color:#E82B65;color:#E82B65;background:#fff0f5;font-weight:700}.fnPrivacyContact{font-size:13px;line-height:1.8;overflow-wrap:anywhere}.fnPrivacyContact a{color:#E82B65;text-decoration:none}.fnPrivacyContent{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 12px calc(32px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}
      .fnPrivacyBrand{font-family:'Fredoka',sans-serif;font-size:30px;font-weight:700;line-height:1.2;color:#E82B65;margin:16px 16px 18px;text-align:left;flex-shrink:0}
      .fnPrivacySection{margin:0 0 26px}.fnPrivacySection h2{font-size:15px;font-weight:800;line-height:1.5;margin:0 0 10px;color:#202124}.fnPrivacySection p{font-size:13px;font-weight:400;line-height:1.75;margin:0;color:#353535;overflow-wrap:anywhere}
      @media(min-width:700px){.fnPrivacyContent{padding-left:32px;padding-right:32px}.fnPrivacySection h2{font-size:21px}.fnPrivacySection p{font-size:16px}}
      @media(prefers-reduced-motion:reduce){#fnPrivacyPage{transition:none}}
    `;document.head.appendChild(style);
    page=document.createElement('section');page.id='fnPrivacyPage';page.inert=true;page.setAttribute('aria-hidden','true');
    page.innerHTML=`<header class="fnPrivacyHeader"><button type="button" class="fnPrivacyBack" aria-label="Back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button><h1 class="fnPrivacyTitle">Privacy Policy</h1></header><div class="fnPrivacyBrand">Foodnati</div><div class="fnPrivacyLayout"><nav class="fnPrivacySidebar" aria-label="Policy sections"></nav><main class="fnPrivacyContent"></main></div>`;
    const content=page.querySelector('.fnPrivacyContent');
    const sidebar=page.querySelector('.fnPrivacySidebar');
    const nodes=[], buttons=[];
    function activate(index){buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));const button=buttons[index];if(button){const top=button.offsetTop-sidebar.offsetTop;if(top<sidebar.scrollTop||top+button.offsetHeight>sidebar.scrollTop+sidebar.clientHeight)sidebar.scrollTop=Math.max(0,top-40);}}
    for(const [title,body] of sections){
      const index=nodes.length, section=document.createElement('section');section.className='fnPrivacySection';
      const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;section.append(h,p);content.append(section);nodes.push(section);
      const button=document.createElement('button');button.type='button';button.className='fnPrivacyNav';button.textContent=title;sidebar.append(button);buttons.push(button);
      button.addEventListener('click',()=>{content.scrollTo({top:section.getBoundingClientRect().top-content.getBoundingClientRect().top+content.scrollTop-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});activate(index);});
    }
    const contact=document.createElement('div');contact.className='fnPrivacyContact';contact.innerHTML='<p><strong>Foodnati · Cezonal Solutions Pvt Ltd</strong><br><a href="mailto:hr@cezonalsolutions.com">hr@cezonalsolutions.com</a><br>2nd Floor, Opposite VMAX,<br>Tanuku, West Godavari,<br>Andhra Pradesh, India </p>';nodes[nodes.length-1].append(contact);
    content.addEventListener('scroll',()=>{let index=0;const top=content.getBoundingClientRect().top+30;nodes.forEach((node,i)=>{if(node.getBoundingClientRect().top<=top)index=i;});if(content.scrollHeight-content.scrollTop-content.clientHeight<3)index=nodes.length-1;activate(index);},{passive:true});
    activate(0);
    document.body.appendChild(page);page.querySelector('.fnPrivacyBack').addEventListener('click',close);
    let start=null;
    page.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
    page.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    page.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;const back=Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.5;start=null;if(back)close();},{passive:true});
    for(const event of ['touchstart','touchmove','touchend','touchcancel','wheel'])page.addEventListener(event,e=>e.stopPropagation(),{passive:true});
  }
  function open(){if(!page)init();if(opened)return;opened=true;bodyOverflow=document.body.style.overflow;rootOverflow=document.documentElement.style.overflow;document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';const settings=document.getElementById('mithaiAppSettings');if(settings){settings.inert=true;settings.setAttribute('aria-hidden','true');}page.inert=false;page.setAttribute('aria-hidden','false');page.classList.add('fnPrivacyOpen');page.querySelector('.fnPrivacyContent').scrollTop=0;page.querySelector('.fnPrivacySidebar').scrollTop=0;page.querySelectorAll('.fnPrivacyNav').forEach((b,i)=>b.setAttribute('aria-current',String(i===0)));}
  function close(){if(!opened)return;opened=false;page.inert=true;page.setAttribute('aria-hidden','true');page.classList.remove('fnPrivacyOpen');document.body.style.overflow=bodyOverflow;document.documentElement.style.overflow=rootOverflow;const settings=document.getElementById('mithaiAppSettings');if(settings?.classList.contains('is-open')){settings.inert=false;settings.setAttribute('aria-hidden','false');}}
  window.openMithaiPrivacyPolicy=open;window.closeMithaiPrivacyPolicy=close;
  window.addEventListener('mithaiLogoutSuccess',()=>{if(opened){close();if(typeof window.closeMithaiSettings==='function')window.closeMithaiSettings(false);}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

(function () {
  'use strict';
  let page, opened = false, bodyOverflow, rootOverflow;
  const sections = [
    [
        "I. Introduction and scope",
        "These terms govern use of Foodnati, a restaurant food ordering and delivery service operated by Cezonal Solutions Pvt Ltd. By placing an order you agree to the applicable order terms, subject to your statutory consumer rights."
    ],
    [
        "II. Account registration",
        "Provide accurate name, mobile number and delivery information. Keep your account secure and never share your OTP. Contact support if you suspect unauthorized access."
    ],
    [
        "III. Service availability",
        "Delivery depends on the selected address, restaurant operating hours, menu availability and delivery capacity. Availability may change before an order is confirmed."
    ],
    [
        "IV. Menu information",
        "Menu images are illustrative. Ingredients, portions and availability may vary. Contact the restaurant or support about dietary requirements and allergens before ordering."
    ],
    [
        "V. Food preparation",
        "Restaurants prepare food according to their menu and accepted order. Special instructions are subject to restaurant acceptance."
    ],
    [
        "VI. Menu availability and substitutions",
        "If a menu item is unavailable, we may contact you to agree on a replacement or remove the item and adjust the amount payable or refund the amount paid for it. Substitutions require customer agreement."
    ],
    [
        "VII. Pricing and charges",
        "Applicable menu prices, taxes, delivery fees, packaging fees and other charges are displayed before order confirmation, where applicable."
    ],
    [
        "VIII. Order confirmation",
        "An order is subject to availability and acceptance. Review your cart, address, quantities and payment details before confirming. Contact support promptly if you notice an error."
    ],
    [
        "IX. Payment",
        "Use the payment methods offered at checkout. For online payments, confirmation depends on successful payment verification. Never disclose banking PINs or payment OTPs to delivery or support staff."
    ],
    [
        "X. Delivery estimates",
        "Delivery times are estimates and may vary due to traffic, weather, availability or operational conditions. We aim to communicate material delays and provide appropriate remedies where required."
    ],
    [
        "XI. Delivery address",
        "Provide a complete and accessible address and a reachable mobile number. Inform support promptly if delivery instructions change. Address changes after dispatch may not be possible."
    ],
    [
        "XII. Receiving orders",
        "Check the delivered items and quantities where reasonably possible. Keep the order reference and relevant packaging if you need to report a problem. Acceptance of delivery does not waive rights concerning hidden defects."
    ],
    [
        "XIII. Cancellation Policy",
        "Customers may cancel before the restaurant accepts the order, where the cancellation option is available. Once the restaurant accepts an order, customers cannot cancel it through the app. Contact support for exceptional circumstances. If the restaurant or Foodnati cannot fulfil the order, eligible amounts paid will be refunded. This policy does not limit statutory consumer rights."
    ],
    [
        "XIV. Refund eligibility",
        "Eligible claims include unsafe, spoiled, incorrect or missing food items and undelivered orders. Change-of-mind returns are generally not accepted for correctly delivered prepared food, subject to applicable law."
    ],
    [
        "XV. Damaged or unsafe products",
        "Do not consume food that appears unsafe, contaminated, expired or damaged in a way that affects safety. Contact support with your order details. An appropriate refund or replacement will be provided for eligible claims."
    ],
    [
        "XVI. Incorrect or missing items",
        "If delivered food differs from the agreed order or an item is missing, contact support. Eligible claims may be resolved through a refund or agreed replacement."
    ],
    [
        "XVII. Reporting a refund request",
        "Contact hr@cezonalsolutions.com with your order reference and a description of the issue. Photographs of the food or packaging may help us investigate where reasonably available. Report issues promptly; this does not shorten any statutory claim period."
    ],
    [
        "XVIII. Refund assessment and amount",
        "We assess the reported issue against order records and available evidence. For an eligible affected item, the refund generally reflects the amount actually paid for that item, with any additional amounts required by law. We will communicate the outcome and available remedy."
    ],
    [
        "XIX. Refund method and timing",
        "For eligible online payments, refunds may be issued to the original payment method where possible. For cash orders, support will arrange an appropriate refund method. Processing time depends on verification and the payment provider; support will communicate the applicable timeline. No fixed processing period is promised here."
    ],
    [
        "XX. Prepared food",
        "Consume or store prepared food safely according to applicable instructions. Change-of-mind returns may be restricted, without limiting remedies for unsafe or incorrect food."
    ],
    [
        "XXI. Offers and discounts",
        "Offers are subject to their displayed eligibility conditions, availability and validity. Refund calculations account for the amount paid and applicable legal requirements. Review the final bill before ordering."
    ],
    [
        "XXII. Acceptable use",
        "Do not misuse the application, interfere with its operation, submit fraudulent claims or access another person’ account without authorization. Legitimate complaints and consumer rights remain protected."
    ],
    [
        "XXIII. Privacy",
        "Personal information is handled as described in the Foodnati Privacy Policy available in App Settings."
    ],
    [
        "XXIV. Consumer rights and complaints",
        "These terms do not exclude rights or remedies available under applicable Indian consumer protection, food safety or other laws. You may contact support for assistance and pursue available statutory grievance mechanisms."
    ],
    [
        "XXV. Changes to terms",
        "We may update these terms to reflect changes in services or legal requirements. Changes will be made available in the application and will not retrospectively remove rights arising from existing orders."
    ],
    [
        "XXVI. Contact us",
        "For order issues, refunds, complaints or questions about these terms, contact Foodnati using the details below."
    ]
];
  function init() {
    if (page) return;
    if (!document.getElementById('fnTermsFredoka')) {
      const font = document.createElement('link'); font.id='fnTermsFredoka'; font.rel='stylesheet'; font.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap'; document.head.appendChild(font);
    }
    const style=document.createElement('style'); style.id='fnTermsStyles'; style.textContent=`
      #fnTermsPage{position:fixed;inset:0;width:100%;height:100dvh;z-index:2147483100;background:#fff;color:#25252b;display:flex;flex-direction:column;font-family:'Plus Jakarta Sans',sans-serif;overflow:hidden;visibility:hidden;transform:translateX(100%);transition:transform .28s ease,visibility .28s;overscroll-behavior:none}
      #fnTermsPage.fnTermsOpen{visibility:visible;transform:translateX(0)}
      #fnTermsPage *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      .fnTermsHeader{flex-shrink:0;display:flex;align-items:center;gap:14px;padding:calc(56px + env(safe-area-inset-top,0px)) 16px 16px;border-bottom:1px solid #eee;background:#fff}
      .fnTermsBack{width:30px;height:32px;padding:0;border:0;background:transparent;color:#141419;font-size:19px;cursor:pointer}
      .fnTermsTitle{font-size:16px;font-weight:600;margin:0}
      ${/Android/i.test(navigator.userAgent) || String(window.foodnatiPlatform||'').toLowerCase()==='android' ? `#fnTermsPage .fnTermsHeader{padding-top:27px}#fnTermsPage .fnTermsBack,#fnTermsPage .fnTermsTitle{transform:translateY(4px)}` : ''}
      .fnTermsLayout{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);flex:1;min-height:0;overflow:hidden}.fnTermsSidebar{overflow-y:auto;overscroll-behavior:contain;border-right:1px solid #e5e5e5;padding:8px 0 24px;min-width:0}.fnTermsNav{display:block;width:100%;border:0;border-left:3px solid transparent;background:white;color:#666;text-align:left;font:500 11px/1.55 'Plus Jakarta Sans',sans-serif;padding:10px 8px;overflow-wrap:anywhere;cursor:pointer}.fnTermsNav[aria-current=true]{border-left-color:#E82B65;color:#E82B65;background:#fff0f5;font-weight:700}.fnTermsContact{font-size:13px;line-height:1.8;overflow-wrap:anywhere}.fnTermsContact a{color:#E82B65;text-decoration:none}.fnTermsContent{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 12px calc(32px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}
      .fnTermsBrand{font-family:'Fredoka',sans-serif;font-size:30px;font-weight:700;line-height:1.2;color:#E82B65;margin:16px 16px 18px;text-align:left;flex-shrink:0}
      .fnTermsSection{margin:0 0 26px}.fnTermsSection h2{font-size:15px;font-weight:800;line-height:1.5;margin:0 0 10px;color:#202124}.fnTermsSection p{font-size:13px;font-weight:400;line-height:1.75;margin:0;color:#353535;overflow-wrap:anywhere}
      @media(min-width:700px){.fnTermsContent{padding-left:32px;padding-right:32px}.fnTermsSection h2{font-size:21px}.fnTermsSection p{font-size:16px}}
      @media(prefers-reduced-motion:reduce){#fnTermsPage{transition:none}}
    `;document.head.appendChild(style);
    page=document.createElement('section');page.id='fnTermsPage';page.inert=true;page.setAttribute('aria-hidden','true');
    page.innerHTML=`<header class="fnTermsHeader"><button type="button" class="fnTermsBack" aria-label="Back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button><h1 class="fnTermsTitle">Terms &amp; Conditions</h1></header><div class="fnTermsBrand">Foodnati</div><div class="fnTermsLayout"><nav class="fnTermsSidebar" aria-label="Policy sections"></nav><main class="fnTermsContent"></main></div>`;
    const content=page.querySelector('.fnTermsContent');
    const sidebar=page.querySelector('.fnTermsSidebar');
    const nodes=[], buttons=[];
    function activate(index){buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));const button=buttons[index];if(button){const top=button.offsetTop-sidebar.offsetTop;if(top<sidebar.scrollTop||top+button.offsetHeight>sidebar.scrollTop+sidebar.clientHeight)sidebar.scrollTop=Math.max(0,top-40);}}
    for(const [title,body] of sections){
      const index=nodes.length, section=document.createElement('section');section.className='fnTermsSection';
      const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;section.append(h,p);content.append(section);nodes.push(section);
      const button=document.createElement('button');button.type='button';button.className='fnTermsNav';button.textContent=title;sidebar.append(button);buttons.push(button);
      button.addEventListener('click',()=>{content.scrollTo({top:section.getBoundingClientRect().top-content.getBoundingClientRect().top+content.scrollTop-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});activate(index);});
    }
    const contact=document.createElement('div');contact.className='fnTermsContact';contact.innerHTML='<p><strong>Foodnati · Cezonal Solutions Pvt Ltd</strong><br><a href="mailto:hr@cezonalsolutions.com">hr@cezonalsolutions.com</a><br>2nd Floor, Opposite VMAX,<br>Tanuku, West Godavari,<br>Andhra Pradesh, India </p>';nodes[nodes.length-1].append(contact);
    content.addEventListener('scroll',()=>{let index=0;const top=content.getBoundingClientRect().top+30;nodes.forEach((node,i)=>{if(node.getBoundingClientRect().top<=top)index=i;});if(content.scrollHeight-content.scrollTop-content.clientHeight<3)index=nodes.length-1;activate(index);},{passive:true});
    activate(0);
    document.body.appendChild(page);page.querySelector('.fnTermsBack').addEventListener('click',close);
    let start=null;
    page.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
    page.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    page.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;const back=Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.5;start=null;if(back)close();},{passive:true});
    for(const event of ['touchstart','touchmove','touchend','touchcancel','wheel'])page.addEventListener(event,e=>e.stopPropagation(),{passive:true});
  }
  function open(){if(!page)init();if(opened)return;opened=true;bodyOverflow=document.body.style.overflow;rootOverflow=document.documentElement.style.overflow;document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';const settings=document.getElementById('mithaiAppSettings');if(settings){settings.inert=true;settings.setAttribute('aria-hidden','true');}page.inert=false;page.setAttribute('aria-hidden','false');page.classList.add('fnTermsOpen');page.querySelector('.fnTermsContent').scrollTop=0;page.querySelector('.fnTermsSidebar').scrollTop=0;page.querySelectorAll('.fnTermsNav').forEach((b,i)=>b.setAttribute('aria-current',String(i===0)));}
  function close(){if(!opened)return;opened=false;page.inert=true;page.setAttribute('aria-hidden','true');page.classList.remove('fnTermsOpen');document.body.style.overflow=bodyOverflow;document.documentElement.style.overflow=rootOverflow;const settings=document.getElementById('mithaiAppSettings');if(settings?.classList.contains('is-open')){settings.inert=false;settings.setAttribute('aria-hidden','false');}}
  window.openMithaiTermsConditions=open;window.closeMithaiTermsConditions=close;
  window.addEventListener('mithaiLogoutSuccess',()=>{if(opened){close();if(typeof window.closeMithaiSettings==='function')window.closeMithaiSettings(false);}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
