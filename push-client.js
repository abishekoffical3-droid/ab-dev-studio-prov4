(() => {
 const API="https://xwkkgvogxtuybsfrfrel.supabase.co/functions/v1/control-hub-notifications";
 const b64ToBytes=value=>Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-value.length%4)%4)),c=>c.charCodeAt(0));
 async function call(body){const response=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const data=await response.json();if(!response.ok)throw new Error(data.error||"Notification service unavailable");return data;}
 function mount(){
  if(!("serviceWorker"in navigator)||!("PushManager"in window)||!window.isSecureContext)return;
  const button=document.createElement("button");button.type="button";button.textContent="Enable updates";button.setAttribute("aria-label","Enable AB DEV STUDIO notifications");
  button.style.cssText="position:fixed;right:18px;bottom:18px;z-index:9999;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:12px 18px;background:#15171a;color:#fff;font:600 13px system-ui;box-shadow:0 8px 30px #0005;cursor:pointer";
  button.addEventListener("click",async()=>{
   button.disabled=true;button.textContent="Setting up…";
   try{
    const permission=await Notification.requestPermission();if(permission!=="granted")throw new Error("Notification permission was not granted.");
    const registration=await navigator.serviceWorker.register("/sw.js");
    const {public_key}=await call({action:"public_key"});
    const subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToBytes(public_key)});
    await call({action:"subscribe",...subscription.toJSON()});
    button.textContent="Updates enabled";button.title="This browser is subscribed to AB DEV STUDIO updates.";
   }catch(error){button.disabled=false;button.textContent="Enable updates";button.title=error.message;}
  });
  document.body.appendChild(button);
 }
 async function loadContent(){
  try{
   const data=await call({action:"site_content"});
   Object.entries(data.content||{}).forEach(([key,value])=>{
    if(typeof value!=="string")return;
    document.querySelectorAll("[data-content-key]").forEach(element=>{
     if(element.getAttribute("data-content-key")===key)element.textContent=value;
    });
   });
   const announcement=(data.announcements||[])[0];if(!announcement)return;
   const banner=document.createElement("aside");banner.setAttribute("role","status");
   banner.style.cssText="position:relative;z-index:900;background:#17191d;color:#fff;border-bottom:1px solid #ffffff22;padding:12px 48px 12px 18px;text-align:center;font:500 14px/1.5 system-ui";
   const title=document.createElement("strong");title.textContent=announcement.title+" — ";
   const body=document.createElement("span");body.textContent=announcement.body;
   banner.append(title,body);
   if(announcement.image_url){const imageUrl=new URL(announcement.image_url,location.origin);if(imageUrl.protocol==="https:"){const image=document.createElement("img");image.src=imageUrl.href;image.alt="";image.loading="lazy";image.style.cssText="display:block;max-width:180px;max-height:72px;object-fit:cover;margin:8px auto 0;border-radius:8px";banner.append(image);}}
   if(announcement.action_url){const link=document.createElement("a");const url=new URL(announcement.action_url,location.origin);if(url.origin===location.origin||url.protocol==="https:"){link.href=url.href;link.textContent=" Learn more";link.style.cssText="color:#ff765d;margin-left:8px";banner.append(link);}}
   const close=document.createElement("button");close.textContent="×";close.setAttribute("aria-label","Dismiss announcement");close.style.cssText="position:absolute;right:14px;top:6px;border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer";close.onclick=()=>banner.remove();banner.append(close);
   document.body.prepend(banner);
  }catch(_){}
 }
 document.addEventListener("DOMContentLoaded",()=>{mount();loadContent();});
})();