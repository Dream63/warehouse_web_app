const { agent } = require("./helpers/request");
const { createCategory, createIdentity, createItem } = require("./helpers/seed");

describe("identities routes", () => {
  it("creates identity and validates required fields", async () => {
    const cat = await createCategory({ name: "ID-CAT" });
    const bad = await agent().post("/api/identities/").send({ name: "X" });
    expect(bad.status).toBe(400);

    const good = await agent().post("/api/identities/").send({
      ean_code: "EAN-ID-1",
      name: "Prod-ID-1",
      category_id: cat.id,
      threshold: 5,
      reorder_qty: 10,
      description: "d",
    });
    expect(good.status).toBe(201);

    const dup = await agent().post("/api/identities/").send({
      ean_code: "EAN-ID-1",
      name: "Prod-ID-2",
      category_id: cat.id,
    });
    expect(dup.status).toBe(409);
  });

  it("bulk imports identities with skip behavior", async () => {
    const cat = await createCategory({ name: "ID-BULK-CAT" });
    const res = await agent()
      .post("/api/identities/bulk/")
      .send({
        identities: [
          { ean_code: "B-EAN-1", name: "B-N1", category_id: cat.id },
          { ean_code: "B-EAN-1", name: "B-N1-DUP", category_id: cat.id },
          { ean_code: "", name: "bad", category_id: cat.id },
          { ean_code: "B-EAN-2", name: "B-N2", category_id: cat.id },
        ],
      });
    expect(res.status).toBe(201);
    expect(res.body.insertedCount).toBe(2);
  });

  it("updates and deletes identities", async () => {
    const cat = await createCategory({ name: "ID-UPD-CAT" });
    const identity = await createIdentity({ category_id: cat.id, ean_code: "U-EAN-1" });
    const other = await createIdentity({ category_id: cat.id, ean_code: "U-EAN-2" });

    const upd = await agent()
      .put(`/api/identities/id/${identity.id}`)
      .send({ name: "Updated Name", threshold: 9 });
    expect(upd.status).toBe(200);
    expect(upd.body.name).toBe("Updated Name");

    const noFields = await agent().put(`/api/identities/id/${identity.id}`).send({ no: "field" });
    expect(noFields.status).toBe(400);

    const conflict = await agent()
      .put(`/api/identities/id/${identity.id}`)
      .send({ ean_code: other.ean_code });
    expect(conflict.status).toBe(409);

    const missing = await agent().put("/api/identities/id/999999").send({ name: "X" });
    expect(missing.status).toBe(404);

    const del = await agent().delete(`/api/identities/id/${identity.id}`);
    expect(del.status).toBe(200);
    const delMissing = await agent().delete("/api/identities/id/999999");
    expect(delMissing.status).toBe(404);
  });

  it("lists identities endpoints", async () => {
    const cat = await createCategory({ name: "ID-LIST-CAT" });
    const id1 = await createIdentity({
      category_id: cat.id,
      ean_code: "L-EAN-1",
      name: "List-Prod-1",
    });
    await createItem({ identity_id: id1.id, qty: 17 });

    const basic = await agent().get("/api/identities/");
    expect(basic.status).toBe(200);
    expect(Array.isArray(basic.body)).toBe(true);

    const names = await agent().get("/api/identities/names/");
    expect(names.status).toBe(200);
    expect(Array.isArray(names.body)).toBe(true);

    const inv = await agent().get(
      "/api/inventory/identities/?nameFilter=List-Prod&eanFilter=L-EAN&categoryFilter=ID-LIST&sortBy=total_qty&sortDir=DESC&limit=10&page=1",
    );
    expect(inv.status).toBe(200);
    expect(Array.isArray(inv.body.items)).toBe(true);
    expect(inv.body.items[0].category_name).toBe("ID-LIST-CAT");
  });
});
