import Modal from "./Modal";
import {
  buttonStylePrimary,
  buttonStyleSecondary,
  COLORS,
} from "../../theme";

// Added 'error' to the props list
const ModalSaveClose = ({
  title,
  headerColor = COLORS.primary,
  isOpen,
  onClose,
  onDelete,
  children,
  error,
}) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onDelete
      title={title}
      headerColor={headerColor}
      footer={
        <div style={{ marginTop: "20px" }}>
          {/* Display error message if 'error' prop is provided */}
          {error && <div style={styles.errorStyle}>{error}</div>}

          {/* Footer Buttons */}
          <div style={styles.footerButtonsDiv}>
            <button onClick={onClose} style={buttonStyleSecondary}>
              Cancel
            </button>
            <button onClick={onDelete} style={styles.buttonDelete}>
              Delete
            </button>
          </div>
        </div>
      }
    >
      {children}
    </Modal>
  );
};

const styles = {
  errorStyle: {
    padding: "10px",
    borderRadius: "6px",
    color: COLORS.textError,
    fontSize: "0.85rem",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  footerButtonsDiv: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },
  buttonDelete: { ...buttonStylePrimary, backgroundColor: COLORS.danger },
};

export default ModalSaveClose;
