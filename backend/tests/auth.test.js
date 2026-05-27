const { raw, agent } = require("./helpers/request");
const { authHeader } = require("./helpers/auth");

describe("auth middleware and verify endpoint", () => {
  it("returns 401 when Authorization header is missing", async () => {
    const res = await raw().get("/api/auth/verify");
    expect(res.status).toBe(401);
    expect(res.text).toContain("Authentication required");
  });

  it("returns 401 for malformed auth header", async () => {
    const res = await raw()
      .get("/api/auth/verify")
      .set("Authorization", "Basic");
    expect(res.status).toBe(401);
  });

  it("returns 401 for invalid credentials", async () => {
    const res = await raw()
      .get("/api/auth/verify")
      .set("Authorization", authHeader("tester", "wrong"));
    expect(res.status).toBe(401);
    expect(res.text).toContain("Invalid credentials");
  });

  it("returns authenticated payload for valid credentials", async () => {
    const res = await agent().get("/api/auth/verify");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      authenticated: true,
      user: "tester",
    });
  });
});
