import { describe, expect, it } from "vitest";
import { clientAddress } from "./session";

describe("clientAddress (login rate-limit key)", () => {
  it("with 1 trusted hop, takes the right-most forwarded entry (private network via the Next rewrite)", () => {
    expect(clientAddress("203.0.113.7", "10.0.0.5", 1)).toBe("203.0.113.7");
  });

  it("ignores client-supplied entries left of the trusted hops", () => {
    expect(clientAddress("6.6.6.6, 203.0.113.7", "10.0.0.5", 1)).toBe("203.0.113.7");
    expect(clientAddress("evil, 1.2.3.4, 203.0.113.7", "10.0.0.5", 1)).toBe("203.0.113.7");
  });

  it("with 2 trusted hops, skips the web service's egress IP (public API URL)", () => {
    expect(clientAddress("203.0.113.7, 198.51.100.9", "10.1.0.1", 2)).toBe("203.0.113.7");
  });

  it("with 0 hops, or no header, uses the socket address", () => {
    expect(clientAddress("203.0.113.7", "127.0.0.1", 0)).toBe("127.0.0.1");
    expect(clientAddress(undefined, "127.0.0.1", 1)).toBe("127.0.0.1");
  });

  it("falls back to the left-most entry when the chain is shorter than the hops", () => {
    expect(clientAddress("203.0.113.7", "10.0.0.5", 5)).toBe("203.0.113.7");
    expect(clientAddress(undefined, undefined, 1)).toBe("unknown");
  });
});
