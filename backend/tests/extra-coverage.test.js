const { agent } = require("./helpers/request");
const { createCategory, createZone, createIdentity } = require("./helpers/seed");
const { pool } = require("../server");

describe("additional coverage paths", () => {
  it("covers additional conflict and listing branches", async () => {
    const catA = await createCategory({ name: "XCAT-A" });
    const catB = await createCategory({ name: "XCAT-B" });
    const zoneA = await createZone({ name: "XZONE-A" });
    const zoneB = await createZone({ name: "XZONE-B" });

    const idA = await createIdentity({
      category_id: catA.id,
      ean_code: "X-EAN-A",
      name: "X-Prod-A",
      threshold: 3,
      reorder_qty: 7,
    });
    const idB = await createIdentity({
      category_id: catB.id,
      ean_code: "X-EAN-B",
      name: "X-Prod-B",
    });

    const zConflict = await agent().put(`/api/zones/id/${zoneB.id}`).send({ name: zoneA.name });
    expect(zConflict.status).toBe(409);

    const cConflict = await agent().put(`/api/categories/id/${catB.id}`).send({ name: catA.name });
    expect(cConflict.status).toBe(409);

    const itemFk = await agent()
      .post("/api/items/bulk/")
      .send({ items: [{ identity_id: 999999, zone_id: zoneA.id, qty: 1 }] });
    expect(itemFk.status).toBe(400);

    const dispatchInsufficient = await agent()
      .post("/api/dispatch/")
      .send({ items: [{ id: 999999, qty: 1 }] });
    expect(dispatchInsufficient.status).toBe(500);

    const getIdentities = await agent().get("/api/identities/");
    expect(getIdentities.status).toBe(200);
    expect(getIdentities.body.some((x) => x.id === idA.id)).toBe(true);

    const getCategories = await agent().get("/api/categories/");
    expect(getCategories.status).toBe(200);

    const getZones = await agent().get("/api/zones/");
    expect(getZones.status).toBe(200);

    const findDispatch = await agent().post("/api/dispatch/find/").send({
      requestedItems: [{ identity_id: idB.id, ean_code: "X-EAN-B", name: "X-Prod-B", qty: 1 }],
    });
    expect(findDispatch.status).toBe(200);
    expect(Array.isArray(findDispatch.body.foundItems)).toBe(true);
  });

  it("covers delete catch branches via forced query errors", async () => {
    const q1 = vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("forced-delete-cat"));
    const catRes = await agent().delete("/api/categories/id123");
    expect(catRes.status).toBe(500);
    q1.mockRestore();

    const q2 = vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("forced-delete-zone"));
    const zoneRes = await agent().delete("/api/zones/id123");
    expect(zoneRes.status).toBe(500);
    q2.mockRestore();

    const q3 = vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("forced-delete-item"));
    const itemRes = await agent().delete("/api/items/id/123");
    expect(itemRes.status).toBe(500);
    q3.mockRestore();

    const q4 = vi
      .spyOn(pool, "query")
      .mockRejectedValueOnce(new Error("forced-delete-writeoff"));
    const woRes = await agent().delete("/api/writeoffs/id/123");
    expect(woRes.status).toBe(500);
    q4.mockRestore();

    const q5 = vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("forced-delete-identity"));
    const identityRes = await agent().delete("/api/identities/id/123");
    expect(identityRes.status).toBe(500);
    q5.mockRestore();

    const q6 = vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("forced-logs-fetch"));
    const logsRes = await agent().get("/api/inventory/logs/?limit=10&page=1");
    expect(logsRes.status).toBe(500);
    q6.mockRestore();

    const q7 = vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("forced-reorder-fetch"));
    const reorderRes = await agent().get(
      "/api/inventory/reorder-list/?sortBy=unknown&sortDir=DESC&limit=10&page=1",
    );
    expect(reorderRes.status).toBe(500);
    q7.mockRestore();

    const tmpCat = await createCategory({ name: "DELETE-ME-CAT" });
    const delCat = await agent().delete(`/api/categories/id${tmpCat.id}`);
    expect(delCat.status).toBe(200);
  });
});
