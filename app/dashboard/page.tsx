"use client";

/**
 * app/dashboard/page.tsx
 *
 * Staff payment dashboard — accessible at /dashboard (protected by middleware)
 *
 * Features:
 *   - Fetches the most recent 50 payments on load
 *   - Subscribes to Supabase Realtime for live INSERT events
 *   - New payments prepend to the list with a slide-in animation
 *   - Toast notification for 3 seconds when a new payment arrives
 *   - Short beep sound via Web Audio API (no external audio file needed)
 *   - Pulsing green "Live" indicator while realtime is connected
 *   - Logout button calls supabase.auth.signOut() → redirects to /login
 *   - Styled with teal/slate medical aesthetic matching the site
 */

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Payment {
  id: string;
  amount: number;
  payer_name: string;
  payer_upi: string;
  status: string;
  cf_payment_id: string;
  created_at: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Format a UTC timestamp as a local time string like "2:41 PM" */
function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** Format a UTC timestamp as a date string like "3 Jul 2026" */
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Play a short, pleasant notification beep using the Web Audio API.
 * No external file needed — synthesised on the fly.
 */
function playNotificationBeep() {
  try {
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);       // A5
    oscillator.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.1); // C6

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.4);

    // Clean up after playback
    oscillator.onended = () => ctx.close();
  } catch {
    // Ignore errors in environments where AudioContext isn't available
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastPayment, setToastPayment] = useState<Payment | null>(null);
  const [newPaymentId, setNewPaymentId] = useState<string | null>(null); // for row highlight
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch initial data ────────────────────────────────────────────────────

  useEffect(() => {
    async function fetchPayments() {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!error && data) {
        setPayments(data as Payment[]);
      }
      setLoading(false);
    }

    fetchPayments();
  }, []);

  // ── Show toast helper ─────────────────────────────────────────────────────

  const showNewPaymentToast = useCallback((payment: Payment) => {
    // Clear any previous timer
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);

    setToastPayment(payment);
    setShowToast(true);
    setNewPaymentId(payment.id);

    // Auto-hide toast after 3 seconds
    toastTimerRef.current = setTimeout(() => {
      setShowToast(false);
      setNewPaymentId(null);
    }, 3500);
  }, []);

  // ── Realtime subscription ─────────────────────────────────────────────────

  useEffect(() => {
    const channel = supabase
      .channel("payments-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "payments",
        },
        (payload) => {
          const newPayment = payload.new as Payment;

          // Prepend to the list
          setPayments((prev) => [newPayment, ...prev]);

          // Play sound and show toast
          playNotificationBeep();
          showNewPaymentToast(newPayment);
        }
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [showNewPaymentToast]);

  // ── Logout ────────────────────────────────────────────────────────────────

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="bg-gradient-to-r from-teal-700 to-teal-600 text-white px-6 py-4 shadow-lg sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">

          {/* Title + Live indicator */}
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold leading-tight">Payment Dashboard</h1>
              <p className="text-teal-200 text-xs">HitechLabs Diagnostics · Staff Portal</p>
            </div>

            {/* Pulsing Live dot */}
            <div
              id="live-indicator"
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                isLive
                  ? "bg-green-500/20 text-green-300 border border-green-400/40"
                  : "bg-slate-500/20 text-slate-400 border border-slate-400/30"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLive ? "bg-green-400 animate-pulse" : "bg-slate-500"
                }`}
              />
              {isLive ? "Live" : "Connecting…"}
            </div>
          </div>

          {/* Logout button */}
          <button
            id="logout-btn"
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium px-4 py-2 rounded-xl transition"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>
        </div>
      </header>

      {/* ── Toast notification ──────────────────────────────────────────────── */}
      <div
        id="payment-toast"
        className={`fixed top-20 right-6 z-50 transition-all duration-500 ${
          showToast
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-full pointer-events-none"
        }`}
      >
        <div className="bg-white border-l-4 border-green-500 rounded-xl shadow-2xl px-5 py-4 max-w-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 text-green-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-sm">Payment Received!</p>
              {toastPayment && (
                <>
                  <p className="text-green-600 font-bold text-lg">
                    ₹{Number(toastPayment.amount).toLocaleString("en-IN")}
                  </p>
                  <p className="text-slate-500 text-xs">{toastPayment.payer_name}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content ────────────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 py-8">

        {/* Summary bar */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Payments</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{payments.length}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Amount</p>
            <p className="text-3xl font-bold text-teal-600 mt-1">
              ₹{payments
                .reduce((sum, p) => sum + Number(p.amount), 0)
                .toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 col-span-2 md:col-span-1">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Latest Payment</p>
            <p className="text-lg font-bold text-slate-800 mt-1 truncate">
              {payments.length > 0 ? payments[0].payer_name : "—"}
            </p>
          </div>
        </div>

        {/* Payments table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Recent Payments</h2>
            <span className="text-xs text-slate-400">Showing last {payments.length} entries</span>
          </div>

          {/* Loading skeleton */}
          {loading && (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                    <div className="h-2 bg-slate-100 rounded w-1/2" />
                  </div>
                  <div className="h-5 w-16 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && payments.length === 0 && (
            <div className="py-20 text-center text-slate-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-12 h-12 mx-auto mb-3 text-slate-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
              <p className="font-medium">No payments yet</p>
              <p className="text-sm mt-1">New payments will appear here in real time.</p>
            </div>
          )}

          {/* Payment rows */}
          {!loading && payments.length > 0 && (
            <div className="divide-y divide-slate-50" id="payments-list">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  id={`payment-${payment.id}`}
                  className={`flex items-center gap-4 px-6 py-4 transition-all duration-700 ${
                    newPaymentId === payment.id
                      ? "bg-green-50 border-l-4 border-green-400"
                      : "hover:bg-slate-50 border-l-4 border-transparent"
                  }`}
                >
                  {/* Avatar circle */}
                  <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm flex-shrink-0 uppercase">
                    {payment.payer_name.charAt(0)}
                  </div>

                  {/* Payer info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">
                      {payment.payer_name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{payment.payer_upi}</p>
                  </div>

                  {/* Date + time */}
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-slate-500">{formatDate(payment.created_at)}</p>
                    <p className="text-xs text-slate-400">{formatTime(payment.created_at)}</p>
                  </div>

                  {/* Amount — large, bold, teal */}
                  <div className="text-right min-w-[90px]">
                    <p className="text-lg font-bold text-teal-600">
                      ₹{Number(payment.amount).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* Status badge */}
                  <div className="flex-shrink-0">
                    <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      Received
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
