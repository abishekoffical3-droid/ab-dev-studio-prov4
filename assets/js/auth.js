// Legacy localStorage authentication has been intentionally retired.
// The previous implementation stored plaintext passwords in browser storage.
// Remove those old demo records and never treat them as authenticated accounts.
try {
  localStorage.removeItem("ab_dev_users_v1");
  localStorage.removeItem("ab_dev_session_v1");
} catch (_) {}
window.ABAuth = Object.freeze({
  current: () => null,
  login: () => { throw new Error("Password login is disabled. Use Google sign-in after production setup."); },
  signup: () => { throw new Error("Account creation is available through Google sign-in after production setup."); },
  logout: () => { location.href = "index.html"; }
});
