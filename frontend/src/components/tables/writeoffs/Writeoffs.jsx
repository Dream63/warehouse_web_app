import React from "react";
import {
  COLORS,
  buttonStylePrimary,
  buttonStyleSecondary,
  tableStyles,
  inputStyle,
} from "../../../theme.js";
import { fieldNames } from "../../../values.js";

import WriteoffList from "./list/WriteoffList.jsx";
import Modal from "../../modals/Modal.jsx";
import FormField from "../../modals/FormField.jsx";
import FilterButton from "../../ui/FilterButton.jsx";
import ItemsPerPage from "../../ui/ItemsPerPage.jsx";

const Writeoffs = () => {
  const [selectedId, setSelectedId] = React.useState(null); // ID of item that should be selected (onClick)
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
          <h2 style={{ color: COLORS.textMain, margin: 0 }}>Write-Off Table</h2>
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
      <WriteoffList
        itemsPerPage={itemsPerPage}
        loading={loading}
        selectedId={selectedId}
        onClick={toggleRow}
        baseFilters={filters}
      />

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

export default Writeoffs;
