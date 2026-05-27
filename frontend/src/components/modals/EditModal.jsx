import Modal from "./Modal";
import { buttonStylePrimary, buttonStyleSecondary, COLORS } from "../../theme";

// Added 'error' to the props list
const EditModal = ({
  isOpen,
  headerColor = COLORS.primary,
  title,
  saveLabel = "Save",
  onClose,
  onSave,
  error,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      headerColor={headerColor}
      footer={
        <div>
          {error && <div style={errorStyle}>{error}</div>}
          <div style={footerButtonsDiv}>
            <button onClick={onClose} style={buttonStyleSecondary}>
              Cancel
            </button>
            <button onClick={onSave} style={buttonStylePrimary}>
              {saveLabel}
            </button>
          </div>
        </div>
      }
    >
      {children}
    </Modal>
  );
};

const errorStyle = {
  padding: "10px",
  borderRadius: "6px",
  color: COLORS.textError,
  fontSize: "0.85rem",
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

const footerButtonsDiv = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "10px",
};

export default EditModal;
