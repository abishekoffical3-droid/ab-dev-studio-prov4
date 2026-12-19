/**
 * AB DEV STUDIO — public GitHub repository/release catalog.
 * Browser-safe: accesses public repositories only. No token or secrets.
 */
(() => {
  "use strict";

  const OWNER = "abishekoffical3-droid";
  const API = "https://api.github.com";
  const cache = new Map();

  async function request(path) {
    if (cache.has(path)) return cache.get(path);
    const response = await fetch(API + path, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) {
      const error = new Error(
        response.status === 403 || response.status === 429
          ? "GitHub API rate limit reached. Please try again later."
          : response.status === 404
            ? "Public GitHub resource not found."
            : "Unable to load GitHub data."
      );
      error.status = response.status;
      throw error;
    }
    const data = await response.json();
    cache.set(path, data);
    return data;
  }

  async function getPublicRepositories({ page = 1, perPage = 100 } = {}) {
    const repos = await request(
      `/users/${encodeURIComponent(OWNER)}/repos?type=public&sort=updated&per_page=${Math.min(Math.max(perPage, 1), 100)}&page=${Math.max(1, page)}`
    );
    return repos
      .filter(repo => !repo.private && !repo.fork && !repo.archived)
      .map(repo => ({
        name: repo.name,
        description: repo.description || "",
        htmlUrl: repo.html_url,
        language: repo.language,
        stars: repo.stargazers_count,
        updatedAt: repo.updated_at,
        defaultBranch: repo.default_branch
      }));
  }

  async function getPublicReleases(repository, { page = 1, perPage = 30 } = {}) {
    if (!/^[a-zA-Z0-9._-]+$/.test(repository)) {
      throw new TypeError("Invalid repository name.");
    }
    const releases = await request(
      `/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(repository)}/releases?per_page=${Math.min(Math.max(perPage, 1), 100)}&page=${Math.max(1, page)}`
    );
    return releases
      .filter(release => !release.draft)
      .map(release => ({
        tag: release.tag_name,
        name: release.name || release.tag_name,
        notes: release.body || "",
        publishedAt: release.published_at,
        prerelease: Boolean(release.prerelease),
        htmlUrl: release.html_url,
        assets: (release.assets || []).map(asset => ({
          name: asset.name,
          size: asset.size,
          downloadUrl: asset.browser_download_url,
          contentType: asset.content_type,
          downloads: asset.download_count
        }))
      }));
  }

  window.ABDevGitHubCatalog = Object.freeze({
    owner: OWNER,
    getPublicRepositories,
    getPublicReleases
  });
})();
