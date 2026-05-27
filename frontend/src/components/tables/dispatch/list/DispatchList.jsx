import React from "react";
import {
  buttonStylePrimary,
  buttonStyleSecondary,
  COLORS,
  tableStyles,
} from "../../../../theme.js";
import endpoints from "../../../../../endpoints.json";
import { limits, sortDirection, fieldNames } from "../../../../values.js";
import * as validate from "../../../../utils/validation.js";
import * as XLSX from "xlsx";
import api from "../../../../api.js";

import Footer from "../../../ui/Footer.jsx";
import BaseInventoryList from "../../BaseInventoryList.jsx";
import TableCardAddItem from "./TableCardAddItem.jsx";
import TableHeaderButton from "../../../ui/TableHeaderButton.jsx";
import TableCardInventory from "../../../ui/TableCardInventory.jsx";
import DispatchEdit from "./DispatchEdit.jsx";
import DispatchInfoGrid from "./DispatchInfoGrid.jsx";
import TableCardDispatch from "./TableCardDispatch.jsx";
import InfoModal from "../../../modals/InfoModal.jsx";
import EditModal from "../../../modals/EditModal.jsx";
import LoadModal from "../../../modals/LoadModal.jsx";
import DisptachConfirmationModal from "../../../modals/DispatchConfirmationModal.jsx";

const DispatchList = ({
  itemsPerPage,
  loading,
  selectedId,
  onClick,
  toUpdate,
}) => {
  const [items, setItems] = React.useState([]);
  const [productIdentities, setProductIdentities] = React.useState([]);
  const [selectedItem, setSelectedItem] = React.useState(null);

  const [filters, setFilters] = React.useState({
    sortBy: fieldNames.name,
    sortDir: "",
  });
  const DEFAULT_ITEM = {
    id: items?.length || 0,
    identity_id: "",
    qty: 0,
  };
  const [newItem, setNewItem] = React.useState(DEFAULT_ITEM);

  // Pages logic
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  // Info modal
  const [isInfoOpen, setIsInfoOpen] = React.useState(false);
  // Edit modal
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [editError, setEditError] = React.useState(null);
  const [editData, setEditData] = React.useState(null);
  // Add modal
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [addError, setAddError] = React.useState(null);
  const [addData, setAddData] = React.useState(null);
  // Load modal
  const [isLoadOpen, setIsLoadOpen] = React.useState(false);
  const [loadError, setLoadError] = React.useState(null);
  const [loadData, setLoadData] = React.useState(null);
  // Disptach modal
  const [isDispatchOpen, setIsDispatchOpen] = React.useState(false);
  const [dispatchModalError, setDispatchModalError] = React.useState(null);
  // Dispatch buttons
  const [find, setFind] = React.useState(false);
  const [shortages, setShortages] = React.useState([]);
  const [dispatchError, setDispatchError] = React.useState(null);

  // Load template data for specific page
  const fetchIdentities = async (curPage = currentPage) => {
    try {
      const response = await api.get(endpoints.getProductIdentities);
      setProductIdentities(response.data);
      console.log("Product Identities fetched");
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

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: find
      ? "70px 1.7fr 1fr 1fr 1fr "
      : "70px 1.7fr 1fr 1fr ",
    width: "100%",
    alignItems: "center",
    gap: "0 10px",
  };
  const renderTableHeader = () => {
    return (
      <div style={gridStyle}>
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
        {!find ? (
          <TableHeaderButton
            title="Request Qty"
            fieldName={fieldNames.total_qty}
            sortBy={filters?.sortBy}
            sortDir={filters?.sortDir}
            click={() => handleSort(fieldNames.total_qty)}
          />
        ) : (
          <>
            {" "}
            <TableHeaderButton
              title="Qty"
              fieldName={fieldNames.qty}
              sortBy={filters?.sortBy}
              sortDir={filters?.sortDir}
              click={() => handleSort(fieldNames.qty)}
            />
            <TableHeaderButton
              title="Zone"
              fieldName={fieldNames.zone}
              sortBy={filters?.sortBy}
              sortDir={filters?.sortDir}
              click={() => handleSort(fieldNames.zone)}
            />
          </>
        )}
      </div>
    );
  };
  const renderItemHeader = (item) => {
    return (
      <div className="table-card" style={gridStyle}>
        <span title={item.id}>
          {find && "i#"}
          {item.id}
        </span>
        <span style={{ fontWeight: "bold" }} title={item.ean_code}>
          {item.ean_code}
        </span>
        <span title={item.name}>{item.name}</span>
        {!find ? (
          <span style={{ fontWeight: "bold" }}>{Number(item.qty)}</span>
        ) : (
          <>
            <span style={{ fontWeight: "bold" }}>{item.qty}</span>
            <span style={{ fontWeight: "bold" }}>{item.zone_name}</span>
          </>
        )}
      </div>
    );
  };
  const renderShortageHeader = (item) => {
    return (
      <div className="table-card" style={gridStyle}>
        <span>-</span>
        <span style={{ fontWeight: "bold" }} title={item.ean_code}>
          {item.ean_code}
        </span>
        <span title={item.name}>{item.name}</span>
        <span style={{ fontWeight: "bold" }}>{item.missing_qty}</span>
        <span style={{ fontWeight: "bold" }}>-</span>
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
  const handleOpenAddItem = async () => {
    console.log("Opening add item");
    setSelectedItem(DEFAULT_ITEM);
    setAddData(DEFAULT_ITEM);
    setAddError(null);
    setIsAddOpen(true);
  };
  // Handles logic behind "Save" button in "Edit" modal
  const handleAddItem = async () => {
    setAddError(null);
    try {
      const { identity_id, qty } = addData;
      setAddError("");

      // 1. Basic Validation
      if (!identity_id) {
        setAddError("Please fill in the Identity.");
        return;
      }

      if (validate.isInvalidQty(qty)) {
        return setAddError(
          `Please enter a valid Quantity (1-${limits.maxQty}).`,
        );
      }

      // 2. Find Identity Details
      const identityData = productIdentities.find(
        (iden) => iden.id == identity_id,
      );
      if (!identityData) {
        return setAddError("Selected identity not found.");
      }

      setItems((prevItems) => {
        const existingItemIndex = prevItems.findIndex(
          (item) => item.identity_id == identity_id,
        );

        if (existingItemIndex !== -1) {
          const updatedList = [...prevItems];
          const existingItem = updatedList[existingItemIndex];

          const newQty = Number(existingItem.qty) + Number(qty);

          updatedList[existingItemIndex] = {
            ...existingItem,
            qty: String(newQty),
          };

          console.log(
            `Merged quantity for ${identityData.name}. New total: ${newQty}`,
          );
          return updatedList;
        } else {
          const finalItem = {
            ...addData,
            ...identityData,
            id: addData.id,
          };
          console.log("Adding new item to list:", finalItem);
          return [finalItem, ...prevItems];
        }
      });

      setDispatchError(null);
      setIsAddOpen(false);
    } catch (err) {
      console.error(err.message);
      setAddError(err.message);
    }
  };
  // Handler to open and setup "Edit" modal
  const handleOpenEdit = (item) => {
    console.log("Opening Edit for:", item);
    setEditData({
      id: item.id || 0,
      identity_id: item.identity_id || "",
      qty: item.qty || 0,
    });
    setEditError(null);
    setIsEditOpen(true);
  };
  // Handles logic behind "Save" button in "Edit" modal
  const handleSaveEdit = async () => {
    setEditError(null);
    try {
      const { id, identity_id, qty } = editData;
      setEditError("");

      if (!identity_id) {
        setEditError("Please fill in the Identity.");
        return;
      }

      if (validate.isInvalidQty(qty)) {
        return setEditError(
          `Please enter a valid Quantity (1-${limits.maxQty}).`,
        );
      }

      const identityData = productIdentities.find(
        (iden) => iden.id == identity_id,
      );
      const finalItem = {
        ...editData,
        ...identityData,
        id: editData.id, // Force the original physical ID back on top
      };

      console.log("Pending edit:", finalItem, "\nCurrent items:", items);

      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id == finalItem.id ? { ...item, ...finalItem } : item,
        ),
      );
      setSelectedItem((prev) => ({ ...prev, ...editData }));
      setIsEditOpen(false);
      console.log("Edit successfuly saved and state updated");
    } catch (err) {
      console.error(err.message);
      setEditError(err.message);
    }
  };
  const handleOnDelete = async () => {
    try {
      if (!selectedItem) return;
      setItems((prevItems) =>
        prevItems.filter((item) => item.id !== selectedItem.id),
      );
      setSelectedItem(null);
      console.log("Item deleted successfully");
    } catch (err) {
      console.error("Delete Error:", err.message);
      setDispatchError(err.message);
    }
  };

  const handleOpenLoad = () => {
    console.log("Opening Load");
    setLoadError(null);
    setIsLoadOpen(true);
  };
  const handleOnLoad = (rawRows) => {
    setItems((prevItems) => {
      let updatedList = [...prevItems];
      let errorCount = 0;

      rawRows.rows.forEach((row) => {
        // Look for common variations of header names
        const ean = row.EAN || row.ean || row["EAN Code"];
        const qty = Number(
          row.Quantity || row.quantity || row.qty || row.Amount,
        );

        const identity = productIdentities.find(
          (iden) => iden.ean_code === String(ean),
        );

        if (!identity || isNaN(qty)) {
          errorCount++;
          return;
        }

        const existingIndex = updatedList.findIndex(
          (item) => item.identity_id === identity.id,
        );

        if (existingIndex !== -1) {
          const currentTotal = Number(updatedList[existingIndex].qty);
          updatedList[existingIndex] = {
            ...updatedList[existingIndex],
            qty: String(currentTotal + qty),
          };
        } else {
          updatedList.push({
            ...identity,
            identity_id: identity.id,
            id: updatedList.length + items.length,
            qty: String(qty),
          });
        }
      });

      if (errorCount > 0) {
        setDispatchError(
          `Imported with ${errorCount} errors (unrecognized EANs or invalid quantities).`,
        );
      }

      return updatedList;
    });
  };

  const handleOpenDispatch = () => {
    console.log("Opening Dispatch");
    if (items.length == 0) return setDispatchError("No Items to Dispatch");
    setDispatchError(null);
    setIsDispatchOpen(true);
  };
  const handleOnDisptach = async () => {
    setDispatchModalError("");
    setDispatchError("");
    try {
      const response = await api.post(endpoints.dispatchItems, {
        items: items,
      });

      setItems([]);
      setIsDispatchOpen(false);
      toCancel(true);
    } catch (err) {
      console.error("Dispatch Error:", err);
      setDispatchModalError("Dispatch failed.");
    }
  };

  const toFind = async () => {
    setDispatchError(null);
    try {
      if (items.length == 0) {
        return setDispatchError("Please add items to find first");
      }

      const response = await api.post(endpoints.findDispatch, {
        requestedItems: items,
      });

      const { foundItems, shortages } = await response.data;

      setFind(true);
      setItems(foundItems);
      setShortages(shortages);

      if (shortages?.length > 0) {
        console.log("Some items were not fully found in inventory:", shortages);
        setDispatchError("Some items were not fully found in inventory");
      }
    } catch (err) {
      console.error("Mapping failed:", err);
    }
  };
  const toCancel = (clearItems = false) => {
    setDispatchError(null);
    const combinedSource = clearItems
      ? [...shortages]
      : [...items, ...shortages];

    const restoredMap = combinedSource.reduce((acc, entry) => {
      const key = entry.ean_code;

      if (!acc[key]) {
        acc[key] = {
          identity_id: entry.identity_id,
          name: entry.name,
          ean_code: entry.ean_code,
          qty: 0,
        };
      }

      const amountToAdd = entry.missing_qty
        ? Number(entry.missing_qty)
        : Number(entry.qty);
      acc[key].qty += amountToAdd;

      return acc;
    }, {});

    const restoredList = Object.values(restoredMap).map((item, index) => ({
      ...item,
      id: index,
      qty: String(item.qty),
    }));

    // 4. Update states
    setFind(false);
    setItems(restoredList);
    setShortages([]);
    console.log("Restored original request including shortages.");
  };
  const toDownload = () => {
    setDispatchError("");
    try {
      const wb = XLSX.utils.book_new();

      const itemsData = items.map((item) => ({
        ID: item.id,
        Name: item.name,
        EAN: item.ean_code,
        Category: item.category_name,
        Zone: item.zone,
        Quantity: item.qty,
        "Expiration Date": item.expiration_date || "",
      }));

      // 3. Prepare "Shortages" Data
      const shortagesData = shortages.map((s) => ({
        Name: s.name,
        EAN: s.ean_code,
        "Requested Qty":
          s.requested_qty || Number(s.found_qty || 0) + Number(s.missing_qty),
        "Found Qty": s.found_qty || 0,
        "Missing Qty": s.missing_qty,
      }));

      const itemsSheet = XLSX.utils.json_to_sheet(itemsData);
      const shortagesSheet = XLSX.utils.json_to_sheet(shortagesData);

      XLSX.utils.book_append_sheet(wb, itemsSheet, "Found Items");
      XLSX.utils.book_append_sheet(wb, shortagesSheet, "Shortages");

      const dateStr = new Date().toISOString().split("T")[0];
      const fileName = `Dispatch_Report_${dateStr}.xlsx`;

      XLSX.writeFile(wb, fileName);

      console.log("Excel report downloaded successfully.");
    } catch (err) {
      console.error("Download failed:", err);
      setDispatchError("Could not generate Excel file.");
    }
  };

  // EFFECTS
  // Set current page to 1 if items per page change

  React.useEffect(() => {
    console.log("Current Items:", items);
    if (shortages) console.log("Current shortages:", shortages);
  }, [items]);

  React.useEffect(() => {
    if (currentPage !== 1) setCurrentPage(1);
  }, [itemsPerPage]);

  // Fetch items on any change that reqires fresh items
  React.useEffect(() => {
    console.log("Request to fetch identities...");
    fetchIdentities(currentPage);
  }, [currentPage, itemsPerPage, toUpdate]);

  React.useEffect(() => {
    //fetchIdentities()
  }, []);

  React.useEffect(() => {}, [find]);

  return (
    <div>
      {/* Table */}
      <div style={styles.gridContainer}>
        <div style={{ boxSizing: "border-box", padding: "10px 20px" }}>
          {renderTableHeader()}
        </div>
        {find ? (
          <>
            {shortages &&
              shortages.map((shortage) => (
                <TableCardDispatch
                  key={`t-${shortage.ean_code}`}
                  item={shortage}
                  renderHeader={() => renderShortageHeader(shortage)}
                  isSelected={selectedId === shortage.id}
                  onClick={() => onClick(shortage.id)}
                  onInfo={() => handleOpenInfo(shortage)}
                  isShortage={true}
                />
              ))}
            {items &&
              items.map((item) => (
                <TableCardDispatch
                  key={`t-${item.id}`}
                  item={item}
                  renderHeader={() => renderItemHeader(item)}
                  isSelected={selectedId === item.id}
                  onClick={() => onClick(item.id)}
                  onInfo={() => handleOpenInfo(item)}
                />
              ))}
          </>
        ) : (
          <>
            <TableCardAddItem onClick={handleOpenAddItem} />
            {items.map((item) => (
              <TableCardInventory
                key={`t-${item.id}`}
                item={item}
                renderHeader={() => renderItemHeader(item)}
                isSelected={selectedId === item.id}
                onClick={() => onClick(item.id)}
                onInfo={() => handleOpenInfo(item)}
                onEdit={() => handleOpenEdit(item)}
                onDelete={() => handleOnDelete(item)}
              />
            ))}
          </>
        )}
      </div>

      {dispatchError && (
        <span style={{ display: "flex", gap: "15px", color: COLORS.textError }}>
          {dispatchError}
        </span>
      )}

      <div style={styles.footerButtons}>
        {!find && (
          <div style={{ display: "flex", gap: "15px" }}>
            <button style={buttonStylePrimary} onClick={() => toFind()}>
              Find
            </button>
            <button
              style={{
                ...buttonStyleSecondary,
                color: COLORS.action3,
                borderColor: COLORS.action3,
              }}
              onClick={() => handleOpenLoad()}
            >
              Load
            </button>
          </div>
        )}
        {find && (
          <div style={{ display: "flex", gap: "15px" }}>
            <button style={buttonStyleSecondary} onClick={() => toCancel()}>
              Cancel
            </button>

            <button
              style={{ ...buttonStylePrimary, backgroundColor: COLORS.action }}
              onClick={() => handleOpenDispatch()}
            >
              Dispatch
            </button>

            <button
              style={{ ...buttonStylePrimary, backgroundColor: COLORS.action3 }}
              onClick={() => toDownload()}
            >
              Download
            </button>
          </div>
        )}
      </div>

      {/* Info Modal */}
      <InfoModal
        isOpen={isInfoOpen}
        headerColor={COLORS.action2}
        title="Template Details"
        created_text="Dispatch Created: "
        item={selectedItem}
        onClose={() => setIsInfoOpen(false)}
      >
        <DispatchInfoGrid item={selectedItem} />
      </InfoModal>
      {/* Edit Modal */}
      <EditModal
        isOpen={isEditOpen}
        headerColor={COLORS.action2}
        title="Edit Template"
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdit}
        error={editError}
      >
        <DispatchEdit
          item={selectedItem}
          onChange={setEditData}
          identities={productIdentities}
        />
      </EditModal>
      {/* Add Modal */}
      <EditModal
        isOpen={isAddOpen}
        headerColor={COLORS.action2}
        title="Add item"
        onClose={() => setIsAddOpen(false)}
        onSave={handleAddItem}
        saveLabel="Add"
        error={addError}
      >
        <DispatchEdit
          item={selectedItem}
          onChange={setAddData}
          identities={productIdentities}
        />
      </EditModal>
      {/* Load modal */}
      <LoadModal
        isOpen={isLoadOpen}
        onClose={() => setIsLoadOpen(false)}
        onDataLoaded={handleOnLoad}
      />

      <DisptachConfirmationModal
        isOpen={isDispatchOpen}
        onClose={() => setIsDispatchOpen(false)}
        onConfirm={() => handleOnDisptach()}
        items={items}
        error={dispatchModalError}
      />
    </div>
  );
};

const styles = {
  gridContainer: {
    display: "block",
  },
  emptyState: {
    textAlign: "center",
    padding: "40px",
    color: "#94a3b8",
  },
  loading: {
    textAlign: "center",
    padding: "20px",
  },
  footerButtons: {
    display: "flex",
    gap: "10px",
    padding: "10px 0",
  },
};

export default DispatchList;
