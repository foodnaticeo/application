if (!window.foodnatiLoginPrivacyReady) {
window.foodnatiLoginPrivacyReady=true;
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
    if (!document.getElementById('fnLoginPrivacyFredoka')) {
      const font = document.createElement('link'); font.id='fnLoginPrivacyFredoka'; font.rel='stylesheet'; font.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap'; document.head.appendChild(font);
    }
    const style=document.createElement('style'); style.id='fnLoginPrivacyStyles'; style.textContent=`
      #fnLoginPrivacyPage{position:fixed;inset:0;width:100%;height:100dvh;z-index:2147483647;background:#fff;color:#25252b;display:flex;flex-direction:column;font-family:'Plus Jakarta Sans',sans-serif;overflow:hidden;visibility:hidden;transform:translateY(100%);transition:transform .28s ease,visibility .28s;overscroll-behavior:none}
      #fnLoginPrivacyPage.fnLoginPrivacyOpen{visibility:visible;transform:translateY(0)}
      #fnLoginPrivacyPage *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      .fnLoginPrivacyHeader{flex-shrink:0;display:flex;align-items:center;gap:14px;padding:${/Android/i.test(navigator.userAgent) ? "27px" : "calc(44px + env(safe-area-inset-top, 0px) + 12px)"} 16px 16px;border-bottom:1px solid #eee;background:#fff}
      .fnLoginPrivacyBack{width:30px;height:32px;padding:0;border:0;background:transparent;color:#141419;font-size:19px;cursor:pointer}
      .fnLoginPrivacyTitle{font-size:16px;font-weight:600;margin:0}
      ${/Android/i.test(navigator.userAgent) ? ` .fnLoginPrivacyBack,.fnLoginPrivacyTitle{transform:translateY(4px)!important} ` : ""}
      .fnLoginPrivacyLayout{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);flex:1;min-height:0;overflow:hidden}.fnLoginPrivacySidebar{overflow-y:auto;overscroll-behavior:contain;border-right:1px solid #e5e5e5;padding:8px 0 24px;min-width:0}.fnLoginPrivacyNav{display:block;width:100%;border:0;border-left:3px solid transparent;background:white;color:#666;text-align:left;font:500 11px/1.55 'Plus Jakarta Sans',sans-serif;padding:10px 8px;overflow-wrap:anywhere;cursor:pointer}.fnLoginPrivacyNav[aria-current=true]{border-left-color:#E82B65;color:#E82B65;background:#fff0f5;font-weight:700}.fnLoginPrivacyContact{font-size:13px;line-height:1.8;overflow-wrap:anywhere}.fnLoginPrivacyContact a{color:#E82B65;text-decoration:none}.fnLoginPrivacyContent{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 12px calc(32px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}
      .fnLoginPrivacyBrand{font-family:'Fredoka',sans-serif;font-size:30px;font-weight:700;line-height:1.2;color:#E82B65;margin:16px 16px 18px;text-align:left;flex-shrink:0}
      .fnLoginPrivacySection{margin:0 0 26px}.fnLoginPrivacySection h2{font-size:15px;font-weight:800;line-height:1.5;margin:0 0 10px;color:#202124}.fnLoginPrivacySection p{font-size:13px;font-weight:400;line-height:1.75;margin:0;color:#353535;overflow-wrap:anywhere}
      @media(min-width:700px){.fnLoginPrivacyContent{padding-left:32px;padding-right:32px}.fnLoginPrivacySection h2{font-size:21px}.fnLoginPrivacySection p{font-size:16px}}
      @media(prefers-reduced-motion:reduce){#fnLoginPrivacyPage{transition:none}}
    `;document.head.appendChild(style);
    page=document.createElement('section');page.id='fnLoginPrivacyPage';page.inert=true;page.setAttribute('aria-hidden','true');
    page.innerHTML=`<header class="fnLoginPrivacyHeader"><button type="button" class="fnLoginPrivacyBack" aria-label="Back"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button><h1 class="fnLoginPrivacyTitle">Privacy Policy</h1></header><div class="fnLoginPrivacyBrand">Foodnati</div><div class="fnLoginPrivacyLayout"><nav class="fnLoginPrivacySidebar" aria-label="Policy sections"></nav><main class="fnLoginPrivacyContent"></main></div>`;
    const content=page.querySelector('.fnLoginPrivacyContent');
    const sidebar=page.querySelector('.fnLoginPrivacySidebar');
    const nodes=[], buttons=[];
    function activate(index){buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));const button=buttons[index];if(button){const top=button.offsetTop-sidebar.offsetTop;if(top<sidebar.scrollTop||top+button.offsetHeight>sidebar.scrollTop+sidebar.clientHeight)sidebar.scrollTop=Math.max(0,top-40);}}
    for(const [title,body] of sections){
      const index=nodes.length, section=document.createElement('section');section.className='fnLoginPrivacySection';
      const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;section.append(h,p);content.append(section);nodes.push(section);
      const button=document.createElement('button');button.type='button';button.className='fnLoginPrivacyNav';button.textContent=title;sidebar.append(button);buttons.push(button);
      button.addEventListener('click',()=>{content.scrollTo({top:section.getBoundingClientRect().top-content.getBoundingClientRect().top+content.scrollTop-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});activate(index);});
    }
    const contact=document.createElement('div');contact.className='fnLoginPrivacyContact';contact.innerHTML='<p><strong>Foodnati · Cezonal Solutions Pvt Ltd</strong><br><a href="mailto:hr@cezonalsolutions.com">hr@cezonalsolutions.com</a><br>2nd Floor, Opposite VMAX,<br>Tanuku, West Godavari,<br>Andhra Pradesh, India </p>';nodes[nodes.length-1].append(contact);
    content.addEventListener('scroll',()=>{let index=0;const top=content.getBoundingClientRect().top+30;nodes.forEach((node,i)=>{if(node.getBoundingClientRect().top<=top)index=i;});if(content.scrollHeight-content.scrollTop-content.clientHeight<3)index=nodes.length-1;activate(index);},{passive:true});
    activate(0);
    document.body.appendChild(page);page.querySelector('.fnLoginPrivacyBack').addEventListener('click',close);
    let start=null;
    page.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
    page.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    page.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;const back=dy>75&&dy>Math.abs(dx)*1.5&&e.target.closest("header");start=null;if(back)close();},{passive:true});
    for(const event of ['touchstart','touchmove','touchend','touchcancel','wheel'])page.addEventListener(event,e=>e.stopPropagation(),{passive:true});
  }
  function open(){if(!page)init();if(opened)return;opened=true;bodyOverflow=document.body.style.overflow;rootOverflow=document.documentElement.style.overflow;document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';const login=document.getElementById('foodnatiLogin');document.activeElement?.blur();if(login)login.inert=true;page.inert=false;page.style.setProperty("visibility","visible","important");page.style.setProperty("z-index","2147483647","important");page.setAttribute('aria-hidden','false');page.classList.add('fnLoginPrivacyOpen');page.querySelector('.fnLoginPrivacyContent').scrollTop=0;page.querySelector('.fnLoginPrivacySidebar').scrollTop=0;page.querySelectorAll('.fnLoginPrivacyNav').forEach((b,i)=>b.setAttribute('aria-current',String(i===0)));}
  function close(){if(!opened)return;opened=false;page.inert=true;page.style.removeProperty("visibility");page.setAttribute('aria-hidden','true');page.classList.remove('fnLoginPrivacyOpen');document.body.style.overflow=bodyOverflow;document.documentElement.style.overflow=rootOverflow;const login=document.getElementById('foodnatiLogin');if(login)login.inert=false;}
  window.openFoodnatiLoginPrivacy=open;window.closeFoodnatiLoginPrivacy=close;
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
    if (!document.getElementById('fnLoginTermsFredoka')) {
      const font = document.createElement('link'); font.id='fnLoginTermsFredoka'; font.rel='stylesheet'; font.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap'; document.head.appendChild(font);
    }
    const style=document.createElement('style'); style.id='fnLoginTermsStyles'; style.textContent=`
      #fnLoginTermsPage{position:fixed;inset:0;width:100%;height:100dvh;z-index:2147483647;background:#fff;color:#25252b;display:flex;flex-direction:column;font-family:'Plus Jakarta Sans',sans-serif;overflow:hidden;visibility:hidden;transform:translateY(100%);transition:transform .28s ease,visibility .28s;overscroll-behavior:none}
      #fnLoginTermsPage.fnLoginTermsOpen{visibility:visible;transform:translateY(0)}
      #fnLoginTermsPage *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      .fnLoginTermsHeader{flex-shrink:0;display:flex;align-items:center;gap:14px;padding:${/Android/i.test(navigator.userAgent) ? "27px" : "calc(44px + env(safe-area-inset-top, 0px) + 12px)"} 16px 16px;border-bottom:1px solid #eee;background:#fff}
      .fnLoginTermsBack{width:30px;height:32px;padding:0;border:0;background:transparent;color:#141419;font-size:19px;cursor:pointer}
      .fnLoginTermsTitle{font-size:16px;font-weight:600;margin:0}
      ${/Android/i.test(navigator.userAgent) ? ` .fnLoginTermsBack,.fnLoginTermsTitle{transform:translateY(4px)!important} ` : ""}
      .fnLoginTermsLayout{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);flex:1;min-height:0;overflow:hidden}.fnLoginTermsSidebar{overflow-y:auto;overscroll-behavior:contain;border-right:1px solid #e5e5e5;padding:8px 0 24px;min-width:0}.fnLoginTermsNav{display:block;width:100%;border:0;border-left:3px solid transparent;background:white;color:#666;text-align:left;font:500 11px/1.55 'Plus Jakarta Sans',sans-serif;padding:10px 8px;overflow-wrap:anywhere;cursor:pointer}.fnLoginTermsNav[aria-current=true]{border-left-color:#E82B65;color:#E82B65;background:#fff0f5;font-weight:700}.fnLoginTermsContact{font-size:13px;line-height:1.8;overflow-wrap:anywhere}.fnLoginTermsContact a{color:#E82B65;text-decoration:none}.fnLoginTermsContent{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 12px calc(32px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}
      .fnLoginTermsBrand{font-family:'Fredoka',sans-serif;font-size:30px;font-weight:700;line-height:1.2;color:#E82B65;margin:16px 16px 18px;text-align:left;flex-shrink:0}
      .fnLoginTermsSection{margin:0 0 26px}.fnLoginTermsSection h2{font-size:15px;font-weight:800;line-height:1.5;margin:0 0 10px;color:#202124}.fnLoginTermsSection p{font-size:13px;font-weight:400;line-height:1.75;margin:0;color:#353535;overflow-wrap:anywhere}
      @media(min-width:700px){.fnLoginTermsContent{padding-left:32px;padding-right:32px}.fnLoginTermsSection h2{font-size:21px}.fnLoginTermsSection p{font-size:16px}}
      @media(prefers-reduced-motion:reduce){#fnLoginTermsPage{transition:none}}
    `;document.head.appendChild(style);
    page=document.createElement('section');page.id='fnLoginTermsPage';page.inert=true;page.setAttribute('aria-hidden','true');
    page.innerHTML=`<header class="fnLoginTermsHeader"><button type="button" class="fnLoginTermsBack" aria-label="Back"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button><h1 class="fnLoginTermsTitle">Terms &amp; Conditions</h1></header><div class="fnLoginTermsBrand">Foodnati</div><div class="fnLoginTermsLayout"><nav class="fnLoginTermsSidebar" aria-label="Policy sections"></nav><main class="fnLoginTermsContent"></main></div>`;
    const content=page.querySelector('.fnLoginTermsContent');
    const sidebar=page.querySelector('.fnLoginTermsSidebar');
    const nodes=[], buttons=[];
    function activate(index){buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));const button=buttons[index];if(button){const top=button.offsetTop-sidebar.offsetTop;if(top<sidebar.scrollTop||top+button.offsetHeight>sidebar.scrollTop+sidebar.clientHeight)sidebar.scrollTop=Math.max(0,top-40);}}
    for(const [title,body] of sections){
      const index=nodes.length, section=document.createElement('section');section.className='fnLoginTermsSection';
      const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;section.append(h,p);content.append(section);nodes.push(section);
      const button=document.createElement('button');button.type='button';button.className='fnLoginTermsNav';button.textContent=title;sidebar.append(button);buttons.push(button);
      button.addEventListener('click',()=>{content.scrollTo({top:section.getBoundingClientRect().top-content.getBoundingClientRect().top+content.scrollTop-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});activate(index);});
    }
    const contact=document.createElement('div');contact.className='fnLoginTermsContact';contact.innerHTML='<p><strong>Foodnati · Cezonal Solutions Pvt Ltd</strong><br><a href="mailto:hr@cezonalsolutions.com">hr@cezonalsolutions.com</a><br>2nd Floor, Opposite VMAX,<br>Tanuku, West Godavari,<br>Andhra Pradesh, India </p>';nodes[nodes.length-1].append(contact);
    content.addEventListener('scroll',()=>{let index=0;const top=content.getBoundingClientRect().top+30;nodes.forEach((node,i)=>{if(node.getBoundingClientRect().top<=top)index=i;});if(content.scrollHeight-content.scrollTop-content.clientHeight<3)index=nodes.length-1;activate(index);},{passive:true});
    activate(0);
    document.body.appendChild(page);page.querySelector('.fnLoginTermsBack').addEventListener('click',close);
    let start=null;
    page.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
    page.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    page.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;const back=dy>75&&dy>Math.abs(dx)*1.5&&e.target.closest("header");start=null;if(back)close();},{passive:true});
    for(const event of ['touchstart','touchmove','touchend','touchcancel','wheel'])page.addEventListener(event,e=>e.stopPropagation(),{passive:true});
  }
  function open(){if(!page)init();if(opened)return;opened=true;bodyOverflow=document.body.style.overflow;rootOverflow=document.documentElement.style.overflow;document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';const login=document.getElementById('foodnatiLogin');document.activeElement?.blur();if(login)login.inert=true;page.inert=false;page.style.setProperty("visibility","visible","important");page.style.setProperty("z-index","2147483647","important");page.setAttribute('aria-hidden','false');page.classList.add('fnLoginTermsOpen');page.querySelector('.fnLoginTermsContent').scrollTop=0;page.querySelector('.fnLoginTermsSidebar').scrollTop=0;page.querySelectorAll('.fnLoginTermsNav').forEach((b,i)=>b.setAttribute('aria-current',String(i===0)));}
  function close(){if(!opened)return;opened=false;page.inert=true;page.style.removeProperty("visibility");page.setAttribute('aria-hidden','true');page.classList.remove('fnLoginTermsOpen');document.body.style.overflow=bodyOverflow;document.documentElement.style.overflow=rootOverflow;const login=document.getElementById('foodnatiLogin');if(login)login.inert=false;}
  window.openFoodnatiLoginTerms=open;window.closeFoodnatiLoginTerms=close;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
(function(){
 const style=document.createElement('style');
 style.textContent=`html.fn-login-active body > #fnLoginPrivacyPage.fnLoginPrivacyOpen#fnLoginPrivacyPage,html.fn-login-active body > #fnLoginTermsPage.fnLoginTermsOpen#fnLoginTermsPage{visibility:visible!important;z-index:2147483647!important;pointer-events:auto} #fnLoginPrivacyPage,#fnLoginTermsPage{touch-action:pan-y} #fnLoginPrivacyPage nav,#fnLoginPrivacyPage main,#fnLoginTermsPage nav,#fnLoginTermsPage main{scrollbar-width:none;touch-action:pan-y} #fnLoginPrivacyPage nav::-webkit-scrollbar,#fnLoginPrivacyPage main::-webkit-scrollbar,#fnLoginTermsPage nav::-webkit-scrollbar,#fnLoginTermsPage main::-webkit-scrollbar{display:none}`;
 document.head.append(style);
 document.addEventListener('click',e=>{const a=e.target.closest?.('#foodnatiLogin .fn-login-terms a');if(!a)return;const href=a.getAttribute('href');const open=href==='terms.html'?window.openFoodnatiLoginTerms:href==='privacy.html'?window.openFoodnatiLoginPrivacy:null;if(!open)return;e.preventDefault();e.stopImmediatePropagation();document.activeElement?.blur();open();},true);
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const [id,cls,close] of [['fnLoginPrivacyPage','fnLoginPrivacyOpen',window.closeFoodnatiLoginPrivacy],['fnLoginTermsPage','fnLoginTermsOpen',window.closeFoodnatiLoginTerms]]){if(document.getElementById(id)?.classList.contains(cls)){e.preventDefault();e.stopImmediatePropagation();close();return;}}},true);
})();

}
