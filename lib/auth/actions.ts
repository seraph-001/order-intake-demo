"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDemoCredentials } from "./demo";

export type AuthState = { error: string | null; email?: string };

const NOT_CONFIGURED = "Sign-in isn't available: Supabase isn't configured for this deployment.";
const BAD_CREDENTIALS = "That email and password don't match an account.";

async function signInWith(email: string, password: string): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.status === 400 ? BAD_CREDENTIALS : "Couldn't sign in. Try again in a moment." };

  return { error: null };
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const result = await signInWith(email, password);
  if (result.error) return { ...result, email };
  redirect("/intake");
}

export async function demoSignIn(): Promise<AuthState> {
  const demo = getDemoCredentials();
  if (!demo) return { error: "Demo login isn't set up for this deployment." };

  const result = await signInWith(demo.email, demo.password);
  if (result.error) return result;
  redirect("/intake");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
