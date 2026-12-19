import "./supabase-config.js";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cfg = window.AB_SUPABASE_CONFIG || {};
const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url || "") &&
  typeof cfg.anonKey === "string" && cfg.anonKey.length > 20 && !cfg.anonKey.includes("YOUR_");
const supabase = configured ? createClient(cfg.url, cfg.anonKey) : null;

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("serviceForm");
  const message = document.getElementById("serviceMessage");
  const button = form?.querySelector('button[type="submit"]');
  const say = value => { if (message) message.textContent = value; };
  if (!form) return;
  if (!supabase) { say("Secure service requests are not configured yet. Please contact AB DEV STUDIO directly."); form.querySelectorAll("input,select,textarea,button").forEach(el => el.disabled = true); return; }
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) {
    say("Please sign in with Google before submitting a service request.");
    if (button) { button.textContent = "Sign in to continue"; button.type = "button"; button.addEventListener("click", () => location.href = "auth.html"); }
    return;
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const serviceType = document.getElementById("serviceType").value.trim();
    const note = document.getElementById("serviceNote").value.trim();
    if (!serviceType || note.length < 5 || note.length > 4000) return say("Choose a service and enter a note between 5 and 4,000 characters.");
    if (button) button.disabled = true;
    say("Submitting your request securely…");
    const { error: insertError } = await supabase.from("service_requests").insert({
      user_id: data.session.user.id, service_type: serviceType, note
    });
    if (button) button.disabled = false;
    if (insertError) return say("Unable to submit the request. Please try again later.");
    form.reset();
    say("Your service request has been submitted. The AB DEV STUDIO team can review it in the admin dashboard.");
  });
});