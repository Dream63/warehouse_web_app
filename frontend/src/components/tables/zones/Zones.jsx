import React from "react";
import {
  COLORS,
  buttonStylePrimary,
  buttonStyleSecondary,
  tableStyles,
  inputStyle,
} from "../../../theme.js";
import endpoints from "../../../../endpoints.json";
import { fieldNames } from "../../../values.js";
import * as validate from "../../../utils/validation.js";
import api from "../../../api.js";

import ZoneList from "./list/ZoneList.jsx";
import ZoneEdit from "./list/ZoneEdit.jsx";
import Modal from "../../modals/Modal.jsx";
import FormField from "../../modals/FormField.jsx";
import ModalLoadSaveClose from "../../modals/ModalLoadSaveClose.jsx";
import FilterButton from "../../ui/FilterButton.jsx";
import ItemsPerPage from "../../ui/ItemsPerPage.jsx";

const Zones = () => {
  const DEFAULT_ZONE = {
    name: "",
    description: "",
  };

  const [selectedId, setSelectedId] = React.useState(null); // ID of item that should be selected (onClick)
  const [existingNames, setExistingNames] = React.useState([]);
  const [loading, setLoading] = React.useState(false); // loading state of InventoryLists
  const [itemsPerPage, setItemsPerPage] = React.useState(20); // number of items displayed per table page

  const [filters, setFilters] = React.useState([]);
  const [showFilterModal, setShowFilterModal] = React.useState(false);
  const [filtersData, setFiltersData] = React.useState({
    nameFilter: "",
    categoryFilter: "",
    zoneFilter: "",
    eanFilter: "",
  });

  const [newZone, setNewZone] = React.useState([]);
  const [showZoneModal, setShowZoneModal] = React.useState(false);
  const [zoneData, setZoneData] = React.useState([]);
  const [zoneError, setZoneError] = React.useState([]);

  const [updateZones, setUpdateZones] = React.useState(0);

  const toUpdateZones = () => {
    console.log("Updating zones...");
    setUpdateZones(updateZones + 1);
  };

  const fetchExistingNames = async () => {
    try {
      const res = await api.get(endpoints.getZones);
      setExistingNames(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...filtersData, [name]: value };
    setFiltersData(updated);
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

  const handleSaveZone = async () => {
    try {
      setZoneError("");
      const { name, description } = newZone;
      console.log("Trying to save new category:", newZone);

      if (!name.trim()) {
        return setZoneError("Zone name cannot be empty.");
      }
      if (validate.isInvalidNameLength(name)) {
        return setZoneError(
          `Zone name must be between ${limits.minNameLength} and ${limits.maxNameLength} characters.`,
        );
      }
      if (validate.isDuplicateName(name, existingNames)) {
        return setZoneError("This Zone already exists.");
      }
      const finalDesc = description.trim() || "";
      if (validate.isDescriptionTooLong(description)) {
        return setZoneError(
          `Description cannot exceed ${limits.maxDescLength} characters.`,
        );
      }

      const finalZone = {
        name: name.trim(),
        description: finalDesc,
      };

      const res = await api.post(endpoints.postZone, finalZone);

      const saved = await res.data;
      console.log("Zone saved successfully:", saved);
      setExistingNames((prev) => [...prev, saved]);
      setNewZone(DEFAULT_ZONE);
      setShowZoneModal(false);
      toUpdateZones();
    } catch (err) {
      console.error(err);
      setZoneError("Failed to save zone.");
    }
  };
  const handleZoneBulk = async (rawRows) => {
    console.log(rawRows);
    const zones = rawRows
      .map((row) => ({
        name: row.Name || row.name || row.Zone || row.zone,
        description: row.Description || row.description || "",
      }))
      .filter((c) => c.name);

    try {
      const response = await api.post(endpoints.postZoneBulk, { zones });
      const responseText = await response.data;
      const result = JSON.parse(responseText);

      fetchExistingNames();
      console.log(result.message);
      toUpdateZones();
      setShowZoneModal(false);
    } catch (err) {
      console.error("Import failed: " + err);
      setZoneError("Import failed");
    }
  };

  const isFiltered =
    filters.nameFilter ||
    filters.categoryFilter ||
    filters.zoneFilter ||
    filters.eanFilter;

  React.useEffect(() => {}, []);

  return (
    <div>
      {/* Header */}
      <div style={{ display: "block" }}>
        <div style={styles.headerStyle}>
          {/* Title */}
          <h2 style={{ color: COLORS.textMain, margin: 0 }}>Zones Table</h2>
          {/* Zone Button*/}
          <button
            onClick={() => setShowZoneModal(true)}
            style={buttonStyleSecondary}
          >
            New Zone
          </button>
        </div>
        <div style={tableStyles.displayBar}>
          {/* View mode */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: "40%",
            }}
          >
            <div></div>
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
        <div style={styles.tableStyle}></div>
      </div>

      {/* Table */}
      <ZoneList
        itemsPerPage={itemsPerPage}
        loading={loading}
        selectedId={selectedId}
        onClick={toggleRow}
        baseFilters={filters}
        toUpdate={updateZones}
      />

      {/* New Zone Modal */}
      <ModalLoadSaveClose
        title="New Zone"
        isOpen={showZoneModal}
        onClose={() => {
          setShowZoneModal(false);
        }}
        onSave={handleSaveZone}
        onLoad={handleZoneBulk}
        error={zoneError}
      >
        <ZoneEdit item={newZone} onChange={setNewZone} />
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
      </Modal>
    </div>
  );
};

const styles = {
  headerStyle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: "20px",
    marginBottom: "10px",
    borderBottom: "1px solid " + COLORS.divider,
  },
  tableStyle: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
    alignItems: "center",
  },
  footerStyle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "20px",
    gap: "10px",
  },
  displayBarLabel: {
    color: COLORS.textMuted,
    margin: 0,
  },
  displayBar: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 0",
  },
  pageSizeButton: {
    ...buttonStyleSecondary,
    margin: "0 5px",
  },
  pageSizeButtonActive: {
    ...buttonStylePrimary,
    margin: "0 5px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr", // Two columns for Qty and Zone
    gap: "15px",
    marginBottom: "15px",
  },
};

export default Zones;
