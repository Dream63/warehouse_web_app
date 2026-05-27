import React from "react";
import endpoints from "../../../../../endpoints.json";
import { tableStyles, infoStyles } from "../../../../theme.js";
import { limits, fieldNames, sortDirection } from "../../../../values.js";
import * as validate from "../../../../utils/validation.js";
import api from "../../../../api.js";

import Footer from "../../../ui/Footer.jsx";
import BaseInventoryList from "../../BaseInventoryList.jsx";
import TableCardInventory from "../../../ui/TableCardInventory.jsx";
import TableHeaderButton from "../../../ui/TableHeaderButton.jsx";
import IdentityInfoGrid from "./IdentityInfoGrid.jsx";
import IdentityEdit from "./IdentityEdit.jsx";
import InfoModal from "../../../modals/InfoModal.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import DeleteModal from "../../../modals/DeleteModal.jsx";
import StatusBadge from "../../../ui/StatusBadge.jsx";

const IdentityList = ({
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  toUpdate,
  baseFilters,
  categories,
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

    const url = `${endpoints.getInventoryIdenities}?${params.toString()}`;

    try {
      const res = await api.get(url);
      const data = await res.data;
      setCurrentPage(curPage);
      setItems(data.items);
      setTotalPages(data.totalPages);
      console.log("Identities fetched. Total pages:", data.totalPages);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };
  const fetchExistingNames = async () => {
    try {
      const url = `${endpoints.getProductIdentities}`;
      const res = await api.get(url);
      const data = await res;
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
          title="Total Qty"
          fieldName={fieldNames.total_qty}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.total_qty)}
        />
        <span style={{ fontWeight: "bold" }}>Status</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.gridStyle}>
        <span>id#{item.id}</span>
        <span title={item.ean_code} style={styles.textStyle}>
          {item.ean_code}
        </span>
        <span title={item.name} style={{ fontWeight: "bold" }}>
          {item.name}
        </span>
        <span style={{ fontWeight: "bold" }}>{Number(item.total_qty)}</span>
        <StatusBadge qty={item.total_qty} threshold={item.threshold} />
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
      ...selectedItem,
      name: item.name || "",
      ean_code: item.ean_code || "",
      category_id: item.category_id || "",
      description: item.description || "",
      threshold: item.threshold || 0,
      reorder_qty: item.reorder_qty || 0,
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
          `Please enter a valid Threshold (0 - ${limits.maxQty}).`,
        );
      }

      if (validate.isInvalidReorder(reorder_qty)) {
        return setEditError(
          `Please enter a valid Reorder Quantity (-1 - ${limits.maxQty}).`,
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
        reorder_qty: reorder_qty == -1 ? threshold * 2 : reorder_qty,
      };

      const res = await api.put(
        `${endpoints.putIdentityById}${selectedItem.id}`,
        identityData,
      );

      setItems((prev) =>
        prev.map((iden) =>
          iden.id === selectedItem.id ? { ...iden, ...identityData } : iden,
        ),
      );
      setSelectedItem((prev) => ({ ...prev, ...identityData }));
      setIsEditOpen(false);
      console.log("Edit successfuly saved and state updated");
    } catch (err) {
      console.log(err);
      setEditError(err.message);
    }
  };

  // Handler to open and setup "Delete" modal
  const handleOpenDelete = (item) => {
    setSelectedItem(item);
    setDeleteError(null);
    setIsConfirmed(false);
    setIsDeleteOpen(true);

    console.log("Preparing to delete identity:", item);
  };
  // Handles logic behind "Delete" button in "Delete" modal
  const handleOnDelete = async () => {
    if (!selectedItem) return;
    if (!isConfirmed) {
      return setDeleteError("To proceed with deletion you need to agree");
    }

    if (selectedItem.total_qty != 0 || selectedItem.threshold != 0) {
      return setDeleteError("Identity must have no associated with no Items");
    }

    try {
      const res = await api.delete(
        `${endpoints.deleteIdentityById}${selectedItem.id}`,
      );

      fetchItems();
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
    console.log("Request to fetch identities...");
    fetchItems(currentPage);
  }, [currentPage, itemsPerPage, toUpdate, filters]);

  React.useEffect(() => {
    fetchExistingNames();
    fetchItems();
  }, []);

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
          categories={categories}
        />
      </EditModal>

      {/* Delete modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        title="Confirm Deletion"
        checkBoxText="I understand and agree to delete this Identity."
        criticalActionText="This will permanently remove this Identity from the inventory records."
        statusText="Associated templates"
        displayStatusValue={
          <StatusBadge
            qty={selectedItem?.total_qty}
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
        <IdentityInfoGrid item={selectedItem} />
      </DeleteModal>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "70px 1.7fr 1fr 1fr 120px",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
};

export default IdentityList;
