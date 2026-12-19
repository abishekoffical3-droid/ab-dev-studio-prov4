// Retire the previous demo authentication: it stored plaintext passwords in localStorage.
try { localStorage.removeItem("ab_dev_users_v1"); localStorage.removeItem("ab_dev_session_v1"); } catch (_) {}
window.ABAuth = Object.freeze({
  current: () => null,
  login: () => { throw new Error("Password login has been retired. Use Google sign-in once configured."); },
  signup: () => { throw new Error("Account creation is available through Google sign-in once configured."); },
  logout: () => { location.href = "index.html"; }
});