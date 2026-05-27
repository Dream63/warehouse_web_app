import React from "react";
import {
  COLORS,
  buttonStylePrimary,
  buttonStyleSecondary,
  inputStyle,
  tableStyles,
} from "../../../theme";
import { viewModes, limits, fieldNames, excelDateToJS } from "../../../values";
import * as validate from "../../../utils/validation";
import endpoints from "../../../../endpoints.json";
import api from "../../../api.js";

import ItemList from "./items/ItemList.jsx";
import CategoryList from "./categories/CategoryList.jsx";
import IdentityList from "./identities/IdentityList.jsx";
import ItemEdit from "./items/ItemEdit.jsx";
import CategoryEdit from "./categories/CategoryEdit.jsx";
import IdentityEdit from "./identities/IdentityEdit.jsx";
import Modal from "../../modals/Modal.jsx";
import ModalSaveClose from "../../modals/ModalSaveClose";
import ModalLoadSaveClose from "../../modals/ModalLoadSaveClose.jsx";
import FormField from "../../modals/FormField";
import FilterIcon from "../../../assets/icons/filter.png";
import FilterButton from "../../ui/FilterButton.jsx";
import ItemsPerPage from "../../ui/ItemsPerPage.jsx";

const Inventory = () => {
  const DEFAULT_IDENTITY = {
    ean_code: "",
    name: "",
    category_id: "",
    threshold: 0,
    reorder_qty: 0,
    description: "",
  };
  const DEFAULT_TEMPLATE = {};
  const DEFAULT_ITEM = {
    identity_id: "",
    qty: 0,
    zone: "N/A",
    expiration_date: "",
  };
  const DEFAULT_CATEGORY = {
    name: "",
    description: "",
  };

  // Table display
  const [selectedId, setSelectedId] = React.useState(null); // ID of item that should be selected (onClick)
  const [loading, setLoading] = React.useState(true); // loading state of InventoryLists
  const [viewMode, setViewMode] = React.useState(viewModes.IDENITITIES); // table display viewmode
  const [itemsPerPage, setItemsPerPage] = React.useState(20); // number of items displayed per table page
  const [filters, setFilters] = React.useState([]);
  const [filtersData, setFiltersData] = React.useState({
    nameFilter: "",
    categoryFilter: "",
    zoneFilter: "",
    eanFilter: "",
  });

  // Table updates
  const [updateTemplates, setUpdateTemplates] = React.useState(0);
  const [updateItems, setUpdateItems] = React.useState(0);
  const [updateCategories, setUpdateCategories] = React.useState(0);
  const [updateIdentities, setUpdateIdentities] = React.useState(0);

  const toUpdateTemplates = () => {
    console.log("Updating templates...");
    setUpdateTemplates(updateTemplates + 1);
  };
  const toUpdateItems = () => {
    console.log("Updating templates...");
    setUpdateItems(updateItems + 1);
  };
  const toUpdateCategories = () => {
    console.log("Updating categories...");
    setUpdateCategories(updateCategories + 1);
  };
  const toUpdateIdentities = () => {
    console.log("Updating identities...");
    setUpdateIdentities(updateIdentities + 1);
  };

  // Modals
  const [showItemModal, setShowItemModal] = React.useState(false);
  const [showCategoryModal, setShowCategoryModal] = React.useState(false);
  const [showTemplateModal, setShowTemplateModal] = React.useState(false);
  const [showIdentityModal, setShowIdentityModal] = React.useState(false);
  const [showFilterModal, setShowFilterModal] = React.useState(false);
  const [modalError, setModalError] = React.useState("");

  // Create new object
  const [newProductTemplate, setNewProductTemplate] =
    React.useState(DEFAULT_TEMPLATE);
  const [newItem, setNewItem] = React.useState(DEFAULT_ITEM);
  const [newCategory, setNewCategory] = React.useState(DEFAULT_CATEGORY);
  const [newIdentity, setNewIdentity] = React.useState(DEFAULT_IDENTITY);

  // Get existing objects
  const [productIdentities, setProductIdentities] = React.useState([]);
  const [productCategories, setExistingCategories] = React.useState([]);
  const [zones, setExistingZones] = React.useState([]);

  const fetchCategories = async () => {
    try {
      const allCategories = (await api.get(endpoints.getCategories)).data;
      console.log("Categories fetched successfuly");
      setExistingCategories(allCategories);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };
  const fetchZones = async () => {
    try {
      const allZones = (await api.get(endpoints.getZones)).data;
      setExistingZones(allZones);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };
  const fetchIdentittes = async () => {
    try {
      const allIdentities = (await api.get(endpoints.getProductIdentities))
        .data;
      setProductIdentities(allIdentities);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchCategories(), fetchZones(), fetchIdentittes()]);
    setLoading(false);
  };

  // --- HANDLERS ---
  const handleSaveInventory = async () => {
    try {
      console.log(newItem);
      const { identity_id, qty, zone_id, expiration_date } = newItem;
      setModalError("");

      if (!identity_id) {
        return setModalError("Please select an existing Identity first.");
      }
      if (validate.isInvalidQty(qty)) {
        return setModalError(
          `Please enter a valid Quantity (1 - ${limits.maxQty}).`,
        );
      }

      if (!zone_id) return setModalError("Please enter a valid Zone first.");

      const itemData = {
        identity_id: parseInt(identity_id),
        qty: parseInt(qty) || 0,
        zone_id: parseInt(zone_id),
        expiration_date: expiration_date || null,
      };

      const response = await api.post(endpoints.postItem, itemData);
      console.log("Item added successfully:", itemData);

      setShowItemModal(false);
      setNewItem(DEFAULT_ITEM);

      if (viewMode === viewModes.ITEMS) toUpdateItems();
      else if (viewMode === viewModes.IDENITITIES) toUpdateIdentities();
    } catch (err) {
      console.error("Failed to save item:", err);
      setModalError("Failed to save item.");
    }
  };
  const handleSaveCategory = async () => {
    try {
      setModalError("");
      const { name, description } = newCategory;
      console.log("Trying to save new category:", newCategory);

      if (!name.trim()) {
        return setModalError("Category name cannot be empty.");
      }
      if (validate.isInvalidNameLength(name)) {
        return setModalError(
          `Category name must be between ${limits.minNameLength} and ${limits.maxNameLength} characters.`,
        );
      }
      if (validate.isDuplicateName(name.trim(), productCategories)) {
        return setModalError("This category already exists.");
      }
      const finalDesc = description.trim() || "";
      if (validate.isDescriptionTooLong(description)) {
        return setModalError(
          `Description cannot exceed ${limits.maxDescLength} characters.`,
        );
      }

      const categoryData = {
        name: name.trim(),
        description: finalDesc,
      };

      console.log("Saving Category:", newCategory);

      const responce = await api.post(endpoints.postCategory, categoryData);
      console.log("Category saved successfully:", categoryData);
      setExistingCategories((prev) => [...prev, categoryData]);
      setNewCategory("");
      setShowCategoryModal(false);
      toUpdateCategories();
    } catch (err) {
      console.error(err);
      setModalError("Failed to save category.");
    }
  };
  const handleSaveIdentity = async () => {
    setModalError(null);
    try {
      const {
        name,
        category_id,
        ean_code,
        threshold,
        reorder_qty,
        description,
      } = newIdentity;

      console.log("Trying to save new Identity:", newIdentity);
      setModalError("");

      if (!name?.trim() || !category_id) {
        return setModalError("Please fill in the Name and Category.");
      }
      if (!ean_code?.trim()) {
        return setModalError("Please fill in the EAN");
      }

      if (validate.isInvalidNameLength(name)) {
        return setModalError(
          `Name must be between ${limits.minNameLength} and ${limits.maxNameLength} characters.`,
        );
      }

      if (validate.isInvalidThreshold(threshold)) {
        return setModalError(
          `Please enter a valid Threshold (0 - ${limits.maxQty}).`,
        );
      }
      if (validate.isInvalidReorder(reorder_qty)) {
        return setModalError(
          `Please enter a valid Reorder Quantity (-1 - ${limits.maxQty}).`,
        );
      }

      const finalDesc = description.trim() || "";
      if (validate.isDescriptionTooLong(finalDesc)) {
        return setModalError(
          `Description cannot exceed ${limits.maxDescLength} characters.`,
        );
      }
      if (validate.isDuplicateName(name, productIdentities)) {
        return setModalError(
          "Name already exists. Please choose a different name.",
        );
      }

      const identityData = {
        ...newIdentity,
        reorder_qty: reorder_qty == -1 ? threshold * 2 : reorder_qty,
        description: finalDesc,
        name: name.trim(),
        ean_code: ean_code.trim(),
        threshold: Number(threshold || 0),
      };

      const responce = await api.post(endpoints.postIdentity, identityData);

      toUpdateIdentities();
      toUpdateCategories();
      fetchIdentittes();
      setShowIdentityModal(false);
      setNewIdentity("");
      console.log("Identity successfuly saved:", responce.json());
    } catch (err) {
      setModalError("Failed to update identity");
    }
  };

  const handleIdentityBulk = async (rawRows) => {
    const identitiesToUpload = rawRows.map((row, index) => {
      const categoryName = row.Category || row.category_name;
      const foundCategory = productCategories.find(
        (c) =>
          c.name.toLowerCase() ===
          String(categoryName || "")
            .trim()
            .toLowerCase(),
      );

      if (!foundCategory) {
        throw new Error(
          `Row ${index + 1}: Category "${categoryName}" not found. Please create the category first.`,
        );
      }

      return {
        ean_code: row.ean_code || row.EAN,
        name: row.name || row.Name,
        category_id: foundCategory.id, // This ensures the ID is valid!
        threshold: row.threshold || 0,
        reorder_qty: row.reorder_qty || 0,
        description: row.description || "",
      };
    });

    try {
      const response = await api.post(endpoints.postIdentityBulk, {
        identities: identitiesToUpload,
      });
      const responseText = response.data;

      const result = responseText;
      if (viewMode === viewModes.IDENITITIES) toUpdateIdentities();
      if (viewMode === viewModes.CATEGORIES) toUpdateCategories();

      fetchIdentittes();
      console.log(result.message);
      setShowIdentityModal(false);
    } catch (err) {
      console.error("Bulk Import Failed: " + err.message);
    }
  };
  const handleCategoryBulk = async (rawRows) => {
    const categories = rawRows
      .map((row) => ({
        name: row.Name || row.name || row.Category || row.category,
        description: row.Description || row.description || "",
      }))
      .filter((c) => c.name);

    try {
      const response = await api.post(endpoints.postCategoryBulk, {
        categories,
      });
      const responseText = response.data;
      const result = responseText;

      if (viewMode === viewModes.CATEGORIES) toUpdateCategories();
      fetchCategories();
      console.log(result.message);
      setShowCategoryModal(false);
    } catch (err) {
      console.error("Import failed: " + err);
      setModalError("Import failed");
    }
  };
  const handleItemBulk = async (rawRows) => {
    setModalError(null);

    try {
      const itemsToUpload = rawRows.map((row, index) => {
        const ean = String(row.EAN || row.ean_code || "").trim();
        const qty = row.Quantity || row.qty;
        const zone_name =
          row.Zone || row.zone || row["Zone name"] || row.zone_name;

        const identity = productIdentities.find(
          (iden) => iden.ean_code === ean,
        );

        if (!identity) {
          throw new Error(
            `Row ${index + 1}: Product with EAN "${ean}" not found in system.`,
          );
        }

        if (!zone_name) {
          throw new Error(
            `Row ${index + 1} (${identity.name}): Zone is missing.`,
          );
        }

        if (isNaN(qty) || Number(qty) < 0) {
          throw new Error(
            `Row ${index + 1} (${identity.name}): Invalid quantity "${qty}".`,
          );
        }

        const zone_id = zones.find(
          (zone) => zone.name.toLowerCase() == zone_name.toLowerCase().trim(),
        ).id;

        const exp_date = row.Expiry || row.expiration_date;

        return {
          identity_id: identity.id,
          qty: Number(qty),
          zone_id: Number(zone_id),
          expiration_date: excelDateToJS(exp_date) || null,
        };
      });

      const response = await api.post(endpoints.postItemBulk, {
        items: itemsToUpload,
      });
      const responseText = response.data;

      const result = responseText;
      if (viewMode === viewModes.ITEMS) toUpdateItems();
      if (viewMode === viewModes.IDENITITIES) toUpdateIdentities();
      console.log(result.message);
      setShowItemModal(false);
    } catch (err) {
      console.error("Bulk Upload Failed:", err.message);
      setModalError("Server error during bulk upload.");
    }
  };

  const handleFilter = async () => {
    setFilters(filtersData);
    console.log("Current filters:", filtersData);
    setShowFilterModal(false);
  };
  const resetFilter = async () => {
    setFilters([]);
    setFiltersData([]);
    console.log(filters);
    setShowFilterModal(false);
  };
  const toggleRow = (id) => {
    setSelectedId((prevId) => {
      return prevId === id ? null : id;
    });
  };
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...filtersData, [name]: value };
    setFiltersData(updated);
  };

  let nextViewMode = "";
  let currentViewTitle = "";

  switch (viewMode) {
    case viewModes.ITEMS:
      nextViewMode = viewModes.CATEGORIES;
      currentViewTitle = "Items";
      break;
    case viewModes.CATEGORIES:
      nextViewMode = viewModes.IDENITITIES;
      currentViewTitle = "Categories";
      break;
    case viewModes.IDENITITIES:
      nextViewMode = viewModes.ITEMS;
      currentViewTitle = "Identities";
      break;
    default:
      nextViewMode = viewModes.ITEMS;
      currentViewTitle = "Categories";
  }

  const isFiltered =
    filters.nameFilter ||
    filters.categoryFilter ||
    filters.zoneFilter ||
    filters.eanFilter;

  // --- EFFECTS ---

  // Fetching data on load
  React.useEffect(() => {
    console.log("Fetching data on load...");
    setSelectedId(null);
    fetchData();
  }, []);

  React.useEffect(() => {
    setSelectedId(null);
  }, [viewMode]);

  React.useEffect(() => {
    viewMode === viewModes.TEMPLATES && toUpdateTemplates();
    viewMode === viewModes.ITEMS && toUpdateItems();
    viewMode === viewModes.CATEGORIES && toUpdateCategories();
    viewMode == viewModes.IDENITITIES && toUpdateIdentities();
  }, [filters]);

  // --- CONDITIONAL RETURNS ---
  if (loading) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h2 style={{ color: COLORS.textMain }}>
          Connecting to Warehouse Database...
        </h2>
      </div>
    );
  }

  // --- MAIN RENDER ---
  return (
    <div>
      {/* Header */}
      <div style={{ display: "block" }}>
        {/* Label and Buttons */}
        <div style={tableStyles.headerStyle}>
          {/* Title */}
          <h2 style={{ color: COLORS.textMain, margin: 0 }}>Inventory</h2>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: "20px" }}>
            {/* Category Button - Secondary Style */}
            <button
              onClick={() => setShowCategoryModal(true)}
              style={buttonStyleSecondary}
            >
              New Category
            </button>
            {/* Identity Button*/}
            <button
              onClick={() => setShowIdentityModal(true)}
              style={buttonStyleSecondary}
            >
              New Identity
            </button>

            {/* Product Button - Primary Style */}
            <button
              onClick={() => setShowItemModal(true)}
              style={buttonStylePrimary}
            >
              Add Items
            </button>
          </div>
        </div>
        {/* Table display type */}
        <div style={tableStyles.displayBar}>
          {/* View mode */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: "40%",
            }}
          >
            <div>
              <span style={tableStyles.displayBarLabel}>Displayed table: </span>
              <button
                style={buttonStyleSecondary}
                onClick={() => setViewMode(nextViewMode)}
              >
                {currentViewTitle}
              </button>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: "50%",
            }}
          >
            {/* filter button */}
            <FilterButton
              setShowModal={setShowFilterModal}
              isFiltered={isFiltered || false}
            />
            {/* Items per page */}
            <ItemsPerPage
              itemsPerPage={itemsPerPage}
              setItemsPerPage={setItemsPerPage}
            />
          </div>
        </div>
        <div style={tableStyles.tableStyle}></div>
      </div>

      {/* Table */}
      <>
        {viewMode === viewModes.IDENITITIES && (
          <IdentityList
            itemsPerPage={itemsPerPage}
            loading={loading}
            selectedId={selectedId}
            onClick={toggleRow}
            toUpdate={updateIdentities}
            baseFilters={filters}
            categories={productCategories}
          />
        )}
        {viewMode === viewModes.ITEMS && (
          <ItemList
            itemsPerPage={itemsPerPage}
            loading={loading}
            selectedId={selectedId}
            onClick={toggleRow}
            toUpdate={updateItems}
            productIdentities={productIdentities}
            zones={zones}
            identities={productIdentities}
            baseFilters={filters}
          />
        )}
        {viewMode === viewModes.CATEGORIES && (
          <CategoryList
            itemsPerPage={itemsPerPage}
            loading={loading}
            selectedId={selectedId}
            onClick={toggleRow}
            toUpdate={updateCategories}
            baseFilters={filters}
          />
        )}
      </>

      {/* New Category Modal */}
      <ModalLoadSaveClose
        title="New Category"
        isOpen={showCategoryModal}
        onClose={() => {
          setShowCategoryModal(false);
          setModalError("");
        }}
        onSave={handleSaveCategory}
        onLoad={handleCategoryBulk}
        error={modalError}
      >
        <CategoryEdit item={newCategory} onChange={setNewCategory} />
      </ModalLoadSaveClose>

      {/* New Identity modal */}
      <ModalLoadSaveClose
        title="New Identity"
        isOpen={showIdentityModal}
        onClose={() => {
          setShowIdentityModal(false);
          setModalError("");
        }}
        onSave={handleSaveIdentity}
        onLoad={handleIdentityBulk}
        error={modalError}
      >
        <IdentityEdit
          item={newIdentity}
          onChange={setNewIdentity}
          categories={productCategories}
        />
      </ModalLoadSaveClose>

      {/* Add Item Modal */}
      <ModalLoadSaveClose
        title="Add New Items"
        isOpen={showItemModal}
        onClose={() => {
          setShowItemModal(false);
          setModalError("");
        }}
        onSave={handleSaveInventory}
        onLoad={handleItemBulk}
        error={modalError}
      >
        <ItemEdit
          item={newItem}
          onChange={setNewItem}
          identities={productIdentities}
          zones={zones}
        />
      </ModalLoadSaveClose>

      {/* Filter Modal */}
      <Modal
        title="Filter"
        onClose={() => setShowFilterModal(false)}
        isOpen={showFilterModal}
        footer={
          <div>
            <div style={styles.footerButtonsDiv}>
              <button
                onClick={() => setShowFilterModal(false)}
                style={buttonStyleSecondary}
              >
                Cancel
              </button>
              <button onClick={() => resetFilter()} style={buttonStylePrimary}>
                Reset
              </button>
              <button
                onClick={() => handleFilter()}
                style={{
                  ...buttonStylePrimary,
                  backgroundColor: COLORS.action3,
                }}
              >
                Apply
              </button>
            </div>
          </div>
        }
      >
        {viewMode === viewModes.ITEMS && (
          <div>
            <FormField label="Name">
              <input
                name={fieldNames.nameFilter}
                style={inputStyle}
                value={filtersData.nameFilter}
                onChange={handleFilterChange}
              />
            </FormField>
            <FormField label="EAN">
              <input
                name={fieldNames.eanFilter}
                style={inputStyle}
                value={filtersData.eanFilter}
                onChange={handleFilterChange}
              />
            </FormField>
            <FormField label="Category">
              <input
                name={fieldNames.categoryFilter}
                style={inputStyle}
                value={filtersData.categoryFilter}
                onChange={handleFilterChange}
              />
            </FormField>
            <FormField label="Zone">
              <input
                name={fieldNames.zoneFilter}
                style={inputStyle}
                value={filtersData.zoneFilter}
                onChange={handleFilterChange}
              />
            </FormField>
          </div>
        )}
        {viewMode === viewModes.IDENITITIES && (
          <div>
            <FormField label="Name">
              <input
                name={fieldNames.nameFilter}
                style={inputStyle}
                value={filtersData.nameFilter}
                onChange={handleFilterChange}
              />
            </FormField>
            <FormField label="EAN">
              <input
                name={fieldNames.eanFilter}
                style={inputStyle}
                value={filtersData.eanFilter}
                onChange={handleFilterChange}
              />
            </FormField>
            <FormField label="Category">
              <input
                name={fieldNames.categoryFilter}
                style={inputStyle}
                value={filtersData.categoryFilter}
                onChange={handleFilterChange}
              />
            </FormField>
          </div>
        )}
        {viewMode === viewModes.CATEGORIES && (
          <div>
            <FormField label="Name">
              <input
                name={fieldNames.nameFilter}
                style={inputStyle}
                value={filtersData.nameFilter}
                onChange={handleFilterChange}
              />
            </FormField>
          </div>
        )}
      </Modal>
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr", // Two columns for Qty and Zone
    gap: "15px",
    marginBottom: "15px",
  },
  footerButtonsDiv: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },
};

export default Inventory;
