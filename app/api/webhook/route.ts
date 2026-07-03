/**
 * app/api/webhook/route.ts
 *
 * Cashfree payment webhook receiver.
 *
 * Flow:
 *   1. Receive POST request from Cashfree
 *   2. Verify HMAC-SHA256 signature to reject forged requests
 *   3. Parse the payload and check for PAYMENT_SUCCESS event
 *   4. Insert a new row into the Supabase `payments` table using the
 *      service-role admin client (bypasses RLS — server-side only)
 *   5. Return 200 immediately (Cashfree requires fast acknowledgment)
 *
 * Cashfree webhook signature verification (v2 PG):
 *   - Signature header: x-webhook-signature
 *   - Timestamp header: x-webhook-timestamp
 *   - Algorithm: HMAC-SHA256
 *   - Message: timestamp + rawBody  (concatenated as strings)
 *   - Key: CASHFREE_WEBHOOK_SECRET
 *
 * Docs: https://docs.cashfree.com/docs/webhook-verification
 */

import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// ─── Signature verification ───────────────────────────────────────────────────

/**
 * Verify the Cashfree v2 webhook signature.
 *
 * @param rawBody   - The raw request body as a string (do NOT parse it first)
 * @param timestamp - Value from the x-webhook-timestamp header
 * @param signature - Value from the x-webhook-signature header
 * @returns true if the signature is valid
 */
function verifyCashfreeSignature(
  rawBody: string,
  timestamp: string,
  signature: string
): boolean {
  const secret = process.env.CASHFREE_WEBHOOK_SECRET;

  if (!secret) {
    console.error("[webhook] CASHFREE_WEBHOOK_SECRET is not set");
    return false;
  }

  // Cashfree signs: timestamp + rawBody
  const message = timestamp + rawBody;
  const expectedHmac = createHmac("sha256", secret)
    .update(message)
    .digest("base64");

  // Use timing-safe comparison to prevent timing attacks
  try {
    const expectedBuf = Buffer.from(expectedHmac, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");

    if (expectedBuf.length !== receivedBuf.length) return false;
    return timingSafeEqual(expectedBuf, receivedBuf);
  } catch {
    return false;
  }
}

// ─── POST handler ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  // Read raw body as text — must be done BEFORE any JSON parsing
  const rawBody = await request.text();

  // Extract Cashfree signature headers
  const signature = request.headers.get("x-webhook-signature") ?? "";
  const timestamp = request.headers.get("x-webhook-timestamp") ?? "";

  // ── Step 1: Verify signature ──────────────────────────────────────────────

  if (!signature || !timestamp) {
    console.warn("[webhook] Missing signature or timestamp headers");
    return NextResponse.json({ error: "Missing headers" }, { status: 401 });
  }

  const isValid = verifyCashfreeSignature(rawBody, timestamp, signature);

  if (!isValid) {
    console.warn("[webhook] Invalid Cashfree signature — rejecting request");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // ── Step 2: Parse payload ─────────────────────────────────────────────────

  let payload: Record<string, unknown>;

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Cashfree v2 payload shape:
  // {
  //   "type": "PAYMENT_SUCCESS_WEBHOOK",
  //   "data": {
  //     "payment": {
  //       "cf_payment_id": "...",
  //       "payment_amount": 500,
  //       "payment_status": "SUCCESS",
  //       ...
  //     },
  //     "customer_details": {
  //       "customer_name": "...",
  //       "customer_phone": "..."
  //     },
  //     "payment_method": {
  //       "upi": { "upi_id": "..." }
  //     },
  //     "order": { "order_id": "..." }
  //   }
  // }

  const eventType = payload.type as string;

  // ── Step 3: Only process PAYMENT_SUCCESS events ───────────────────────────

  if (eventType !== "PAYMENT_SUCCESS_WEBHOOK") {
    // Acknowledge other events without processing them
    return NextResponse.json({ received: true, processed: false }, { status: 200 });
  }

  const data = payload.data as Record<string, unknown>;
  const paymentObj = data?.payment as Record<string, unknown>;
  const customerDetails = data?.customer_details as Record<string, unknown>;
  const paymentMethod = data?.payment_method as Record<string, unknown>;

  // Extract fields — use fallbacks if fields are missing
  const cfPaymentId = String(paymentObj?.cf_payment_id ?? "");
  const amount = Number(paymentObj?.payment_amount ?? 0);
  const payerName = String(customerDetails?.customer_name ?? "Unknown");

  // UPI ID may be under payment_method.upi.upi_id
  const upiDetails = paymentMethod?.upi as Record<string, unknown> | undefined;
  const payerUpi = String(
    upiDetails?.upi_id ?? customerDetails?.customer_phone ?? "N/A"
  );

  // Validate required fields
  if (!cfPaymentId || amount <= 0) {
    console.error("[webhook] Missing required payment fields", { cfPaymentId, amount });
    return NextResponse.json({ error: "Missing payment data" }, { status: 400 });
  }

  // ── Step 4: Insert into Supabase ──────────────────────────────────────────

  const { error: dbError } = await supabaseAdmin.from("payments").insert({
    amount,
    payer_name: payerName,
    payer_upi: payerUpi,
    status: "PAYMENT_SUCCESS",
    cf_payment_id: cfPaymentId,
    // created_at defaults to now() in the DB schema
  });

  if (dbError) {
    // If it's a unique constraint violation (duplicate webhook), ignore it
    if (dbError.code === "23505") {
      console.log("[webhook] Duplicate payment ignored:", cfPaymentId);
      return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }

    console.error("[webhook] DB insert error:", dbError);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  console.log("[webhook] Payment inserted:", cfPaymentId, "₹", amount);

  // ── Step 5: Acknowledge quickly ───────────────────────────────────────────

  return NextResponse.json({ received: true, processed: true }, { status: 200 });
}

// Reject all other HTTP methods
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
