const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
require("dotenv").config();
const basicAuth = require("express-basic-auth");

console.log("HELLO", process.env.HELLO);
const endpoints = require("./endpoints.json");

const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`Incoming Request: ${req.method} ${req.url}`);
  next();
});

const rawUsers = process.env.ALLOWED_USERS || "{}";
const usersMap = JSON.parse(rawUsers);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const execQuery = async () => {
  const query = `
  `;

  await pool.query(query);
};
const dropDb = async () => {
  await pool.query(`
    
    DROP TABLE IF EXISTS write_offs;
    DROP TABLE IF EXISTS items;
    DROP TABLE IF EXISTS identities;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS zones;
    -- DROP TABLE IF EXISTS activity_logs;  
  `);
  console.log("Database tables dropped successfully.");
};
const initDb = async () => {
  try {
    // Create Zones Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS zones (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        description TEXT,
        last_edit TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create Categories Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        description TEXT,
        last_edit TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(
      `CREATE TABLE IF NOT EXISTS identities (
        id SERIAL PRIMARY KEY,
        ean_code TEXT UNIQUE NOT NULL, 
        name TEXT NOT NULL,               
        category_id INTEGER NOT NULL,      
        description TEXT,               
        last_edit TIMESTAMP,
        threshold INTEGER DEFAULT 0,
        reorder_qty INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT fk_category 
          FOREIGN KEY(category_id) 
          REFERENCES categories(id) 
          ON DELETE RESTRICT
      );

      CREATE INDEX IF NOT EXISTS ean_code ON identities(ean_code);
      `,
    );
    // Create Inventory (The "Physical Copies")
    await pool.query(`
      CREATE TABLE IF NOT EXISTS items (
        id SERIAL PRIMARY KEY,
        identity_id INTEGER REFERENCES identities(id) ON DELETE CASCADE,
        qty INTEGER DEFAULT 0,
        zone_id INTEGER REFERENCES zones(id) ON DELETE CASCADE,
        expiration_date DATE,
        last_edit TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create writeoffs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS write_offs (
        id SERIAL PRIMARY KEY,
        item_id INTEGER,
        identity_id INTEGER REFERENCES identities(id), 
        qty_removed INTEGER NOT NULL,
        reason TEXT,
        zone_id INTEGER REFERENCES zones(id),
        expiration_date TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id SERIAL PRIMARY KEY,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        user_name VARCHAR(100),  
        operation VARCHAR(50), 
        details JSONB   -- The payload
      );
    `);

    console.log("Database tables initialized successfully.");
  } catch (err) {
    console.error("Database init failed:", err);
  }
};
const setupDatabase = async () => {
  try {
    if (false) {
      console.log("Stopping... Dropping old tables.");
      await dropDb();
    }

    console.log("Starting... Initializing new tables.");
    await initDb();
    console.log("Database is ready!");
  } catch (err) {
    console.error("Database setup failed:", err);
  }
};
setupDatabase();

module.exports = { pool, app, initDb, dropDb };

const operations = {
  system: "SYSTEM", // For auto-logs
  warning: "WARNING",
  error: "ERROR",
  post: "POST", // Adding new items to tables
  bulk_import: "BULK_IMPORT", // Adding new imports in bulk
  edit: "EDIT",
  delete: "DELETE",
  dispatch: "DISPATCH",
  split: "SPLIT",
  writeoff: "WRITEOFF",
  other: "OTHER", // Something that doesnt fall under categories
  auth: "AUTH",
  export: "EXPORT", // Someone downloads data as Excel

  move: "MOVE", // Transferring items between zones (different from an 'EDIT')
  adjust: "ADJUST", // Manual stock counts/corrections (e.g., "Found 2 extra units")
  return: "RETURN", // Restocking items from a cancelled dispatch
  bulk_delete: "BULK_DELETE", // Crucial for tracking when someone clears a whole zone
};
const logActivity = async (userName = "Unnamed", operation, details) => {
  try {
    console.log(
      "[LOGS] User:",
      userName,
      "| Operation:",
      operation,
      "| Details lenght:",
      Object.keys(details).length,
      details.context ? `| Context: ${details.context}` : "",
    );
    await pool.query(
      "INSERT INTO activity_logs (user_name, operation, details) VALUES ($1, $2, $3)",
      [userName || "System", operation, JSON.stringify(details)],
    );
  } catch (err) {
    console.error("LOGGING ERROR:", err.message);
  }
};
const createQueryBuilder = (initialParams = []) => {
  const params = [...initialParams];

  return {
    add: (value) => {
      params.push(value);
      return `$${params.length}`;
    },
    getParams: () => params,
  };
};
const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const ip = req.ip || req.connection.remoteAddress;

  if (!authHeader) {
    console.log("No authorization header found");
    logActivity("Unauthorized Access", operations.system, {
      ip: ip,
      route: req.path,
    });
    return res.status(401).send("Authentication required");
  }

  try {
    const base64Credentials = authHeader.split(" ")[1];

    if (!base64Credentials) {
      return res.status(401).send("Malformed auth header");
    }

    const credentials = Buffer.from(base64Credentials, "base64").toString(
      "ascii",
    );

    const [username, password] = credentials.split(":");

    const usersMap = JSON.parse(process.env.ALLOWED_USERS || "{}");

    if (usersMap[username] === password) {
      req.user = { name: username };
      next();
    } else {
      await logActivity("Login Failed", operations.system, {
        name: username,
        route: req.path,
      });
      res.status(401).send("Invalid credentials");
    }
  } catch (err) {
    console.error("Auth error:", err);
    await logActivity("Login error", operations.err, {
      name: username,
      route: req.path,
    });

    res.status(400).send("Invalid request");
  }
};

app.use("/api", authMiddleware);

app.get("/api/auth/verify", authMiddleware, (req, res) => {
  res.status(200).json({
    authenticated: true,
    user: req.user?.name || "Admin",
  });
});

app.get("/api/dashboard/stats", authMiddleware, async (req, res) => {
  try {
    const dashboardQuery = `
      WITH stats AS (
        SELECT 
          (SELECT SUM(qty) FROM items) as total_units,
          (SELECT COUNT(*) FROM items) as total_items,
          (SELECT COUNT(*) FROM identities) as total_products,
          (SELECT COUNT(*) FROM zones) as total_zones
      ),
      low_stock AS (
        SELECT 
          id.id,
          id.name, 
          id.ean_code,
          SUM(i.qty) as current_qty, 
          id.threshold
        FROM identities id
        LEFT JOIN items i ON id.id = i.identity_id
        GROUP BY id.id
        HAVING id.threshold > 0 
          AND (SUM(i.qty) < id.threshold OR SUM(i.qty) IS NULL)
        LIMIT 5
      ),
      recent_activity AS (
        SELECT id, user_name, operation, created_at, details
        FROM activity_logs
        ORDER BY created_at DESC
        LIMIT 5
      ),
      expiring_soon AS (
        SELECT 
          i.id,
          i.qty, 
          id.name, 
          i.expiration_date, 
          z.name as zone_name
        FROM items i
        JOIN zones z on i.zone_id = z.id
        JOIN identities id ON i.identity_id = id.id
        WHERE i.expiration_date <= CURRENT_DATE + INTERVAL '30 days'
        AND i.qty > 0
        ORDER BY i.expiration_date ASC
        LIMIT 5
      )
      SELECT 
        (SELECT row_to_json(stats.*) FROM stats) as counts,
        (SELECT json_agg(low_stock.*) FROM low_stock) as low_stock_alerts,
        (SELECT json_agg(recent_activity.*) FROM recent_activity) as recent_logs,
        (SELECT json_agg(expiring_soon.*) FROM expiring_soon) as expiry_alerts;
    `;

    const result = await pool.query(dashboardQuery);
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Dashboard error:", err);
    await logActivity(currentUser, operations.error, {
      context: "DASHBOARD_FETCH_ERROR",
      error_message: err.message,
    });
    res.status(500).send("Server Error");
  }
});

// POST Zone details
// name TEXT
// description TEXT
app.post(endpoints.postZone, async (req, res) => {
  const { name, description } = req.body;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      `INSERT INTO zones (name, description) 
       VALUES ($1, $2) 
       ON CONFLICT (name) DO NOTHING 
       RETURNING *`,
      [name, description],
    );

    if (!result.rows[0]) {
      await logActivity(currentUser, operations.warning, {
        context: "ZONE_CREATION_FAILED",
        reason: "Duplicate name",
        attempted_name: name,
      });

      return res.status(409).json({
        message: "Zone already exists",
        name: name,
      });
    }

    const newZone = result.rows[0];

    await logActivity(currentUser, operations.post, {
      entity: "ZONE",
      zone_id: newZone.id,
      zone_name: newZone.name,
      description_provided: !!description,
    });

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Zone Creation Error:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "ZONE_CREATION_EXCEPTION",
      error_message: err.message,
      input_data: { name },
    });

    res.status(500).json({ error: "Server error while creating zone" });
  }
});
app.post(endpoints.postZoneBulk, async (req, res) => {
  const { zones } = req.body;
  const currentUser = req.user?.name || "Admin";

  if (!Array.isArray(zones) || zones.length === 0) {
    await logActivity(currentUser, operations.warning, {
      context: "BULK_ZONE_IMPORT_EMPTY",
      message: "User sent an empty array for bulk import",
    });
    return res.status(400).send("No zones provided.");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const insertedRows = [];

    for (const zone of zones) {
      const { name, description } = zone;

      if (!name || name.trim() === "") continue;

      const result = await client.query(
        `INSERT INTO zones (name, description) 
         VALUES ($1, $2) 
         ON CONFLICT (name) DO NOTHING 
         RETURNING *`,
        [name.trim(), description || ""],
      );

      if (result.rowCount > 0) {
        insertedRows.push(result.rows[0]);
      }
    }

    await client.query("COMMIT");
    const insertedCount = insertedRows.length;
    const skippedCount = zones.length - insertedCount;

    await logActivity(currentUser, operations.bulk_import, {
      entity: "ZONE",
      total_attempted: zones.length,
      inserted_count: insertedCount,
      skipped_duplicates: skippedCount,
      requested_inserts: zones.map((item) => item.name),
      completed_inserts: insertedRows.map((item) => item.name),
      status: "COMPLETED",
    });
    console.log(
      `Zones Import complete. Added: ${insertedCount}. Skipped: ${skippedCount}.`,
    );

    res.status(201).json({
      message: `Import complete. Added: ${insertedCount}. Skipped: ${skippedCount}.`,
      insertedCount,
      skippedCount,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Bulk Zone Error:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "BULK_ZONE_IMPORT_FAILED",
      error: err.message,
      attempted_count: zones.length,
    });

    res.status(500).send("Internal server error during zone import.");
  } finally {
    client.release();
  }
});

// POST Identity details
// ean_code TEXT
// name TEXT
// category_id INTEGER
// threshold INTEGER DEFAULT 0,
// reorder_qty INTEGER DEFAULT 0,
// description TEXT
app.post(endpoints.postIdentity, async (req, res) => {
  const { ean_code, name, category_id, threshold, reorder_qty, description } =
    req.body;
  const currentUser = req.user?.name || "Admin";

  if (!ean_code || !name || !category_id) {
    await logActivity(currentUser, operations.warning, {
      context: "IDENTITY_CREATION_FAILED",
      reason: "Missing required fields",
      provided_data: { ean_code, name, category_id },
    });

    return res
      .status(400)
      .send("Missing required fields: ean_code, name, and category.");
  }

  try {
    const result = await pool.query(
      `INSERT INTO identities (ean_code, name, category_id, description, reorder_qty, threshold)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [ean_code, name, category_id, description, reorder_qty, threshold],
    );

    const newIdentity = result.rows[0];

    await logActivity(currentUser, operations.post, {
      entity: "IDENTITY",
      identity_id: newIdentity.id,
      ean_code: ean_code,
      name: name,
      threshold: threshold,
      reorder_qty: reorder_qty,
    });

    res.status(201).json(newIdentity);
  } catch (err) {
    if (err.code === "23505") {
      await logActivity(currentUser, operations.warning, {
        context: "IDENTITY_DUPLICATE",
        ean_code: ean_code,
        message: "Attempted to create existing EAN",
      });
      return res.status(409).send("An identity with this code already exists.");
    }
    console.error("Database Error:", err.message);
    await logActivity(currentUser, operations.error, {
      context: "IDENTITY_DATABASE_EXCEPTION",
      error: err.message,
      ean_code: ean_code,
    });

    res.status(500).send("Internal server error during post.");
  }
});
app.post(endpoints.postIdentityBulk, async (req, res) => {
  const { identities } = req.body;
  const currentUser = req.user?.name || "Admin";

  if (!Array.isArray(identities) || identities.length === 0) {
    console.error("Bulk Insert Identity Error: No identities provided");
    await logActivity(currentUser, operations.warning, {
      context: "BULK_IDENTITY_IMPORT_EMPTY",
      message: "User sent empty identity list",
    });
    return res.status(400).send("No identities provided.");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const insertedRows = [];

    for (const item of identities) {
      const {
        ean_code,
        name,
        category_id,
        threshold,
        reorder_qty,
        description,
      } = item;

      const cleanEan = String(ean_code || "").trim();
      const cleanName = String(name || "").trim();

      if (!cleanEan || !cleanName || !category_id) {
        console.warn(
          `Skipping row: Missing required fields for Identity ${cleanEan || "unknown"}`,
        );
        continue;
      }

      const result = await client.query(
        `INSERT INTO identities (ean_code, name, category_id, description, reorder_qty, threshold)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (ean_code) DO NOTHING
        RETURNING *`,
        [
          cleanEan,
          cleanName,
          category_id,
          description || "",
          reorder_qty || 0,
          threshold || 0,
        ],
      );

      if (result.rowCount > 0) {
        insertedRows.push(result.rows[0]);
      }
    }

    await client.query("COMMIT");

    const insertedCount = insertedRows.length;
    const skippedCount = identities.length - insertedCount;

    await logActivity(currentUser, operations.bulk_import, {
      entity: "IDENTITY",
      total_attempted: identities.length,
      inserted_count: insertedCount,
      skipped_total: skippedCount,
      requested_inserts: identities.map((item) => item.name),
      completed_inserts: insertedRows.map((item) => item.name),
      status: "COMPLETED",
    });

    console.log(
      `Import complete. Added: ${insertedCount}. Skipped (duplicates): ${skippedCount}.`,
    );

    res.status(201).json({
      message: `Processing complete.`,
      insertedCount: insertedCount,
      skippedCount: skippedCount,
      totalProcessed: identities.length,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Bulk Insert Identity Error:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "BULK_IDENTITY_IMPORT_FAILED",
      error: err.message,
      attempted_count: identities.length,
    });

    res.status(500).send("Internal server error during import.");
  } finally {
    client.release();
  }
});

// POST Category details:
// name TEXT
// description TEXT
app.post(endpoints.postCategory, async (req, res) => {
  const { name, description } = req.body;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      "INSERT INTO categories (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING RETURNING *",
      [name, description],
    );

    const wasCreated = result.rows.length > 0;

    if (wasCreated) {
      await logActivity(currentUser, operations.post, {
        entity: "CATEGORY",
        category_id: result.rows[0].id,
        category_name: name,
        description_provided: !!description,
      });

      res.json(result.rows[0]);
    } else {
      await logActivity(currentUser, operations.warning, {
        context: "CATEGORY_DUPLICATE",
        category_name: name,
        message: "Attempted to create a category that already exists",
      });

      res.json({ name, message: "Category already exists" });
    }
  } catch (err) {
    console.error("Item error:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "CATEGORY_DATABASE_EXCEPTION",
      error: err.message,
      attempted_name: name,
    });

    res.status(500).json("Internal server error during post.");
  }
});
app.post(endpoints.postCategoryBulk, async (req, res) => {
  const { categories } = req.body;
  const currentUser = req.user?.name || "Admin";

  if (!Array.isArray(categories) || categories.length === 0) {
    await logActivity(currentUser, operations.warning, {
      context: "BULK_CATEGORY_IMPORT_EMPTY",
      message: "User sent empty category list",
    });
    return res.status(400).send("No categories provided.");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const insertedRows = [];

    for (const cat of categories) {
      const { name, description } = cat;

      if (!name || name.trim() === "") continue; // Skip empty rows silently

      const result = await client.query(
        `INSERT INTO categories (name, description) 
         VALUES ($1, $2) 
         ON CONFLICT (name) DO NOTHING 
         RETURNING *`,
        [name.trim(), description || ""],
      );

      if (result.rows[0]) {
        insertedRows.push(result.rows[0]);
      }
    }

    await client.query("COMMIT");
    const insertedCount = insertedRows.length;
    const skippedCount = categories.length - insertedCount;

    await logActivity(currentUser, operations.bulk_import, {
      entity: "CATEGORY",
      total_attempted: categories.length,
      inserted_count: insertedCount,
      skipped_total: skippedCount,
      requested_inserts: categories.map((item) => item.name),
      completed_inserts: insertedRows.map((item) => item.name),
      status: "COMPLETED",
    });
    console.log(
      `Import complete. Added: ${insertedCount}. Skipped (duplicates): ${skippedCount}.`,
    );

    res.status(201).json({
      message: `Import complete. Added: ${insertedCount}. Skipped (duplicates): ${skippedCount}.`,
      insertedCount,
      skippedCount,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Bulk Category Error:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "BULK_CATEGORY_IMPORT_FAILED",
      error: err.message,
      attempted_count: categories.length,
    });

    res.status(500).send("Internal server error during import.");
  } finally {
    client.release();
  }
});
// POST Item details:
// identity_id INTEGER
// qty INTEGER
// zone TEXT
// expiration_date DATE
app.post(endpoints.postItem, async (req, res) => {
  const { identity_id, qty, zone_id, expiration_date } = req.body;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      `INSERT INTO items (identity_id, qty, zone_id, expiration_date)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [identity_id, qty, zone_id, expiration_date || null],
    );

    const newItem = result.rows[0];

    await logActivity(currentUser, operations.post, {
      entity: "ITEM_STOCK",
      item_id: newItem.id,
      identity_id: identity_id,
      zone_id: zone_id,
      quantity: qty,
      has_expiration: !!expiration_date,
    });

    res.json(newItem);
  } catch (err) {
    console.error("Error:", err.message);

    // LOG ERROR
    await logActivity(currentUser, operations.error, {
      context: "ITEM_CREATION_FAILED",
      error: err.message,
      attempted_data: { identity_id, zone_id, qty },
    });

    res.status(500).json("Internal server error during post.");
  }
});
app.post(endpoints.postItemBulk, async (req, res) => {
  const { items } = req.body;
  const currentUser = req.user?.name || "Admin";

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).send("No inventory items provided.");
    await logActivity(currentUser, operations.warning, {
      context: "BULK_ITEM_IMPORT_EMPTY",
      message: "User sent empty item list",
    });
  }

  const client = await pool.connect();

  try {
    const insertedRows = [];
    await client.query("BEGIN");
    for (const item of items) {
      const { identity_id, qty, zone_id, expiration_date } = item;

      if (!identity_id || !zone_id || qty === undefined || Number(qty) < 0) {
        continue;
      }

      const result = await client.query(
        `INSERT INTO items (identity_id, qty, zone_id, expiration_date)
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [identity_id, qty, zone_id, expiration_date || null],
      );

      if (result.rows[0]) {
        insertedRows.push(result.rows[0]);
      }
    }

    await client.query("COMMIT");

    const insertedCount = insertedRows.length;
    const skippedCount = items.length - insertedCount;

    await logActivity(currentUser, operations.bulk_import, {
      entity: "ITEM",
      total_attempted: items.length,
      inserted_count: insertedCount,
      skipped_total: skippedCount,
      requested_inserts: items.map((item) => item.name),
      completed_inserts: insertedRows.map((item) => item.name),
      status: "COMPLETED",
    });
    console.log(
      `Import complete. Added: ${insertedCount}. Skipped (duplicates): ${skippedCount}.`,
    );

    res.status(201).json({
      message: `Inventory update complete. Added: ${insertedCount}, Skipped: ${skippedCount}.`,
      insertedCount,
      skippedCount,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.code === "23503") {
      return res
        .status(400)
        .send(
          "One or more items refer to a Product Identity that does not exist.",
        );
    }
    console.error("Bulk Insert Items Error:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "BULK_ITEM_IMPORT_FAILED",
      error: err.message,
      attempted_count: items.length,
    });
    res.status(500).send("Internal server error during import.");
  } finally {
    client.release();
  }
});
// POST Write-off details:
// item_id INTEGER
// identity_id INTEGER
// qty_removed INTEGER
// reason TEXT
app.post(endpoints.postWriteOff, async (req, res) => {
  const { item_id, identity_id, qty_removed, reason } = req.body;
  const currentUser = req.user?.name || "Admin";
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const currentStatus = await client.query(
      "SELECT qty, id, expiration_date, zone_id FROM items WHERE id = $1",
      [item_id],
    );

    if (currentStatus.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "WRITEOFF_FAILED_NOT_FOUND",
        item_id,
        reason_attempted: reason,
      });
      throw new Error("Item not found.");
    }

    const { qty: dbQty, expiration_date, zone_id } = currentStatus.rows[0];

    if (dbQty < qty_removed) {
      await logActivity(currentUser, operations.warning, {
        context: "WRITEOFF_FAILED_STOCK_LOW",
        item_id,
        available: dbQty,
        requested: qty_removed,
      });
      throw new Error(`Insufficient stock. Only ${dbQty} available.`);
    }

    const newQty = dbQty - qty_removed;
    await client.query("UPDATE items SET qty = $1 WHERE id = $2", [
      newQty,
      item_id,
    ]);

    let wasDeleted = false;
    if (newQty === 0) {
      await client.query("DELETE FROM items WHERE id = $1", [item_id]);
      wasDeleted = true;
    }

    await client.query(
      `INSERT INTO write_offs (item_id, identity_id, qty_removed, reason, expiration_date, zone_id) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [item_id, identity_id, qty_removed, reason, expiration_date, zone_id],
    );

    await logActivity(currentUser, operations.writeoff, {
      item_id,
      identity_id,
      qty_removed,
      reason,
      zone_id,
      stock_depleted: wasDeleted,
      remaining_in_record: newQty,
    });

    await client.query("COMMIT");
    res.status(200).json({ message: "Write-off processed", remaining: newQty });
  } catch (err) {
    await client.query("ROLLBACK");
    await logActivity(currentUser, operations.error, {
      context: "WRITEOFF_EXCEPTION",
      error: err.message,
      item_id,
    });

    res.status(500).json("Internal server error during writeoff.");
  } finally {
    client.release();
  }
});
// DISPATCH Items:
// id (item id)
// qty (dispatch qty)
app.post(endpoints.dispatchItems, async (req, res) => {
  const { items } = req.body;
  const currentUser = req.user?.name || "Admin";

  if (!Array.isArray(items) || items.length === 0) {
    await logActivity(currentUser, operations.warning, {
      context: "DISPATCH_VALIDATION_FAILED",
      reason: "No items provided",
      received: typeof items,
    });
    return res.status(400).json({ error: "No items provided for dispatch" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // We'll collect metadata about the whole batch to log it once
    const dispatchSummary = [];

    for (const entry of items) {
      const { id, qty } = entry;
      const dispatchQty = parseInt(qty);

      if (isNaN(dispatchQty) || dispatchQty <= 0) {
        throw new Error(`Invalid quantity for item ID ${id}`);
      }

      const updateQuery = `
        UPDATE items 
        SET 
          qty = qty - $1,
          last_edit = CURRENT_TIMESTAMP
        WHERE id = $2 AND qty >= $1
        RETURNING id, qty, identity_id, zone_id;
      `;

      const result = await client.query(updateQuery, [dispatchQty, id]);

      if (result.rowCount === 0) {
        throw new Error(`Insufficient stock or invalid ID for item ${id}`);
      }

      const row = result.rows[0];
      const updatedQty = row.qty;

      // Track this specific item for our log metadata
      dispatchSummary.push({
        item_id: id,
        identity_id: row.identity_id,
        zone_id: row.zone_id,
        dispatched_qty: dispatchQty,
        remaining_qty: updatedQty,
      });

      if (updatedQty === 0) {
        await client.query(`DELETE FROM items WHERE id = $1`, [id]);
      }
    }

    await logActivity(currentUser, operations.dispatch, {
      total_items_types: items.length,
      total_units: dispatchSummary.reduce(
        (sum, item) => sum + item.dispatched_qty,
        0,
      ),
      items_detail: dispatchSummary,
    });

    await client.query("COMMIT");
    res.json({ message: "Dispatch successful", dispatchedCount: items.length });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("DISPATCH ERROR:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "DISPATCH_EXCEPTION",
      error: err.message,
      attempted_count: items?.length || 0,
    });

    res.status(500).json("Internal server error during dispatch");
  } finally {
    client.release();
  }
});
app.post(endpoints.findDispatch, async (req, res) => {
  const { requestedItems } = req.body;
  const currentUser = req.user?.name || "Admin";
  const client = await pool.connect();

  const foundItems = [];
  const shortages = [];

  try {
    for (const reqItem of requestedItems) {
      const targetQty = parseInt(reqItem.qty);
      let remainingToFind = targetQty;

      const itemRows = await client.query(
        `SELECT i.id, i.identity_id, i.qty as physical_qty, i.zone_id,
                iden.name, iden.ean_code, z.name as zone_name, c.name as category_name
         FROM items i
         JOIN identities iden ON i.identity_id = iden.id
         LEFT JOIN categories c ON iden.category_id = c.id
         LEFT JOIN zones z ON i.zone_id = z.id
         WHERE iden.ean_code = $1
         ORDER BY i.created_at ASC`,
        [reqItem.ean_code],
      );

      for (const physicalRow of itemRows.rows) {
        if (remainingToFind <= 0) break;
        const take = Math.min(physicalRow.physical_qty, remainingToFind);
        foundItems.push({ ...physicalRow, qty: take });
        remainingToFind -= take;
      }

      if (remainingToFind > 0) {
        shortages.push({
          identity_id: reqItem.identity_id,
          ean_code: reqItem.ean_code,
          name: reqItem.name,
          target_Qty: targetQty,
          missing_qty: remainingToFind,
        });
      }
    }

    if (shortages.length > 0) {
      await logActivity(currentUser, operations.warning, {
        context: "DISPATCH_SHORTAGE_DETECTED",
        shortage_count: shortages.length,
        items: shortages.map((s) => ({ name: s.name, missing: s.missing_qty })),
      });
    }

    await logActivity(currentUser, operations.dispatch, {
      context: "DISPATCH_PLAN_GENERATED",
      items_requested: requestedItems.length,
      items_found: foundItems.length,
      total_shortages: shortages.length,
    });

    res.json({ foundItems, shortages });
  } catch (err) {
    console.log("Mapping failed:", err);

    await logActivity(currentUser, operations.error, {
      context: "FIND_DISPATCH_EXCEPTION",
      error: err.message,
    });

    res.status(500).json("Internal Server Error durring dispatch find");
  } finally {
    client.release();
  }
});

app.put(`${endpoints.putZoneById}:id`, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const currentUser = req.user?.name || "Admin";

  const allowedFields = ["name", "description"];
  const keys = Object.keys(updates).filter((key) =>
    allowedFields.includes(key),
  );

  if (keys.length === 0) {
    await logActivity(currentUser, operations.warning, {
      context: "ZONE_UPDATE_EMPTY",
      zone_id: id,
      message: "No valid fields provided for update",
    });
    return res.status(400).send("No valid update fields provided for zone.");
  }

  try {
    const qb = createQueryBuilder();
    const setClauses = [];

    keys.forEach((key) => {
      setClauses.push(`${key} = ${qb.add(updates[key])}`);
    });

    setClauses.push(`last_edit = CURRENT_TIMESTAMP`);

    const queryText = `
      UPDATE zones 
      SET ${setClauses.join(", ")}
      WHERE id = ${qb.add(id)}
      RETURNING *;
    `;

    const result = await pool.query(queryText, qb.getParams());

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "ZONE_UPDATE_NOT_FOUND",
        zone_id: id,
      });
      return res.status(404).send("Zone not found.");
    }

    await logActivity(currentUser, operations.edit, {
      entity: "ZONE",
      zone_id: id,
      changes: updates,
      fields_affected: keys,
    });

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error("Zone Update Error:", err.message);

    if (err.code === "23505") {
      await logActivity(currentUser, operations.warning, {
        context: "ZONE_UPDATE_CONFLICT",
        zone_id: id,
        attempted_name: updates.name,
      });
      return res.status(409).send("A zone with that name already exists.");
    }

    await logActivity(currentUser, operations.error, {
      context: "ZONE_UPDATE_EXCEPTION",
      error: err.message,
      zone_id: id,
    });

    res.status(500).send("Server error during zone update.");
  }
});
app.put(`${endpoints.putIdentityById}:id`, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const currentUser = req.user?.name || "Admin";

  const allowedFields = [
    "ean_code",
    "name",
    "category_id",
    "description",
    "threshold",
    "reorder_qty",
  ];

  const keys = Object.keys(updates).filter((key) =>
    allowedFields.includes(key),
  );

  if (keys.length === 0) {
    await logActivity(currentUser, operations.warning, {
      context: "IDENTITY_UPDATE_NO_FIELDS",
      identity_id: id,
      message: "Update called with no valid fields",
    });
    return res.status(400).send("No valid fields provided.");
  }

  try {
    const qb = createQueryBuilder();
    const setClauses = [];

    keys.forEach((key) => {
      setClauses.push(`${key} = ${qb.add(updates[key])}`);
    });

    setClauses.push(`last_edit = CURRENT_TIMESTAMP`);

    const queryText = `
      UPDATE identities 
      SET ${setClauses.join(", ")}
      WHERE id = ${qb.add(id)}
      RETURNING *
    `;

    const result = await pool.query(queryText, qb.getParams());

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "IDENTITY_UPDATE_NOT_FOUND",
        identity_id: id,
      });
      return res.status(404).send("Identity not found.");
    }

    const updatedIdentity = result.rows[0];

    await logActivity(currentUser, operations.edit, {
      entity: "IDENTITY",
      identity_id: id,
      ean_code: updatedIdentity.ean_code,
      changes: updates,
      fields_affected: keys,
    });

    res.status(200).json(updatedIdentity);
  } catch (err) {
    if (err.code === "23505") {
      await logActivity(currentUser, operations.warning, {
        context: "IDENTITY_UPDATE_EAN_CONFLICT",
        identity_id: id,
        attempted_ean: updates.ean_code,
      });
      return res.status(409).send("The updated ean code is already in use.");
    }

    console.error("Database Error:", err.message);
    await logActivity(currentUser, operations.error, {
      context: "IDENTITY_UPDATE_EXCEPTION",
      identity_id: id,
      error: err.message,
    });

    res.status(500).send("Server error during identity update.");
  }
});
app.put(`${endpoints.putItemById}:id`, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const currentUser = req.user?.name || "Admin";

  const allowedFields = ["identity_id", "qty", "zone_id", "expiration_date"];
  const keys = Object.keys(updates).filter((key) =>
    allowedFields.includes(key),
  );

  if (keys.length === 0)
    return res.status(400).send("No valid update fields provided");

  try {
    const qb = createQueryBuilder();
    const setClauses = [];

    let opType = operations.edit;
    if (keys.includes("zone_id") && keys.length === 1) opType = operations.move;
    if (keys.includes("qty") && keys.length === 1) opType = operations.adjust;

    keys.forEach((key) => {
      let value = updates[key];
      if (key === "expiration_date" && value === "") {
        value = null;
      }
      setClauses.push(`${key} = ${qb.add(value)}`);
    });

    setClauses.push(`last_edit = CURRENT_TIMESTAMP`);

    const queryText = `
      UPDATE items 
      SET ${setClauses.join(", ")}
      WHERE id = ${qb.add(id)}
      RETURNING *;
    `;

    const result = await pool.query(queryText, qb.getParams());

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "ITEM_UPDATE_NOT_FOUND",
        item_id: id,
      });
      return res.status(404).send("Item not found.");
    }

    await logActivity(currentUser, opType, {
      entity: "ITEM_STOCK",
      item_id: id,
      identity_id: result.rows[0].identity_id,
      changes: updates,
      new_values: {
        qty: result.rows[0].qty,
        zone_id: result.rows[0].zone_id,
      },
    });

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.log("Update Error:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "ITEM_UPDATE_EXCEPTION",
      item_id: id,
      error: err.message,
    });

    res.status(500).send("Server error during item update");
  }
});
app.put(`${endpoints.putWriteOffById}:id`, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const currentUser = req.user?.name || "Admin";

  const allowedFields = ["qty_removed", "reason"];
  const keys = Object.keys(updates).filter((key) =>
    allowedFields.includes(key),
  );

  if (keys.length === 0) {
    return res.status(400).send("No valid update fields provided.");
  }

  try {
    const qb = createQueryBuilder();
    const setClauses = [];

    keys.forEach((key) => {
      setClauses.push(`${key} = ${qb.add(updates[key])}`);
    });

    setClauses.push(`last_edit = CURRENT_TIMESTAMP`);

    const queryText = `
      UPDATE write_offs 
      SET ${setClauses.join(", ")}
      WHERE id = ${qb.add(id)}
      RETURNING *;
    `;

    const result = await pool.query(queryText, qb.getParams());

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "WRITEOFF_RECORD_UPDATE_NOT_FOUND",
        record_id: id,
      });
      return res.status(404).json({ error: "Write-off record not found." });
    }

    await logActivity(currentUser, operations.edit, {
      entity: "WRITE_OFF_RECORD",
      record_id: id,
      changes: updates,
      note: "Historical write-off record modified. Stock levels were not affected.",
    });

    res.status(200).json({
      message: "Write-off log updated.",
      updatedRecord: result.rows[0],
    });
  } catch (err) {
    console.error("Error updating write-off log:", err.message);

    await logActivity(currentUser, operations.error, {
      context: "WRITEOFF_RECORD_UPDATE_EXCEPTION",
      record_id: id,
      error: err.message,
    });

    res.status(500).json("Server error while updating log entry.");
  }
});
app.put(`${endpoints.putCategoryById}:id`, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const currentUser = req.user?.name || "Admin";

  const allowedFields = ["name", "description"];
  const keys = Object.keys(updates).filter((key) =>
    allowedFields.includes(key),
  );

  if (keys.length === 0) {
    return res.status(400).send("No valid fields provided for update.");
  }

  try {
    const qb = createQueryBuilder();
    const setClauses = [];

    keys.forEach((key) => {
      setClauses.push(`${key} = ${qb.add(updates[key])}`);
    });

    setClauses.push(`last_edit = CURRENT_TIMESTAMP`);

    const queryText = `
      UPDATE categories 
      SET ${setClauses.join(", ")}
      WHERE id = ${qb.add(id)}
      RETURNING *;
    `;

    const result = await pool.query(queryText, qb.getParams());

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "CATEGORY_UPDATE_NOT_FOUND",
        category_id: id,
      });
      return res.status(404).json({ error: "Category not found." });
    }

    const updatedCategory = result.rows[0];

    await logActivity(currentUser, operations.edit, {
      entity: "CATEGORY",
      category_id: id,
      category_name: updatedCategory.name,
      changes: updates,
    });

    res.status(200).json({
      message: "Category updated successfully",
      updatedRecord: updatedCategory,
    });
  } catch (err) {
    console.error("Error updating category:", err.message);

    if (err.code === "23505") {
      await logActivity(currentUser, operations.warning, {
        context: "CATEGORY_UPDATE_DUPLICATE",
        attempted_name: updates.name,
      });
      return res.status(409).send("A category with that name already exists.");
    }

    await logActivity(currentUser, operations.error, {
      context: "CATEGORY_UPDATE_EXCEPTION",
      error: err.message,
    });

    res.status(500).json({ error: "Server error while updating category." });
  }
});

// Fetch Category Names only
app.get(endpoints.getCategoriesNames, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT name FROM categories ORDER BY name ASC",
    );
    const categories = result.rows.map((row) => row.name);
    res.json(categories);
  } catch (err) {
    console.error("Error:", err.message);
    await logActivity(currentUser, operations.error, {
      context: "FETCH_CATEGORY_NAMES_FAILED",
      error: err.message,
      endpoint: "getCategoriesNames",
    });
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});
// Fetch Identity Names only
app.get(endpoints.getIdentitiesNames, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT name FROM identities ORDER BY name ASC",
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error:", err.message);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_IDENTITY_NAMES_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch identity names" });
  }
});
// Fetch Identity ID, Name, and EAN
app.get(endpoints.getProductIdentities, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, ean_code FROM identities ORDER BY name ASC",
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error:", err.message);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_PRODUCT_IDENTITIES_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch product identities" });
  }
});
// Fetch Category ID and Name
app.get(endpoints.getCategories, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name FROM categories ORDER BY name ASC",
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_CATEGORIES_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Database error fetching categories" });
  }
});
// Fetch Zone ID and Name
app.get(endpoints.getZones, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name FROM zones ORDER BY name ASC",
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Database error:", err);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_ZONES_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: err.message });
  }
});

// GET Zone details:
// id
// name
// description
// last_edit
// created_at
// +item_conut (number of identities assigned to this category)
// +full_count (total number of templates)
app.get(endpoints.getInventoryZones, async (req, res) => {
  try {
    const {
      nameFilter = "",
      limit = 20,
      page = 1,
      sortBy = "name",
      sortDir = "ASC",
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const qb = createQueryBuilder();

    // Define sortable fields (including the calculated item_count)
    const allowedSortFields = ["name", "created_at", "item_count"];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "name";
    const sortDirection = sortDir?.toUpperCase() === "DESC" ? "DESC" : "ASC";
    if (sortField != sortBy) console.log("Illegal sort field passed.");

    const filters = [];
    if (nameFilter) {
      filters.push(`z.name ILIKE ${qb.add(`%${nameFilter}%`)}`);
    }

    const whereClause =
      filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

    const queryText = `
      SELECT 
        z.id, 
        z.name, 
        z.description, 
        z.last_edit, 
        z.created_at,
        COUNT(i.id)::int AS item_count,
        COUNT(*) OVER() AS full_count 
      FROM zones z
      LEFT JOIN items i ON z.id = i.zone_id 
      ${whereClause}
      GROUP BY z.id
      ORDER BY ${sortField} ${sortDirection}
      LIMIT ${qb.add(limit)} OFFSET ${qb.add(offset)};
    `;

    const result = await pool.query(queryText, qb.getParams());

    const totalItems =
      result.rows.length > 0 ? parseInt(result.rows[0].full_count) : 0;

    res.json({
      items: result.rows,
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: parseInt(page),
    });
  } catch (err) {
    console.error("DATABASE ERROR (Inventory Zone):", err.message);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_INVENTORY_ZONES_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch zones with stats" });
  }
});
// GET Identity details:
// id SERIAL PRIMARY KEY,
// ean_code UNIQUE TEXT NOT NULL,
// name TEXT NOT NULL,
// category_id INTEGER,
// threshold INTEGER DEFAULT 0,
// reorder_qty INTEGER DEFAULT 0,
// description TEXT,
// last_edit TIMESTAMP,
// created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// +category_name
// +total_qty    (total qty of all inventory items linked to this template)
// +full_count (total number of identtities)
app.get(endpoints.getInventoryIdenities, async (req, res) => {
  try {
    const {
      nameFilter = "",
      eanFilter = "",
      categoryFilter = "",
      limit = 20,
      page = 1,
      sortBy = "name",
      sortDir = "ASC",
    } = req.query;

    const offset = (page - 1) * limit;
    const qb = createQueryBuilder();

    // 1. Validation & Sorting logic
    const allowedSortFields = [
      "id",
      "name",
      "ean_code",
      "created_at",
      "total_qty",
    ];
    const sortField = allowedSortFields.includes(sortBy) ? `${sortBy}` : "name";
    const sortDirection = sortDir?.toUpperCase() === "DESC" ? "DESC" : "ASC";
    if (sortField != sortBy) console.log("Illegal sort field passed.");

    // 2. Dynamic Filter Collection
    const filters = [];

    if (nameFilter) {
      console.log("Filtering for name:", nameFilter);
      filters.push(`iden.name ILIKE ${qb.add(`%${nameFilter}%`)}`);
    }

    if (eanFilter) {
      console.log("Filtering for EAN:", eanFilter);
      filters.push(`iden.ean_code ILIKE ${qb.add(`%${eanFilter}%`)}`);
    }

    if (categoryFilter) {
      filters.push(`c.name ILIKE ${qb.add(`%${categoryFilter}%`)}`);
    }

    const whereClause =
      filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

    // 3. Construct Query
    const queryText = `
      SELECT 
        iden.*, 
        c.name AS category_name,
        COALESCE(SUM(i.qty), 0) AS total_qty,
        COUNT(*) OVER() AS full_count 
      FROM identities iden
      LEFT JOIN categories c ON iden.category_id = c.id
      LEFT JOIN items i ON iden.id = i.identity_id
        ${whereClause}
      GROUP BY iden.id, c.name 
      ORDER BY ${sortField} ${sortDirection}
      LIMIT ${qb.add(limit)} OFFSET ${qb.add(offset)};
    `;

    const result = await pool.query(queryText, qb.getParams());

    const totalItems =
      result.rows.length > 0 ? parseInt(result.rows[0].full_count) : 0;

    res.json({
      items: result.rows,
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / parseInt(limit)),
      currentPage: parseInt(page),
    });
  } catch (err) {
    console.error("DATABASE ERROR (Inventory Identities):", err.message);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_INVENTORY_IDENTITIES_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch product identities" });
  }
});
// GET Category details:
// id
// name
// description
// last_edit
// created_at
// +identity_count (number of identities assigned to this category)
// +full_count (total number of categories)
app.get(endpoints.getInventoryCategories, async (req, res) => {
  try {
    const {
      nameFilter = "",
      limit = 20,
      page = 1,
      sortBy = "name",
      sortDir = "ASC",
    } = req.query;
    const offset = (page - 1) * limit;

    const qb = createQueryBuilder();
    const allowedSortFields = ["name", "created_at", "identity_count"];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "name";
    if (sortField != sortBy) console.log("Illegal sort field passed.");
    const sortDirection = sortDir?.toUpperCase() === "DESC" ? "DESC" : "ASC";

    const filters = [];

    if (nameFilter) {
      console.log("Filtering for name:", nameFilter);
      filters.push(`c.name ILIKE ${qb.add(`%${nameFilter}%`)}`);
    }

    const whereClause =
      filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

    const queryText = `
      SELECT 
        c.*, 
        COUNT(i.id) AS identity_count,
        COUNT(*) OVER() AS full_count 
      FROM categories c
      LEFT JOIN identities i ON c.id = i.category_id 
        ${whereClause}
      GROUP BY c.id
      ORDER BY ${sortField} ${sortDir}
      LIMIT ${qb.add(limit)} OFFSET ${qb.add(offset)};
    `;

    const result = await pool.query(queryText, qb.getParams());

    const totalItems =
      result.rows.length > 0 ? parseInt(result.rows[0].full_count) : 0;

    res.json({
      items: result.rows,
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("DATABASE ERROR (Category Details):", err.message);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_INVENTORY_CATEGORIES_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch categories with stats" });
  }
});
// GET Item details:
// id SERIAL PRIMARY KEY,
// identity_id INTEGER REFERENCES product_templates(id) ON DELETE CASCADE,
// qty INTEGER DEFAULT 0,
// zone TEXT NOT NULL,
// expiration_date DATE,
// last_edit TIMESTAMP,
// created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// +name (from identity),
// +category (from identity),
// +full_count (total number of items)
app.get(endpoints.getInventoryItems, async (req, res) => {
  try {
    const {
      nameFilter = "",
      eanFilter = "",
      categoryFilter = "",
      zoneFilter = "",
      limit = 20,
      page = 1,
      sortBy = "created_at",
      sortDir = "DESC",
    } = req.query;

    const pageSize = Math.max(1, parseInt(limit) || 20);
    const currentPage = Math.max(1, parseInt(page) || 1);
    const offset = (currentPage - 1) * pageSize;

    const qb = createQueryBuilder();

    const allowedSortFields = [
      "name",
      "ean_code",
      "zone_name",
      "qty",
      "id",
      "expiration_date",
    ];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "id";
    const sortDirection = sortDir?.toUpperCase() === "ASC" ? "ASC" : "DESC";
    if (sortField != sortBy) console.log("Illegal sort field passed.");

    // 1. Dynamic Filter Collection
    const filters = [];

    if (nameFilter) {
      filters.push(`iden.name ILIKE ${qb.add(`%${nameFilter}%`)}`);
    }

    if (eanFilter) {
      filters.push(`iden.ean_code ILIKE ${qb.add(`%${eanFilter}%`)}`);
    }

    if (zoneFilter) {
      filters.push(`z.name ILIKE ${qb.add(`%${zoneFilter}%`)}`);
    }

    if (categoryFilter) {
      filters.push(`c.name ILIKE ${qb.add(`%${categoryFilter}%`)}`);
    }

    const whereClause =
      filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

    // 2. The SQL Query
    const queryText = `
      SELECT 
        i.*, 
        z.name as zone_name,
        iden.name AS name,          
        iden.ean_code AS ean_code,   
        c.name AS category_name,  
        COUNT(*) OVER() AS full_count
      FROM items i
      JOIN identities iden ON i.identity_id = iden.id
      LEFT JOIN zones z ON i.zone_id = z.id 
      LEFT JOIN categories c ON iden.category_id = c.id 
      ${whereClause}
      ORDER BY ${sortField} ${sortDirection}
      LIMIT ${qb.add(pageSize)} OFFSET ${qb.add(offset)};
    `;

    const result = await pool.query(queryText, qb.getParams());

    // 3. Extract the total count from the first row
    const totalItems =
      result.rows.length > 0 ? parseInt(result.rows[0].full_count) : 0;

    res.json({
      items: result.rows,
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("DATABASE ERROR:", err);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_INVENTORY_ITEMS_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch items" });
  }
});
// GET Write-off details:
// id SERIAL PRIMARY KEY,
// item_id INTEGER REFERENCES items(id),
// identity_id INTEGER REFERENCES product_templates(id),
// qty_removed INTEGER NOT NULL,
// reason TEXT,
// expiration_date DATE,
// zone TEXT,
// last_edit TIMESTAMP,
// created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// +template_name
// +template_category
// +full_count (total write-off records)
app.get(endpoints.getInventoryWriteOffs, async (req, res) => {
  try {
    const {
      nameFilter = "",
      eanFilter = "",
      categoryFilter = "",
      zoneFilter = "",
      limit = 20,
      page = 1,
      sortBy = "id",
      sortDir = "DESC",
    } = req.query;

    const pageSize = Math.max(1, parseInt(limit) || 20);
    const currentPage = Math.max(1, parseInt(page) || 1);
    const offset = (currentPage - 1) * pageSize;

    const qb = createQueryBuilder();

    // 1. Whitelist & Order Field Logic
    const allowedSortFields = [
      "id",
      "name",
      "ean_code",
      "qty_removed",
      "zone_name",
    ];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "id";
    const sortDirection = sortDir?.toUpperCase() === "ASC" ? "ASC" : "DESC";
    if (sortField != sortBy) console.log("Illegal sort field passed.");

    // 2. Dynamic Filter Construction
    const filters = [];

    if (nameFilter) {
      filters.push(`iden.name ILIKE ${qb.add(`%${nameFilter}%`)}`);
    }
    if (eanFilter) {
      filters.push(`iden.ean_code ILIKE ${qb.add(`%${eanFilter}%`)}`);
    }
    if (zoneFilter) {
      filters.push(`z.name ILIKE ${qb.add(`%${zoneFilter}%`)}`);
    }
    if (categoryFilter) {
      filters.push(`c.name ILIKE ${qb.add(`%${categoryFilter}%`)}`);
    }

    const whereClause =
      filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

    // 3. The SQL Query
    const queryText = `
      SELECT 
        w.*, 
        COALESCE(z.name, '(deleted)') as zone_name,
        COALESCE(iden.name, '(deleted)') as name,
        COALESCE(iden.ean_code, 'N/A') as ean_code,
        COALESCE(c.name, 'N/A') as category_name,
        COUNT(*) OVER() as full_count
      FROM write_offs w
      LEFT JOIN zones z ON w.zone_id = z.id 
      LEFT JOIN identities iden ON w.identity_id = iden.id
      LEFT JOIN categories c ON iden.category_id = c.id
      ${whereClause}
      ORDER BY ${sortField} ${sortDirection} NULLS LAST
      LIMIT ${qb.add(pageSize)} OFFSET ${qb.add(offset)};
    `;

    const result = await pool.query(queryText, qb.getParams());

    const totalItems =
      result.rows.length > 0 ? parseInt(result.rows[0].full_count) : 0;

    res.json({
      items: result.rows,
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("DATABASE ERROR (Write-offs):", err);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_INVENTORY_WRITEOFFS_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch write-off history" });
  }
});
// GET Reorder details:
// id SERIAL PRIMARY KEY,
// name TEXT UNIQUE NOT NULL,
// category TEXT NOT NULL,
// threshold INTEGER DEFAULT 0,
// reorder_qty INTEGER DEFAULT 0,
// description TEXT,
// last_edit TIMESTAMP,
// created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// +total_qty (total qty of all inventory items linked to this template)
// +deficit_coef (total_qty / threshold, for sorting by urgency)
// +full_count (total number of templates in deficit)
app.get(endpoints.getInventoryReorderList, async (req, res) => {
  try {
    const {
      nameFilter = "",
      eanFilter = "",
      categoryFilter = "",
      limit = 20,
      page = 1,
      sortBy = "deficit_coef", // Default sort for a deficit report
      sortDir = "ASC",
    } = req.query;

    const pageSize = Math.max(1, parseInt(limit) || 20);
    const currentPage = Math.max(1, parseInt(page) || 1);
    const offset = (currentPage - 1) * pageSize;

    const qb = createQueryBuilder();

    const allowedSortFields = ["id", "ean_code", "name", "qty", "deficit_coef"];
    const sortField = allowedSortFields.includes(sortBy)
      ? sortBy
      : "deficit_coef";
    const sortDirection = sortDir?.toUpperCase() === "DESC" ? "DESC" : "ASC";
    if (sortField != sortBy) console.log("Illegal sort field passed.");

    const filters = [];
    if (nameFilter) {
      filters.push(`iden.name ILIKE ${qb.add(`%${nameFilter}%`)}`);
    }
    if (categoryFilter) {
      filters.push(`c.name ILIKE ${qb.add(`%${categoryFilter}%`)}`);
    }
    if (eanFilter) {
      filters.push(`iden.ean_code ILIKE ${qb.add(`%${eanFilter}%`)}`);
    }

    const whereClause =
      filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

    const queryText = `
      SELECT 
        iden.id,
        iden.name,
        iden.category_id,
        iden.ean_code,
        iden.threshold,
        c.name AS category_name,
        iden.reorder_qty,
        COALESCE(SUM(i.qty), 0) AS total_qty,
        (COALESCE(SUM(i.qty), 0)::FLOAT / NULLIF(iden.threshold, 0)) AS deficit_coef,
        COUNT(*) OVER() AS full_count
      FROM identities iden
      LEFT JOIN categories c ON iden.category_id = c.id
      LEFT JOIN items i ON iden.id = i.identity_id
      ${whereClause}
      GROUP BY 
        iden.id, 
        iden.name, 
        iden.ean_code, 
        c.name
      HAVING COALESCE(SUM(i.qty), 0) < iden.threshold
      ORDER BY ${sortField} ${sortDirection}
      LIMIT ${qb.add(pageSize)} OFFSET ${qb.add(offset)};
    `;

    const result = await pool.query(queryText, qb.getParams());

    const totalItems =
      result.rows.length > 0 ? parseInt(result.rows[0].full_count) : 0;

    res.json({
      items: result.rows,
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("LOW STOCK FETCH ERROR:", err.message);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_INVENTORY_REORDER_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: "Failed to fetch low stock alerts" });
  }
});
// GET Logs details:
// id SERIAL PRIMARY KEY,
// created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
// user_name VARCHAR(100),
// operation VARCHAR(50),
// details JSONB   -- The payload
// +full_count (total number of logs)
app.get(endpoints.getInventoryLogs, async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    const result = await pool.query(
      `
      SELECT *, COUNT(*) OVER() as full_count 
      FROM activity_logs 
      ORDER BY created_at DESC 
      LIMIT $1 OFFSET $2`,
      [limit, offset],
    );

    res.json({
      items: result.rows,
      totalPages: Math.ceil(result.rows[0].full_count / limit),
    });
  } catch (err) {
    console.error("LOGS FETCH ERROR:", err.message);
    await logActivity(req.user?.name || "Admin", operations.error, {
      context: "FETCH_INVENTORY_LOGS_FAILED",
      error: err.message,
    });
    res.status(500).json({ error: err.message });
  }
});

app.delete(`${endpoints.deleteIdentityById}:id`, async (req, res) => {
  const { id } = req.params;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      "DELETE FROM identities WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "DELETE_IDENTITY_NOT_FOUND",
        identity_id: id,
      });

      console.warn(`Delete attempted on non-existent ID: ${id}`);
      return res.status(404).json({ error: "Inventory item not found" });
    }

    const deletedIdentity = result.rows[0];

    await logActivity(currentUser, operations.delete, {
      entity: "IDENTITY",
      identity_id: id,
      deleted_name: deletedIdentity.name,
      deleted_ean: deletedIdentity.ean_code,
      message: "Identity permanently removed from system",
    });

    console.log(`Successfully deleted identity: ${id}`);
    res.status(200).json({
      message: "Item deleted successfully",
      deletedItem: deletedIdentity,
    });
  } catch (err) {
    console.error("Database Error:", err.message);
    await logActivity(currentUser, operations.error, {
      context: "DELETE_IDENTITY_EXCEPTION",
      error: err.message,
      identity_id: id,
    });

    res.status(500).json({ error: "Internal Server Error" });
  }
});
app.delete(`${endpoints.deleteItemById}:id`, async (req, res) => {
  const { id } = req.params;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      "DELETE FROM items WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "DELETE_ITEM_NOT_FOUND",
        item_id: id,
      });

      console.warn(`Delete attempted on non-existent ID: ${id}`);
      return res.status(404).json({ error: "Inventory item not found" });
    }

    const deletedItem = result.rows[0];

    await logActivity(currentUser, operations.delete, {
      entity: "ITEM_STOCK",
      item_id: id,
      identity_id: deletedItem.identity_id,
      zone_id: deletedItem.zone_id,
      quantity_removed: deletedItem.qty,
      expiration_date: deletedItem.expiration_date,
      message: "Physical stock record manually deleted",
    });

    console.log(`Successfully deleted item: ${id}`);
    res.status(200).json({
      message: "Item deleted successfully",
      deletedItem: deletedItem,
    });
  } catch (err) {
    console.error("Database Error:", err.message);
    await logActivity(currentUser, operations.error, {
      context: "DELETE_ITEM_EXCEPTION",
      error: err.message,
      item_id: id,
    });

    res.status(500).json({ error: "Internal Server Error" });
  }
});
app.delete(`${endpoints.deleteWriteOffById}:id`, async (req, res) => {
  const { id } = req.params;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      "DELETE FROM write_offs WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "DELETE_WRITEOFF_NOT_FOUND",
        record_id: id,
      });

      return res.status(404).json({ error: "Write-off record not found" });
    }

    const deletedRecord = result.rows[0];

    await logActivity(currentUser, operations.delete, {
      entity: "WRITE_OFF_RECORD",
      record_id: id,
      deleted_data: {
        reason: deletedRecord.reason,
        qty_removed: deletedRecord.qty_removed,
        identity_id: deletedRecord.identity_id,
      },
      note: "A historical write-off record was permanently removed from logs.",
    });

    res.status(200).json({
      message: "Write-off record deleted successfully",
      deletedItem: deletedRecord,
    });
  } catch (err) {
    console.error("Database Error:", err.message);
    await logActivity(currentUser, operations.error, {
      context: "DELETE_WRITEOFF_EXCEPTION",
      error: err.message,
      record_id: id,
    });

    res.status(500).json({ error: "Internal Server Error" });
  }
});
app.delete(`${endpoints.deleteCategoryById}:id`, async (req, res) => {
  const { id } = req.params;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      "DELETE FROM categories WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "DELETE_CATEGORY_NOT_FOUND",
        category_id: id,
      });
      return res.status(404).json({ error: "Category not found" });
    }

    const deletedCategory = result.rows[0];

    await logActivity(currentUser, operations.delete, {
      entity: "CATEGORY",
      category_id: id,
      category_name: deletedCategory.name,
      message: "Category structure removed",
    });

    res.status(200).json({
      message: "Category deleted successfully",
      deletedItem: deletedCategory,
    });
  } catch (err) {
    console.error("Database Error:", err.message);
    await logActivity(currentUser, operations.error, {
      context: "DELETE_CATEGORY_EXCEPTION",
      error: err.message,
      category_id: id,
      hint: "Check if products are still assigned to this category",
    });

    res.status(500).json({ error: "Internal Server Error" });
  }
});
app.delete(`${endpoints.deleteZoneById}:id`, async (req, res) => {
  const { id } = req.params;
  const currentUser = req.user?.name || "Admin";

  try {
    const result = await pool.query(
      "DELETE FROM zones WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rowCount === 0) {
      await logActivity(currentUser, operations.warning, {
        context: "DELETE_ZONE_NOT_FOUND",
        zone_id: id,
      });
      return res.status(404).json({ error: "Zone not found" });
    }

    const deletedZone = result.rows[0];

    await logActivity(currentUser, operations.delete, {
      entity: "ZONE",
      zone_id: id,
      zone_name: deletedZone.name,
      message: "Physical zone removed from warehouse map",
    });

    res.status(200).json({
      message: "Zone deleted successfully",
      deletedZone: deletedZone,
    });
  } catch (err) {
    console.error("Database Error during Zone deletion:", err.message);
    if (err.code === "23503") {
      await logActivity(currentUser, operations.warning, {
        context: "DELETE_ZONE_BLOCKED",
        zone_id: id,
        reason: "Zone contains inventory",
        error_code: err.code,
      });

      return res.status(409).json({
        error:
          "Cannot delete zone because it still contains inventory items. Move or delete items first.",
      });
    }
    await logActivity(currentUser, operations.error, {
      context: "DELETE_ZONE_EXCEPTION",
      error: err.message,
      zone_id: id,
    });

    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(3000, () => console.log("Backend running on port 3000"));
