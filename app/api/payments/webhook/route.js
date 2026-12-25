import { NextResponse } from "next/server";
import { finalizePayment } from "@/lib/payment/finalize";

export async function POST(request) {
  const signature = request.headers.get("verif-hash");
  if (!process.env.FLW_SECRET_HASH || !signature || signature !== process.env.FLW_SECRET_HASH) return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  const payload = await request.json();
  const transactionId = payload?.data?.id;
  const txRef = payload?.data?.tx_ref;
  if (!transactionId || !txRef) return NextResponse.json({ received: true });
  const result = await finalizePayment({ transactionId, txRef, eventType: payload.event || "webhook" });
  return NextResponse.json({ received: true });
}
