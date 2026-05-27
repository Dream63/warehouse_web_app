const { pool } = require("../../server");

const createCategory = async ({
  name = `cat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  description = "test category",
} = {}) => {
  const result = await pool.query(
    `INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *`,
    [name, description],
  );
  return result.rows[0];
};

const createZone = async ({
  name = `zone_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  description = "test zone",
} = {}) => {
  const result = await pool.query(
    `INSERT INTO zones (name, description) VALUES ($1, $2) RETURNING *`,
    [name, description],
  );
  return result.rows[0];
};

const createIdentity = async ({
  ean_code = `EAN${Date.now()}${Math.floor(Math.random() * 1000)}`,
  name = `prod_${Math.random().toString(36).slice(2, 8)}`,
  category_id,
  description = "test product",
  threshold = 0,
  reorder_qty = 0,
} = {}) => {
  if (!category_id) {
    const cat = await createCategory();
    category_id = cat.id;
  }
  const result = await pool.query(
    `INSERT INTO identities (ean_code, name, category_id, description, threshold, reorder_qty)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [ean_code, name, category_id, description, threshold, reorder_qty],
  );
  return result.rows[0];
};

const createItem = async ({
  identity_id,
  zone_id,
  qty = 10,
  expiration_date = null,
} = {}) => {
  if (!identity_id) {
    const identity = await createIdentity();
    identity_id = identity.id;
  }
  if (!zone_id) {
    const zone = await createZone();
    zone_id = zone.id;
  }
  const result = await pool.query(
    `INSERT INTO items (identity_id, qty, zone_id, expiration_date)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [identity_id, qty, zone_id, expiration_date],
  );
  return result.rows[0];
};

const createWriteOff = async ({
  item_id = null,
  identity_id,
  qty_removed = 1,
  reason = "test write-off",
  zone_id,
  expiration_date = null,
} = {}) => {
  const result = await pool.query(
    `INSERT INTO write_offs (item_id, identity_id, qty_removed, reason, zone_id, expiration_date)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [item_id, identity_id, qty_removed, reason, zone_id, expiration_date],
  );
  return result.rows[0];
};

const seedFullStack = async ({
  categoryName,
  zoneName,
  ean,
  productName,
  qty = 10,
  threshold = 0,
  reorder_qty = 0,
  expiration_date = null,
} = {}) => {
  const category = await createCategory({ name: categoryName });
  const zone = await createZone({ name: zoneName });
  const identity = await createIdentity({
    category_id: category.id,
    ean_code: ean,
    name: productName,
    threshold,
    reorder_qty,
  });
  const item = await createItem({
    identity_id: identity.id,
    zone_id: zone.id,
    qty,
    expiration_date,
  });
  return { category, zone, identity, item };
};

module.exports = {
  createCategory,
  createZone,
  createIdentity,
  createItem,
  createWriteOff,
  seedFullStack,
};
