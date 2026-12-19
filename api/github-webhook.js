const crypto = require("node:crypto");

async function rawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return Buffer.from(req.body);
  const chunks = [];
  for await (const chunk of req) {\n    const part = Buffer.from(chunk);\n    if (chunks.reduce((n, item) => n + item.length, 0) + part.length > 1024 * 1024) throw new Error("Payload too large");\n    chunks.push(part);\n  }
  return Buffer.concat(chunks);
}
function safeEqual(a, b) {
  const left = Buffer.from(a || "");
  const right = Buffer.from(b || "");
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !supabaseUrl || !serviceKey) {
    return res.status(503).json({ error: "Webhook integration is not configured" });
  }
  let raw;
  try { raw = await rawBody(req); } catch { return res.status(400).json({ error: "Unable to read request body" }); }
  const signature = req.headers["x-hub-signature-256"] || "";
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (!safeEqual(signature, expected)) return res.status(401).json({ error: "Invalid webhook signature" });

  const event = req.headers["x-github-event"];
  if (event !== "release") return res.status(202).json({ ignored: true, reason: "Unsupported event" });
  let payload;
  try { payload = JSON.parse(raw.toString("utf8")); } catch { return res.status(400).json({ error: "Invalid JSON" }); }
  const action = payload.action;
  const release = payload.release;
  const repository = payload.repository;
  if (!release || !repository || repository.full_name?.split("/")[0] !== "abishekoffical3-droid") {
    return res.status(202).json({ ignored: true, reason: "Repository not allowed" });
  }
  if (!["published", "released", "prereleased", "edited"].includes(action)) {
    return res.status(202).json({ ignored: true, reason: "Release action ignored" });
  }
  const row = {
    repository: repository.name,
    github_release_id: release.id,
    tag_name: release.tag_name,
    release_name: release.name || release.tag_name,
    html_url: release.html_url,
    published_at: release.published_at,
    prerelease: Boolean(release.prerelease),
    payload: {
      body: release.body || "",
      draft: Boolean(release.draft),
      assets: (release.assets || []).map(a => ({
        name: a.name, size: a.size, content_type: a.content_type,
        browser_download_url: a.browser_download_url
      }))
    },
    synced_at: new Date().toISOString()
  };
  const endpoint = supabaseUrl.replace(/\/$/, "") + "/rest/v1/release_catalog?on_conflict=repository,github_release_id";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: "Bearer " + serviceKey,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal"
    },
    body: JSON.stringify(row)
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Release sync failed", response.status, detail.slice(0, 500));
    return res.status(502).json({ error: "Release sync failed" });
  }
  return res.status(200).json({ synced: true, repository: repository.name, tag: release.tag_name });
}
module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
