const CLOUDFLARE_API = "https://api.cloudflare.com/client/v4";

function cloudflareConfig() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !apiToken) {
    throw new Error("Cloudflare Stream is not configured. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in Vercel.");
  }
  return { accountId, apiToken };
}

export function selectedVideoProvider() {
  return process.env.VIDEO_PROVIDER || "cloudflare_stream";
}

export async function createVideoUploadUrl({ maxDurationSeconds = 7200 } = {}) {
  const { accountId, apiToken } = cloudflareConfig();
  const response = await fetch(`${CLOUDFLARE_API}/accounts/${accountId}/stream/direct_upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ maxDurationSeconds }),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.errors?.[0]?.message || "Could not create a video upload.");
  return { uploadUrl: result.result.uploadURL, assetId: result.result.uid };
}

export async function createPlaybackToken(assetId) {
  const { accountId, apiToken } = cloudflareConfig();
  const response = await fetch(`${CLOUDFLARE_API}/accounts/${accountId}/stream/${encodeURIComponent(assetId)}/token`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 15 * 60 }),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.errors?.[0]?.message || "Could not create playback access.");
  return result.result.token;
}

export async function getVideoStatus(assetId) {
  const { accountId, apiToken } = cloudflareConfig();
  const response = await fetch(`${CLOUDFLARE_API}/accounts/${accountId}/stream/${encodeURIComponent(assetId)}`, { headers: { Authorization: `Bearer ${apiToken}` }, cache: "no-store" });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.errors?.[0]?.message || "Could not read video processing status.");
  const state = result.result?.status?.state;
  return { processingStatus: state === "ready" ? "ready" : state === "error" ? "error" : "processing", durationSeconds: Math.round(result.result?.duration || 0) || null, thumbnailUrl: result.result?.thumbnail || null };
}

export function playbackUrls(token) {
  const subdomain = process.env.CLOUDFLARE_STREAM_SUBDOMAIN;
  if (!subdomain) return { iframeUrl: `https://iframe.videodelivery.net/${token}` };
  return {
    playbackUrl: `https://${subdomain}.cloudflarestream.com/${token}/manifest/video.m3u8`,
    iframeUrl: `https://iframe.videodelivery.net/${token}`,
  };
}
