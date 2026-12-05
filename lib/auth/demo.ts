import "server-only";

export type DemoCredentials = { email: string; password: string };

/**
 * Reads the demo account from server-only env vars (no NEXT_PUBLIC_ prefix, so
 * they are never inlined into the client bundle). Returns null if either is unset.
 */
export function getDemoCredentials(env: Record<string, string | undefined> = process.env): DemoCredentials | null {
  const email = env.DEMO_EMAIL?.trim();
  const password = env.DEMO_PASSWORD;
  if (!email || !password) return null;
  return { email, password };
}
