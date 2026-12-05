import { beforeEach, describe, expect, it, vi } from "vitest";

const signInWithPassword = vi.fn();
const createClient = vi.fn();
const redirect = vi.fn((path: string) => {
  throw new Error(`NEXT_REDIRECT:${path}`);
});

vi.mock("@/lib/supabase/server", () => ({ createClient }));
vi.mock("next/navigation", () => ({ redirect }));

const { demoSignIn } = await import("@/lib/auth/actions");
const { getDemoCredentials } = await import("@/lib/auth/demo");

describe("getDemoCredentials", () => {
  it("reads DEMO_EMAIL and DEMO_PASSWORD", () => {
    expect(getDemoCredentials({ DEMO_EMAIL: " demo@example.com ", DEMO_PASSWORD: "pw" })).toEqual({
      email: "demo@example.com",
      password: "pw",
    });
  });

  it.each([{}, { DEMO_EMAIL: "demo@example.com" }, { DEMO_PASSWORD: "pw" }, { DEMO_EMAIL: " ", DEMO_PASSWORD: "pw" }])(
    "returns null when env is incomplete: %o",
    (env) => {
      expect(getDemoCredentials(env)).toBeNull();
    },
  );
});

describe("demoSignIn", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    signInWithPassword.mockReset();
    redirect.mockClear();
    createClient.mockReset().mockResolvedValue({ auth: { signInWithPassword } });
  });

  it("signs in with the env credentials and redirects to /intake", async () => {
    vi.stubEnv("DEMO_EMAIL", "demo@example.com");
    vi.stubEnv("DEMO_PASSWORD", "demo-pass");
    signInWithPassword.mockResolvedValue({ data: {}, error: null });

    await expect(demoSignIn()).rejects.toThrow("NEXT_REDIRECT:/intake");
    expect(signInWithPassword).toHaveBeenCalledWith({ email: "demo@example.com", password: "demo-pass" });
  });

  it("fails cleanly without calling Supabase when env is missing", async () => {
    vi.stubEnv("DEMO_EMAIL", "");
    vi.stubEnv("DEMO_PASSWORD", "");

    await expect(demoSignIn()).resolves.toEqual({ error: "Demo login isn't set up for this deployment." });
    expect(createClient).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("returns an error and does not redirect when Supabase rejects the credentials", async () => {
    vi.stubEnv("DEMO_EMAIL", "demo@example.com");
    vi.stubEnv("DEMO_PASSWORD", "wrong");
    signInWithPassword.mockResolvedValue({ data: {}, error: { status: 400, message: "Invalid login credentials" } });

    const state = await demoSignIn();
    expect(state.error).toMatch(/don't match/);
    expect(state.error).not.toContain("wrong");
    expect(redirect).not.toHaveBeenCalled();
  });

  it("returns an error when Supabase is not configured", async () => {
    vi.stubEnv("DEMO_EMAIL", "demo@example.com");
    vi.stubEnv("DEMO_PASSWORD", "demo-pass");
    createClient.mockResolvedValue(null);

    await expect(demoSignIn()).resolves.toEqual({ error: expect.stringMatching(/isn't configured/) });
  });
});
