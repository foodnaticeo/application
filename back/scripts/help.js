(function () {
  "use strict";

  function initHelpPage() {
    const helpBtn = document.getElementById("mithaiHelpBtn");

    if (document.getElementById("mithaiHelpPage")) return;

    const isAndroid = /Android/i.test(navigator.userAgent);

    const isIOS =
      /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" &&
        navigator.maxTouchPoints > 1);

    const style = document.createElement("style");

    style.textContent = `
      #mithaiHelpPage {
        position:fixed;
        inset:0;
        z-index:2147483647;
        background:#fff;
        color:#17243b;
        display:none;
        flex-direction:column;
        font-family:Poppins,Arial,sans-serif;
        overflow:hidden;
        margin:0;
        padding:0;
        overscroll-behavior:none;
      }

      #mithaiHelpPage.is-open {
        display:flex;
      }

      #mithaiHelpPage * {
        box-sizing:border-box;
      }

      .mhelp-topspace {
        height:${isAndroid
          ? "15px"
          : "calc(44px + env(safe-area-inset-top, 0px))"};
        flex-shrink:0;
      }

      .mhelp-header {
        display:flex;
        align-items:center;
        gap:14px;
        padding:12px 18px 18px;
        border-bottom:1px solid #f0f0f2;
        background:#fff;
        flex-shrink:0;
      }

      .mhelp-back {
        border:0;
        background:transparent;
        color:#17243b;
        font-size:20px;
        width:36px;
        height:38px;
        display:grid;
        place-items:center;
        cursor:pointer;
        padding:0;
      }

      .mhelp-heading {
        font-size:18px;
        font-weight:600;
        margin:0;
      }

      ${isAndroid ? `
        #mithaiHelpPage .mhelp-back,
        #mithaiHelpPage .mhelp-heading {
          transform:translateY(4px);
        }
      ` : ""}

      .mhelp-body {
        flex:1;
        min-height:0;
        overflow-y:auto;
        overscroll-behavior:contain;
        background:#fff;
        padding:16px;
        display:flex;
        flex-direction:column;
        gap:10px;
        -webkit-overflow-scrolling:touch;
      }

      .mhelp-message {
        max-width:82%;
        padding:10px 13px;
        border-radius:14px;
        font-size:13px;
        line-height:1.6;
        overflow-wrap:anywhere;
        white-space:pre-wrap;
        flex-shrink:0;
      }

      .mhelp-message.customer {
        align-self:flex-end;
        background:#ffe7f0;
        color:#17243b;
        border-bottom-right-radius:4px;
      }

      .mhelp-message.support {
        align-self:flex-start;
        background:#f2f3f6;
        color:#17243b;
        border-bottom-left-radius:4px;
      }

      .mhelp-composer {
        display:flex;
        align-items:flex-end;
        gap:10px;
        padding:8px 14px;
        padding-bottom:28px;
        margin:0;
        background:#fff;
        border-top:1px solid #f0f0f2;
        flex-shrink:0;
        width:100%;
      }

      .mhelp-input {
        flex:1;
        min-width:0;
        width:100%;
        height:44px;
        min-height:44px;
        max-height:110px;
        padding:11px 14px;
        border:1px solid #e8e8ed;
        border-radius:22px;
        background:#f7f7f9;
        color:#17243b;
        font:14px Poppins,Arial,sans-serif;
        line-height:20px;
        resize:none;
        outline:none;
        overflow-y:auto;
        margin:0;
        -webkit-appearance:none;
        appearance:none;
      }

      .mhelp-input:focus {
        border-color:#f3aac4;
      }

      .mhelp-input::placeholder {
        color:#999da7;
      }

      .mhelp-send {
        width:44px;
        height:44px;
        min-width:44px;
        border:0;
        border-radius:50%;
        background:#e82b65;
        color:#fff;
        display:grid;
        place-items:center;
        flex-shrink:0;
        cursor:pointer;
        padding:0;
        margin:0;
        transition:
          background .18s ease,
          color .18s ease,
          transform .18s ease;
        -webkit-tap-highlight-color:transparent;
      }

      .mhelp-send:disabled {
        background:#e9e9ed;
        color:#a5a5ad;
        cursor:default;
      }

      .mhelp-send:not(:disabled):active {
        transform:scale(.92);
      }

      .mhelp-send svg {
        display:block;
        width:23px;
        height:23px;
      }

      #mithaiHelpPage.keyboard-open .mhelp-composer {
        padding-bottom:16px;
      }

      html.mhelp-active,
      body.mhelp-active {
        overflow:hidden!important;
        overscroll-behavior:none;
      }

      #mithaiHelpPage .mhelp-header,
      #mithaiHelpPage .mhelp-topspace {
        touch-action:none;
      }

      ${isIOS ? `
        html.mhelp-active,
        html.mhelp-active body {
          height:100%!important;
          min-height:0!important;
          padding:0!important;
          margin:0!important;
          overflow:hidden!important;
          background:#fff!important;
        }

        html.mhelp-active body {
          position:relative;
        }

        html.mhelp-active body::after {
          content:"";
          position:fixed;
          inset:-100vh 0;
          background:#fff;
          z-index:2147483646;
          pointer-events:none;
        }

        html.mhelp-active #mithaiHelpPage.is-open {
          position:absolute!important;
          left:0;
          right:0;
          bottom:auto;
        }

        #mithaiHelpPage .mhelp-input {
          font-size:16px!important;
        }

        #mithaiHelpPage .mhelp-body {
          touch-action:pan-y;
          overflow-x:hidden;
        }
      ` : ""}
    `;

    style.textContent += `
      .mh-row{display:flex;gap:8px;align-items:flex-start;flex-shrink:0}.mh-row.mine{flex-direction:row-reverse}.mh-avatar{width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;background:#ffe7f0;color:#e82b65;display:grid;place-items:center;font-weight:700}.mh-stack{max-width:82%;min-width:0}.mh-stack .mhelp-message{max-width:100%}.mh-name{font-size:11px;font-weight:600;margin:0 0 4px;color:#777}.mine .mh-name{text-align:right}.mh-options{display:grid;gap:8px;margin-left:44px;flex-shrink:0}.mh-options button{background:#fff;border:1px solid #efb4c8;border-radius:12px;padding:12px;text-align:left;color:#17243b;font:inherit;font-size:13px;white-space:pre-wrap;cursor:pointer}.mh-options button:disabled{opacity:.5}.mh-status{font-size:12px;color:#777;text-align:center;padding:10px;flex-shrink:0}.mh-error{color:#b42318;font-size:12px;text-align:center}.mh-spin{width:18px;height:18px;border:2px solid #f4d5e0;border-top-color:#e82b65;border-radius:50%;animation:mhspin .7s linear infinite;margin:8px auto;flex-shrink:0}@keyframes mhspin{to{transform:rotate(360deg)}}
      `;
      style.textContent += `.mh-dots{display:flex;align-items:center;gap:5px;min-height:20px;padding:0 3px}.mh-dots i{width:7px;height:7px;border-radius:50%;background:#9b9da6;animation:mhDot 1.2s infinite ease-in-out}.mh-dots i:nth-child(2){animation-delay:.15s}.mh-dots i:nth-child(3){animation-delay:.3s}@keyframes mhDot{0%,60%,100%{opacity:.4;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}@media(prefers-reduced-motion:reduce){.mh-dots i{animation:none}}`;
      document.head.appendChild(style);

    const page = document.createElement("section");

    page.id = "mithaiHelpPage";
    page.setAttribute("aria-label", "Help & Support");

    page.innerHTML = `
      <div class="mhelp-topspace"></div>

      <header class="mhelp-header">

        <button
          class="mhelp-back"
          id="mithaiHelpBack"
          type="button"
          aria-label="Back">

          <i class="fa-solid fa-arrow-left"></i>

        </button>

        <h1 class="mhelp-heading">Help & Support</h1>

      </header>

      <main
        class="mhelp-body"
        id="mhelpMessages">
      </main>

      <form class="mhelp-composer" id="mhelpForm">

        <textarea
          class="mhelp-input"
          id="mhelpInput"
          rows="1"
          placeholder="Type a message..."
          aria-label="Type a message">
        </textarea>

        <button
          class="mhelp-send"
          id="mhelpSend"
          type="submit"
          aria-label="Send message"
          disabled>

          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round">

            <path d="M12 19V5M5 12L12 5L19 12"/>

          </svg>

        </button>

      </form>
    `;

    document.body.appendChild(page);

    const messages = page.querySelector("#mhelpMessages");
    const input = page.querySelector("#mhelpInput");
    const sendBtn = page.querySelector("#mhelpSend");
    const form = page.querySelector("#mhelpForm");

    input.value = "";

    let previousOverflow = "";
    let isOpen = false;
    let keyboardBaseHeight = 0;
    let frame = 0;

    function scrollToBottom() {
      messages.scrollTop = messages.scrollHeight;
    }

    function resizeInput() {
      input.style.height = "44px";

      const height = Math.max(
        44,
        Math.min(input.scrollHeight, 110)
      );

      input.style.height = height + "px";

      sendBtn.disabled = busy || !ticket || !input.value.trim();
      input.disabled = !ticket || busy;
    }

    const issues = ['Issue with my order','Payment issue','Delivery issue','Refund or cancellation','Other issue'];
    let user=null,ticket=null,busy=false,poll=null,epoch=0,reading=false,shown=[],phase='',controls=null,status=null,issue='';
    const db=()=>window.mithaiSupabase||window.supabaseClient;
    const token=()=>window.foodnatiGetFCMToken?.()||window.foodnatiFCMToken||window.foodnatiDeviceToken||null;
    const table='foodnati_help_and_support', column='foodnati_app_help';
    let selectedOrders=[];
    function client(){const c=db();if(!c)throw Error('Support connection unavailable');return c;}
    function mobile(){const m=String(user?.mobile_number||'');if(!/^[6-9]\d{9}$/.test(m))throw Error('Login required');return m;}
    function unwrap(row){if(!row)return null;const list=row[column];if(!Array.isArray(list)||list.length!==1||String(list[0].mobile)!==mobile())throw Error('Invalid ticket row');return {...list[0],rowId:row.id};}
    async function getTicket(){const {data,error}=await client().from(table).select('id,'+column).contains(column,JSON.stringify([{mobile:mobile(),status:'not_solved'}])).order('id',{ascending:false}).limit(1);if(error)throw error;return unwrap(data?.[0]);}
    async function getOrders(){const {data,error}=await client().from('foodnati_orders').select('id,items,total_amount,bill_details,order_status').eq('mobile_number',mobile()).order('id',{ascending:false}).limit(30);if(error)throw error;selectedOrders=data||[];return selectedOrders;}
    function message(text){return {sender:'customer',sender_name:user.name||'Customer',message:text,sent_at:new Date().toISOString(),read:false};}
    async function createTicket(id){const existing=await getTicket();if(existing)return existing;const order=selectedOrders.find(o=>String(o.id)===String(id));if(id!=null&&!order)throw Error('Order unavailable');const t={ticket_id:crypto.randomUUID(),mobile:mobile(),customer_name:user.name||'Customer',fcm_token:await token(),issue,order_id:id,order_details:order||null,status:'not_solved',created_at:new Date().toISOString(),solved_at:null,solved_by:null,messages:[message(issue),...(order?[message(orderLabel(order))]:[])]};const {data,error}=await client().from(table).insert({[column]:[t]}).select('id,'+column).single();if(error)throw error;return unwrap(data);}
    async function sendMessage(id,text){const m=message(text),device=await token();for(let i=0;i<3;i++){const t=await getTicket();if(!t||t.ticket_id!==id)throw Error('Ticket closed');const {rowId,...old}=t;const next={...old,fcm_token:device||old.fcm_token,messages:[...(old.messages||[]),m]};const {data,error}=await client().from(table).update({[column]:[next]}).eq('id',rowId).eq(column,JSON.stringify([old])).select('id,'+column).maybeSingle();if(error)throw error;if(data)return unwrap(data);}throw Error('Chat changed; retry');}
    function addMessage(text,sender='customer',name=''){
      const mine=sender==='customer',row=document.createElement('div');row.className='mh-row'+(mine?' mine':'');
      const avatar=document.createElement(mine?'span':'img');avatar.className='mh-avatar';
      if(mine)avatar.textContent=Array.from(String(name||user?.name||'Customer').trim())[0]?.toUpperCase()||'C';else{
    avatar.setAttribute('data-local-image', 'images/support.webp');
    avatar.alt = 'Foodnati';
}
      const stack=document.createElement('div');stack.className='mh-stack';const label=document.createElement('div');label.className='mh-name';label.textContent=mine?(name||user?.name||'Customer'):'Foodnati';
      const bubble=document.createElement('div');bubble.className='mhelp-message '+(mine?'customer':'support');bubble.textContent=text;stack.append(label,bubble);row.append(avatar,stack);messages.append(row);return row;
    }
    function waitingDots(){
      if(status?.isConnected && status.classList.contains('mh-waiting'))return;
      status?.remove();
      status=addMessage('', 'support');
      status.classList.add('mh-waiting');
      status.setAttribute('aria-label','Waiting for support reply');
      const bubble=status.querySelector('.mhelp-message');
      bubble.innerHTML='<span class="mh-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
      scrollToBottom();
    }
    function notice(text,loading=false){status?.remove();status=document.createElement('div');status.className=loading?'mh-spin':'mh-status';status.textContent=loading?'':text;status.setAttribute('aria-label',text);messages.append(status);scrollToBottom();}
    function fail(){notice('Unable to connect. Please try again.');}
    function options(entries,fn){controls?.remove();controls=document.createElement('div');controls.className='mh-options';for(const [label,value] of entries){const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>fn(value);controls.append(button);}messages.append(controls);scrollToBottom();}
    function welcome(preserve=false){ticket=null;shown=[];phase='issues';if(!preserve)messages.replaceChildren();controls=null;status=null;addMessage('Hi! How can we help you today?','support');options(issues.map(x=>[x,x]),chooseIssue);resizeInput();}
    function orderLabel(o){const items=Array.isArray(o.items)?o.items:[];return 'Order #'+o.id+'\n'+items.map(i=>(i.product_name||i.name||'Item')+' × '+(i.quantity||1)).join('\n')+'\n\nTotal: ₹'+(o.total_amount??o.bill_details?.final_total??'—')+'\nStatus: '+String(o.order_status||o.status||'placed').replaceAll('_',' ');}
    async function chooseIssue(value){if(busy||phase!=='issues')return;issue=value;phase='orders';controls?.remove();addMessage(value);addMessage('Please select the order you need help with.','support');busy=true;resizeInput();const e=epoch;notice('Loading orders',true);try{const rows=await getOrders();if(e!==epoch)return;status?.remove();options([...(Array.isArray(rows)?rows:[]).map(o=>[orderLabel(o),o.id]),['Continue without an order',null]],startTicket);}catch{if(e===epoch){fail();options([['Retry',value]],v=>{phase='issues';chooseIssue(v);});}}finally{if(e===epoch){busy=false;resizeInput();}}}
    function render(t){if(!t){if(phase==='chat'||phase==='loading')welcome();return;}const resolved=t.status==='solved';const list=Array.isArray(t.messages)?t.messages:[];const keys=list.map(m=>JSON.stringify([m.sender,m.message,m.sent_at]));const near=messages.scrollHeight-messages.scrollTop-messages.clientHeight<70;const same=ticket?.ticket_id===t.ticket_id&&shown.every((k,i)=>k===keys[i]);if(!same){if(phase!=='orders'){messages.replaceChildren();addMessage('Hi! How can we help you today?','support');}else{controls?.remove();status?.remove();}status=null;controls=null;shown=[];if(phase==='orders'&&list[0]?.message===issue)shown=[keys[0]];}ticket=t;phase='chat';const hasReply=list.some(m=>m.sender!=='customer');if(keys.length!==shown.length)status?.remove();controls?.remove();for(let i=shown.length;i<list.length;i++){const m=list[i];const text=String(m.message||'');addMessage(m.sender==='customer'&&t.order_details&&text.startsWith('Order #'+t.order_details.id+'\n')?orderLabel(t.order_details):text,m.sender==='customer'?'customer':'support',m.sender_name);}shown=keys;if(resolved){status?.remove();status=null;if(!list.some(m=>m.type==='issue_resolved'||m.message==='Your issue has been resolved.'))addMessage('Your issue has been resolved.','support');welcome(true);return;}if(!hasReply){if(!status?.isConnected||status.textContent!=='Connecting with our team...')notice('Connecting with our team...');}else if(list.at(-1)?.sender==='customer'){waitingDots();}else{status?.remove();status=null;}if(near||!same)scrollToBottom();resizeInput();}
    async function startTicket(id){if(busy||phase!=='orders')return;busy=true;resizeInput();const e=epoch;notice('Connecting with our team...');try{const t=await createTicket(id);if(e===epoch)render(t);}catch{if(e===epoch)fail();}finally{if(e===epoch){busy=false;resizeInput();}}}
    async function refresh(){if(!isOpen||busy||reading||!['loading','chat'].includes(phase))return;reading=true;const e=epoch;try{let t=await getTicket();if(!t&&ticket){const {data,error}=await client().from(table).select('id,'+column).eq('id',ticket.rowId).maybeSingle();if(error)throw error;t=unwrap(data);}if(e===epoch&&!busy)render(t);}catch{if(e===epoch&&phase==='loading')fail();}finally{reading=false;}}
    async function begin(){const e=epoch;phase='loading';messages.replaceChildren();ticket=null;shown=[];notice('Loading support',true);resizeInput();try{user=await window.foodnatiAuthReady?.();if(e!==epoch)return;if(!user){notice('Please log in to contact support.');return;}await refresh();}catch{if(e===epoch)fail();}}
    function openHelp() {
      if (isOpen) return;

      isOpen = true;

      previousOverflow = document.body.style.overflow;

      document.body.style.overflow = "hidden";

      document.documentElement.classList.add("mhelp-active");
      document.body.classList.add("mhelp-active");

      page.classList.add("is-open");

      keyboardBaseHeight =
        window.visualViewport?.height || window.innerHeight;

      updateKeyboard();
      epoch++; busy=false; void begin(); poll=setInterval(refresh,3000);
      requestAnimationFrame(scrollToBottom);
    }

    function closeHelp() {
      if (!isOpen) return;

      isOpen = false;
      epoch++; clearInterval(poll); ticket=null; input.value="";
      input.blur();

      cancelAnimationFrame(frame);
      frame = 0;

      page.classList.remove("is-open", "keyboard-open");

      page.style.top = "";
      page.style.height = "";
      page.style.bottom = "";

      document.documentElement.classList.remove("mhelp-active");
      document.body.classList.remove("mhelp-active");

      document.body.style.overflow = previousOverflow;
    }

    function updateKeyboard() {
      if (!isOpen) return;

      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        if (!isOpen) return;

        const viewport = window.visualViewport;

        const height = isIOS
          ? (viewport?.height || window.innerHeight)
          : Math.min(
              window.innerHeight,
              viewport?.height || window.innerHeight
            );

        if (isIOS || document.activeElement !== input) {
          keyboardBaseHeight = Math.max(
            keyboardBaseHeight,
            height
          );
        }

        const keyboardOpen =
          keyboardBaseHeight - height >
          (isIOS ? 80 : 120);

        const nearBottom =
          messages.scrollHeight -
          messages.clientHeight -
          messages.scrollTop < 40;

        page.classList.toggle(
          "keyboard-open",
          keyboardOpen
        );

        page.style.bottom = "auto";

        page.style.top = (
          isIOS
            ? Math.max(
                0,
                viewport?.pageTop ?? window.scrollY
              )
            : (viewport?.offsetTop || 0)
        ) + "px";

        page.style.height = height + "px";

        if (nearBottom) {
          requestAnimationFrame(scrollToBottom);
        }
      });
    }

    input.addEventListener("input", resizeInput);

    input.addEventListener("keydown", function (event) {
      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
      ) {
        event.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener('submit',async event=>{event.preventDefault();const text=input.value.trim();if(!text||busy||!ticket)return;busy=true;resizeInput();const e=epoch;try{const t=await sendMessage(ticket.ticket_id,text);if(e===epoch){input.value='';render(t);scrollToBottom();}}catch{if(e===epoch)fail();}finally{if(e===epoch){busy=false;resizeInput();}}});
    document.addEventListener('click',e=>{if(e.target.closest?.('#mithaiHelpBtn'))openHelp();});
    document.addEventListener('foodnati:profile:help',openHelp);
    window.openFoodnatiHelp=openHelp;window.closeFoodnatiHelp=closeHelp;

    page
      .querySelector("#mithaiHelpBack")
      .addEventListener("click", closeHelp);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen) {
        closeHelp();
      }
    });

    if (window.visualViewport) {
      window.visualViewport.addEventListener(
        "resize",
        updateKeyboard
      );

      window.visualViewport.addEventListener(
        "scroll",
        updateKeyboard
      );
    }

    input.addEventListener("focus", function () {
      requestAnimationFrame(updateKeyboard);
    });

    input.addEventListener("blur", function () {
      setTimeout(updateKeyboard, 100);
    });

    window.addEventListener("resize", updateKeyboard);

    if (isIOS) {
      window.addEventListener(
        "scroll",
        updateKeyboard,
        { passive: true }
      );

      window.addEventListener("orientationchange", () => {
        keyboardBaseHeight = 0;
        updateKeyboard();
      });
    }

    resizeInput();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initHelpPage,
      { once: true }
    );
  } else {
    initHelpPage();
  }
})();
