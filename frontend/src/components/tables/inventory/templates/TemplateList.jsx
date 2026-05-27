import React from "react";
import endpoints from "../../../../../endpoints.json";
import { limits, fieldNames, sortDirection } from "../../../../values.js";
import * as validate from "../../../../utils/validation.js";

import Footer from "../../Footer.jsx";
import BaseInventoryList from "../../BaseInventoryList.jsx";
import TableCardInventory from "../../TableCardInventory.jsx";
import TableHeaderButton from "../../TableHeaderButton.jsx";
import TemplateInfoGrid from "./TemplateInfoGrid.jsx";
import StatusBadge from "../../StatusBadge.jsx";
import TemplateEdit from "./TemplateEdit.jsx";

import InfoModal from "../../../modals/InfoModal.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import DeleteModal from "../../../modals/DeleteModal.jsx";

const TemplateList = ({
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  toUpdate,
  categories,
  baseFilters,
}) => {
  const [items, setItems] = React.useState([]);
  const [filters, setFilters] = React.useState({
    sortBy: fieldNames.name,
    sortDir: sortDirection.ACSEND,
  });
  const [existingNames, setExistingNames] = React.useState([]);
  const [selectedItem, setSelectedItem] = React.useState(null);

  // Pages logic
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1); // total displayed item table pages
  // Info modal
  const [isInfoOpen, setIsInfoOpen] = React.useState(false);
  // Edit modal
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [editError, setEditError] = React.useState(null);
  const [editData, setEditData] = React.useState(null);
  // Delete modal
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState(null);
  const [isConfirmed, setIsConfirmed] = React.useState(false);

  // Load template data for specific page
  const fetchTemplates = async (curPage = currentPage) => {
    const params = new URLSearchParams({
      page: curPage,
      limit: itemsPerPage,
      sortBy: filters.sortBy || fieldNames.name,
      sortDir: filters.sortDir || sortDirection.DESCEND,
    });

    if (baseFilters.nameFilter) {
      params.append(fieldNames.nameFilter, filters.nameFilter);
    }
    if (baseFilters.categoryFilter) {
      params.append(fieldNames.categoryFilter, filters.categoryFilter);
    }

    const url = `${import.meta.env.VITE_API_URL}${endpoints.getInventoryTemplates}?${params.toString()}`;

    try {
      const res = await Promise.resolve(fetch(url));
      const data = await res.json();
      setCurrentPage(curPage);
      setItems(data.items);
      setTotalPages(data.totalPages);
      console.log("Templates fetched. Total pages:", data.totalPages);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };
  const fetchExistingNames = async () => {
    try {
      const url = `${import.meta.env.VITE_API_URL}${endpoints.getProductTemplatesNames}`;
      const res = await Promise.resolve(fetch(url));
      const data = await res.json();
      setExistingNames(data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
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
          title="Name"
          fieldName={fieldNames.name}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.name)}
        />
        <TableHeaderButton
          title="Category"
          fieldName={fieldNames.category_name}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.category_name)}
        />
        <TableHeaderButton
          title="Total Qty"
          fieldName={fieldNames.total_qty}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.total_qty)}
        />
        <TableHeaderButton
          title="Threshold"
          fieldName={fieldNames.threshold}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.threshold)}
        />
        <span style={{ fontWeight: "bold" }}>Status</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.gridStyle}>
        <span>t-#{item.id}</span>
        <span title={item.name} style={{ fontWeight: "bold" }}>
          {item.name}
        </span>
        <span title={item.category_name} style={styles.textStyle}>
          {item.category_name}
        </span>
        <span style={{ fontWeight: "bold" }}>{Number(item.total_qty)}</span>
        <span>{item.threshold}</span>
        <StatusBadge qty={item.total_qty} threshold={item.threshold} />
      </div>
    );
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
  const handleOpenEdit = (template) => {
    console.log("Opening Edit for:", template);
    setSelectedItem(template);
    setEditData({
      name: template.name || "",
      category_id: template.category_id || "",
      description: template.description || "",
      threshold: template.threshold || 0,
      reorder_qty: template.reorder_qty || 0,
    });
    setEditError(null);
    setIsEditOpen(true);
  };
  // Handles logic behind "Save" button in "Edit" modal
  const handleSaveEdit = async () => {
    setEditError(null);
    try {
      const { name, category_id, threshold, reorder_qty, description } =
        editData;

      console.log("Trying to edit item:", editData);
      setEditError("");

      if (!name || !category_id) {
        return setEditError("Please fill in the Name and Category.");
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

      const templateData = {
        ...editData,
        description: finalDesc,
        name: name.trim(),
        threshold: Number(threshold || 0),
        reorder_qty: Number(reorder_qty || 0),
      };

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}${endpoints.putInventoryTemplateById}${selectedItem.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(templateData),
        },
      );

      const category_name = {
        category_name:
          categories.find((cat) => cat.id == category_id)?.name || "N/A",
      };

      if (!res.ok) throw new Error("Failed to update template");
      setItems((prevTemplates) =>
        prevTemplates.map((t) =>
          t.id === selectedItem.id
            ? { ...t, ...templateData, ...category_name }
            : t,
        ),
      );
      setSelectedItem((prev) => ({ ...prev, ...templateData }));
      setIsEditOpen(false);
      console.log("Edit successfuly saved and state updated");
    } catch (err) {
      setEditError(err.message);
    }
  };

  // Handler to open and setup "Delete" modal
  const handleOpenDelete = (template) => {
    setSelectedItem(template);
    setDeleteError(null);
    setIsConfirmed(false);
    setIsDeleteOpen(true);

    console.log("Preparing to delete template ID:", template.id);
  };
  // Handles logic behind "Delete" button in "Delete" modal
  const handleOnDelete = async () => {
    if (!selectedItem) return;
    if (!isConfirmed) {
      setDeleteError("To proceed with deletion you need to agree");
      return;
    }

    if (!(selectedItem.total_qty == 0 && selectedItem.threshold == 0)) {
      setDeleteError("Template must have 'DISCONTINUED' status to be deleted");
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}${endpoints.deleteInventoryTemplateById}${selectedItem.id}`,
        {
          method: "DELETE",
        },
      );

      if (!res.ok) throw new Error("Failed to delete the item.");

      // --- OPTIMISTIC UPDATE ---
      // Remove the item from the local list immediately
      fetchTemplates();
      setIsDeleteOpen(false);
      console.log("Item deleted successfully");
    } catch (err) {
      console.error("Delete Error:", err.message);
      // If your ModalDeleteClose supports an error prop, set it here
      setDeleteError(err.message);
    }
  };

  // EFFECTS
  // Set current page to 1 if items per page change
  React.useEffect(() => {
    if (currentPage !== 1) setCurrentPage(1);
  }, [itemsPerPage]);

  // Fetch items on any change that reqires fresh items
  React.useEffect(() => {
    console.log("Request to fetch templates...");
    fetchTemplates(currentPage);
  }, [currentPage, itemsPerPage, toUpdate, filters]);

  React.useEffect(() => {
    fetchExistingNames();
  }, []);

  return (
    <div>
      <BaseInventoryList
        items={items}
        loading={loading}
        renderHeader={renderTableHeader}
        renderItem={(template) => (
          <TableCardInventory
            key={`t-${template.id}`} // Unique key for template view
            item={template}
            renderHeader={() => renderItemHeader(template)}
            isSelected={selectedId === template.id}
            onClick={() => onClick(template.id)}
            onInfo={() => handleOpenInfo(template)}
            onEdit={() => handleOpenEdit(template)}
            onDelete={() => handleOpenDelete(template)}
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
        title="Template Details"
        statusText="Current Status"
        created_text="Template Created: "
        item={selectedItem}
        onClose={() => setIsInfoOpen(false)}
        displayStatusValue={
          <StatusBadge
            qty={selectedItem?.qty}
            threshold={selectedItem?.threshold}
          />
        }
      >
        <TemplateInfoGrid item={selectedItem} />
      </InfoModal>

      {/* Edit Modal */}
      <EditModal
        title="Edit Template"
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdit}
        error={editError}
      >
        <TemplateEdit
          item={selectedItem}
          onChange={setEditData}
          categories={categories}
        />
      </EditModal>

      {/* Delete modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        title="Confirm Deletion"
        checkBoxText="I understand and agree to delete this Template."
        criticalActionText="This will permanently remove this Template from the inventory records."
        statusText="Current Status"
        displayStatusValue={
          <StatusBadge
            qty={selectedItem?.qty}
            threshold={selectedItem?.threshold}
          />
        }
        item={selectedItem}
        onClose={() => setIsDeleteOpen(false)}
        onDelete={handleOnDelete}
        isConfirmed={isConfirmed}
        discontinued={
          selectedItem?.total_qty == 0 && selectedItem?.threshold == 0
        }
        setIsConfirmed={setIsConfirmed}
        error={deleteError}
      >
        <TemplateInfoGrid item={selectedItem} />
      </DeleteModal>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "60px 1.5fr 1fr 1fr 1fr 120px",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
};

export default TemplateList;
