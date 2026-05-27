import { COLORS } from "../../theme";

const StatusBadge = ({ qty, threshold }) => {
  const currentQty = Number(qty || 0);
  const minThreshold = Number(threshold || 0);

  // Logic to determine status
  let label = "In Stock";
  let color = COLORS.success; // Green
  let bgColor = COLORS.success + COLORS.transparency;

  if (currentQty === 0) {
    if (minThreshold === 0) {
      label = "Discontinued";
      color = COLORS.dead; // Gray
      bgColor = COLORS.dead + COLORS.transparency;
    } else {
      label = "Out of Stock";
      color = COLORS.danger; // Red
      bgColor = COLORS.danger + COLORS.transparency;
    }
  } else if (currentQty <= minThreshold) {
    label = "Low Stock";
    color = COLORS.warning; // Orange
    bgColor = COLORS.warning + COLORS.transparency;
  }

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "600",
        textTransform: "uppercase",
        backgroundColor: bgColor,
        color: color,
        width: "120px",
        border: `1px solid ${color}`,
      }}
    >
      {label}
    </div>
  );
};

export default StatusBadge;
