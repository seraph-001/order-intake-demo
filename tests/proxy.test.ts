import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getClaims = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({ auth: { getClaims } })),
}));

const { proxy, config } = await import("@/proxy");

const signedOut = () => getClaims.mockResolvedValue({ data: null, error: null });
const signedIn = () =>
  getClaims.mockResolvedValue({ data: { claims: { sub: "user-1", email: "demo@example.com" } }, error: null });

function request(path: string) {
  return new NextRequest(new URL(path, "http://localhost:3000"));
}

describe("proxy", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://supabase.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    getClaims.mockReset();
  });

  it.each(["/intake", "/orders", "/orders/123"])("redirects signed-out requests for %s to /", async (path) => {
    signedOut();
    const res = await proxy(request(path));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("treats an invalid session as signed out", async () => {
    getClaims.mockResolvedValue({ data: null, error: new Error("invalid JWT") });
    const res = await proxy(request("/intake"));
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("redirects protected routes when Supabase env is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    const res = await proxy(request("/orders"));
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
    expect(getClaims).not.toHaveBeenCalled();
  });

  it.each(["/intake", "/orders"])("lets a signed-in session through to %s", async (path) => {
    signedIn();
    const res = await proxy(request(path));
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });

  it("sends signed-in users from the sign-in page to /intake", async () => {
    signedIn();
    const res = await proxy(request("/"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/intake");
  });

  it("shows the sign-in page to signed-out users", async () => {
    signedOut();
    const res = await proxy(request("/"));
    expect(res.headers.get("location")).toBeNull();
  });

  it("runs on the sign-in page and both protected sections", () => {
    expect(config.matcher).toEqual(["/", "/intake/:path*", "/orders/:path*"]);
  });
});
