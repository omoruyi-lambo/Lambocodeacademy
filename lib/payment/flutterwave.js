import crypto from "node:crypto";

const API_BASE = "https://api.flutterwave.com/v3";

function secretKey() { if (!process.env.FLW_SECRET_KEY) throw new Error("Flutterwave is not configured."); return process.env.FLW_SECRET_KEY; }

export function generateTxRef(prefix = "LCA") { return `${prefix}_${Date.now()}_${crypto.randomUUID()}`; }

export function buildPayloadHash({ amount, currency, customerEmail, txRef }) {
  const hashedSecret = crypto.createHash("sha256").update(secretKey(), "utf8").digest("hex");
  return crypto.createHash("sha256").update(`${amount}${currency}${customerEmail}${txRef}${hashedSecret}`, "utf8").digest("hex");
}

async function flutterwaveRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers: { Authorization: `Bearer ${secretKey()}`, "Content-Type": "application/json", ...(options.headers || {}) }, cache: "no-store" });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.status === "error") throw new Error(body.message || "Flutterwave request failed.");
  return body;
}

export async function createPaymentLink({ txRef, amount, currency, customer, redirectUrl, meta }) {
  const payload = { tx_ref: txRef, amount, currency, redirect_url: redirectUrl, customer, meta, customizations: { title: "Lambo Code Academy", description: "Course enrolment" }, payment_options: "card,account,banktransfer,ussd,mobilemoney" };
  payload.payload_hash = buildPayloadHash({ amount, currency, customerEmail: customer.email, txRef });
  const result = await flutterwaveRequest("/payments", { method: "POST", body: JSON.stringify(payload) });
  if (!result.data?.link) throw new Error("Flutterwave did not return a checkout link.");
  return result.data.link;
}

export async function verifyPayment(transactionId) {
  const result = await flutterwaveRequest(`/transactions/${encodeURIComponent(String(transactionId))}/verify`);
  return result.data;
}
