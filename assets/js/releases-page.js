(() => {
  "use strict";
  const select = document.getElementById("release-repo");
  const list = document.getElementById("release-list");
  const status = document.getElementById("release-status");
  if (!select || !list || !status || !window.ABDevGitHubCatalog) return;

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function render(releases) {
    if (!releases.length) {
      list.innerHTML = '<p class="release-empty">No public releases have been published for this project yet.</p>';
      return;
    }
    list.innerHTML = releases.map(release => `
      <article class="release-card">
        <p class="release-muted">${escapeHTML(release.tag)} · ${release.publishedAt ? new Date(release.publishedAt).toLocaleDateString() : "Date unavailable"} ${release.prerelease ? "· Pre-release" : ""}</p>
        <h2>${escapeHTML(release.name)}</h2>
        <p class="release-muted">${escapeHTML(release.notes).slice(0, 1200)}</p>
        <div class="release-assets">
          ${release.assets.map(asset => `<a href="${escapeHTML(asset.downloadUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(asset.name)} · Download</a>`).join("")}
          <a href="${escapeHTML(release.htmlUrl)}" target="_blank" rel="noopener noreferrer">Release details</a>
        </div>
      </article>`).join("");
  }

  async function loadReleases(repository) {
    list.replaceChildren();
    status.textContent = "Loading releases…";
    try {
      const releases = await window.ABDevGitHubCatalog.getPublicReleases(repository);
      render(releases);
      status.textContent = `${releases.length} published release(s) · Synced from GitHub`;
    } catch (error) {
      status.textContent = error.message || "Unable to load releases.";
    }
  }

  async function init() {
    try {
      const repos = await window.ABDevGitHubCatalog.getPublicRepositories();
      const withReleases = [];
      for (const repo of repos) {
        try {
          const releases = await window.ABDevGitHubCatalog.getPublicReleases(repo.name, { perPage: 1 });
          if (releases.length) withReleases.push(repo);
        } catch (_) { /* skip repositories with no accessible releases */ }
      }
      select.innerHTML = withReleases.length
        ? withReleases.map(repo => `<option value="${escapeHTML(repo.name)}">${escapeHTML(repo.name)}</option>`).join("")
        : '<option value="">No published releases yet</option>';
      if (!withReleases.length) {
        status.textContent = "No published public releases were found yet.";
        return;
      }
      await loadReleases(withReleases[0].name);
      select.addEventListener("change", () => select.value && loadReleases(select.value));
    } catch (error) {
      status.textContent = error.message || "Unable to load public projects.";
    }
  }
  init();
})();
