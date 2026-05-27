import TableCard from "../../../ui/TableCard.jsx";
import { COLORS } from "../../../../theme.js";

const TableCardReorder = ({
  item,
  renderHeader,
  isSelected,
  onClick,
  onInfo,
  onEdit,
}) => {
  return (
    <TableCard
      isExpanded={isSelected}
      onClick={onClick}
      headerContent={renderHeader()}
    >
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
              console.log("Edit:", onEdit);
              onEdit();
            }}
            style={btnStyle(COLORS.primary)}
            disabled={!isSelected}
          >
            Edit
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

export default TableCardReorder;
