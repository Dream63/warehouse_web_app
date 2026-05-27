import React from "react";
import endpoints from "../../../../../endpoints.json";
import {
  viewModes,
  limits,
  fieldNames,
  sortDirection,
} from "../../../../values.js";
import * as validate from "../../../../utils/validation.js";
import api from "../../../../api.js";

import Footer from "../../../ui/Footer.jsx";
import BaseInventoryList from "../../BaseInventoryList.jsx";
import IdentityInfoGrid from "../../inventory/identities/IdentityInfoGrid.jsx";
import IdentityEdit from "../../inventory/identities/IdentityEdit.jsx";
import TableCardReorder from "./TableCardReorder.jsx";
import StatusBadge from "../../../ui/StatusBadge.jsx";
import TableHeaderButton from "../../../ui/TableHeaderButton.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import InfoModal from "../../../modals/InfoModal.jsx";

const ReorderList = ({
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  toUpdate,
  baseFilters,
}) => {
  const [items, setItems] = React.useState([]);
  const [selectedItem, setSelectedItem] = React.useState(null);
  const [filters, setFilters] = React.useState({
    sortBy: fieldNames.name,
    sortDir: sortDirection.ACSEND,
  });

  // Pages logic
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  // Info modal
  const [isInfoOpen, setIsInfoOpen] = React.useState(false);
  // Edit modal
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [editError, setEditError] = React.useState(null);
  const [editData, setEditData] = React.useState(null);

  const [existingNames, setExistingNames] = React.useState([]);
  const [productCategories, setExistingCategories] = React.useState([]);

  const fetchCategories = async () => {
    try {
      const res = api.get(`${endpoints.getCategories}`);
      const allCategories = await res;
      console.log("Categories fetched successfuly");
      setExistingCategories(allCategories);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };
  const fetchExistingNames = async () => {
    try {
      const res = api.get(`${endpoints.getProductIdentities}`);
      const data = await res;
      setExistingNames(data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  // Load template data for specific page
  const fetchReorderList = async (curPage = currentPage) => {
    try {
      const params = new URLSearchParams({
        page: curPage,
        limit: itemsPerPage,
        sortBy: filters.sortBy || "name",
        sortDir: filters.sortDir || "ASC",
      });

      Object.keys(baseFilters).forEach((key) => {
        if (baseFilters[key]) {
          params.append(key, baseFilters[key]);
        }
      });

      const url = `${endpoints.getInventoryReorderList}?${params.toString()}`;

      const res = await api.get(url);
      const data = await res.data;

      setItems(data.items);
      setTotalPages(data.totalPages);

      console.log("Reorder list updated with filters/sort");
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  // Renders table header text
  const renderTableHeader = () => {
    return (
      <div style={styles.gridStyle}>
        <TableHeaderButton
          title="ID"
          fieldName={fieldNames.id}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.id)}
        />
        <TableHeaderButton
          title="EAN"
          fieldName={fieldNames.ean_code}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.ean_code)}
        />
        <TableHeaderButton
          title="Name"
          fieldName={fieldNames.name}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.name)}
        />
        <TableHeaderButton
          title="Reorder"
          fieldName={fieldNames.deficit_coef}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.deficit_coef)}
        />
        <span style={{ fontWeight: "bold" }}>Status</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderItemHeader = (item) => {
    const recommendQty =
      item.reorder_qty - item.total_qty < 0
        ? 0
        : item.reorder_qty - item.total_qty;
    return (
      <div className="table-card" style={styles.gridStyle}>
        <span>id#{item.id}</span>
        <span
          title={item.ean_code}
          style={{ ...styles.textStyle, fontWeight: "bold" }}
        >
          {item.ean_code}
        </span>
        <span title={item.name}>{item.name}</span>
        <span style={{ ...styles.textStyle, fontWeight: "bold" }}>
          {recommendQty}
        </span>
        <StatusBadge qty={item.total_qty} threshold={item.threshold} />
      </div>
    );
  };

  const handleSort = (column) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: column,
      sortDir:
        prev.sortBy === column && prev.sortDir === sortDirection.ACSEND
          ? sortDirection.DESCEND
          : sortDirection.ACSEND,
    }));
    console.log("Filter updated:", filters);
    setCurrentPage(1);
  };

  // Handler to open and setup "Info" modal
  const handleOpenInfo = async (template) => {
    try {
      setSelectedItem(template);
      setIsInfoOpen(true);
    } catch (error) {
      console.error("Error fetching full item details:", error);
    }
  };

  // Handler to open and setup "Edit" modal
  const handleOpenEdit = (identity) => {
    console.log("Opening Edit for:", identity);
    setSelectedItem(identity);
    setEditData({
      ...selectedItem,
      name: identity.name || "",
      ean_code: identity.ean_code || "",
      category_id: identity.category_id || "",
      description: identity.description || "",
      threshold: identity.threshold || 0,
      reorder_qty: identity.reorder_qty || 0,
    });
    setEditError(null);
    setIsEditOpen(true);
  };
  // Handles logic behind "Save" button in "Edit" modal
  const handleSaveEdit = async () => {
    setEditError(null);
    try {
      const {
        id,
        name,
        category_id,
        ean_code,
        threshold,
        reorder_qty,
        description,
      } = editData;

      console.log("Trying to edit item:", editData);
      setEditError("");

      if (!name?.trim() || !category_id) {
        return setEditError("Please fill in the Name and Category.");
      }
      if (!ean_code?.trim()) {
        return setEditError("Please fill in the EAN");
      }

      if (validate.isInvalidNameLength(name)) {
        return setEditError(
          `Name must be between ${limits.minNameLength} and ${limits.maxNameLength} characters.`,
        );
      }

      if (validate.isInvalidThreshold(threshold)) {
        return setEditError(
          `Please enter a valid Threshold (0-${limits.maxQty}).`,
        );
      }
      if (validate.isInvalidThreshold(reorder_qty)) {
        return setEditError(
          `Please enter a valid Reorder Quantity (0-${limits.maxQty}).`,
        );
      }

      const finalDesc = description.trim() || "";
      if (validate.isDescriptionTooLong(finalDesc)) {
        return setEditError(
          `Description cannot exceed ${limits.maxDescLength} characters.`,
        );
      }
      if (validate.isDuplicateNameEdit(name, existingNames, selectedItem.id)) {
        return setEditError(
          "Name already exists. Please choose a different name.",
        );
      }

      const identityData = {
        ...editData,
        description: finalDesc,
        name: name.trim(),
        ean_code: ean_code.trim(),
      };

      const res = await api.put(
        `${endpoints.putIdentityById}${selectedItem.id}`,
        editData,
      );

      setItems((prev) =>
        prev.map((iden) =>
          iden.id === selectedItem.id ? { ...iden, ...editData } : iden,
        ),
      );
      setSelectedItem((prev) => ({ ...prev, ...editData }));
      setIsEditOpen(false);
      console.log("Edit successfuly saved and state updated");
    } catch (err) {
      console.log(err);
      setEditError(err.message);
    }
  };

  // EFFECTS
  // Set current page to 1 if items per page change
  React.useEffect(() => {
    if (currentPage !== 1) setCurrentPage(1);
  }, [itemsPerPage]);

  // Fetch items on any change that reqires fresh items
  React.useEffect(() => {
    console.log("Request to fetch reorder list...");
    fetchReorderList(currentPage);
  }, [currentPage, itemsPerPage, toUpdate, filters, baseFilters]);

  React.useEffect(() => {
    fetchExistingNames();
    fetchCategories();
  }, []);

  return (
    <div>
      <BaseInventoryList
        items={items}
        loading={loading}
        renderHeader={renderTableHeader}
        renderItem={(identity) => (
          <TableCardReorder
            key={`id-${identity.id}`} // Unique key for template view
            item={identity}
            renderHeader={() => renderItemHeader(identity)}
            isSelected={selectedId === identity.id}
            onClick={() => onClick(identity.id)}
            onInfo={() => handleOpenInfo(identity)}
            onEdit={() => handleOpenEdit(identity)}
          />
        )}
      />

      {/* Footer */}
      <Footer
        totalPages={totalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />

      {/* Info Modal */}
      <InfoModal
        isOpen={isInfoOpen}
        title="Identity Details"
        statusText="Status Badge: "
        created_text="Identity Created: "
        item={selectedItem}
        onClose={() => setIsInfoOpen(false)}
        displayStatusValue={
          <StatusBadge
            qty={selectedItem?.total_qty}
            threshold={selectedItem?.threshold}
          />
        }
      >
        <IdentityInfoGrid item={selectedItem} />
      </InfoModal>

      {/* Edit Modal */}
      <EditModal
        title="Edit Identity"
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdit}
        error={editError}
      >
        <IdentityEdit
          item={selectedItem}
          onChange={setEditData}
          categories={productCategories}
        />
      </EditModal>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "60px 1.5fr 1fr 1fr 120px",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
  textStyle: {
    display: "block",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  footerStyle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "20px",
    gap: "10px",
  },
};

export default ReorderList;
