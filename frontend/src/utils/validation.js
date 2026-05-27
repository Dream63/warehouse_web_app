import { limits } from "../values.js";

/**
 * Utility functions for form validation.
 * All functions return a boolean.
 */

export const isValidId = (id) => {
  return !!id && !isNaN(id);
};

export const isInvalidQty = (qty) => {
  const n = parseInt(qty);
  return isNaN(n) || n < (limits.minItemQty || 1) || n > limits.maxQty;
};

export const isInvalidThreshold = (threshold) => {
  const n = parseInt(threshold);
  return isNaN(n) || n < 0 || n > limits.maxQty;
};
export const isInvalidReorder = (reorder) => {
  const n = parseInt(reorder);
  return isNaN(n) || n < -1 || n > limits.maxQty;
};

export const isInvalidNameLength = (str) => {
  const trimmed = (str || "").trim();
  return (
    trimmed.length < limits.minNameLength ||
    trimmed.length > limits.maxNameLength
  );
};

export const isDescriptionTooLong = (desc) => {
  return (desc || "").length > limits.maxDescLength;
};

export const isDuplicateName = (name, existingList, property = "name") => {
  if (!name) return false;
  const normalized = name.trim().toLowerCase();
  return existingList.some(
    (item) => (item[property] || "").toLowerCase() === normalized,
  );
};

export const isDuplicateSimple = (val, list) => {
  return list.includes(val);
};

export const isDuplicateNameEdit = (list, prop, name, excludeId) => {
  if (!Array.isArray(list)) return false;

  const normalized = (name || "").trim().toLowerCase();

  return list.some((item) => {
    if (item.id === excludeId) return false;
    return (item[prop] || "").toLowerCase() === normalized;
  });
};
