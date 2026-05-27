import { COLORS } from "../../theme";

const TableCard = ({
  headerContent,
  children,
  isExpanded,
  onClick,
  backgroundColor = COLORS.card,
}) => {
  const borderRadius = "20px";
  const menuStyle = {
    transition: "all 0.3s, borderColor 0s",

    margin: isExpanded ? "0" : "0 20px",
    maxHeight: isExpanded ? "51px" : "0px",
    opacity: isExpanded ? 1 : 0, // Adding opacity makes the slide look smoother

    overflow: "hidden",
    backgroundColor: backgroundColor,
    borderStyle: "solid",
    borderColor: isExpanded ? COLORS.primary : COLORS.borderLight,
    borderWidth: "0 1px 1px 1px",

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
    boxShadow: isExpanded ? "none" : "0 2px 3px rgba(0,0,0,0.05)",

    borderStyle: "solid",
    borderWidth: isExpanded ? "1px 1px 0 1px" : "1px",
    borderColor: isExpanded ? COLORS.primary : COLORS.borderLight,
    borderRadius: isExpanded
      ? `${borderRadius} ${borderRadius} 0 0`
      : borderRadius,

    backgroundColor: backgroundColor,
    cursor: "pointer",
    position: "relative",
    zIndex: 2,
  };

  return (
    <div style={{ marginBottom: "10px", width: "100%" }}>
      {/* The Main "Bubble" */}
      <div onClick={onClick} style={bubbleStyle}>
        {headerContent}
      </div>

      {/* The Slide-out Menu */}
      <div style={menuStyle}>
        <div style={{ padding: "10px 15px", display: "flex", gap: "20px" }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default TableCard;
