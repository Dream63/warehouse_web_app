import Modal from "./Modal";
import {
  buttonStylePrimary,
  buttonStyleSecondary,
  COLORS,
  deleteStyles,
} from "../../theme";

// Added 'error' to the props list
const DeleteModal = ({
  isOpen,
  headerColor = COLORS.primary,
  title="Confirm Deletion",
  checkBoxText,
  criticalActionText,
  statusText,
  displayStatusValue,
  item,
  onClose,
  onDelete,
  isConfirmed,
  discontinued,
  setIsConfirmed,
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
      <div style={deleteStyles.container}>
        {/* Warning Header */}
        <div style={deleteStyles.warningHeader}>
          <span style={deleteStyles.dangerLabel}>⚠️ Critical Action</span>
          <p style={deleteStyles.descriptionText}>
            This will permanently remove this Category from the inventory
            records.
          </p>
        </div>

        {/* Status */}
        {statusText?.trim() ? (
          <div
            style={
              discontinued
                ? deleteStyles.statusSectionConfirmed
                : deleteStyles.statusSection
            }
          >
            <span style={deleteStyles.label}>{statusText}</span>
            {displayStatusValue}
          </div>
        ) : (
          <></>
        )}

        {children}

        {/* Confirmation Checkbox Section */}
        <div
          style={
            isConfirmed ? deleteStyles.checkboxConfirmed : deleteStyles.checkbox
          }
          onClick={() => setIsConfirmed(!isConfirmed)}
        >
          <input
            type="checkbox"
            checked={isConfirmed}
            onChange={() => {}}
            style={{ width: "18px", height: "18px", cursor: "pointer" }}
          />
          <span
            style={{
              fontSize: "14px",
              color: COLORS.textMain,
              fontWeight: "500",
            }}
          >
            {checkBoxText}
          </span>
        </div>
      </div>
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

export default DeleteModal;
