import { COLORS } from "../../theme";

const Modal = ({
  isOpen,
  onClose,
  title,
  headerColor = COLORS.primary,
  children,
  footer,
}) => {
  if (!isOpen) return null;

  return (
    <div style={modalOverlayStyle}>
      <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
        <div style={{ ...modalHeaderStyle, backgroundColor: headerColor }}>
          <h2 style={{ margin: 0, fontSize: "20px" }}>{title}</h2>
          <button onClick={onClose} style={closeButtonStyle}>
            &times;
          </button>
        </div>
        <div style={childrenContainerStyle}>{children}</div>
        <div style={{ padding:"15px" }}>{footer}</div>
      </div>
    </div>
  );
};

// Styles
const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalContentStyle = {
  backgroundColor: "#fff",
  borderRadius: "13px",
  width: "90%",
  maxWidth: "500px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
};

const modalHeaderStyle = {
  backgroundColor: COLORS.primary,
  color: COLORS.textLight,
  borderRadius: "12px 12px 0 0",
  padding: "20px",
  borderBottom: "1px solid #eee",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const closeButtonStyle = {
  background: "none",
  border: "none",
  fontSize: "30px",
};

const childrenContainerStyle = {
  padding: "20px",
  paddingBottom: "0",
  maxHeight: "60vh",
  overflowY: "auto",
  overscrollBehavior: "contain",
  boxSizing: "border-box",
};

export default Modal;
