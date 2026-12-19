import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import "./supabase-config.js";
const cfg=window.AB_SUPABASE_CONFIG||{};
const ok=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url||"")&&cfg.anonKey&&!cfg.anonKey.includes("YOUR_");
const status=document.getElementById("adminStatus");
const show=(el,items,render)=>{el.innerHTML=items.length?items.map(render).join(""):"<p>No records yet.</p>";};
if(!ok){status.textContent="Admin dashboard is not configured. Complete docs/PRODUCTION-SETUP.md."; }
else {
 const sb=createClient(cfg.url,cfg.anonKey);
 const {data,error}=await sb.auth.getSession();
 if(error||!data.session){location.replace("auth.html");}
 else {
  const r=await fetch("/api/admin-overview",{headers:{Authorization:"Bearer "+data.session.access_token}});
  const payload=await r.json();
  if(!r.ok){status.textContent=payload.error||"Access denied."; }
  else {
   status.textContent="Verified administrator session.";
   document.getElementById("userCount").textContent=payload.userCount;
   document.getElementById("requestCount").textContent=payload.recentServiceRequests.length;
   show(document.getElementById("requestsList"),payload.recentServiceRequests,x=>"<article class='company-repo'><strong>"+escapeHtml(x.service_type||"Service request")+"</strong><p>"+escapeHtml(x.status)+" · "+escapeHtml(x.created_at)+"</p></article>");
   show(document.getElementById("releasesList"),payload.recentReleases,x=>"<article class='company-repo'><strong>"+escapeHtml(x.repository)+" · "+escapeHtml(x.tag_name)+"</strong><p><a href='"+escapeHtml(x.html_url)+"' rel='noopener'>Open release ↗</a></p></article>");
  }
 }
}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
