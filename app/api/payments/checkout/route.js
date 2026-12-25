import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPaymentLink, generateTxRef } from "@/lib/payment/flutterwave";

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in before checkout." }, { status: 401 });
  const body = await request.json();
  const { data: course } = await supabase.from("courses").select("id, title, slug, price, currency, status").eq("slug", body.slug).single();
  if (!course || course.status !== "available" || course.price == null || Number(course.price) <= 0) return NextResponse.json({ error: "This course is not currently available for enrolment." }, { status: 409 });
  const { data: existing } = await supabase.from("enrollments").select("id").eq("student_id", user.id).eq("course_id", course.id).maybeSingle();
  if (existing) return NextResponse.json({ error: "You are already enrolled in this course.", alreadyEnrolled: true }, { status: 409 });
  const admin = createAdminClient();
  const txRef = generateTxRef("LCA");
  const orderReference = generateTxRef("ORD");
  const { data: order, error: orderError } = await admin.from("orders").insert({ student_id: user.id, order_reference: orderReference, total_amount: course.price, currency: course.currency, order_status: "pending" }).select().single();
  if (orderError) return NextResponse.json({ error: "Could not create the order." }, { status: 500 });
  const { data: payment, error: paymentError } = await admin.from("payments").insert({ order_id: order.id, student_id: user.id, course_id: course.id, transaction_reference: txRef, amount: course.price, currency: course.currency, payment_status: "pending" }).select().single();
  if (paymentError) return NextResponse.json({ error: "Could not create the payment attempt." }, { status: 500 });
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const link = await createPaymentLink({ txRef, amount: course.price, currency: course.currency, customer: { email: user.email, name: user.user_metadata?.full_name || user.email }, redirectUrl: `${appUrl}/payment/callback`, meta: { order_id: order.id, payment_id: payment.id, course_id: course.id, student_id: user.id } });
    return NextResponse.json({ link, txRef });
  } catch (error) {
    await admin.from("payments").update({ payment_status: "failed" }).eq("id", payment.id);
    await admin.from("orders").update({ order_status: "failed" }).eq("id", order.id);
    return NextResponse.json({ error: error.message || "Could not start Flutterwave checkout." }, { status: 502 });
  }
}
