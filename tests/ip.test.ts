import { describe, expect, it } from "vitest";
import { clientIp } from "@/lib/ip";

describe("clientIp", () => {
  it("prefers the platform header over the spoofable first x-forwarded-for value", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6, 1.2.3.4", "x-real-ip": "1.2.3.4" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6, 1.2.3.4" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers())).toBe("local");
  });
});
