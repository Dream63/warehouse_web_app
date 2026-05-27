import TableCard from "./TableCard.jsx";
import { buttonStylePrimary, COLORS } from "../../theme.js";

const TableCardInventory = ({
  item,
  renderHeader,
  isSelected,
  onClick,
  onInfo,
  onEdit,
  onWriteoff,
  onDelete,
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

        </div>
        <div style={{ display: "flex", justifyContent: "start", gap: "15px" }}>
                    <button
            onClick={(e) => {
              e.stopPropagation();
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
  ...buttonStylePrimary,
  backgroundColor: color,
  padding: "7px 15px",
});

export default TableCardInventory;
