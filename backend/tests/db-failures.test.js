const supertest = require("supertest");
const { authHeader } = require("./helpers/auth");
const { app, pool } = require("../server");

describe("forced DB failure branches", () => {
  it("returns 500 when pool.query fails on dashboard", async () => {
    const querySpy = vi
      .spyOn(pool, "query")
      .mockRejectedValueOnce(new Error("forced query fail"));
    const res = await supertest(app)
      .get("/api/dashboard/stats")
      .set("Authorization", authHeader());

    expect(res.status).toBe(500);
    expect(querySpy).toHaveBeenCalled();
    querySpy.mockRestore();
  });

  it("returns 500 when pool.connect fails on bulk endpoint", async () => {
    const connectSpy = vi
      .spyOn(pool, "connect")
      .mockRejectedValueOnce(new Error("forced connect fail"));
    const res = await supertest(app)
      .post("/api/zones/bulk/")
      .set("Authorization", authHeader())
      .send({ zones: [{ name: "will-fail" }] });

    expect(res.status).toBe(500);
    expect(connectSpy).toHaveBeenCalled();
    connectSpy.mockRestore();
  });
});
