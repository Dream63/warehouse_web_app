import { tableStyles } from "../../theme";
import React from "react";

const TableHeaderButton = ({
  title,
  bold = false,
  fieldName,
  sortBy,
  sortDir,
  click,
}) => {
  const isActive = sortBy === fieldName;
  const isAsc = sortDir === "ASC";

  const buttonStyle =
    sortBy !== fieldName
      ? tableStyles.tableHeaderButton
      : tableStyles.tableHeaderButtonActive;

  return (
    <button
      style={buttonStyle}
      onClick={() => {
        click();
      }}
    >
      {bold ? <strong>{title}</strong> : title }
      {isActive && (!isAsc ? " 🡩" : " 🡫")}
    </button>
  );
};

export default TableHeaderButton;
