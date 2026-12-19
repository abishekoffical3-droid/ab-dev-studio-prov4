module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const auth = req.headers.authorization || "";
  if (!url || !anon || !service) return res.status(503).json({ error: "Backend is not configured" });
  if (!auth.startsWith("Bearer ")) return res.status(401).json({ error: "Sign-in required" });

  const base = url.replace(/\/$/, "");
  const userResponse = await fetch(base + "/auth/v1/user", {
    headers: { apikey: anon, Authorization: auth }
  });
  if (!userResponse.ok) return res.status(401).json({ error: "Invalid session" });
  const user = await userResponse.json();

  const profileResponse = await fetch(base + "/rest/v1/profiles?id=eq." + encodeURIComponent(user.id) + "&select=role", {
    headers: { apikey: service, Authorization: "Bearer " + service }
  });
  if (!profileResponse.ok) return res.status(502).json({ error: "Unable to verify account role" });
  const profiles = await profileResponse.json();
  if (profiles[0]?.role !== "admin") return res.status(403).json({ error: "Admin access required" });

  const [usersResponse, requestsResponse, releasesResponse] = await Promise.all([
    fetch(base + "/rest/v1/profiles?select=id", { headers: { apikey: service, Authorization: "Bearer " + service, Prefer: "count=exact", Range: "0-0" } }),
    fetch(base + "/rest/v1/service_requests?select=id,status,created_at&order=created_at.desc&limit=20", { headers: { apikey: service, Authorization: "Bearer " + service } }),
    fetch(base + "/rest/v1/release_catalog?select=repository,tag_name,html_url,published_at&order=published_at.desc&limit=10", { headers: { apikey: service, Authorization: "Bearer " + service } })
  ]);
  if (![usersResponse, requestsResponse, releasesResponse].every(r => r.ok)) return res.status(502).json({ error: "Unable to load admin overview" });
  const range = usersResponse.headers.get("content-range") || "*/0";
  return res.status(200).json({
    userCount: Number(range.split("/").pop()) || 0,
    recentServiceRequests: await requestsResponse.json(),
    recentReleases: await releasesResponse.json()
  });
};
