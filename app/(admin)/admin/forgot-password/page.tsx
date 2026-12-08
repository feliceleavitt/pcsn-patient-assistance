"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";

export default function VolunteerForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [delivery, setDelivery] = useState<"accepted" | "not_confirmed" | null>(null);
  const [approval, setApproval] = useState<"approved" | "not_approved" | null>(null);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(""); setDelivery(null); setApproval(null);
    try {
      const response = await fetch("/api/admin/forgot-password", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to request a reset. Please try again.");
      setSent(true);
      setDelivery(result.delivery === "accepted" || result.delivery === "not_confirmed" ? result.delivery : null);
      setApproval(result.approval === "approved" || result.approval === "not_approved" ? result.approval : null);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to connect. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="grid min-h-screen place-items-center p-5">
    <form onSubmit={submit} className="grid w-full max-w-md gap-5 rounded-md bg-white p-6 shadow-soft">
      <div><p className="text-sm font-semibold uppercase tracking-wide text-pine">Volunteer access</p>
        <h1 className="mt-2 text-2xl font-semibold">Forgot your password?</h1></div>
      {sent ? <div role="status" className="grid gap-3 rounded-md bg-paper p-4 text-sm leading-6">
        <p>{approval === "approved" ? "This email is approved for volunteer access in this staging Preview." : approval === "not_approved" ? "This email is not approved for volunteer access in this staging Preview." : "For privacy, we cannot confirm whether an email is approved for volunteer access."}</p>
        <p>{delivery === "accepted" ? <>Reset email accepted for delivery. Look for an email from the configured PCSN portal sender with the subject <strong>“Reset your PCSN volunteer portal password”</strong>. Check Inbox, Spam, Promotions, and any organization quarantine. The one-time link expires within 30 minutes.</> : delivery === "not_confirmed" ? <>We could not confirm reset-email delivery. No password was changed. Check the Preview email sender and recipient configuration with your PCSN portal administrator before trying again.</> : "If this email is approved for volunteer access, you will receive a reset link shortly. Check your inbox and spam folder. The link expires within 30 minutes."}</p>
        <p><strong>The volunteer portal is only for volunteers working with PCSN.</strong> If you work with PCSN and need access, contact your PCSN portal administrator to request approval for your work email.</p>
        <p>Need help with medical bills, medication costs, or other financial needs? Use the patient portal to create an account and submit an application.</p>
        <Link href="/patient/login" className="w-fit font-semibold text-pine underline">Go to patient portal</Link>
      </div> : <>
        <p className="text-sm leading-6 text-slate-600">Enter your approved volunteer email address. We’ll email you a link to choose a new password.</p>
        <TextField label="Email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
        {error ? <p role="alert" className="text-sm text-coral">{error}</p> : null}
        <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
      </>}
      <Link href="/admin/login" className="text-sm font-semibold text-pine underline">Back to volunteer login</Link>
    </form>
  </main>;
}
