import TableCard from "../../../ui/TableCard.jsx";
import { COLORS } from "../../../../theme.js";

const TableCardDispatch = ({
  item,
  renderHeader,
  isSelected,
  onClick,
  onInfo,
  onDispatch,
  isShortage = false,
}) => {
  const borderRadius = "20px";
  const menuStyle = {
    transition: "all 0.3s, borderColor 0s",

    margin: isSelected ? "0" : "0 20px",
    maxHeight: isSelected ? "51px" : "0px",
    opacity: isSelected ? 1 : 0, // Adding opacity makes the slide look smoother

    overflow: "hidden",
    borderStyle: "solid",
    borderWidth: "0 1px 1px 1px",

    borderColor: isShortage
      ? isSelected
        ? COLORS.alert
        : COLORS.textError
      : isSelected
        ? COLORS.primary
        : COLORS.borderLight,

    color: isShortage ? COLORS.textError : COLORS.textMuted,
    backgroundColor: isShortage ? COLORS.cardError : COLORS.card,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
  };

  const bubbleStyle = {
    transition:
      "padding 0.3s, background-color 0.3s, border-radius 0.3s, box-shadow 0.3s",

    padding: "10px 15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: isSelected ? "none" : "0 2px 3px rgba(0,0,0,0.05)",

    borderStyle: "solid",
    borderWidth: isSelected ? "1px 1px 0 1px" : "1px",
    borderRadius: isSelected
      ? `${borderRadius} ${borderRadius} 0 0`
      : borderRadius,

    borderColor: isShortage
      ? isSelected
        ? COLORS.alert
        : COLORS.textError
      : isSelected
        ? COLORS.primary
        : COLORS.borderLight,

    color: isShortage ? COLORS.textError : COLORS.textMuted,
    backgroundColor: isShortage ? COLORS.cardError : COLORS.card,
    cursor: "pointer",
    position: "relative",
    zIndex: 2,
  };

  return (
    <div style={{ marginBottom: "10px", width: "100%" }}>
      <div onClick={onClick} style={bubbleStyle}>
        {renderHeader()}
      </div>

      <div style={menuStyle}>
        <div style={{ padding: "10px 15px", display: "flex", gap: "20px" }}>
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{ display: "flex", justifyContent: "start", gap: "15px" }}
            >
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
          </div>
        </div>
      </div>
    </div>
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

export default TableCardDispatch;
