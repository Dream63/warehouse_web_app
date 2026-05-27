export const viewModes = {
  NA: "n/a",
  TEMPLATES: "summary",
  ITEMS: "items",
  CATEGORIES: "categories",
  IDENITITIES: "idenitites",
};

export const sortDirection = {
  DESCEND: "DESC",
  ACSEND: "ASC",
};

export const fieldNames = {
  category_id: "category_id",
  category_name: "category_name",
  categoryFilter: "categoryFilter",
  created_ad: "created_at",
  deficit_coef: "deficit_coef",
  description: "description",
  ean_code: "ean_code",
  eanFilter: "eanFilter",
  expiration_date: "expiration_date",
  full_count: "full_count",
  id: "id",
  item_count: "item_count",
  last_edit: "last_edit",
  name: "name",
  nameFilter: "nameFilter",
  qty: "qty",
  qty_removed: "qty_removed",
  reason: "reason",
  reorder_qty: "reorder_qty",
  template_category: "template_category",
  template_id: "template_id",
  template_name: "template_name",
  templates_count: "templates_count",
  threshold: "threshold",
  total_qty: "total_qty",
  zone_id: "zone_id",
  zone: "zone_name",
  zoneFilter: "zoneFilter",
};

export const limits = {
  minNameLength: 3, // Minimum required length for names
  maxNameLength: 30, // Maximum allowed length for names
  minItemQty: 1,
  maxQty: 99000, // Maximum quantity allowed for inventory items
  maxDescLength: 200, // Maximum length for template description
};

export const operations = {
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

export const excelDateToJS = (serial) => {
  if (!serial || isNaN(serial)) return serial; // Return as is if it's already a string or empty

  // Excel date 46539 is roughly mid-2027
  const date = new Date(Math.round((serial - 25569) * 86400 * 1000));
  return date.toISOString().split("T")[0]; // Returns "YYYY-MM-DD"
};
