import { describe, expect, it } from "vitest";
import { isPublicPath } from "./auth-paths";

describe("isPublicPath", () => {
  it("only lets signed-out visitors open login and auth pages", () => {
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/auth/callback")).toBe(true);
    expect(isPublicPath("/")).toBe(false);
    expect(isPublicPath("/loginx")).toBe(false);
  });
});
