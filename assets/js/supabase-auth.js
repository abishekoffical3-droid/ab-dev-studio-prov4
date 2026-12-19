import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import "./supabase-config.js";

const config = window.AB_SUPABASE_CONFIG || {};
const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url || "") &&
  typeof config.anonKey === "string" && config.anonKey.length > 20 &&
  !config.anonKey.includes("YOUR_");
const client = configured ? createClient(config.url, config.anonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
}) : null;
window.ABSupabase = client;

const message = document.getElementById("authMessage");
const googleButton = document.getElementById("googleSignIn");
function show(text) { if (message) message.textContent = text; }
if (googleButton) {
  googleButton.addEventListener("click", async () => {
    if (!client) return show("Google sign-in is not configured yet. The site owner must complete the setup in docs/PRODUCTION-SETUP.md.");
    googleButton.disabled = true;
    show("Redirecting to Google…");
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth.html" }
    });
    if (error) { show(error.message); googleButton.disabled = false; }
  });
}
if (client) {
  client.auth.getSession().then(({ data, error }) => {
    if (error) return show("Unable to verify your session.");
    if (data.session && window.location.pathname.endsWith("/auth.html")) {
      window.location.replace("dashboard.html");
    }
  });
}
