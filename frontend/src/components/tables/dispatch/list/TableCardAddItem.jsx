import TableCard from "../../../ui/TableCard.jsx";
import { buttonStylePrimary, COLORS } from "../../../../theme.js";

const TableCardAddItem = ({ onClick }) => {
  const borderRadius = "20px";

  const bubbleStyle = {
    boxSizing: "border-box",
    padding: "10px 15px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: COLORS.primary,
    fontWeight: "bold",

    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: COLORS.primary,
    borderRadius: borderRadius,

    backgroundColor: COLORS.background,
    cursor: "pointer",
    position: "relative",
    zIndex: 2,
  };

  return (
    <div style={{ marginBottom: "10px", width: "100%" }}>
      <div onClick={onClick} style={bubbleStyle}>
        Add Item
      </div>
    </div>
  );
};

export default TableCardAddItem;
