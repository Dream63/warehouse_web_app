import React from "react";
import { limits, sortDirection, fieldNames } from "../../../../values.js";
import * as validate from "../../../../utils/validation.js";
import { COLORS, inputStyle, tableStyles } from "../../../../theme.js";
import endpoints from "../../../../../endpoints.json";
import api from "../../../../api.js";

import Footer from "../../../ui/Footer.jsx";
import BaseInventoryList from "../../BaseInventoryList.jsx";
import TableCardWriteoff from "./TableCardWriteoff.jsx";
import TableHeaderButton from "../../../ui/TableHeaderButton.jsx";
import WriteoffInfoGrid from "./WriteoffInfoGrid.jsx";
import WriteoffEdit from "./WriteoffEdit.jsx";
import InfoModal from "../../../modals/InfoModal.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import DeleteModal from "../../../modals/DeleteModal.jsx";

const WriteoffList = ({
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  baseFilters,
  toUpdate,
}) => {
  const [items, setItems] = React.useState([]);
  const [filters, setFilters] = React.useState({
    sortBy: fieldNames.id,
    sortDir: sortDirection.DESCEND,
  });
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

  // Load item data for specific page
  const fetchItems = async (curPage = currentPage) => {
    const params = new URLSearchParams({
      page: curPage,
      limit: itemsPerPage,
      sortBy: filters.sortBy || fieldNames.name,
      sortDir: filters.sortDir || sortDirection.DESCEND,
    });

    Object.keys(baseFilters).forEach((key) => {
      if (baseFilters[key]) {
        params.append(key, baseFilters[key]);
      }
    });

    const url = `${endpoints.getInventoryWriteOffs}?${params.toString()}`;

    try {
      const res = await api.get(url);
      const data = await res.data;
      setCurrentPage(curPage);
      setItems(data.items);
      setTotalPages(data.totalPages);
      console.log("Items fetched. Total pages:", data.totalPages);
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
          title="EAN"
          fieldName={fieldNames.name}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.name)}
        />
        <TableHeaderButton
          title="Name"
          fieldName={fieldNames.category_name}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.category_name)}
        />

        <TableHeaderButton
          title="Qty"
          fieldName={fieldNames.qty_removed}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.qty_removed)}
        />

        <TableHeaderButton
          title="W-off Date"
          fieldName={fieldNames.created_ad}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.created_ad)}
        />
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.gridStyle}>
        <span>w#{item.id}</span>
        <span
          title={item.ean_code}
          style={{ ...tableStyles.textStyle, fontWeight: "bold" }}
        >
          {item.ean_code}
        </span>
        <span
          title={item.name}
          style={{ ...tableStyles.textStyle, fontWeight: "bold" }}
        >
          {item.name}
        </span>
        <span style={{ fontWeight: "bold" }}>{item.qty_removed}</span>
        <span>
          {item.created_at
            ? new Date(item.created_at).toLocaleDateString()
            : "N/A"}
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
  const handleOpenEdit = async (item) => {
    console.log("Opening Edit for:", item);
    setSelectedItem(item);
    setEditData({
      template_id: item.template_id,
      qty_removed: item.qty_removed,
      zone: item.zone,
      expiration_date: item.expiration_date,
    });
    setEditError(null);
    setIsEditOpen(true);
  };
  // Handles logic behind "Save" button in "Edit" modal
  const handleSaveEdit = async () => {
    setEditError(null);
    try {
      const { qty_removed, reason } = editData;
      if (validate.isInvalidQty(qty_removed)) {
        return setEditError(
          `Please enter a valid Quantity (1-${limits.maxQty}).`,
        );
      }

      const finalReason = reason.trim() || "";
      if (validate.isDescriptionTooLong(finalReason)) {
        return setEditError(
          `Reason cannot exceed ${limits.maxDescLength} characters.`,
        );
      }

      const finalData = {
        ...editData,
        reason: finalReason,
      };

      const res = await api.post(
        `${endpoints.putWriteOffById}${selectedItem.id}`,
        finalData,
      );

      // --- OPTIMISTIC UPDATE ---
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === selectedItem.id ? { ...item, ...finalData } : item,
        ),
      );

      setSelectedItem((prev) => ({ ...prev, ...finalData }));
      setIsEditOpen(false);
      console.log("Item edit successfully saved and state updated");
    } catch (err) {
      console.error("Save Error:", err.message);
      setEditError(err.message);
    }
  };

  // Handler to open and setup "Delete" modal
  const handleOpenDelete = (item) => {
    setSelectedItem(item);
    setDeleteError(null);
    setIsDeleteOpen(true);
    setIsConfirmed(false);

    console.log("Preparing to delete item ID:", item.id);
  };
  // Handles logic behind "Delete" button in "Delete" modal
  const handleOnDelete = async () => {
    if (!selectedItem) return;
    if (!isConfirmed) return;

    try {
      const res = await api.delete(
        `${endpoints.deleteWriteOffById}${selectedItem.id}`,
      );

      fetchItems(currentPage);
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
    fetchItems();
  }, [currentPage, itemsPerPage, toUpdate, filters, baseFilters]);

  return (
    <div>
      {/* Table */}
      <BaseInventoryList
        items={items}
        loading={false}
        renderHeader={renderTableHeader}
        renderItem={(item) => (
          <TableCardWriteoff
            key={`w-${item.id}`}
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
        headerColor={COLORS.write_off}
        title="Write-Off Details"
        created_text="Written Off: "
        item={selectedItem}
        onClose={() => setIsInfoOpen(false)}
      >
        <WriteoffInfoGrid item={selectedItem} />
      </InfoModal>

      {/* Edit Modal */}
      <EditModal
        isOpen={isEditOpen}
        headerColor={COLORS.write_off}
        title="Edit Write-Off"
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdit}
        error={editError}
      >
        <WriteoffEdit item={selectedItem} onChange={setEditData} />
      </EditModal>

      {/* Delete modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        title="Confirm Deletion"
        checkBoxText="I understand and agree to delete this Write-Off."
        criticalActionText="This will permanently remove this Write-Off from the inventory records."
        item={selectedItem}
        onClose={() => setIsDeleteOpen(false)}
        onDelete={handleOnDelete}
        isConfirmed={isConfirmed}
        setIsConfirmed={setIsConfirmed}
        error={deleteError}
      >
        <WriteoffInfoGrid item={selectedItem} />
      </DeleteModal>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "70px 1.7fr 1fr 1fr 1fr",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
};

export default WriteoffList;
