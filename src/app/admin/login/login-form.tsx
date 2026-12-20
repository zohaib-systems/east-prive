"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AdminLoginForm() {
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const queryError = searchParams.get("error");
  const errorMessage = queryError === "not-admin"
    ? "This account has not been granted admin access."
    : queryError === "link"
      ? "That sign-in link has expired or could not be verified. Request a new one."
      : "";

  async function sendSignInLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: String(formData.get("email") ?? "").trim(),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setMessage("Could not send a sign-in link. Check the email address and try again.");
      setSubmitting(false);
      return;
    }

    setMessage("If this email belongs to an invited account, a secure sign-in link is on its way.");
    setSubmitting(false);
  }

  return (
    <main id="main-content" className="simple-page admin-login-page">
      <p className="eyebrow">EAST PRIVÉ · ADMIN</p>
      <h1>Sign in.</h1>
      <p className="page-lede">Access is limited to accounts invited by the store owner.</p>
      {!isSupabaseConfigured() ? (
        <section className="admin-setup-notice">
          <h2>Supabase setup required</h2>
          <p>Add your project URL and publishable key to <code>.env.local</code>, then apply the database migration.</p>
          <p className="form-note">Setup steps are documented in the project README.</p>
        </section>
      ) : (
        <form className="checkout-form admin-login-form" onSubmit={sendSignInLink}>
          <label>Invited email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          {(message || errorMessage) && <p className="form-error" role="status">{message || errorMessage}</p>}
          <button className="button button-dark" type="submit" disabled={submitting}>
            {submitting ? "SENDING LINK…" : "EMAIL ME A SIGN-IN LINK"}
          </button>
        </form>
      )}
      <Link className="text-link" href="/">RETURN TO STORE</Link>
    </main>
  );
}
