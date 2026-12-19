import "./supabase-config.js";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const c = window.AB_SUPABASE_CONFIG || {};
const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(c.url || "") && c.anonKey && !c.anonKey.includes("YOUR_");
const supabase = configured ? createClient(c.url, c.anonKey) : null;
const status = document.getElementById("dashboardStatus");
const say = value => { if (status) status.textContent = value; };
if (!supabase) {
  say("Account dashboard is awaiting the owner's Supabase and Google OAuth configuration. See docs/PRODUCTION-SETUP.md.");
} else {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) window.location.replace("auth.html");
  else {
    const { data: profile } = await supabase.from("profiles").select("full_name,email,role").eq("id", data.session.user.id).single();
    document.getElementById("userName").textContent = profile?.full_name || data.session.user.user_metadata?.name || "User";
    document.getElementById("userEmail").textContent = profile?.email || data.session.user.email || "";
    say(profile?.role === "admin" ? "Administrator account" : "Signed in with Google");
    const adminLink = document.getElementById("adminLink");
    if (adminLink && profile?.role === "admin") adminLink.hidden = false;
    document.getElementById("logoutBtn")?.addEventListener("click", async () => {
      await supabase.auth.signOut();
      window.location.replace("index.html");
    });
  }
}
