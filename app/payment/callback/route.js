import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { finalizePayment } from "@/lib/payment/finalize";

export async function GET(request) {
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const txRef = url.searchParams.get("tx_ref");
  const transactionId = url.searchParams.get("transaction_id");
  if (!txRef) return NextResponse.redirect(new URL("/payment/failed?reason=missing-reference", url.origin));
  if (status === "cancelled") { const admin = createAdminClient(); const { data: payment } = await admin.from("payments").select("id, order_id").eq("transaction_reference", txRef).maybeSingle(); if (payment) { await admin.from("payments").update({ payment_status: "cancelled" }).eq("id", payment.id).eq("payment_status", "pending"); await admin.from("orders").update({ order_status: "cancelled" }).eq("id", payment.order_id); } return NextResponse.redirect(new URL(`/payment/cancelled?tx_ref=${encodeURIComponent(txRef)}`, url.origin)); }
  const result = await finalizePayment({ transactionId, txRef, eventType: "redirect" });
  return NextResponse.redirect(new URL(result.ok ? `/payment/success?tx_ref=${encodeURIComponent(txRef)}` : `/payment/failed?tx_ref=${encodeURIComponent(txRef)}`, url.origin));
}
