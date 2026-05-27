import React from "react";
import endpoints from "../../../../../endpoints.json";
import { limits, sortDirection, fieldNames } from "../../../../values.js";
import * as validate from "../../../../utils/validation.js";
import { COLORS, inputStyle, tableStyles } from "../../../../theme.js";
import api from "../../../../api.js";

import BaseInventoryList from "../../BaseInventoryList.jsx";
import Footer from "../../../ui/Footer.jsx";
import TableCardItems from "./TableCardItems.jsx";
import TableHeaderButton from "../../../ui/TableHeaderButton.jsx";
import ItemInfoGrid from "./ItemInfoGrid.jsx";
import ItemEdit from "./ItemEdit.jsx";
import ItemWriteoff from "./ItemWriteoff.jsx";
import ModalSaveClose from "../../../modals/ModalSaveClose.jsx";
import InfoModal from "../../../modals/InfoModal.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import DeleteModal from "../../../modals/DeleteModal.jsx";
import FormField from "../../../modals/FormField.jsx";

const ItemList = ({
  productTemplates,
  zones,
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  toUpdate,
  identities,
  baseFilters,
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

  const [isWriteOffOpen, setIsWriteOffOpen] = React.useState(false);
  const [writeOffData, setWriteOffData] = React.useState({
    qty: 0,
    reason: "",
  });
  const [writeOffError, setWriteOffError] = React.useState("");

  const [isSplitOpen, setIsSplitOpen] = React.useState(false);
  const [splitData, setSplitData] = React.useState({
    qty: 0,
  });
  const [splitError, setSplitError] = React.useState("");

  const [isDispatchOpen, setIsDispatchOpen] = React.useState(false);
  const [dispatchData, setDispatchData] = React.useState({
    qty: 0,
  });
  const [dispatchError, setDispatchError] = React.useState("");

  // Load item data for specific page
  const fetchItems = async (curPage = currentPage) => {
    const params = new URLSearchParams({
      page: curPage,
      limit: itemsPerPage,
      sortBy: filters.sortBy || fieldNames.name,
      sortDir: filters.sortDir || sortDirection.DESCEND,
    });

    if (baseFilters.nameFilter)
      params.append(fieldNames.nameFilter, baseFilters.nameFilter);

    if (baseFilters.categoryFilter)
      params.append(fieldNames.categoryFilter, baseFilters.categoryFilter);

    if (baseFilters.zoneFilter)
      params.append(fieldNames.zoneFilter, baseFilters.zoneFilter);

    const url = `${endpoints.getInventoryItems}?${params.toString()}`;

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
          title="Qty"
          fieldName={fieldNames.qty}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.qty)}
        />
        <TableHeaderButton
          title="Zone"
          fieldName={fieldNames.zone_name}
          sortBy={filters?.sortBy}
          sortDir={filters?.sortDir}
          click={() => handleSort(fieldNames.expiration_date)}
        />
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.gridStyle}>
        <span>i#{item.id}</span>
        <span title={item.ean_code} style={tableStyles.textStyle}>
          {item.ean_code}
        </span>
        <span
          title={item.name}
          style={{ ...tableStyles.textStyle, fontWeight: "bold" }}
        >
          {item.name}
        </span>

        <span style={{ fontWeight: "bold" }}>{item.qty}</span>
        <span>{item.zone_name}</span>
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
      identity_id: item.identity_id,
      qty: item.qty,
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
      const { identity_id, qty, zone_id } = editData;
      if (!identity_id) {
        return setEditError("Please select an existing Template first.");
      }
      if (validate.isInvalidQty(qty)) {
        return setEditError(
          `Please enter a valid Quantity (1 - ${limits.maxQty}).`,
        );
      }

      if (!zone_id) return setEditError("Please enter a valid Zone first.");

      const res = await api.put(
        `${endpoints.putItemById}${selectedItem.id}`,
        editData,
      );

      // --- OPTIMISTIC UPDATE ---
      const zoneName = zones.find((zone) => zone.id == zone_id).name;

      // 1. Update the local 'items' state instantly
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === selectedItem.id
            ? { ...item, ...editData, zone_name: zoneName } // Merge the new quantity, zone, date, etc.
            : item,
        ),
      );

      // 2. Update the selectedItem state (keeps the Info modal data in sync)
      setSelectedItem((prev) => ({ ...prev, ...editData }));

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
        `${endpoints.deleteItemById}${selectedItem.id}`,
      );

      // --- OPTIMISTIC UPDATE ---
      // Remove the item from the local list immediately
      fetchItems(currentPage);
      setIsDeleteOpen(false);
      console.log("Item deleted successfully");
    } catch (err) {
      console.error("Delete Error:", err.message);
      // If your ModalDeleteClose supports an error prop, set it here
      setDeleteError(err.message);
    }
  };

  const handleOpenWriteOff = (item) => {
    console.log("Opening write-off for:", item); // Debugging
    setSelectedItem(item);
    setWriteOffData({ qty: 0, reason: "" });
    setWriteOffError("");
    setIsWriteOffOpen(true);
  };
  const handleOnWriteOff = async () => {
    try {
      setWriteOffError("");

      // 1. Cast inputs to Numbers immediately to avoid string logic bugs
      const inputQty = Number(writeOffData.qty_removed);
      const availableQty = Number(selectedItem.qty);

      // 2. "0 = Whole Batch" Logic
      const finalWriteOffQty = inputQty === 0 ? availableQty : inputQty;

      // 3. Validation
      if (!selectedItem?.id || !selectedItem?.identity_id) {
        return setWriteOffError("Selection error: Missing item context.");
      }

      if (validate.isInvalidQty(inputQty)) {
        return setWriteOffError(
          `Please enter a valid quantity (1-${availableQty}).`,
        );
      }

      if (finalWriteOffQty > availableQty) {
        return setWriteOffError(
          `Cannot write off more than available (${availableQty}).`,
        );
      }

      if (validate.isDescriptionTooLong(writeOffData.reason.trim())) {
        return setWriteOffError("Description is too long");
      }

      // 4. Prepare Payload
      const payload = {
        item_id: selectedItem.id,
        identity_id: selectedItem.identity_id,
        qty_removed: finalWriteOffQty,
        reason: writeOffData.reason.trim(),
      };

      // 5. API Call
      const res = await api.post(endpoints.postWriteOff, payload);

      // 6. Optimistic State Update
      setItems((prevItems) => {
        const remainingQty = availableQty - finalWriteOffQty;

        if (remainingQty <= 0) {
          // Remove item entirely if qty hits 0
          return prevItems.filter((i) => i.id !== selectedItem.id);
        }

        // Update qty for the specific item
        return prevItems.map((i) =>
          i.id === selectedItem.id ? { ...i, qty: remainingQty } : i,
        );
      });

      // 7. Success Cleanup
      setIsWriteOffOpen(false);
      setWriteOffData({ qty_removed: 0, reason: "" });
      setSelectedItem(null);
      console.log(`Success: Wrote off ${finalWriteOffQty} units.`);
    } catch (err) {
      console.error("Write-off Error:", err.message);
      setWriteOffError(err.message);
    }
  };

  const handleOpenSplit = (item) => {
    console.log("Opening split for:", item); // Debugging
    setSelectedItem(item);
    setSplitData({ qty: 0 });
    setSplitError("");
    setIsSplitOpen(true);
  };
  const handleSplitItem = async () => {
    try {
      const remainingQty = selectedItem.qty - splitData.qty;

      console.log(splitData, selectedItem.qty);

      if (
        validate.isInvalidQty(splitData.qty) ||
        Number(splitData.qty) >= Number(selectedItem.qty)
      ) {
        return setSplitError(
          `Quantity must be a number between 1-${selectedItem.qty - 1}`,
        );
      }

      const { id, created_at, last_edit, ...baseData } = selectedItem;
      const newData = { ...baseData, qty: splitData.qty };

      console.log(newData);

      // --- API CALLS ---
      const updateRes = await api.put(
        `${endpoints.putItemById}${selectedItem.id}`,
        { qty: remainingQty },
      );

      const createRes = await api.post(endpoints.postItem, newData);
      setIsSplitOpen(false);
      const saved = await createRes.json();

      const newItem = {
        ...identities.find((iden) => iden.id == saved.identity_id),
        ...saved,
      };

      // --- OPTIMISTIC / STATE UPDATE ---

      setItems((prevItems) => {
        const updatedList = prevItems.map((item) =>
          item.id === selectedItem.id ? { ...item, qty: remainingQty } : item,
        );
        return [newItem, ...updatedList];
      });

      setSelectedItem((prev) => ({ ...prev, qty: remainingQty }));

      console.log(
        "Item split successfully: Original updated and new item created.",
      );
    } catch (err) {
      console.error("Split Error:", err.message);
      // Here you could trigger a toast notification for the user
    }
  };

  const handleOpenDispatch = (item) => {
    console.log("Opening dispatch for:", item); // Debugging
    setSelectedItem(item);
    setDispatchData({ qty: 0 });
    setDispatchError("");
    setIsDispatchOpen(true);
  };
  const handleDispatchItem = async () => {
    try {
      setDispatchError("");

      const requestedQty = parseInt(dispatchData.qty);
      const dispatchQty = requestedQty === 0 ? selectedItem.qty : requestedQty;

      if (isNaN(dispatchQty) || dispatchQty <= 0) {
        return setDispatchError(
          `Please enter a valid quantity (0-${selectedItem.qty}). `,
        );
      }

      if (dispatchQty > selectedItem.qty) {
        console.log(dispatchQty);
        return setDispatchError(
          `Cannot dispatch more than available (${selectedItem.qty}).`,
        );
      }

      const response = await api.post(endpoints.dispatchItems, {
        items: [{ id: selectedItem.id, qty: dispatchQty }],
      });

      const remainingQty = selectedItem.qty - dispatchQty;

      setItems((prevItems) => {
        if (remainingQty <= 0) {
          // If whole batch was dispatched, remove it from the list
          return prevItems.filter((item) => item.id !== selectedItem.id);
        } else {
          // Otherwise, just update the quantity of the existing item
          return prevItems.map((item) =>
            item.id === selectedItem.id ? { ...item, qty: remainingQty } : item,
          );
        }
      });
      setIsDispatchOpen(false);

      // 5. CLEANUP
      if (remainingQty <= 0) {
        setSelectedItem(null);
      } else {
        setSelectedItem((prev) => ({ ...prev, qty: remainingQty }));
      }

      console.log(`Successfully dispatched ${dispatchQty} units.`);
    } catch (err) {
      console.error("Dispatch Error:", err.message);
      setSplitError("Failed to dispatch item");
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
  }, [currentPage, itemsPerPage, toUpdate, filters]);

  return (
    <div>
      {/* Table */}
      <BaseInventoryList
        items={items}
        loading={loading}
        renderHeader={renderTableHeader}
        renderItem={(item) => (
          <TableCardItems
            key={`i-${item.id}`} // Unique key for item view
            item={item}
            renderHeader={() => renderItemHeader(item)}
            isSelected={selectedId === item.id}
            onClick={() => onClick(item.id)}
            onInfo={() => handleOpenInfo(item)}
            onEdit={() => handleOpenEdit(item)}
            onWriteoff={() => handleOpenWriteOff(item)}
            onDelete={() => handleOpenDelete(item)}
            onSplit={() => handleOpenSplit(item)}
            onDispatch={() => handleOpenDispatch(item)}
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
        title="Item Details"
        created_text="Category Created: "
        item={selectedItem}
        onClose={() => setIsInfoOpen(false)}
      >
        <ItemInfoGrid item={selectedItem} />
      </InfoModal>

      {/* Edit Modal */}
      <EditModal
        isOpen={isEditOpen}
        title="Edit Item"
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdit}
        error={editError}
      >
        <ItemEdit
          item={selectedItem}
          identities={identities}
          zones={zones}
          onChange={setEditData}
        />
      </EditModal>

      {/* Delete modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        title="Confirm Deletion"
        checkBoxText="I understand and agree to delete this Item."
        criticalActionText="This will permanently remove this Item from the inventory records."
        item={selectedItem}
        onClose={() => setIsDeleteOpen(false)}
        onDelete={handleOnDelete}
        isConfirmed={isConfirmed}
        setIsConfirmed={setIsConfirmed}
        error={deleteError}
      >
        <ItemInfoGrid item={selectedItem} />
      </DeleteModal>

      {/* Write-off modal */}
      <ModalSaveClose
        title={`Write-off`}
        isOpen={isWriteOffOpen}
        onClose={() => setIsWriteOffOpen(false)}
        onSave={handleOnWriteOff}
        saveLabel="Write-off"
        error={writeOffError}
        headerColor={COLORS.write_off}
      >
        <ItemWriteoff item={selectedItem} onChange={setWriteOffData} />
      </ModalSaveClose>

      {/* Split modal */}
      <ModalSaveClose
        title={`Split Item`}
        isOpen={isSplitOpen}
        onClose={() => setIsSplitOpen(false)}
        onSave={handleSplitItem}
        saveLabel="Split"
        error={splitError}
        headerColor={COLORS.primary}
      >
        <ItemInfoGrid item={selectedItem} />
        <FormField label={"Split Quantity"} required={true}>
          <input
            name="qty"
            type="number"
            value={splitData.qty}
            onChange={(e) => {
              const { name, value } = e.target;
              const updated = { ...splitData, [name]: value };
              setSplitData(updated);
            }}
            style={inputStyle}
          />
        </FormField>
      </ModalSaveClose>

      {/* Dispatch modal */}
      <ModalSaveClose
        title={`Dispatch Item`}
        isOpen={isDispatchOpen}
        onClose={() => setIsDispatchOpen(false)}
        onSave={handleDispatchItem}
        saveLabel="Dispatch"
        error={dispatchError}
        headerColor={COLORS.primary}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <ItemInfoGrid item={selectedItem} />
          <FormField
            label={"Dispatch Quantity"}
            underText={"* 0 to dispatch whole batch"}
          >
            <input
              name="qty"
              type="number"
              value={dispatchData.qty}
              onChange={(e) => {
                const { name, value } = e.target;
                const updated = { ...dispatchData, [name]: value };
                setDispatchData(updated);
                console.log(dispatchData);
              }}
              style={inputStyle}
            />
          </FormField>
        </div>
      </ModalSaveClose>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "60px 1.5fr 1fr 1fr 1fr",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
};

export default ItemList;
