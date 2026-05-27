export const COLORS = {
  // Brand Colors
  primary: "#0ea5e9", // Bright Sky Blue
  primaryDark: "#0369a1",

  // Layout Colors
  background: "#f8fafc", // Very Light Gray/Blue
  backgroundSec: "#e8ecf1", // Light Gray/Blue
  divider: "#ddd",
  dividerDark: "#aaa",
  sidebar: "#f8fafc", // Dark Slate
  sidebar_button: "#f4f4f5", // Slightly lighter
  sidebar_button_hover:"#3b495c",

  // Text Colors
  textMain: "#0f172a", // Almost Black
  textMainMuted: "#334155", // Dark Slate
  textMuted: "#9ca3af", // Medium Gray
  textLight: "#f1f2f3", // Off White
  textError: "#861717", // Red

  // UI Background Elements Colors
  button: "#0ea5e9", // Same as primary for consistency
  selectElement: "#e0e0e0",
  selectElementHover: "#c7c5ce",
  action: "#2db2d3",
  action2: "#0d83a1",
  action3: "#0cbdb4",
  action4: "#4f71cf",

  card: "#ffffff", 
  cardError: "#ffc5c5", 
  textField: "#b4c5ff", 
  description: "#f0e097", 
  alert: "#e11d48",
  inputBg: "#f8fafc", // Soft background for inputs
  inputFocus: "#0ea5e9", // Primary blue for active borders
  borderLight: "#e2e8f0", // Soft border

  // Status Colors
  success: "#22c55e", // Green
  warning: "#f59e0b", // Amber
  danger: "#ef4444", // Red
  info: "#3377e6", // Blue
  dead: "#6b7280", // Gray

  transparency: "20", // Opacity suffix for secondary status colors
  transprarent: "rgba(255, 255, 255, 0)", // Fully transparent
};

// Common UI styles

export const inputStyle = {
  border: `1px solid #cbd5e1`, // Lighter, neutral border
  backgroundColor: "#ffffff",
  color: "#0f172a",
  width: "100%",
  padding: "12px", // More breathing room
  boxSizing: "border-box",
  borderRadius: "8px", // Softer corners
  fontSize: "15px",
  transition: "all 0.2s ease", // Smooth focus transition
  outline: "none",
};

export const buttonStylePrimary = {
  backgroundColor: COLORS.primary,
  color: "white",
  border: "none",
  padding: "10px 20px",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: "bold",
};

export const buttonStyleSecondary = {
  backgroundColor: "transparent",
  color: COLORS.primary,
  border: `1px solid ${COLORS.primary}`,
  padding: "10px 20px",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: "bold",
};

export const buttonStyleTextPrimary = {
  backgroundColor: COLORS.transprarent,
  color: COLORS.primary,
  padding: "3px 5px",
  cursor: "pointer",
  border: "1px solid " + COLORS.primary,
  borderRadius: "6px",
};

export const buttonStyleTextSecondary = {
  backgroundColor: COLORS.transprarent,
  color: COLORS.textMuted,
  padding: "3px 5px",
  cursor: "pointer",
  border: "none",
  borderRadius: "6px",
};
export const textStyle = {
  display: "block",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

export const infoStyles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  infoStatusSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 15px",
    backgroundColor: COLORS.backgroundSec,
    borderRadius: "8px",
    marginBottom: "5px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  infoGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    padding: "8px",
    borderBottom: `1px solid ${COLORS.backgroundSec}`,
  },
  infoGridLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  infoGridValue: {
    fontSize: "15px",
    fontWeight: "500",
    color: COLORS.textMainMuted,
  },
  descriptionBox: {
    backgroundColor: COLORS.description + COLORS.transparency,
    padding: "12px",
    borderRadius: "8px",
    border: `1px solid ${COLORS.description}`,
  },
  descriptionBoxText: {
    margin: "8px 0 0 0",
    fontSize: "14px",
    lineHeight: "1.5",
    color: "#444",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
  },
  modalFooter: {
    marginTop: "10px",
    fontSize: "11px",
    color: "#bdc3c7",
    textAlign: "right",
    fontStyle: "italic",
    lineHeight: "1.5",
  },
};

export const deleteStyles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
    marginBottom: "20px",
  },
  statusSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 15px",
    backgroundColor: COLORS.backgroundSec,
    borderRadius: "8px",
    marginBottom: "5px",
    border: `1px solid #fda4af`,
  },
  statusSectionConfirmed: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 15px",
    backgroundColor: COLORS.backgroundSec,
    borderRadius: "8px",
    marginBottom: "5px",
    border: `1px solid ${COLORS.transprarent}`,
  },

  infoGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    padding: "8px",
    borderBottom: `1px solid ${COLORS.backgroundSec}`,
  },
  label: {
    fontSize: "12px",
    fontWeight: "700",
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  value: {
    fontSize: "15px",
    fontWeight: "500",
    color: COLORS.textMainMuted,
  },
  descriptionText: {
    margin: "8px 0 0 0",
    fontSize: "14px",
    lineHeight: "1.5",
    color: COLORS.textError,
    fontWeight: "500",
    marginTop: "5px",
  },
  checkbox: {
    marginTop: "10px",
    padding: "15px",
    backgroundColor: COLORS.backgroundSec,
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
    border: `1px solid #fda4af`,
  },
  checkboxConfirmed: {
    marginTop: "10px",
    padding: "15px",
    backgroundColor: COLORS.backgroundSec,
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
    border: `1px solid ${COLORS.transprarent}`,
  },
  dangerLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: COLORS.alert,
  },
  warningHeader: {
    padding: "12px",
    backgroundColor: COLORS.alert + COLORS.transparency,
    borderRadius: "8px",
    border: "1px solid #fda4af",
    marginBottom: "10px",
  },
};

export const tableStyles = {
  textStyle: {
    display: "block",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  footerStyle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "20px",
    gap: "10px",
  },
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
  tableHeaderButton: {
    ...buttonStyleTextSecondary,
    fontSize: "18px",
  },
  tableHeaderButtonActive: {
    ...buttonStyleTextPrimary,
    fontSize: "18px",
  },
  pageSizeButtonActive: {
    ...buttonStylePrimary,
    margin: "0 5px",
  },
};

export default { COLORS };
