import React from "react";
import { tableStyles, infoStyles } from "../../../../theme.js";
import endpoints from "../../../../../endpoints.json";
import {
  viewModes,
  limits,
  fieldNames,
  sortDirection,
} from "../../../../values.js";
import * as validate from "../../../../utils/validation.js";

import BaseInventoryList from "../../BaseInventoryList.jsx";
import Footer from "../../../ui/Footer.jsx";
import TableCardInventory from "../../../ui/TableCardInventory.jsx";
import TableHeaderButton from "../../../ui/TableHeaderButton.jsx";
import CategoryInfoGrid from "./CategoryInfoGrid.jsx";
import CategoryEdit from "./CategoryEdit.jsx";

import InfoModal from "../../../modals/InfoModal.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import DeleteModal from "../../../modals/DeleteModal.jsx";
import api from "../../../../api.js";

const CategoryList = ({
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  toUpdate,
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

  const categoryStatusValue = (
    <span style={{ ...infoStyles.infoGridValue, width: "45%" }}>
      {selectedItem?.identity_count}
    </span>
  );

  // Load template data for specific page
  const fetchCategories = async (curPage = currentPage) => {
    const params = new URLSearchParams({
      page: curPage,
      limit: itemsPerPage,
      sortBy: filters.sortBy || fieldNames.name,
      sortDir: filters.sortDir || sortDirection.DESCEND,
    });

    if (baseFilters.nameFilter) {
      params.append("nameFilter", baseFilters.nameFilter);
    }

    const url = `${endpoints.getInventoryCategories}?${params.toString()}`;

    try {
      const res = await api.get(url);
      const data = await res.data;
      setCurrentPage(curPage);
      setItems(data.items);
      setTotalPages(data.totalPages);
      console.log("Categories fetched. Total pages:", data.totalPages);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };
  const fetchExistingNames = async () => {
    try {
      const res = api.get(endpoints.getCategoriesNames);
      const data = await res.data;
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
          title="Identities"
          fieldName={fieldNames.identity_count}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.identity_count)}
        />
        <span>Description</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.gridStyle}>
        <span>c#{item.id}</span>
        <span
          title={item.name}
          style={{ ...tableStyles.textStyle, fontWeight: "bold" }}
        >
          {item.name}
        </span>
        <span style={{ ...tableStyles.textStyle, fontWeight: "bold" }}>
          {item.identity_count}
        </span>
        <span style={tableStyles.textStyle}>
          {item.description || "No description"}
        </span>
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
      description: template.description || "",
    });
    setEditError(null);
    setIsEditOpen(true);
  };
  // Handles logic behind "Save" button in "Edit" modal
  const handleSaveEdit = async () => {
    setEditError(null);
    try {
      const { name, description } = editData;
      setEditError("");

      if (!name) {
        setEditError("Please fill in the Name.");
        return;
      }
      if (validate.isInvalidNameLength(name)) {
        return setEditError(
          `Name must be between ${limits.minNameLength} and ${limits.maxNameLength} characters.`,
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

      const data = {
        description: finalDesc,
        name: name.trim(),
      };

      const res = await api.put(
        `${endpoints.putCategoryById}${selectedItem.id}`,
        data,
      );

      setItems((prev) =>
        prev.map((t) => (t.id === selectedItem.id ? { ...t, ...data } : t)),
      );
      setSelectedItem((prev) => ({ ...prev, ...data }));
      setIsEditOpen(false);
      console.log("Edit successfuly saved and state updated");
    } catch (err) {
      setEditError(err.message);
    }
  };

  // Handler to open and setup "Delete" modal
  const handleOpenDelete = (item) => {
    setSelectedItem(item);
    setDeleteError(null);
    setIsConfirmed(false);
    setIsDeleteOpen(true);

    console.log("Preparing to delete category ID:", item.id);
  };
  // Handles logic behind "Delete" button in "Delete" modal
  const handleOnDelete = async () => {
    if (!selectedItem) return;
    if (!isConfirmed) {
      return setDeleteError("To proceed with deletion you need to agree");
    }

    if (selectedItem.identity_count != 0) {
      return setDeleteError(
        "Category must have no associated templates to be deleted",
      );
    }

    try {
      const res = await api.delete(
        `${endpoints.deleteCategoryById}${selectedItem.id}`,
      );

      // --- OPTIMISTIC UPDATE ---
      // Remove the item from the local list immediately
      fetchCategories();
      setIsDeleteOpen(false);
      console.log("Item deleted successfully");
    } catch (err) {
      console.error("Delete Error:", err.message);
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
    console.log("Request to fetch categories...");
    fetchCategories(currentPage);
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
            viewMode={viewModes.TEMPLATES}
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
        title="Category Details"
        statusText="Associated Templates"
        created_text="Category Created: "
        item={selectedItem}
        onClose={() => setIsInfoOpen(false)}
        displayStatusValue={categoryStatusValue}
      >
        <CategoryInfoGrid item={selectedItem} />
      </InfoModal>

      {/* Edit Modal */}
      <EditModal
        isOpen={isEditOpen}
        title="Edit Category"
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdit}
        error={editError}
      >
        <CategoryEdit item={selectedItem} onChange={setEditData} />
      </EditModal>

      {/* Delete modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        checkBoxText="I understand and agree to delete this Category."
        criticalActionText="This will permanently remove this Category from the inventory records."
        statusText="Associated Templates"
        displayStatusValue={categoryStatusValue}
        item={selectedItem}
        onClose={() => setIsDeleteOpen(false)}
        onDelete={handleOnDelete}
        isConfirmed={isConfirmed}
        discontinued={selectedItem?.identity_count == 0}
        setIsConfirmed={setIsConfirmed}
        error={deleteError}
      >
        <CategoryInfoGrid item={selectedItem} />
      </DeleteModal>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "60px 1.5fr 1fr 3fr",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
  headerButtonStyle: {},
};

export default CategoryList;
