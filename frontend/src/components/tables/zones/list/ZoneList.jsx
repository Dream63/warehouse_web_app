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
import api from "../../../../api.js";

import BaseInventoryList from "../../BaseInventoryList.jsx";
import Footer from "../../../ui/Footer.jsx";
import TableCardInventory from "../../../ui/TableCardInventory.jsx";
import TableHeaderButton from "../../../ui/TableHeaderButton.jsx";
import ZoneInfoGrid from "./ZoneInfoGrid.jsx";
import ZoneEdit from "./ZoneEdit.jsx";
import InfoModal from "../../../modals/InfoModal.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import DeleteModal from "../../../modals/DeleteModal.jsx";

const ZoneList = ({
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  toUpdate,
  existingNames,
  baseFilters,
}) => {
  const [items, setItems] = React.useState([]);
  const [filters, setFilters] = React.useState({
    sortBy: fieldNames.name,
    sortDir: sortDirection.ACSEND,
  });
  const [selectedItem, setSelectedItem] = React.useState(null);

  // Pages logic
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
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
      {selectedItem?.item_count}
    </span>
  );

  const fetchItems = async (curPage = currentPage) => {
    const params = new URLSearchParams({
      page: curPage,
      limit: itemsPerPage,
      sortBy: filters.sortBy || fieldNames.name,
      sortDir: filters.sortDir || sortDirection.DESCEND,
    });

    if (baseFilters.nameFilter) {
      params.append("nameFilter", baseFilters.nameFilter);
    }

    const url = `${endpoints.getInventoryZones}?${params.toString()}`;

    try {
      const res = await api.get(url);
      const data = await res.data;
      setCurrentPage(curPage);
      setItems(data.items);
      setTotalPages(data.totalPages);
      console.log("Zones fetched. Total pages:", totalPages);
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
          title="Name"
          fieldName={fieldNames.name}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.name)}
        />
        <TableHeaderButton
          title="Items"
          fieldName={fieldNames.item_count}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.item_count)}
        />
        <span>Description</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.gridStyle}>
        <span
          title={item.name}
          style={{ ...tableStyles.textStyle, fontWeight: "bold" }}
        >
          {item.name}
        </span>
        <span style={{ ...tableStyles.textStyle, fontWeight: "bold" }}>
          {item.item_count}
        </span>
        <span style={tableStyles.textStyle}>
          {item.description || "No description"}
        </span>
      </div>
    );
  };

  // Handler to open and setup "Info" modal
  const handleOpenInfo = async (item) => {
    try {
      setSelectedItem(item);
      setIsInfoOpen(true);
    } catch (error) {
      console.error("Error fetching full item details:", error);
    }
  };

  // Handler to open and setup "Edit" modal
  const handleOpenEdit = (item) => {
    console.log("Opening Edit for:", item);
    setSelectedItem(item);
    setEditData({
      name: item.name || "",
      description: item.description || "",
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

      const response = await api.put(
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
      setEditError("Failed to update template");
    }
  };

  // Handler to open and setup "Delete" modal
  const handleOpenDelete = (item) => {
    setSelectedItem(item);
    setDeleteError(null);
    setIsConfirmed(false);
    setIsDeleteOpen(true);

    console.log("Preparing to delete zone ID:", item.id);
  };
  // Handles logic behind "Delete" button in "Delete" modal
  const handleOnDelete = async () => {
    if (!selectedItem) return;
    if (!isConfirmed) {
      return setDeleteError("To proceed with deletion you need to agree");
    }

    if (selectedItem.item_count != 0) {
      return setDeleteError("Zone must have no associated items to be deleted");
    }

    try {
      const response = await api.delete(
        `${endpoints.deleteZoneById}${selectedItem.id}`,
      );
      fetchItems();
      setIsDeleteOpen(false);
      console.log("Item deleted successfully");
    } catch (err) {
      console.error("Delete Error:", err.message);
      setDeleteError("Failed to delete the item.");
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
    fetchItems(currentPage);
  }, [currentPage, itemsPerPage, toUpdate, filters]);

  React.useEffect(() => {}, []);

  return (
    <div>
      <BaseInventoryList
        items={items}
        loading={loading}
        renderHeader={renderTableHeader}
        renderItem={(item) => (
          <TableCardInventory
            key={`t-${item.id}`} // Unique key for template view
            item={item}
            renderHeader={() => renderItemHeader(item)}
            isSelected={selectedId === item.id}
            onClick={() => onClick(item.id)}
            onInfo={() => handleOpenInfo(item)}
            onEdit={() => handleOpenEdit(item)}
            onDelete={() => handleOpenDelete(item)}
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
        title="Zone Details"
        statusText="Associated Items"
        created_text="Zone Created: "
        item={selectedItem}
        onClose={() => setIsInfoOpen(false)}
        displayStatusValue={categoryStatusValue}
      >
        <ZoneInfoGrid item={selectedItem} />
      </InfoModal>

      {/* Edit Modal */}
      <EditModal
        isOpen={isEditOpen}
        title="Edit Zone"
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdit}
        error={editError}
      >
        <ZoneEdit item={selectedItem} onChange={setEditData} />
      </EditModal>

      {/* Delete modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        checkBoxText="I understand and agree to delete this Zone."
        criticalActionText="This will permanently remove this Zone from the inventory records."
        statusText="Associated Items"
        displayStatusValue={categoryStatusValue}
        item={selectedItem}
        onClose={() => setIsDeleteOpen(false)}
        onDelete={handleOnDelete}
        isConfirmed={isConfirmed}
        discontinued={selectedItem?.item_count == 0}
        setIsConfirmed={setIsConfirmed}
        error={deleteError}
      >
        <ZoneInfoGrid item={selectedItem} />
      </DeleteModal>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 3fr",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
  headerButtonStyle: {},
};

export default ZoneList;
