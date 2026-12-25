import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPayment } from "@/lib/payment/flutterwave";

export async function finalizePayment({ transactionId, txRef, eventType = "redirect" }) {
  const supabase = createAdminClient();
  const { data: payment, error } = await supabase.from("payments").select("*, course:courses(id, title, slug), order:orders(*)").eq("transaction_reference", txRef).maybeSingle();
  if (error || !payment) return { ok: false, status: "not-found", message: "Payment reference not found." };
  if (payment.payment_status === "successful") return { ok: true, status: "successful", payment };
  if (!transactionId) return { ok: false, status: "failed", message: "Missing Flutterwave transaction id." };
  let transaction;
  try { transaction = await verifyPayment(transactionId); } catch (verificationError) { await recordFailure(supabase, payment, eventType, { message: verificationError.message }); return { ok: false, status: "failed", message: "Payment verification failed." }; }
  const valid = transaction?.status === "successful" && String(transaction.tx_ref) === String(payment.transaction_reference) && String(transaction.currency).toUpperCase() === String(payment.currency).toUpperCase() && Number(transaction.amount) >= Number(payment.amount);
  if (!valid) { await recordFailure(supabase, payment, eventType, transaction); return { ok: false, status: "failed", message: "Payment details did not match the order." }; }
  const verifiedAt = new Date().toISOString();
  await supabase.from("payments").update({ payment_status: "successful", flutterwave_transaction_id: String(transaction.id), payment_method: transaction.payment_type || null, verified_at: verifiedAt }).eq("id", payment.id);
  await supabase.from("orders").update({ order_status: "paid" }).eq("id", payment.order_id);
  const { data: enrollment } = await supabase.from("enrollments").upsert({ student_id: payment.student_id, course_id: payment.course_id, enrollment_status: "enrolled" }, { onConflict: "student_id,course_id" }).select().single();
  await supabase.from("payment_events").insert({ payment_id: payment.id, event_type: eventType, event_payload: transaction });
  await supabase.from("notifications").insert({ user_id: payment.student_id, title: "Course enrolment confirmed", message: `${payment.course?.title || "Your course"} is now available in My Courses.`, type: "enrolment" });
  return { ok: true, status: "successful", payment: { ...payment, payment_status: "successful", verified_at: verifiedAt }, enrollment };
}

async function recordFailure(supabase, payment, eventType, payload) { await supabase.from("payments").update({ payment_status: "failed" }).eq("id", payment.id); await supabase.from("orders").update({ order_status: "failed" }).eq("id", payment.order_id); await supabase.from("payment_events").insert({ payment_id: payment.id, event_type: eventType, event_payload: payload || {} }); }
