import { createPrivateKey } from "node:crypto";
import { SignJWT } from "jose";

const MUX_API = "https://api.mux.com/video/v1";

function muxConfig() {
  const tokenId = process.env.MUX_TOKEN_ID;
  const tokenSecret = process.env.MUX_TOKEN_SECRET;
  if (!tokenId || !tokenSecret) throw new Error("Mux is not configured. Add MUX_TOKEN_ID and MUX_TOKEN_SECRET on the server.");
  return { tokenId, tokenSecret };
}

function muxHeaders() {
  const { tokenId, tokenSecret } = muxConfig();
  return { Authorization: `Basic ${Buffer.from(`${tokenId}:${tokenSecret}`).toString("base64")}`, "Content-Type": "application/json" };
}

export function selectedVideoProvider() { return "mux"; }

async function muxRequest(path, options = {}) {
  const response = await fetch(`${MUX_API}${path}`, { ...options, headers: { ...muxHeaders(), ...(options.headers || {}) }, cache: "no-store" });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.messages?.join(" ") || result.error?.message || "Mux API request failed.");
  return result.data;
}

export async function createVideoUploadUrl() {
  const upload = await muxRequest("/uploads", { method: "POST", body: JSON.stringify({ cors_origin: process.env.NEXT_PUBLIC_SITE_URL || "*", new_asset_settings: { playback_policies: ["signed"], video_quality: "basic" } }) });
  return { uploadUrl: upload.url, uploadId: upload.id };
}

export async function getUploadStatus(uploadId) { return muxRequest(`/uploads/${encodeURIComponent(uploadId)}`); }
export async function getAsset(assetId) { return muxRequest(`/assets/${encodeURIComponent(assetId)}`); }
export async function deleteAsset(assetId) { await muxRequest(`/assets/${encodeURIComponent(assetId)}`, { method: "DELETE" }); }

export async function getVideoStatus(assetId, uploadId) {
  let assetIdToCheck = assetId;
  if (uploadId) {
    const upload = await getUploadStatus(uploadId);
    if (upload.asset_id) assetIdToCheck = upload.asset_id;
    else return { processingStatus: "processing", assetId: assetIdToCheck, uploadId };
  }
  const asset = await getAsset(assetIdToCheck);
  const playback = asset.playback_ids?.find((item) => item.policy === "signed");
  return { processingStatus: asset.status === "ready" ? "ready" : asset.status === "errored" ? "error" : "processing", assetId: asset.id, playbackId: playback?.id || null, durationSeconds: Math.round(asset.duration || 0) || null, thumbnailUrl: playback?.id ? `https://image.mux.com/${playback.id}/thumbnail.jpg` : null };
}

export async function createPlaybackToken(playbackId, type = "video") {
  const keyId = process.env.MUX_SIGNING_KEY_ID;
  const privateKey = process.env.MUX_SIGNING_KEY_PRIVATE;
  if (!keyId || !privateKey) throw new Error("Mux signed playback is not configured. Add MUX_SIGNING_KEY_ID and MUX_SIGNING_KEY_PRIVATE on the server.");
  const configuredKey = privateKey.replace(/\\n/g, "\n");
  const keyPem = configuredKey.includes("BEGIN") ? configuredKey : Buffer.from(configuredKey, "base64").toString("utf8");
  const key = createPrivateKey({ key: keyPem, format: "pem", type: keyPem.includes("RSA PRIVATE KEY") ? "pkcs1" : "pkcs8" });
  return new SignJWT({ sub: playbackId, aud: type }).setProtectedHeader({ alg: "RS256", kid: keyId }).setIssuedAt().setExpirationTime("15m").sign(key);
}
