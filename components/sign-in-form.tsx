"use client";

import { useActionState } from "react";
import { demoSignIn, signIn, type AuthState } from "@/lib/auth/actions";

const initial: AuthState = { error: null };

export function SignInForm() {
  const [signInState, signInAction, signingIn] = useActionState(signIn, initial);
  const [demoState, demoAction, demoPending] = useActionState(demoSignIn, initial);
  const busy = signingIn || demoPending;
  const error = signInState.error ?? demoState.error;

  return (
    <>
      <div aria-live="polite">
        {error ? (
          <p className="alert" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <form action={signInAction}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={signInState.email}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <button type="submit" className="btn btn-block" disabled={busy}>
          {signingIn ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="divider">or</p>

      <form action={demoAction}>
        <button type="submit" className="btn btn-quiet btn-block" disabled={busy}>
          {demoPending ? "Signing in…" : "Use demo login"}
        </button>
      </form>
    </>
  );
}
