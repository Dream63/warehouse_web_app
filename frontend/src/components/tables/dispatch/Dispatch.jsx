import React from "react";
import {
  COLORS,
  buttonStylePrimary,
  buttonStyleSecondary,
} from "../../../theme.js";

import DispatchList from "./list/DispatchList.jsx";

const Dispatch = () => {
  const [selectedId, setSelectedId] = React.useState(null); // ID of item that should be selected (onClick)
  const [loading, setLoading] = React.useState(false); // loading state of InventoryLists
  const [itemsPerPage, setItemsPerPage] = React.useState(20); // number of items displayed per table page
  const [onFind, setOnFind] = React.useState(0);

  const toFind = () => {
    setOnFind(onFind + 1);
  };

  const toggleRow = (id) => {
    setSelectedId((prevId) => {
      return prevId === id ? null : id;
    });
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "block" }}>
        <div style={styles.headerStyle}>
          {/* Header */}
          <h2 style={{ color: COLORS.textMain, margin: 0 }}>Dipatch List</h2>
        </div>
      </div>

      {/* Table */}
      <DispatchList
        itemsPerPage={itemsPerPage}
        loading={loading}
        selectedId={selectedId}
        onClick={toggleRow}
        find={onFind}
      />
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

export default Dispatch;
