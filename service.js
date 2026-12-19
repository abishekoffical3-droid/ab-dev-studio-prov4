document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("serviceForm");
  const msg = document.getElementById("serviceMessage");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (msg) msg.textContent = "Service requests are temporarily unavailable while secure account and database setup is completed. Please use the Contact page.";
    });
  }
});