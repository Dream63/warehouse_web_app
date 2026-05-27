import { COLORS } from "../../theme";

const FormField = ({ label, required = false, children, underText }) => {
  return (
    <div style={{ textAlign: "start", marginBottom: "15px" }}>
      <span style={styles.label}>
        {label}{" "}
        <strong style={{ color: COLORS.alert }}>{required ? "*" : ""}</strong>
      </span>
      {children}
      {underText ? (
        <span
          style={{
            fontSize: "11px",
            color: COLORS.textMuted,
            marginTop: "5px",
            display: "inline-block",
            lineHeight: "1.5"
          }}
        >
          {underText}
        </span>
      ) : (
        <></>
      )}
    </div>
  );
};

const styles = {
  label: {
    fontSize: "13px",
    display: "block",
    fontWeight: "600", // Slightly bolder for better readability
    color: COLORS.textMainMuted, // Slate 500
    marginBottom: "4px",
    textTransform: "uppercase", // Modern "Dashboard" look
    letterSpacing: "0.025em",
  },
};

export default FormField;
