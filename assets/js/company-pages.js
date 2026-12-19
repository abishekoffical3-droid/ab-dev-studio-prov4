(() => {
  "use strict";
  const OWNER = "abishekoffical3-droid";
  const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  document.addEventListener("DOMContentLoaded", () => {
    document.body.classList.add("ab-company");
    document.querySelectorAll(".logo-text").forEach(el => el.textContent = "AB DEV STUDIO");
    document.querySelectorAll(".logo").forEach(el => el.setAttribute("aria-label", "AB DEV STUDIO home"));
    const main = document.querySelector("main");
    if (!main) return;
    const page = location.pathname.split("/").pop().replace(".html", "") || "index";
    const shell = (kicker, title, intro, content) => `
      <section class="company-section"><div class="company-wrap">
        <div class="company-kicker">${kicker}</div><h1 class="company-heading">${title}</h1>
        <p class="company-muted">${intro}</p>${content}
      </div></section>`;
    const pages = {
      about: shell("ABOUT AB DEV STUDIO", "Technology with a <span class='text-gradient'>clear purpose.</span>", "AB DEV STUDIO is an independent software development company based in Nepal. We focus on useful digital products, AI-powered experiences, Android applications and modern web platforms.", `
        <div class="company-founder" style="margin-top:48px"><img src="assets/images/profile.jpg" alt="Founder and CEO of AB DEV STUDIO"><div><div class="company-kicker">FOUNDER & CEO</div><h2>KARAN BAHADUR BHUSAL DARJI</h2><p class="company-muted">Building a technology company with a focus on intelligent software, hands-free AI and practical digital experiences.</p><a class="company-link" href="https://github.com/${OWNER}" target="_blank" rel="noopener noreferrer">GitHub profile ↗</a></div></div>
        <div class="company-section"><div class="company-kicker">OUR FOCUS</div><div class="company-grid"><article class="company-card"><div class="company-card-content"><h3>AI & Voice</h3><p>Voice-first interfaces and permission-based assistant experiences.</p></div></article><article class="company-card"><div class="company-card-content"><h3>Mobile Software</h3><p>Android applications designed around useful workflows.</p></div></article><article class="company-card"><div class="company-card-content"><h3>Web Platforms</h3><p>Responsive digital products and company websites.</p></div></article></div></div>`),
      projects: shell("PROJECTS & PRODUCTS", "Built to make an <span class='text-gradient'>impact.</span>", "Explore public software repositories and product work from AB DEV STUDIO. Project links below are loaded directly from the public GitHub profile.", `
        <article class="company-priya" style="margin:35px 0"><img src="assets/images/priya-ai-visual.svg" alt="PRIYA AI flagship product artwork"><div><div class="company-kicker">FLAGSHIP PRODUCT</div><h2 class="company-heading">PRIYA AI</h2><p class="company-muted">A hands-free AI assistant in development, focused on natural voice interaction, multilingual support and permission-based device workflows.</p><a class="company-link" href="https://github.com/${OWNER}" target="_blank" rel="noopener noreferrer">Follow development ↗</a></div></article>
        <div id="real-projects" class="company-grid"><p class="company-muted">Loading public GitHub projects…</p></div>`),
      skills: shell("CAPABILITIES", "Engineering across the <span class='text-gradient'>product lifecycle.</span>", "AB DEV STUDIO brings together product thinking, software engineering and interface design to create useful digital experiences.", `
        <div class="company-grid"><article class="company-card"><div class="company-card-content"><h3>AI & Automation</h3><p>Voice interfaces, conversational experiences, API integration and workflow automation.</p></div></article><article class="company-card"><div class="company-card-content"><h3>Web Engineering</h3><p>Responsive frontend development, backend APIs, authentication and deployment architecture.</p></div></article><article class="company-card"><div class="company-card-content"><h3>Android Development</h3><p>Mobile app architecture, user experience, device permissions and integrations.</p></div></article></div>`),
      services: shell("SERVICES", "From idea to <span class='text-gradient'>working product.</span>", "AB DEV STUDIO develops digital products and software experiences for individuals, creators and businesses.", `
        <div class="company-grid"><article class="company-card"><div class="company-card-content"><h3>Website Development</h3><p>Responsive company websites, landing pages and web platforms.</p></div></article><article class="company-card"><div class="company-card-content"><h3>AI Assistant Development</h3><p>Voice-first assistant prototypes, conversational interfaces and AI integrations.</p></div></article><article class="company-card"><div class="company-card-content"><h3>Android Applications</h3><p>Mobile app development, interface implementation and API connectivity.</p></div></article></div><p style="margin-top:32px"><a class="btn btn-primary" href="contact.html">Discuss a project ↗</a></p>`),
      resume: shell("COMPANY PROFILE", "AB DEV STUDIO <span class='text-gradient'>at a glance.</span>", "An independent software development company from Nepal focused on AI products, Android applications and modern web platforms.", `
        <div class="company-priya" style="margin-top:35px"><img src="assets/images/project-ai-platform.svg" alt="AB DEV STUDIO software engineering artwork"><div><h2>Building intelligent software. Powering hands-free AI.</h2><p class="company-muted">Flagship product: PRIYA AI. Public code and project updates are available through GitHub.</p><a class="company-link" href="https://github.com/${OWNER}" target="_blank" rel="noopener noreferrer">View public repositories ↗</a></div></div>`)
    };
    if (pages[page]) main.innerHTML = pages[page];
    if (page === "projects") {
      const target = document.getElementById("real-projects");
      fetch("https://api.github.com/users/" + OWNER + "/repos?type=public&sort=updated&per_page=100", {headers:{Accept:"application/vnd.github+json"}})
        .then(r => { if (!r.ok) throw new Error("GitHub projects are temporarily unavailable."); return r.json(); })
        .then(items => {
          const repos = items.filter(x => !x.private && !x.fork && !x.archived);
          target.innerHTML = repos.length ? repos.map((x,i) => `<article class="company-card"><img src="${["assets/images/project-ai-platform.svg","assets/images/project-android-app.svg","assets/images/project-web-platform.svg"][i%3]}" alt="Software project artwork" loading="lazy"><div class="company-card-content"><h3>${safe(x.name)}</h3><p>${safe(x.description || "Public software project by AB DEV STUDIO.")}</p><p class="company-muted">${safe(x.language || "Software")} · ★ ${Number(x.stargazers_count)||0}</p><a class="company-link" href="${safe(x.html_url)}" target="_blank" rel="noopener noreferrer">Open repository ↗</a></div></article>`).join("") : "<p class='company-muted'>No public repositories are available yet.</p>";
        }).catch(err => target.textContent = err.message);
    }
    const footer = document.querySelector("footer");
    if (footer && pages[page]) footer.innerHTML = '<div class="company-footer"><strong>AB DEV STUDIO</strong><span>Building intelligent software. Powering hands-free AI.</span><span>© ' + new Date().getFullYear() + ' AB DEV STUDIO</span><a href="https://github.com/' + OWNER + '">GitHub ↗</a></div>';
  });
})();