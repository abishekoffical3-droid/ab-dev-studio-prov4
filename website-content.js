(() => {
 const API="https://xwkkgvogxtuybsfrfrel.supabase.co/functions/v1/control-hub-notifications";
 document.addEventListener("DOMContentLoaded",async()=>{
  try{
   const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"site_content"})});
   if(!r.ok)return;const data=await r.json();
   Object.entries(data.content||{}).forEach(([key,value])=>{
    if(typeof value!=="string")return;
    document.querySelectorAll("[data-content-key]").forEach(el=>{if(el.getAttribute("data-content-key")===key)el.textContent=value;});
   });
  }catch(_){}
 });
})();