/**
 * Flutterwave payment service — PREPARED for future integration.
 *
 * This module is intentionally NOT yet implemented. It documents the integration
 * points so the payment system can be wired up in a later phase. None of these
 * functions assume or hardcode payment success.
 *
 * API base: https://api.flutterwave.com/v3
 *
 * Environment variables (see .env.local.example):
 *   FLW_SECRET_KEY              (server only)  Flutterwave secret key
 *   NEXT_PUBLIC_FLW_PUBLIC_KEY  (client)       Flutterwave public key
 *   FLW_ENCRYPTION_KEY          (server only)  optional, card encryption
 */

const notImplemented = (name, detail = "") =>
  new Error(
    `${name}() is not implemented yet. Wire up Flutterwave in lib/payment/flutterwave.js.` +
      (detail ? ` (${detail})` : ""),
  );

/**
 * Verify a transaction server-side.
 * Implementation MUST confirm the returned status is "successful" and that the
 * amount/currency match the order before granting course access.
 * @param {string} transactionId
 * @returns {Promise<object>}
 */
export async function verifyPayment(transactionId) {
  throw notImplemented("verifyPayment", `tx id: ${transactionId}`);
  // TODO: GET https://api.flutterwave.com/v3/transactions/{transactionId}/verify
  //       with Authorization: Bearer <FLW_SECRET_KEY>, then validate data.status,
  //       data.amount and data.currency against the stored order.
}

/**
 * Build the payload for the Flutterwave inline checkout (client-side).
 * Never include the secret key here — only the public key.
 * @param {{ amount:number, currency:string, customer:object, txRef:string, meta?:object }} options
 * @returns {object}
 */
export function buildCheckoutPayload(options = {}) {
  throw notImplemented("buildCheckoutPayload", `options: ${JSON.stringify(options)}`);
  // TODO: return {
  //   public_key: process.env.NEXT_PUBLIC_FLW_PUBLIC_KEY,
  //   tx_ref: options.txRef,
  //   amount: options.amount,
  //   currency: options.currency,
  //   customer: options.customer,
  //   meta: options.meta,
  //   customizations: { title: "Lambo Code Academy" },
  // };
}

/**
 * Generate a unique transaction reference.
 * @param {string} [prefix]
 * @returns {string}
 */
export function generateTxRef(prefix = "LCA") {
  throw notImplemented("generateTxRef", `prefix: ${prefix}`);
  // TODO: return `${prefix}_${Date.now()}_${crypto.randomUUID()}`;
}
