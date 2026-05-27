import TableCard from "../../../ui/TableCard.jsx";
import { COLORS } from "../../../../theme.js";

const TableCardItems = ({
  item,
  renderHeader,
  isSelected,
  onClick,
  onInfo,
  onEdit,
  onWriteoff,
  onDelete,
  onSplit,
  onDispatch
}) => {
  return (
    <TableCard
      isExpanded={isSelected}
      onClick={onClick}
      headerContent={renderHeader()}
    >
      {/* 2. The content inside the slide-out menu (Info/Edit/Delete buttons) */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "start", gap: "15px" }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onInfo();
            }}
            style={btnStyle(COLORS.info)}
            disabled={!isSelected}
          >
            Info
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              console.log("Split:", onSplit);
              onSplit();
            }}
            style={btnStyle(COLORS.action)}
            disabled={!isSelected}
          >
            Split
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              console.log("Split:", onDispatch);
              onDispatch();
            }}
            style={btnStyle(COLORS.action)}
            disabled={!isSelected}
          >
            Dispatch
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              console.log("Write-Off:", onWriteoff);
              onWriteoff();
            }}
            style={btnStyle(COLORS.action)}
            disabled={!isSelected}
          >
            Write-Off
          </button>
        </div>
        <div style={{ display: "flex", justifyContent: "start", gap: "15px" }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              console.log("Edit:", onEdit);
              onEdit();
            }}
            style={btnStyle(COLORS.action)}
            disabled={!isSelected}
          >
            Edit
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item.id);
            }}
            style={btnStyle(COLORS.danger)}
            disabled={!isSelected}
          >
            Delete
          </button>
        </div>
      </div>
    </TableCard>
  );
};

// --- Styles ---
const btnStyle = (color) => ({
  padding: "8px 16px",
  borderRadius: "6px",
  border: "none",
  backgroundColor: color,
  color: "white",
  cursor: "pointer",
  fontWeight: "500",
});

export default TableCardItems;
